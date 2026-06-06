// WhatsApp webhook for the impact-tracking pivot.
//
// Only admins talk to this bot — they receive nudges, answer with natural-
// language commands, and forward voice notes of family interviews. Inbound
// from a non-admin gets a friendly "this number is internal" reply.
//
// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { db } from "../_shared/db.ts";
import { env } from "../_shared/env.ts";
import {
  normalize,
  sendText,
  verifyKapsoSignature,
  InboundMessage,
} from "../_shared/kapso.ts";
import { parseAdminAction, analyzeInterview } from "../_shared/llm.ts";
import { adminHelp, stranger_replyCopy, interviewGuide, AdminAction } from "../_shared/prompts.ts";

serve(async (req) => {
  if (req.method === "GET") {
    const url = new URL(req.url);
    const challenge = url.searchParams.get("hub.challenge");
    if (challenge) return new Response(challenge, { status: 200 });
    return new Response("ok", { status: 200 });
  }
  if (req.method !== "POST") return new Response("method not allowed", { status: 405 });

  const raw = await req.text();
  const sig = req.headers.get("x-webhook-signature")
           ?? req.headers.get("x-kapso-signature")
           ?? req.headers.get("x-hub-signature-256");
  const eventHdr = req.headers.get("x-webhook-event") ?? "";
  if (eventHdr && eventHdr !== "whatsapp.message.received") {
    return new Response(JSON.stringify({ ignored: eventHdr }), { status: 200 });
  }

  const ok = await verifyKapsoSignature(raw, sig);
  if (!ok) return new Response("invalid signature", { status: 401 });

  let payload: unknown;
  try { payload = JSON.parse(raw); } catch { return new Response("bad json", { status: 400 }); }

  const messages = normalize(payload);
  for (const m of messages) {
    try { await handleMessage(m); }
    catch (e) { console.error("handleMessage error", m.whatsappMessageId, e); }
  }

  return new Response(JSON.stringify({ received: messages.length }), {
    status: 200, headers: { "Content-Type": "application/json" },
  });
});

async function handleMessage(m: InboundMessage) {
  // Dedupe
  const { data: prior } = await db()
    .from("messages").select("id")
    .eq("whatsapp_message_id", m.whatsappMessageId).maybeSingle();
  if (prior) return;

  const inboundText = (m.text ?? m.caption ?? "").trim();
  await db().from("messages").insert({
    whatsapp_message_id: m.whatsappMessageId,
    phone: m.from, direction: "in",
    body: inboundText || null, media_url: m.mediaId ?? null,
  });

  const admin = await isAdmin(m.from);
  if (!admin) {
    await replyAndLog(m.from, stranger_replyCopy);
    return;
  }

  // Audio from an admin = an interview to record + analyze.
  // Kapso v2 already includes a transcript at m.text for audio messages.
  if (m.type === "audio") {
    await handleInterviewAudio(m);
    return;
  }

  // Text → parse via Gemini.
  if (inboundText) {
    await handleAdminText(m, inboundText);
    return;
  }

  await replyAndLog(m.from, "No te entendí. Mandame *ayuda* para ver lo que puedo hacer.");
}

// --- admin text path -------------------------------------------------

async function handleAdminText(m: InboundMessage, text: string) {
  const families = await listFamilies(50);
  let action: AdminAction;
  try {
    action = await parseAdminAction({
      text,
      todayIso: isoDate(new Date()),
      knownFamilies: families.map((f) => ({
        family_name: f.family_name, location_label: f.location_label,
      })),
    });
  } catch (e) {
    console.error("parseAdminAction failed", e);
    await replyAndLog(m.from, "Disculpá, no pude interpretar. Mandá *ayuda*.");
    return;
  }

  if (action.kind === "none") {
    await replyAndLog(m.from, "No te entendí. Mandá *ayuda* para ver el menú.");
    return;
  }

  try {
    await runAdminAction(m, action, families);
  } catch (e) {
    console.error("admin action failed", action.kind, e);
    await replyAndLog(m.from, `❌ Falló *${action.kind}*: ${(e as Error).message.slice(0, 200)}`);
  }
}

async function runAdminAction(m: InboundMessage, a: AdminAction, families: FamilyRow[]) {
  switch (a.kind) {
    case "help":
      await replyAndLog(m.from, adminHelp);
      return;

    case "list_queue": {
      const lim = a.limit ?? 10;

      // Resolve the sender's display name from admins, so we can match the
      // `responsable_proximo` column the dashboard uses (e.g. "Lautaro").
      const { data: adminRow } = await db()
        .from("admins").select("name").eq("phone", m.from).maybeSingle();
      const senderName = ((adminRow as any)?.name ?? "").trim();

      // Pull the queue with everything we need. Filter to families assigned to
      // this rep (name match on responsable_proximo OR phone match on
      // assigned_representative_phone). If nothing matches by name/phone, fall
      // back to the full queue so the rep at least sees something.
      const { data } = await db()
        .from("v_interview_queue")
        .select("family_name, partido, barrio, location_label, tipo_construccion, " +
                "scheduled_for, days_until_check, days_since_build, " +
                "responsable_proximo, assigned_representative_phone")
        .order("scheduled_for", { ascending: true });
      const all = ((data as any[]) ?? []);

      const mine = all.filter((r) =>
        (senderName && String(r.responsable_proximo ?? "").toLowerCase().includes(senderName.toLowerCase()))
        || r.assigned_representative_phone === m.from
      );
      const showingMine = mine.length > 0;
      const rows = (showingMine ? mine : all).slice(0, lim);

      if (rows.length === 0) {
        await replyAndLog(m.from, "🎉 Cola vacía: no hay familias pendientes de entrevistar.");
        return;
      }
      const header = showingMine
        ? `📋 *Te tocan ${mine.length} entrevistas* (más urgentes primero)\n\n`
        : `📋 *Cola general* (no tenés ninguna asignada a tu nombre; te muestro toda)\n\n`;
      const body = header + rows.map((r, i) => {
        const due = r.days_until_check;
        const status = due == null
          ? "sin fecha"
          : due < 0
            ? `🔴 vencida hace ${-due} d`
            : due === 0
              ? "🟡 hoy"
              : due <= 7
                ? `🟡 en ${due} d`
                : `🟢 en ${due} d`;
        const localidad = [r.barrio, r.partido].filter(Boolean).join(", ") || r.location_label || "—";
        const resp = r.responsable_proximo ?? "sin asignar";
        const showResp = showingMine ? "" : ` · 👤 ${resp}`;
        return `${i + 1}. *${r.family_name}* — ${localidad}\n   📅 ${r.scheduled_for ?? "sin fecha"} · ${status}${showResp}`;
      }).join("\n\n");
      await replyAndLog(m.from, body);
      // Second message: the anthropologists' interview guide. Same content
      // for every rep so the dataset stays comparable.
      await replyAndLog(m.from, interviewGuide);
      return;
    }

    case "family_detail": {
      const match = fuzzyFamily(a.family_hint, families);
      if (!match) {
        await replyAndLog(m.from, `No encuentro una familia que coincida con "*${a.family_hint}*". Probá con el nombre o la localidad.`);
        return;
      }
      const { data: ivs } = await db().from("interviews")
        .select("created_at, satisfaction_score, summary, complaints")
        .eq("family_id", match.id).order("created_at", { ascending: false });
      const last = (ivs as any[])?.[0];
      const months = Math.round((Date.now() - new Date(match.built_at).getTime()) / 1000 / 86400 / 30);
      const lines = [
        `🏠 *${match.family_name}*`,
        `📍 ${match.address ?? match.location_label ?? "(sin dirección)"}`,
        `📅 Entregada hace ${months} meses (${match.built_at})`,
        match.contact_name ? `👤 Contacto: ${match.contact_name} ${match.contact_phone ?? ""}` : "",
        "",
      ];
      if (last) {
        lines.push(`📝 *Última entrevista* (${new Date(last.created_at).toISOString().slice(0,10)})`);
        lines.push(`⭐ ${last.satisfaction_score ?? "—"}/5`);
        if (last.summary) lines.push(`«${last.summary}»`);
        if (last.complaints?.length) lines.push(`Quejas registradas: ${last.complaints.join(", ")}.`);
      } else {
        lines.push("📝 *Sin entrevistas todavía.*");
      }
      await replyAndLog(m.from, lines.filter(Boolean).join("\n"));
      return;
    }

    case "impact_stats": {
      const [{ data: sum }, { data: complaints }] = await Promise.all([
        db().from("v_impact_summary").select("*").limit(1),
        db().from("v_complaints_ranked").select("*").limit(3),
      ]);
      const s = (sum as any[])?.[0] ?? {};
      const c = ((complaints as any[]) ?? []).map((r) => `${r.complaint} (${r.n})`).join(", ");
      const body = [
        "📊 *Impacto — resumen*",
        "",
        `🏠 Familias atendidas: *${s.total_families ?? 0}*`,
        `🗣 Entrevistas realizadas: *${s.total_interviews ?? 0}* (${s.interviews_this_month ?? 0} este mes)`,
        `⭐ Satisfacción promedio: *${s.avg_satisfaction ?? "—"}/5*`,
        `📋 Cola pendiente: *${s.queue_size ?? 0}* familias por entrevistar`,
        "",
        c ? `🔧 Quejas más frecuentes: ${c}.` : "",
      ].filter(Boolean).join("\n");
      await replyAndLog(m.from, body);
      return;
    }

    case "list_admins": {
      const envList = env.ADMIN_PHONES().split(",").map((p) => p.trim()).filter(Boolean);
      const { data } = await db().from("admins").select("phone, name").order("created_at");
      const lines = [
        ...envList.map((p) => `• ${p} (bootstrap)`),
        ...((data ?? []) as any[]).map((r) => `• ${r.phone}${r.name ? ` (${r.name})` : ""}`),
      ];
      await replyAndLog(m.from, lines.length ? `🛡 *Representantes*\n${lines.join("\n")}` : "No hay admins.");
      return;
    }

    case "add_admin": {
      const phone = normalizePhoneInput(a.phone);
      if (!phone) { await replyAndLog(m.from, "Necesito el teléfono internacional, ej *+5491155551234*."); return; }
      await db().from("admins").upsert({ phone, name: a.name ?? null, added_by: m.from });
      await replyAndLog(m.from, `✅ ${phone} ahora es admin.`);
      return;
    }

    case "assign_family": {
      const match = fuzzyFamily(a.family_hint, families);
      if (!match) { await replyAndLog(m.from, `No encontré una familia para "${a.family_hint}".`); return; }
      const phone = normalizePhoneInput(a.phone);
      if (!phone) { await replyAndLog(m.from, "Necesito el teléfono del representante en formato +54..."); return; }
      await db().from("families").update({ assigned_representative_phone: phone }).eq("id", match.id);
      await replyAndLog(m.from, `✅ Asigné *${match.family_name}* a ${phone}.`);
      return;
    }

    case "reset_demo": {
      await db().from("interviews").delete().neq("id", "00000000-0000-0000-0000-000000000000");
      await replyAndLog(m.from, "♻ Reset: entrevistas borradas. Familias y admins intactos.");
      return;
    }
  }
}

// --- interview audio path -------------------------------------------

async function handleInterviewAudio(m: InboundMessage) {
  const transcript = (m.text ?? "").trim();
  if (!transcript) {
    await replyAndLog(m.from, "Recibí el audio pero no pude transcribirlo. Probá de nuevo o mandame el resumen por texto.");
    return;
  }

  // Tell the admin we're processing (so the demo feels responsive)
  await replyAndLog(m.from, "🎧 Recibí el audio. Analizando…");

  // Analyze
  let analysis;
  try {
    analysis = await analyzeInterview(transcript);
  } catch (e) {
    console.error("analyzeInterview failed", e);
    await replyAndLog(m.from, `Disculpá, no pude analizar el audio. Probá de nuevo en un minuto. (${(e as Error).message.slice(0, 120)})`);
    return;
  }

  // Pick the family
  const families = await listFamilies(50);
  let target = analysis.family_hint ? fuzzyFamily(analysis.family_hint, families) : null;
  if (!target) {
    // Default: oldest unfinished queue entry assigned to this rep
    const { data } = await db()
      .from("v_interview_queue").select("*")
      .or(`assigned_representative_phone.eq.${m.from},assigned_representative_phone.is.null`)
      .limit(1);
    const r = (data as any[])?.[0];
    if (r) target = r as FamilyRow;
  }
  if (!target) {
    await replyAndLog(m.from, "Tengo el análisis pero no encontré a qué familia corresponde. Mandame un texto: *para Familia <nombre>* y la asocio.");
    return;
  }

  // Insert interview
  const { data: inserted, error } = await db().from("interviews").insert({
    family_id: target.id,
    conducted_by_phone: m.from,
    audio_url: m.mediaUrl ?? null,
    transcript,
    satisfaction_score: analysis.satisfaction_score,
    themes: analysis.themes,
    complaints: analysis.complaints,
    summary: analysis.summary,
    raw_message_id: m.whatsappMessageId,
  }).select("id").single();
  if (error) {
    await replyAndLog(m.from, `❌ Falló guardando: ${error.message.slice(0, 200)}`);
    return;
  }

  // Reply with the structured result
  const stars = "⭐".repeat(analysis.satisfaction_score) + "☆".repeat(5 - analysis.satisfaction_score);
  const body = [
    `✅ Entrevista de *${target.family_name}* guardada.`,
    `${stars}  (${analysis.satisfaction_score}/5)`,
    "",
    `📝 ${analysis.summary}`,
    analysis.themes.length ? `\n🏷 Temas: ${analysis.themes.join(", ")}.` : "",
    analysis.complaints.length ? `🔧 Quejas: ${analysis.complaints.join("; ")}.` : "",
    "",
    "_Lo viste en el dashboard 📊_",
  ].filter(Boolean).join("\n");
  await replyAndLog(m.from, body);
}

// --- helpers ---------------------------------------------------------

type FamilyRow = {
  id: string; family_name: string; location_label: string | null;
  address: string | null; built_at: string;
  contact_name: string | null; contact_phone: string | null;
  assigned_representative_phone: string | null;
};

async function listFamilies(limit = 50): Promise<FamilyRow[]> {
  const { data } = await db()
    .from("families")
    .select("id, family_name, location_label, address, built_at, contact_name, contact_phone, assigned_representative_phone")
    .order("built_at", { ascending: true })
    .limit(limit);
  return (data as FamilyRow[]) ?? [];
}

function fuzzyFamily(hint: string, families: FamilyRow[]): FamilyRow | null {
  const h = strip(hint);
  if (!h) return null;
  const hits = families.filter((f) =>
    strip(f.family_name).includes(h) ||
    strip(f.location_label ?? "").includes(h) ||
    strip(f.contact_name ?? "").includes(h)
  );
  return hits[0] ?? null;
}

function strip(s: string): string {
  return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();
}

async function isAdmin(phone: string): Promise<boolean> {
  const envList = env.ADMIN_PHONES().split(",").map((p) => p.trim()).filter(Boolean);
  if (envList.includes(phone)) return true;
  const { data } = await db().from("admins").select("phone").eq("phone", phone).maybeSingle();
  return !!data;
}

function normalizePhoneInput(p: string): string | null {
  if (!p) return null;
  const cleaned = p.replace(/[^\d+]/g, "").trim();
  if (!cleaned.startsWith("+")) return null;
  if (cleaned.replace(/\D/g, "").length < 8) return null;
  return cleaned;
}

async function replyAndLog(to: string, body: string) {
  const r = await sendText({ to, body });
  await db().from("messages").insert({
    whatsapp_message_id: r.id || crypto.randomUUID(),
    phone: to, direction: "out", body,
  });
}

function isoDate(d: Date): string { return d.toISOString().slice(0, 10); }

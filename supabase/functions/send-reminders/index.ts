// Reminders cron. Called by pg_cron, or directly from the demo control panel.
// Body: { kind: 'day_before' | 'day_of' | 'post_obra_prompt', force?: boolean,
//         obra_id?: uuid (demo override) }
//
// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { db } from "../_shared/db.ts";
import { env } from "../_shared/env.ts";
import { sendText } from "../_shared/kapso.ts";
import { renderDayBefore, renderDayOf, renderPostObraPrompt } from "../_shared/render.ts";

type Kind = "day_before" | "day_of" | "post_obra_prompt";

serve(async (req) => {
  const cronSecret = env.CRON_SECRET();
  if (cronSecret && req.headers.get("x-cron-secret") !== cronSecret
      && req.headers.get("x-demo-token") !== env.DEMO_TOKEN()) {
    return new Response("unauthorized", { status: 401 });
  }

  const body = await req.json().catch(() => ({}));
  const kind: Kind = body.kind ?? "day_before";
  const force = !!body.force;
  const obraIdOverride: string | undefined = body.obra_id;

  const sent = await runReminders(kind, force, obraIdOverride);
  return json({ kind, sent });
});

async function runReminders(kind: Kind, force: boolean, obraIdOverride?: string) {
  const targetDate = kind === "post_obra_prompt"
    ? new Date(Date.now() - 1000 * 60 * 60 * 4) // last 4h
    : new Date(Date.now() + (kind === "day_before" ? 24 : 0) * 60 * 60 * 1000);

  const dateStr = targetDate.toISOString().slice(0, 10);

  let q = db()
    .from("participations")
    .select(`
      id, volunteer_id, obra_id, status,
      volunteers:volunteer_id!inner (id, name, phone, opt_out),
      obras:obra_id!inner (id, name, date, start_time, end_time, location_label,
                    address, encargado_name, encargado_phone,
                    what_to_bring, documents_required, notes, status)
    `)
    .in("status", kind === "post_obra_prompt" ? ["attended"] : ["confirmed", "invited"]);

  if (obraIdOverride) q = q.eq("obra_id", obraIdOverride);
  else if (kind !== "post_obra_prompt") q = q.eq("obras.date", dateStr);

  const { data, error } = await q;
  if (error) throw error;

  let sent = 0;
  for (const row of (data as any[]) ?? []) {
    const v = row.volunteers;
    const o = row.obras;
    if (!v || !o || v.opt_out) continue;

    if (!force) {
      const { data: prior } = await db().from("reminders")
        .select("id").eq("obra_id", o.id).eq("volunteer_id", v.id).eq("kind", kind).maybeSingle();
      if (prior) continue;
    }

    const body =
      kind === "day_before" ? renderDayBefore(v, o)
      : kind === "day_of"   ? renderDayOf(v, o)
      :                       renderPostObraPrompt(v, o);

    try {
      await sendText({ to: v.phone, body });
      await db().from("reminders").upsert({
        obra_id: o.id, volunteer_id: v.id, kind, sent_at: new Date().toISOString(),
      });
      sent += 1;
    } catch (e) {
      console.error("reminder send failed", v.phone, e);
    }
  }
  return sent;
}

function json(obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), {
    status, headers: { "Content-Type": "application/json" },
  });
}

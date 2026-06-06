// Weekly nudge: for each representative, find the oldest family in their
// interview queue and ping them on WhatsApp. Triggered by pg_cron.
//
// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { db } from "../_shared/db.ts";
import { env } from "../_shared/env.ts";
import { sendText } from "../_shared/kapso.ts";
import { interviewGuide } from "../_shared/prompts.ts";

serve(async (req) => {
  const cronSecret = env.CRON_SECRET();
  if (cronSecret && req.headers.get("x-cron-secret") !== cronSecret
      && req.headers.get("x-demo-token") !== env.DEMO_TOKEN()) {
    return new Response("unauthorized", { status: 401 });
  }
  const r = await runNudge();
  return new Response(JSON.stringify(r), { status: 200, headers: { "Content-Type": "application/json" }});
});

async function runNudge() {
  let sent = 0, skipped = 0, considered = 0;
  // Group queue by representative phone (or null → bootstrap admin)
  const { data: queue } = await db().from("v_interview_queue").select("*");
  const rows = (queue as any[]) ?? [];

  const byRep = new Map<string, any[]>();
  for (const f of rows) {
    const rep = (f.assigned_representative_phone ?? env.ORG_DEFAULT_ESCALATION_PHONE()).trim();
    if (!byRep.has(rep)) byRep.set(rep, []);
    byRep.get(rep)!.push(f);
  }

  for (const [rep, list] of byRep) {
    considered += 1;
    const f = list[0]; // already sorted oldest-first by the view
    const months = Math.round(f.days_since_build / 30);
    const body = [
      `📞 *Te toca una entrevista*`,
      "",
      `🏠 *${f.family_name}*${f.location_label ? ` — ${f.location_label}` : ""}`,
      `Casa entregada hace *${months} meses* (${f.built_at}).`,
      "",
      "Cuando hagas la llamada, mandame el audio acá y yo lo transcribo, analizo y guardo en el dashboard 🙌",
      "",
      `Si querés ver toda la cola, mandame *próximas entrevistas*.`,
    ].join("\n");
    try {
      await sendText({ to: rep, body });
      await db().from("messages").insert({
        whatsapp_message_id: crypto.randomUUID(),
        phone: rep, direction: "out", body,
      });
      // Second message: the antropología team's interview guide. Same content
      // for every rep so the dataset stays comparable.
      await sendText({ to: rep, body: interviewGuide });
      await db().from("messages").insert({
        whatsapp_message_id: crypto.randomUUID(),
        phone: rep, direction: "out", body: interviewGuide,
      });
      sent += 1;
    } catch (e) {
      console.error("nudge send failed", rep, e);
      skipped += 1;
    }
  }

  return { sent, skipped, considered };
}

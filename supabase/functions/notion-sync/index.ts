// Notion sync. Two directions:
//   GET/POST  ?direction=pull   → Notion obras DB → Postgres
//   POST      ?direction=push   → Postgres volunteers → Notion volunteers DB
//
// Both directions are best-effort: if NOTION_API_KEY is unset we no-op and
// return {skipped:true} so cron stays happy.
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { db } from "../_shared/db.ts";
import { env } from "../_shared/env.ts";
import { pullObrasFromNotion, upsertVolunteerToNotion } from "../_shared/notion.ts";

serve(async (req) => {
  const cronSecret = env.CRON_SECRET();
  if (cronSecret && req.headers.get("x-cron-secret") !== cronSecret
      && req.headers.get("x-demo-token") !== env.DEMO_TOKEN()) {
    return new Response("unauthorized", { status: 401 });
  }
  const url = new URL(req.url);
  const direction = url.searchParams.get("direction") ?? "pull";
  if (!env.NOTION_API_KEY()) return json({ skipped: true, reason: "no NOTION_API_KEY" });

  if (direction === "pull") {
    const r = await pullObrasFromNotion();
    return json({ direction, ...r });
  }
  if (direction === "push") {
    const { data: vols } = await db().from("volunteers").select("*").limit(100);
    let pushed = 0;
    for (const v of vols ?? []) {
      await upsertVolunteerToNotion({
        id: v.id, name: v.name, phone: v.phone, barrio: v.barrio,
        total_obras: v.total_obras, last_obra_at: v.last_obra_at,
        notion_page_id: v.notion_page_id,
      });
      pushed += 1;
    }
    return json({ direction, pushed });
  }
  return json({ error: "unknown direction" }, 400);
});

function json(obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), {
    status, headers: { "Content-Type": "application/json" },
  });
}

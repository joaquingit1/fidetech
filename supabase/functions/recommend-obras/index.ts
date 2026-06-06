// Recommender. Scores every (volunteer, future obra) pair in TypeScript so we
// control the policy, not a SQL view. Eligible volunteers include fresh ones
// (right after sign-up) — that's the highest-conversion moment.
//
// Policy:
//   For each non-opted-out volunteer:
//     For each obra with date >= today and status in (planned, confirmed):
//       Skip if volunteer is already a participant in this obra (any status)
//       Skip if a recommendation for this exact (vol, obra) was sent in the last 7 days
//       Score:
//         +50 if obra is in the next 14 days
//         +30 if obra location_label matches the location of any of the
//             volunteer's existing participations (proximity proxy without geo)
//         +20 if the volunteer has at least one confirmed/attended participation
//         +10 if obra is in the next 30 days (and not already +50)
//      Pick the highest-scoring obra; ties broken by soonest date.
//
// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { db } from "../_shared/db.ts";
import { env } from "../_shared/env.ts";
import { sendText } from "../_shared/kapso.ts";
import { renderRecommendation } from "../_shared/render.ts";

serve(async (req) => {
  const cronSecret = env.CRON_SECRET();
  if (cronSecret && req.headers.get("x-cron-secret") !== cronSecret
      && req.headers.get("x-demo-token") !== env.DEMO_TOKEN()) {
    return new Response("unauthorized", { status: 401 });
  }
  const body = await req.json().catch(() => ({}));
  const force = !!body.force;
  const volunteerOverride: string | undefined = body.volunteer_id;

  const result = await runRecommender(force, volunteerOverride);
  return new Response(JSON.stringify(result), {
    status: 200, headers: { "Content-Type": "application/json" },
  });
});

type RecResult = {
  sent: number;
  considered: number;          // number of volunteers we looked at
  skipped_optout: number;
  skipped_no_obras: number;
  skipped_recent: number;      // already got a rec in last 7d (when !force)
  errors: number;
};

async function runRecommender(force: boolean, volunteerOverride?: string): Promise<RecResult> {
  const result: RecResult = {
    sent: 0, considered: 0, skipped_optout: 0,
    skipped_no_obras: 0, skipped_recent: 0, errors: 0,
  };

  const today = new Date().toISOString().slice(0, 10);

  // Load all volunteers (or just the override)
  let vq = db().from("volunteers")
    .select("id, name, phone, opt_out");
  if (volunteerOverride) vq = vq.eq("id", volunteerOverride);
  const { data: vols } = await vq;

  // Load all eligible future obras
  const { data: obras } = await db().from("obras")
    .select("id, name, date, location_label, status")
    .gte("date", today)
    .in("status", ["planned", "confirmed"])
    .order("date");
  const obrasList = (obras as any[]) ?? [];

  if (obrasList.length === 0) {
    return result; // nothing to recommend
  }

  for (const v of (vols as any[]) ?? []) {
    result.considered += 1;
    if (v.opt_out) { result.skipped_optout += 1; continue; }

    // Load this volunteer's participations + their location labels
    const { data: parts } = await db()
      .from("participations")
      .select("obra_id, status, obras:obra_id!inner(location_label)")
      .eq("volunteer_id", v.id);
    const partList = (parts as any[]) ?? [];
    const partObraIds = new Set(partList.map((p) => p.obra_id));
    const partLocations = new Set(
      partList.map((p) => (p.obras?.location_label ?? "").toLowerCase()).filter(Boolean),
    );
    const hasActiveParticipation = partList.some((p) =>
      p.status === "confirmed" || p.status === "attended" || p.status === "invited");

    // Score every candidate
    type Scored = { obra: any; score: number };
    const scored: Scored[] = [];
    for (const o of obrasList) {
      if (partObraIds.has(o.id)) continue;

      // Recency check — unless forced
      if (!force) {
        const { data: prior } = await db()
          .from("recommendations")
          .select("sent_at")
          .eq("volunteer_id", v.id)
          .eq("obra_id", o.id)
          .gte("sent_at", new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString())
          .limit(1);
        if (prior && prior.length > 0) { result.skipped_recent += 1; continue; }
      }

      const daysOut = Math.round((new Date(o.date + "T00:00:00Z").getTime() - new Date(today + "T00:00:00Z").getTime()) / 86400000);
      // Skip obras that are too close — the volunteer needs lead time to
      // commit to a new date. Fresh sign-ups won't realistically attend a
      // construction with <4 days notice.
      if (daysOut < 4) continue;

      let score = 0;
      if (daysOut <= 14) score += 30;          // sweet spot
      else if (daysOut <= 30) score += 20;
      else score += 10;
      if (partLocations.has((o.location_label ?? "").toLowerCase())) score += 30;
      if (hasActiveParticipation) score += 20;  // already engaged → likely to confirm

      scored.push({ obra: o, score });
    }

    if (scored.length === 0) { result.skipped_no_obras += 1; continue; }

    // Pick the highest score; ties → soonest date
    scored.sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return a.obra.date.localeCompare(b.obra.date);
    });
    const pick = scored[0].obra;

    try {
      const body = renderRecommendation(
        { name: v.name },
        { name: pick.name, date: pick.date, location_label: pick.location_label } as any,
      );
      const r = await sendText({ to: v.phone, body });
      await db().from("recommendations").upsert({
        volunteer_id: v.id, obra_id: pick.id, sent_at: new Date().toISOString(),
      });
      // Log to messages for audit + so the admin can see what we sent in `estado`/stats
      await db().from("messages").insert({
        whatsapp_message_id: r.id || crypto.randomUUID(),
        phone: v.phone, direction: "out", body,
      });
      result.sent += 1;
    } catch (e) {
      console.error("recommendation send failed", v.phone, e);
      result.errors += 1;
    }
  }

  return result;
}

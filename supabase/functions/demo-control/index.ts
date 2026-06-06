// Internal HTTP for ops/debug after the impact pivot.
//   - GET  /state    — JSON snapshot
//   - POST /reset    — wipe interviews (families & admins kept)
//
// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { db } from "../_shared/db.ts";
import { env } from "../_shared/env.ts";

serve(async (req) => {
  const url = new URL(req.url);
  const token = req.headers.get("X-Demo-Token") ?? url.searchParams.get("token");
  if (token !== env.DEMO_TOKEN()) return json({ error: "bad token" }, 401);

  const path = url.pathname.split("/").pop() ?? "";
  try {
    if (path === "state") return json(await getState());
    if (path === "reset") return json(await reset());
    return json({ error: "unknown", available: ["state", "reset"] }, 404);
  } catch (e) {
    console.error("demo-control error", e);
    return json({ error: String(e) }, 500);
  }
});

async function reset() {
  await db().from("interviews").delete().neq("id", "00000000-0000-0000-0000-000000000000");
  return { reset: true };
}

async function getState() {
  const [{ data: orgs }, { data: families }, { data: interviews }, { data: msgs }, { data: admins }] = await Promise.all([
    db().from("orgs").select("*"),
    db().from("families").select("*").order("built_at"),
    db().from("interviews").select("*").order("created_at", { ascending: false }).limit(20),
    db().from("messages").select("*").order("created_at", { ascending: false }).limit(20),
    db().from("admins").select("*"),
  ]);
  return { orgs, families, interviews, recent_messages: msgs, admins };
}

function json(obj: unknown, status = 200): Response {
  return new Response(JSON.stringify(obj), {
    status, headers: { "Content-Type": "application/json" },
  });
}

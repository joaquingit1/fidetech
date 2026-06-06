// Gemini wrapper. Two responsibilities since the pivot:
//   1. parseAdminAction  — natural-language admin command → typed action
//   2. analyzeInterview  — transcript → satisfaction + themes + complaints + summary
//
// No keyword fallback per project decision; on Gemini failure we surface the
// error to the caller. The wrapper auto-retries 429 once with the server's
// suggested delay, then falls back to a secondary model with a different
// quota bucket.
import { env } from "./env.ts";
import {
  adminActionPrompt,
  interviewAnalysisPrompt,
  AdminAction,
  InterviewAnalysis,
} from "./prompts.ts";

const ENDPOINT = (model: string) =>
  `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;

export class LlmError extends Error {
  constructor(msg: string, public status?: number) { super(msg); }
}

type GenConfig = {
  temperature?: number;
  maxOutputTokens?: number;
  responseMimeType?: "application/json" | "text/plain";
  thinkingConfig?: { thinkingBudget?: number };
};

async function generate(opts: {
  system: string;
  user: string;
  config?: GenConfig;
}): Promise<string> {
  const apiKey = env.GEMINI_API_KEY();
  if (!apiKey) throw new LlmError("GEMINI_API_KEY not set");
  const body = JSON.stringify({
    systemInstruction: { parts: [{ text: opts.system }] },
    contents: [{ role: "user", parts: [{ text: opts.user }] }],
    generationConfig: {
      temperature: opts.config?.temperature ?? 0.3,
      maxOutputTokens: opts.config?.maxOutputTokens ?? 512,
      ...(opts.config?.responseMimeType ? { responseMimeType: opts.config.responseMimeType } : {}),
      thinkingConfig: opts.config?.thinkingConfig ?? { thinkingBudget: 0 },
    },
  });

  const models = [env.GEMINI_MODEL(), env.GEMINI_FALLBACK_MODEL()].filter(Boolean);
  let lastErr: LlmError | null = null;

  for (const model of models) {
    for (let attempt = 0; attempt < 2; attempt++) {
      const res = await fetch(ENDPOINT(model), {
        method: "POST",
        headers: { "Content-Type": "application/json", "X-goog-api-key": apiKey },
        body,
      });
      if (res.ok) {
        const json = await res.json();
        return json?.candidates?.[0]?.content?.parts?.map((p: any) => p?.text ?? "").join("") ?? "";
      }
      const errBody = await res.text();
      lastErr = new LlmError(`Gemini ${model} ${res.status}: ${errBody.slice(0, 400)}`, res.status);
      if (res.status === 429 && attempt === 0) {
        const m = errBody.match(/retry in (\d+(?:\.\d+)?)s/i);
        const wait = Math.min(4000, m ? Math.ceil(Number(m[1]) * 1000) : 1500);
        await new Promise((r) => setTimeout(r, wait));
        continue;
      }
      break;
    }
  }
  throw lastErr ?? new LlmError("Gemini call failed");
}

function extractJson(raw: string): any {
  const trimmed = raw.trim();
  const start = trimmed.indexOf("{");
  const end = trimmed.lastIndexOf("}");
  if (start < 0 || end < 0) throw new LlmError(`non-JSON: ${trimmed.slice(0, 200)}`);
  return JSON.parse(trimmed.slice(start, end + 1));
}

// --- admin parser ----------------------------------------------------

export async function parseAdminAction(opts: {
  text: string;
  todayIso: string;
  knownFamilies: Array<{ family_name: string; location_label: string | null }>;
}): Promise<AdminAction> {
  const raw = await generate({
    system: adminActionPrompt.system,
    user: adminActionPrompt.user(opts),
    config: { temperature: 0, maxOutputTokens: 250, responseMimeType: "application/json" },
  });
  let obj: any;
  try { obj = extractJson(raw); } catch { return { kind: "none" }; }
  const kind = (obj.kind ?? "none").toString();
  switch (kind) {
    case "list_queue":
      return { kind, limit: typeof obj.limit === "number" ? obj.limit : undefined };
    case "family_detail":
      return { kind, family_hint: str(obj.family_hint) };
    case "add_admin":
      return { kind, phone: str(obj.phone), name: optStr(obj.name) };
    case "assign_family":
      return { kind, family_hint: str(obj.family_hint), phone: str(obj.phone) };
    case "impact_stats":
    case "list_admins":
    case "help":
    case "reset_demo":
      return { kind } as AdminAction;
    default:
      return { kind: "none" };
  }
}

// --- interview analysis ----------------------------------------------

export async function analyzeInterview(transcript: string): Promise<InterviewAnalysis> {
  const raw = await generate({
    system: interviewAnalysisPrompt.system,
    user: interviewAnalysisPrompt.user(transcript),
    config: {
      temperature: 0.2, maxOutputTokens: 600,
      responseMimeType: "application/json",
    },
  });
  const obj = extractJson(raw);
  return {
    satisfaction_score: clamp(Number(obj.satisfaction_score ?? 3), 1, 5),
    summary: str(obj.summary).slice(0, 600),
    themes: arr(obj.themes).slice(0, 6),
    complaints: arr(obj.complaints).slice(0, 5),
    family_hint: optStr(obj.family_hint),
  };
}

function str(v: any): string { return (typeof v === "string" ? v : "").trim(); }
function optStr(v: any): string | undefined { const s = str(v); return s ? s : undefined; }
function arr(v: any): string[] {
  if (!Array.isArray(v)) return [];
  return v.map((x: any) => String(x).trim()).filter(Boolean);
}
function clamp(n: number, lo: number, hi: number) { return Math.max(lo, Math.min(hi, Math.round(n))); }

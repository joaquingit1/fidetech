// Tiny keyword retriever over kb_articles. Good enough for the demo; swap for
// pgvector + embeddings in production.
import { db } from "./db.ts";
import type { KbDoc } from "./prompts.ts";

const STOPWORDS = new Set([
  "que", "qué", "como", "cómo", "cuando", "cuándo", "donde", "dónde", "para",
  "los", "las", "una", "uno", "del", "con", "por", "más", "mas", "muy", "esta",
  "este", "esto", "soy", "estoy", "ser", "estar", "hay", "haber", "tengo",
  "necesito", "puedo", "podes", "podés", "podemos", "ustedes", "voluntarios",
  "obra", "obras", "techo", "ngo", "ong",
]);

function tokenize(text: string): string[] {
  return text
    .toLowerCase()
    .normalize("NFD").replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9áéíóúñ\s]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length > 2 && !STOPWORDS.has(t));
}

export async function retrieveTopKb(opts: { orgId: string; query: string; k?: number }): Promise<KbDoc[]> {
  const { data, error } = await db()
    .from("kb_articles")
    .select("id, question, answer, tags")
    .eq("org_id", opts.orgId);
  if (error) throw error;
  if (!data || data.length === 0) return [];

  const qTokens = tokenize(opts.query);
  const scored = data.map((row) => {
    const docTokens = tokenize(`${row.question} ${row.answer} ${(row.tags ?? []).join(" ")}`);
    const docSet = new Set(docTokens);
    let score = 0;
    for (const t of qTokens) if (docSet.has(t)) score += 1;
    // small boost for tag hits
    for (const tag of row.tags ?? []) if (qTokens.includes(tag.toLowerCase())) score += 0.5;
    return { row, score };
  });
  scored.sort((a, b) => b.score - a.score);
  return scored.slice(0, opts.k ?? 3).filter((s) => s.score > 0).map((s) => s.row as KbDoc);
}

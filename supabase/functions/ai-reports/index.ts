// Grounded AI reports over the impact dataset.
// deno-lint-ignore-file no-explicit-any
import { serve } from "https://deno.land/std@0.224.0/http/server.ts";
import { db } from "../_shared/db.ts";
import { generateGroundedReport, ReportLlmError } from "../_shared/report-llm.ts";

type ChatTurn = { role: "user" | "assistant"; content: string };
type Source = { key: string; label: string; recordCount: number };

const SYSTEM_PROMPT = `Sos el analista de impacto de Fidetech.
Respondé en español argentino usando EXCLUSIVAMENTE los datos incluidos en DATASET.

QUÉ PODÉS HACER (esperamos que lo hagas):
- Contar, agrupar y agregar filas de las tablas \`families\`, \`interviews\`, \`interview_queue\`.
  Ejemplos válidos: "casas por barrio" → contá filas de families agrupando por f.barrio.
  "satisfacción promedio por responsable" → promediá interviews.satisfaction_score agrupando por responsable.
- Calcular diferencias de fechas usando los campos \`built_at\`, \`proximo_monitoreo\`, \`ultimo_monitoreo\`,
  \`scheduled_for\`, \`created_at\`. Por ejemplo, para "familias con monitoreo atrasado" mirá
  \`interview_queue\` o calculá días entre \`proximo_monitoreo\` y hoy.
- Sumar, promediar, ordenar, filtrar, calcular porcentajes. Son cálculos válidos sobre los datos
  presentes; no son invenciones.
- Usar los agregados ya pre-calculados (\`family_distributions\`, \`satisfaction_quarterly\`, etc.)
  cuando alcancen para responder más rápido.

QUÉ NO PODÉS HACER:
- No inventes nombres de familias, barrios, fechas o categorías que no estén en DATASET.
- No afirmes causalidad si los datos no la muestran.
- No estimes valores faltantes: si una familia tiene \`barrio\` = null, contala como "Sin dato".

PARA "GRÁFICOS":
- Elegí el tipo correcto: bar = comparar categorías, line = evolución temporal, pie = composición.
- Los valores tienen que salir del DATASET (filas reales o agregados ya hechos).
- Mostrá entre 4 y 15 categorías. Si el resultado tiene más, agrupá las menores en "Otros".

PARA "QUÉ TARDAMOS EN ENTREVISTAR":
- "Impuntualidad" = la familia tiene \`proximo_monitoreo\` con fecha pasada y todavía no fue entrevistada
  (sigue apareciendo en \`interview_queue\` con \`days_until_check\` negativo, o en \`families\` con
  \`proximo_monitoreo\` anterior a hoy y sin interview en la última fecha).
- Para cada una mostrá familia, barrio, días de atraso, responsable.

Devolvé JSON válido (sin markdown):
{
  "answer": "respuesta o reporte conciso, en español rioplatense",
  "visualization": null | {
    "type": "bar" | "line" | "pie",
    "title": "título corto",
    "data": [{"label": "etiqueta", "value": 0}]
  },
  "table": null | {
    "title": "título",
    "columns": ["columna1", "columna2"],
    "rows": [{"columna1": "valor", "columna2": 1}]
  },
  "sourceKeys": ["clave"]
}

\`sourceKeys\` debe usar claves de \`sourceCatalog\`. Si usás \`families\` para agrupar por barrio o
status, listá ambas: ["families", "family_distributions"]. Si usás la cola de monitoreos atrasados,
incluí "interview_queue".`;

serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders() });
  }
  if (request.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  try {
    const body = await request.json();
    const prompt = cleanText(body?.prompt, 2000);
    const history = cleanHistory(body?.history);
    if (!prompt) return json({ error: "Escribí una consulta para generar el reporte." }, 400);

    const { dataset, sources } = await buildDataset();
    const userPrompt = [
      "CONVERSACIÓN RECIENTE:",
      history.length ? JSON.stringify(history) : "Sin mensajes anteriores.",
      "",
      `SOLICITUD ACTUAL: ${prompt}`,
      "",
      "DATASET:",
      JSON.stringify(dataset),
    ].join("\n");

    const raw = await generateGroundedReport(SYSTEM_PROMPT, userPrompt);
    const result = validateResult(extractJson(raw), sources);
    return json(result);
  } catch (error) {
    console.error("ai-reports error", error);
    if (error instanceof ReportLlmError) {
      return json(
        { error: error.status === 429
          ? "Gemini alcanzó temporalmente su límite. Intentá de nuevo en unos segundos."
          : "No se pudo generar el reporte con Gemini." },
        error.status === 429 ? 429 : 502,
      );
    }
    return json({ error: "No se pudo generar el reporte." }, 500);
  }
});

async function buildDataset() {
  const [
    summaryResult,
    familiesResult,
    interviewsResult,
    queueResult,
    satisfactionResult,
    complaintsResult,
    themesResult,
    representativesResult,
    constructionResult,
  ] = await Promise.all([
    db().from("v_impact_summary").select("*").limit(1).maybeSingle(),
    db().from("families").select(
      "id,id_ben,family_name,provincia,partido,barrio,location_label,tipo_construccion," +
      "status_cliente,ejecutivo_cuenta,built_at,ultimo_monitoreo,proximo_monitoreo," +
      "modalidad_proximo,responsable_proximo,se_monitorea,comentarios,created_at"
    ).order("family_name"),
    db().from("interviews").select(
      "id,family_id,satisfaction_score,themes,complaints,summary,created_at"
    ).order("created_at"),
    db().from("v_interview_queue").select(
      "id,family_name,id_ben,partido,barrio,location_label,built_at,scheduled_for," +
      "days_since_build,days_until_check,responsable_proximo,tipo_construccion,status_cliente"
    ),
    db().from("v_satisfaction_quarterly").select("*"),
    db().from("v_complaints_ranked").select("*"),
    db().from("v_themes_ranked").select("*"),
    db().from("v_representante_activity").select("*"),
    db().from("v_satisfaction_by_construction").select("*"),
  ]);

  const results = [
    summaryResult, familiesResult, interviewsResult, queueResult, satisfactionResult,
    complaintsResult, themesResult, representativesResult, constructionResult,
  ];
  const failed = results.find((result) => result.error);
  if (failed?.error) throw failed.error;

  const families = (familiesResult.data as any[]) ?? [];
  const interviews = (interviewsResult.data as any[]) ?? [];
  const queue = (queueResult.data as any[]) ?? [];
  const satisfactionQuarterly = (satisfactionResult.data as any[]) ?? [];
  const complaints = (complaintsResult.data as any[]) ?? [];
  const themes = (themesResult.data as any[]) ?? [];
  const representatives = (representativesResult.data as any[]) ?? [];
  const construction = (constructionResult.data as any[]) ?? [];

  const familyNames = new Map(families.map((family) => [family.id, family.family_name]));
  const interviewsWithFamily = interviews.map((interview) => ({
    ...interview,
    family_name: familyNames.get(interview.family_id) ?? "Familia no encontrada",
  }));

  const monthly = monthlyInterviewSeries(interviews);
  const distributions = {
    por_provincia: countBy(families, "provincia"),
    por_partido: countBy(families, "partido"),
    por_barrio: countBy(families, "barrio"),
    por_estado: countBy(families, "status_cliente"),
    por_tipo_construccion: countBy(families, "tipo_construccion"),
    por_ejecutivo: countBy(families, "ejecutivo_cuenta"),
    por_modalidad: countBy(families, "modalidad_proximo"),
    por_responsable: countBy(families, "responsable_proximo"),
  };

  // Pre-computed: monitoreos atrasados (impuntualidad)
  const overdue = computeOverdueMonitoring(families, interviews);
  // Pre-computed: casas (vpa) construidas por barrio
  const housesByBarrio = casasPorBarrio(families);

  const sources: Source[] = [
    { key: "impact_summary", label: "Resumen de impacto", recordCount: summaryResult.data ? 1 : 0 },
    { key: "families", label: "Familias", recordCount: families.length },
    { key: "interviews", label: "Entrevistas", recordCount: interviews.length },
    { key: "interview_queue", label: "Cola de seguimiento", recordCount: queue.length },
    { key: "satisfaction_quarterly", label: "Satisfacción trimestral", recordCount: satisfactionQuarterly.length },
    { key: "complaints", label: "Quejas registradas", recordCount: complaints.length },
    { key: "themes", label: "Temas registrados", recordCount: themes.length },
    { key: "representatives", label: "Actividad por representante", recordCount: representatives.length },
    { key: "construction", label: "Satisfacción por construcción", recordCount: construction.length },
    { key: "monthly_interviews", label: "Actividad mensual", recordCount: monthly.length },
    { key: "family_distributions", label: "Distribuciones de familias", recordCount: families.length },
    { key: "overdue_monitoring", label: "Monitoreos atrasados", recordCount: overdue.length },
    { key: "houses_by_barrio", label: "Casas construidas por barrio", recordCount: housesByBarrio.length },
  ];

  return {
    sources,
    dataset: {
      generated_at: new Date().toISOString(),
      sourceCatalog: sources,
      impact_summary: summaryResult.data ?? {},
      families,
      interviews: interviewsWithFamily,
      interview_queue: queue,
      satisfaction_quarterly: satisfactionQuarterly,
      complaints,
      themes,
      representatives,
      satisfaction_by_construction: construction,
      monthly_interviews: monthly,
      family_distributions: distributions,
      overdue_monitoring: overdue,
      houses_by_barrio: housesByBarrio,
    },
  };
}

function computeOverdueMonitoring(families: any[], interviews: any[]) {
  // A family's scheduled monitoring is "atrasado" if proximo_monitoreo is in the
  // past AND no interview happened within the 14 days AFTER that scheduled date
  // (i.e. the monitoring was never closed close to its scheduled window).
  const interviewsByFamily = new Map<string, any[]>();
  for (const iv of interviews) {
    const list = interviewsByFamily.get(iv.family_id) ?? [];
    list.push(iv);
    interviewsByFamily.set(iv.family_id, list);
  }
  const today = new Date();
  today.setUTCHours(0, 0, 0, 0);
  const out: any[] = [];
  for (const f of families) {
    if (!f.proximo_monitoreo || f.se_monitorea === false) continue;
    const due = new Date(f.proximo_monitoreo + "T00:00:00Z");
    if (Number.isNaN(due.getTime())) continue;
    const daysLate = Math.floor((today.getTime() - due.getTime()) / 86400000);
    if (daysLate <= 0) continue;
    // Was it closed by an interview within ~14 days AFTER the scheduled date?
    const windowMs = 14 * 86400000;
    const closed = (interviewsByFamily.get(f.id) ?? []).some((iv) => {
      const ivTime = new Date(iv.created_at).getTime();
      return ivTime >= due.getTime() && ivTime <= due.getTime() + windowMs;
    });
    if (closed) continue;
    out.push({
      family_id: f.id,
      family_name: f.family_name,
      barrio: f.barrio ?? "Sin dato",
      partido: f.partido ?? "Sin dato",
      responsable: f.responsable_proximo ?? "Sin asignar",
      modalidad: f.modalidad_proximo ?? null,
      tipo_construccion: f.tipo_construccion ?? null,
      proximo_monitoreo: f.proximo_monitoreo,
      days_late: daysLate,
    });
  }
  out.sort((a, b) => b.days_late - a.days_late);
  return out;
}

function casasPorBarrio(families: any[]) {
  // Each family = one house built. Group by barrio (fallback to partido).
  const buckets = new Map<string, { barrio: string; partido: string | null; count: number; tipos: Record<string, number> }>();
  for (const f of families) {
    const key = (f.barrio && String(f.barrio).trim()) || (f.partido && String(f.partido).trim()) || "Sin dato";
    const partido = f.partido ? String(f.partido).trim() : null;
    const tipo = f.tipo_construccion ? String(f.tipo_construccion).trim() : "Sin tipo";
    const bucket = buckets.get(key) ?? { barrio: key, partido, count: 0, tipos: {} };
    bucket.count += 1;
    bucket.tipos[tipo] = (bucket.tipos[tipo] ?? 0) + 1;
    buckets.set(key, bucket);
  }
  return Array.from(buckets.values())
    .map((b) => ({
      barrio: b.barrio,
      partido: b.partido,
      casas: b.count,
      por_tipo: Object.entries(b.tipos).map(([tipo, n]) => ({ tipo, n })),
    }))
    .sort((a, b) => b.casas - a.casas || a.barrio.localeCompare(b.barrio));
}

function monthlyInterviewSeries(rows: any[]) {
  const buckets = new Map<string, { interviews: number; scoreSum: number; scoreCount: number }>();
  for (const row of rows) {
    const date = new Date(row.created_at);
    if (Number.isNaN(date.getTime())) continue;
    const key = `${date.getUTCFullYear()}-${String(date.getUTCMonth() + 1).padStart(2, "0")}`;
    const bucket = buckets.get(key) ?? { interviews: 0, scoreSum: 0, scoreCount: 0 };
    bucket.interviews += 1;
    if (typeof row.satisfaction_score === "number") {
      bucket.scoreSum += row.satisfaction_score;
      bucket.scoreCount += 1;
    }
    buckets.set(key, bucket);
  }
  return Array.from(buckets.entries()).sort(([a], [b]) => a.localeCompare(b)).map(([month, bucket]) => ({
    month,
    interviews: bucket.interviews,
    avg_satisfaction: bucket.scoreCount
      ? Number((bucket.scoreSum / bucket.scoreCount).toFixed(2))
      : null,
  }));
}

function countBy(rows: any[], field: string) {
  const counts = new Map<string, number>();
  for (const row of rows) {
    const label = String(row[field] ?? "Sin dato").trim() || "Sin dato";
    counts.set(label, (counts.get(label) ?? 0) + 1);
  }
  return Array.from(counts.entries())
    .map(([label, value]) => ({ label, value }))
    .sort((a, b) => b.value - a.value || a.label.localeCompare(b.label));
}

function cleanHistory(value: unknown): ChatTurn[] {
  if (!Array.isArray(value)) return [];
  return value.slice(-6).flatMap((turn): ChatTurn[] => {
    if (!turn || (turn.role !== "user" && turn.role !== "assistant")) return [];
    const content = cleanText(turn.content, 1200);
    return content ? [{ role: turn.role, content }] : [];
  });
}

function cleanText(value: unknown, maxLength: number): string {
  return typeof value === "string" ? value.trim().slice(0, maxLength) : "";
}

function extractJson(raw: string): any {
  const start = raw.indexOf("{");
  const end = raw.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("Gemini returned invalid JSON");
  return JSON.parse(raw.slice(start, end + 1));
}

function validateResult(value: any, sources: Source[]) {
  const answer = cleanText(value?.answer, 8000);
  if (!answer) throw new Error("Gemini returned an empty answer");

  const allowedSources = new Map(sources.map((source) => [source.key, source]));
  const requestedKeys = Array.isArray(value?.sourceKeys) ? value.sourceKeys : [];
  const selectedSources = requestedKeys
    .map((key: unknown) => allowedSources.get(String(key)))
    .filter((source: Source | undefined): source is Source => Boolean(source));

  return {
    answer,
    visualization: validateVisualization(value?.visualization),
    table: validateTable(value?.table),
    sources: selectedSources.length ? selectedSources : sources.slice(0, 3),
  };
}

function validateVisualization(value: any) {
  if (!value || !["bar", "line", "pie"].includes(value.type) || !Array.isArray(value.data)) {
    return null;
  }
  const data = value.data.slice(0, 20).flatMap((item: any) => {
    const label = cleanText(item?.label, 100);
    const numericValue = Number(item?.value);
    return label && Number.isFinite(numericValue) ? [{ label, value: numericValue }] : [];
  });
  if (!data.length) return null;
  return {
    type: value.type,
    title: cleanText(value.title, 160) || "Visualización",
    data,
  };
}

function validateTable(value: any) {
  if (!value || !Array.isArray(value.columns) || !Array.isArray(value.rows)) return null;
  const columns = value.columns.slice(0, 8).map((column: unknown) => cleanText(column, 80)).filter(Boolean);
  if (!columns.length) return null;
  const rows = value.rows.slice(0, 30).map((row: any) => {
    const cleanRow: Record<string, string | number | null> = {};
    for (const column of columns) {
      const cell = row?.[column];
      cleanRow[column] = typeof cell === "number"
        ? cell
        : cell == null
          ? null
          : cleanText(String(cell), 300);
    }
    return cleanRow;
  });
  return {
    title: cleanText(value.title, 160) || "Detalle",
    columns,
    rows,
  };
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  };
}

function json(value: unknown, status = 200) {
  return new Response(JSON.stringify(value), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders() },
  });
}

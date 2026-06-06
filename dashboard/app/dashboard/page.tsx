import Sidebar from "@/components/Sidebar";
import TopBar, { PageHeader, ActionPill, DatePill, Filter, Download } from "@/components/TopBar";
import MetricCards from "@/components/MetricCards";
import FamiliesCardList, { FamilyRow } from "@/components/FamiliesCardList";
import { supabaseService } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const revalidate = 0;

const STATUS_COLORS = {
  Vencido:        "#1F0F4A", // deep purple-black
  "Próximo":      "#FFFFFF", // white
  Agendado:       "#D4C4FF", // light purple
  "Sin agendar":  "#5733FF", // mid purple
} as const;

export default async function FamiliesPage() {
  const db = supabaseService();

  const [summary, families, interviewsRaw] = await Promise.all([
    db.from("v_impact_summary").select("*").limit(1).maybeSingle(),
    db.from("families")
      .select(
        "id, id_ben, family_name, contact_name, contact_phone, provincia, partido, barrio, " +
        "tipo_construccion, status_cliente, ejecutivo_cuenta, built_at, ultimo_monitoreo, " +
        "proximo_monitoreo, modalidad_proximo, responsable_proximo, se_monitorea, comentarios, location_label"
      )
      .order("proximo_monitoreo", { ascending: true, nullsFirst: false }),
    db.from("interviews")
      .select("created_at, satisfaction_score, family_id")
      .order("created_at", { ascending: true }),
  ]);

  const s = (summary.data as any) ?? {};
  const rows = ((families.data as any[]) ?? []) as FamilyRow[];
  const interviews = (interviewsRaw.data as any[]) ?? [];

  // --- Card 1: family status distribution from real proximo_monitoreo ---
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const buckets: Record<keyof typeof STATUS_COLORS, number> = {
    Vencido: 0, "Próximo": 0, Agendado: 0, "Sin agendar": 0,
  };
  for (const f of rows as any[]) {
    if (!f.proximo_monitoreo) { buckets["Sin agendar"]++; continue; }
    const d = new Date(f.proximo_monitoreo);
    const days = Math.floor((d.getTime() - today.getTime()) / 86400000);
    if (days < 0) buckets.Vencido++;
    else if (days <= 7) buckets["Próximo"]++;
    else buckets.Agendado++;
  }
  const slices = (Object.keys(buckets) as Array<keyof typeof STATUS_COLORS>).map((label) => ({
    label, value: buckets[label], color: STATUS_COLORS[label],
  }));

  // --- Card 2: monthly avg satisfaction series ---
  type Bucket = { sum: number; n: number };
  const sat_buckets = new Map<string, Bucket>();
  for (const iv of interviews) {
    if (iv.satisfaction_score == null) continue;
    const d = new Date(iv.created_at);
    const key = d.toLocaleDateString("es-AR", { month: "short" }).replace(".", "");
    const b = sat_buckets.get(key) ?? { sum: 0, n: 0 };
    b.sum += iv.satisfaction_score;
    b.n += 1;
    sat_buckets.set(key, b);
  }
  const sat_series = Array.from(sat_buckets.entries())
    .map(([month, b]) => ({ month, avg: +(b.sum / b.n).toFixed(2) }));

  // --- Card 4: interviews per month series ---
  const monthly_buckets = new Map<string, number>();
  for (const iv of interviews) {
    const d = new Date(iv.created_at);
    const key = d.toLocaleDateString("es-AR", { month: "short" }).replace(".", "");
    monthly_buckets.set(key, (monthly_buckets.get(key) ?? 0) + 1);
  }
  const monthly = Array.from(monthly_buckets.entries()).map(([month, n]) => ({ month, n }));

  // --- Card 3: next family in queue (real) ---
  const interviewedIds = new Set(interviews.map((iv) => iv.family_id));
  const queueRows = (rows as any[])
    .filter((r) => r.proximo_monitoreo && !interviewedIds.has(r.id))
    .sort((a, b) => (a.proximo_monitoreo ?? "").localeCompare(b.proximo_monitoreo ?? ""));
  const next = queueRows[0] ?? null;
  let next_family_days: number | null = null;
  if (next?.proximo_monitoreo) {
    const d = new Date(next.proximo_monitoreo);
    next_family_days = Math.floor((d.getTime() - today.getTime()) / 86400000);
  }

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <TopBar />
        <div className="px-8 py-6 space-y-6">
          <PageHeader
            title="Familias"
            subtitle="Listado completo de familias bajo seguimiento. Filtrá por urgencia o buscá por nombre, ID o responsable."
            actions={
              <>
                <DatePill />
                <ActionPill icon={<Filter size={13} />}>Filtros</ActionPill>
                <ActionPill icon={<Download size={13} />}>Exportar</ActionPill>
              </>
            }
          />

          <MetricCards
            total_families={s.total_families ?? rows.length}
            slices={slices}
            avg_satisfaction={Number(s.avg_satisfaction ?? 0)}
            sat_series={sat_series}
            total_interviews={s.total_interviews ?? interviews.length}
            this_month_interviews={s.interviews_this_month ?? 0}
            monthly={monthly}
            queue_size={s.queue_size ?? queueRows.length}
            next_family_name={next?.family_name ?? null}
            next_family_location={next?.partido ?? next?.barrio ?? next?.location_label ?? null}
            next_family_days={next_family_days}
          />

          <FamiliesCardList rows={rows} />

          <footer className="text-2xs text-ink-subtle pt-3 pb-6">
            Fidetech · datos en vivo desde Supabase
          </footer>
        </div>
      </main>
    </div>
  );
}

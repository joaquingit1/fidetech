import Sidebar from "@/components/Sidebar";
import TopBar, { PageHeader, ActionPill, DatePill, Filter, Download } from "@/components/TopBar";
import HeroCoverageCard, { MonthBar } from "@/components/HeroCoverageCard";
import DeltaCard from "@/components/DeltaCard";
import SatisfactionChart from "@/components/SatisfactionChart";
import WeeklyActivityChart from "@/components/WeeklyActivityChart";
import ComplaintsChart from "@/components/ComplaintsChart";
import ThemesChart from "@/components/ThemesChart";
import RepresentativesQuickGrid from "@/components/RepresentativesQuickGrid";
import ConstructionPanel from "@/components/ConstructionPanel";
import RecentInterviews from "@/components/RecentInterviews";
import { supabaseService } from "@/lib/supabase";

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function ReportesPage() {
  const db = supabaseService();

  const [summary, interviews, sat, complaints, themes, reps, byConstruction, messagesWeekly, interviewsAll] =
    await Promise.all([
      db.from("v_impact_summary").select("*").limit(1).maybeSingle(),
      db.from("interviews")
        .select("id, created_at, satisfaction_score, summary, themes, complaints, families:family_id(family_name, location_label)")
        .order("created_at", { ascending: false }).limit(8),
      db.from("v_satisfaction_quarterly").select("*"),
      db.from("v_complaints_ranked").select("*"),
      db.from("v_themes_ranked").select("*"),
      db.from("v_representante_activity").select("*"),
      db.from("v_satisfaction_by_construction").select("*"),
      db.from("messages").select("created_at").gte("created_at", new Date(Date.now() - 7 * 24 * 3600 * 1000).toISOString()),
      db.from("interviews").select("created_at, satisfaction_score").order("created_at"),
    ]);

  const s = (summary.data as any) ?? {};
  const interviewRows = (interviews.data as any[]) ?? [];
  const satRows = (sat.data as any[]) ?? [];
  const complaintRows = (complaints.data as any[]) ?? [];
  const themeRows = (themes.data as any[]) ?? [];
  const repRows = (reps.data as any[]) ?? [];
  const constructionRows = (byConstruction.data as any[]) ?? [];
  const weekly = bucketWeek((messagesWeekly.data as any[]) ?? []);
  const allInterviews = (interviewsAll.data as any[]) ?? [];

  // Monthly hero bars (last 6 months) + sparklines for delta cards
  const monthlyHero = buildMonthlyBars(allInterviews, 6);
  const sparkInterviews = monthlyHero.map((b) => ({ label: b.label, n: b.n }));
  // Monthly avg satisfaction series (last 6 months) for sat sparkline
  const monthSat = buildMonthlySatBars(allInterviews, 6);

  // Cobertura
  const coverage = s.total_families
    ? Math.round(((s.total_interviews ?? 0) / Math.max(1, s.total_families)) * 100)
    : 0;

  // Deltas: this month vs previous month
  const now = new Date();
  const thisMonthKey = `${now.getFullYear()}-${now.getMonth()}`;
  const prevMonth = new Date(now); prevMonth.setMonth(now.getMonth() - 1);
  const prevMonthKey = `${prevMonth.getFullYear()}-${prevMonth.getMonth()}`;
  const monthBuckets: Record<string, { n: number; sum: number; satN: number }> = {};
  for (const iv of allInterviews) {
    const d = new Date(iv.created_at);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const b = monthBuckets[key] ?? { n: 0, sum: 0, satN: 0 };
    b.n += 1;
    if (iv.satisfaction_score != null) { b.sum += iv.satisfaction_score; b.satN += 1; }
    monthBuckets[key] = b;
  }
  const thisM = monthBuckets[thisMonthKey] ?? { n: 0, sum: 0, satN: 0 };
  const prevM = monthBuckets[prevMonthKey] ?? { n: 0, sum: 0, satN: 0 };
  const interviewsDelta = prevM.n > 0 ? ((thisM.n - prevM.n) / prevM.n) * 100 : (thisM.n > 0 ? 100 : 0);
  const thisAvg = thisM.satN > 0 ? thisM.sum / thisM.satN : null;
  const prevAvg = prevM.satN > 0 ? prevM.sum / prevM.satN : null;
  const satDelta = thisAvg != null && prevAvg != null && prevAvg > 0
    ? ((thisAvg - prevAvg) / prevAvg) * 100
    : 0;

  return (
    <div className="min-h-screen flex">
      <Sidebar />
      <main className="flex-1 min-w-0">
        <TopBar />
        <div className="px-8 py-6 space-y-5">
          <PageHeader
            title="Reportes"
            subtitle="Satisfacción, temas y actividad de los seguimientos post-construcción."
            actions={
              <>
                <DatePill />
                <ActionPill icon={<Filter size={13} />}>Filtros</ActionPill>
                <ActionPill icon={<Download size={13} />}>Exportar</ActionPill>
              </>
            }
          />

          {/* Hero row — equal-height columns so DeltaCards fill the hero's height */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 lg:items-stretch">
            <div className="lg:col-span-2 flex">
              <HeroCoverageCard
                coveragePct={coverage}
                totalFamilies={s.total_families ?? 0}
                totalInterviews={s.total_interviews ?? 0}
                monthly={monthlyHero}
              />
            </div>
            <div className="lg:col-span-1 flex flex-col gap-4">
              <div className="flex-1 flex">
                <DeltaCard
                  label="Satisfacción promedio"
                  value={Number(s.avg_satisfaction ?? 0)}
                  decimals={1}
                  unit="/ 5"
                  delta={{ value: +(satDelta).toFixed(1) }}
                  intent={satDelta >= 0 ? "positive" : "negative"}
                  sparkline={monthSat}
                />
              </div>
              <div className="flex-1 flex">
                <DeltaCard
                  label="Entrevistas este mes"
                  value={s.interviews_this_month ?? 0}
                  delta={{ value: +(interviewsDelta).toFixed(1) }}
                  intent={interviewsDelta >= 0 ? "positive" : "negative"}
                  sparkline={sparkInterviews}
                />
              </div>
            </div>
          </div>

          {/* Charts row */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
            <div className="lg:col-span-2">
              <SatisfactionChart data={satRows} />
            </div>
            <div className="lg:col-span-1">
              <WeeklyActivityChart items={weekly} />
            </div>
          </div>

          {/* Themes + Complaints */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <ThemesChart data={themeRows} />
            <ComplaintsChart data={complaintRows} />
          </div>

          {/* Team grid + Construction breakdown */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
            <RepresentativesQuickGrid items={repRows} />
            <ConstructionPanel items={constructionRows} />
          </div>

          {/* Recent interviews — full width */}
          <RecentInterviews items={interviewRows} />

          <footer className="text-2xs text-ink-subtle pt-3 pb-6">
            Fidetech · datos en vivo desde Supabase
          </footer>
        </div>
      </main>
    </div>
  );
}

function bucketWeek(rows: { created_at: string }[]): { day: string; n: number; isToday?: boolean }[] {
  const labels = ["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"];
  const counts = [0,0,0,0,0,0,0];
  for (const r of rows) {
    const d = new Date(r.created_at);
    const idx = (d.getDay() + 6) % 7;
    counts[idx] += 1;
  }
  const today = new Date();
  const todayIdx = (today.getDay() + 6) % 7;
  return labels.map((d, i) => ({ day: d, n: counts[i], isToday: i === todayIdx }));
}

function buildMonthlyBars(rows: { created_at: string }[], n: number): MonthBar[] {
  const out: MonthBar[] = [];
  const counts = new Map<string, number>();
  for (const r of rows) {
    const d = new Date(r.created_at);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setMonth(now.getMonth() - i);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const label = d.toLocaleDateString("es-AR", { month: "short" }).replace(".", "");
    const cap = label.charAt(0).toUpperCase() + label.slice(1);
    out.push({ label: cap, n: counts.get(key) ?? 0 });
  }
  return out;
}

function buildMonthlySatBars(rows: { created_at: string; satisfaction_score: number | null }[], n: number): { label: string; n: number }[] {
  const sums = new Map<string, { sum: number; n: number }>();
  for (const r of rows) {
    if (r.satisfaction_score == null) continue;
    const d = new Date(r.created_at);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const b = sums.get(key) ?? { sum: 0, n: 0 };
    b.sum += r.satisfaction_score; b.n += 1;
    sums.set(key, b);
  }
  const out: { label: string; n: number }[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setMonth(now.getMonth() - i);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    const label = d.toLocaleDateString("es-AR", { month: "short" }).replace(".", "");
    const cap = label.charAt(0).toUpperCase() + label.slice(1);
    const b = sums.get(key);
    out.push({ label: cap, n: b ? +(b.sum / b.n).toFixed(1) : 0 });
  }
  return out;
}

import KpiPurple, { StatusSlice } from "./KpiPurple";
import KpiLime, { SatPoint } from "./KpiLime";
import KpiNeutral from "./KpiNeutral";
import KpiDark, { MonthPoint } from "./KpiDark";

export default function MetricCards({
  total_families,
  slices,
  avg_satisfaction,
  sat_series,
  total_interviews,
  this_month_interviews,
  monthly,
  queue_size,
  next_family_name,
  next_family_location,
  next_family_days,
}: {
  total_families: number;
  slices: StatusSlice[];
  avg_satisfaction: number;
  sat_series: SatPoint[];
  total_interviews: number;
  this_month_interviews: number;
  monthly: MonthPoint[];
  queue_size: number;
  next_family_name: string | null;
  next_family_location: string | null;
  next_family_days: number | null;
}) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
      <KpiPurple total={total_families} slices={slices} />
      <KpiLime avgSatisfaction={avg_satisfaction} series={sat_series} total={total_interviews} />
      <KpiNeutral
        queueSize={queue_size}
        nextFamilyName={next_family_name}
        nextFamilyLocation={next_family_location}
        daysUntilNext={next_family_days}
      />
      <KpiDark total={total_interviews} thisMonth={this_month_interviews} series={monthly} />
    </div>
  );
}

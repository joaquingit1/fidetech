"use client";
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Cell } from "recharts";
import CountUp from "./CountUp";

export type MonthPoint = { month: string; n: number };

export default function KpiDark({
  total,
  thisMonth,
  series,
}: {
  total: number;
  thisMonth: number;
  series: MonthPoint[];
}) {
  const data = padTo(series, 6);
  const max = data.reduce((m, d) => Math.max(m, d.n), 0);
  const lastIdx = data.length - 1;

  return (
    <div className="anim-fade-up delay-3 card-hover relative h-full bg-[#171717] text-white rounded-[26px] p-6 overflow-hidden">
      <div className="absolute -top-20 -left-12 w-48 h-48 bg-[#D4FF00]/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative">
        <div className="text-[22px] font-semibold leading-tight">Entrevistas</div>
        <div className="text-xs text-white/55 mt-0.5">Acumulado por mes</div>

        <div className="mt-3 flex items-baseline gap-3">
          <div className="text-[40px] font-bold leading-none">
            <CountUp to={total} />
          </div>
          <div className="text-sm text-white/55">total</div>
          {thisMonth > 0 && (
            <div className="ml-auto text-2xs font-semibold bg-[#D4FF00] text-[#0F1F0F] px-2 py-0.5 rounded-full">
              +{thisMonth} este mes
            </div>
          )}
        </div>

        <div className="mt-4 h-[120px] -mx-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 16, right: 4, bottom: 0, left: 0 }} barCategoryGap={16}>
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#FFFFFF", opacity: 0.55 }} dy={4} />
              <YAxis hide />
              <Tooltip
                cursor={{ fill: "rgba(212, 255, 0, 0.08)" }}
                formatter={(v: any) => [v + " entrevistas", "Total"]}
                contentStyle={{ background: "#0F1F0F", color: "#D4FF00", borderRadius: 8, border: "1px solid #D4FF00", fontSize: 12 }}
                itemStyle={{ color: "#D4FF00" }}
                labelStyle={{ color: "#D4FF00" }}
              />
              <Bar dataKey="n" radius={[6, 6, 0, 0]} maxBarSize={24} isAnimationActive animationDuration={900}>
                {data.map((d, i) => (
                  <Cell key={i} fill={
                    i === lastIdx ? "#D4FF00" : d.n === max && max > 0 ? "#D4FF00" : "#2F2F2F"
                  } />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function padTo(arr: MonthPoint[], n: number): MonthPoint[] {
  const months: MonthPoint[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setMonth(d.getMonth() - i);
    const key = d.toLocaleDateString("es-AR", { month: "short" }).replace(".", "");
    const found = arr.find((p) => p.month.toLowerCase().startsWith(key.toLowerCase().slice(0, 3)));
    months.push(found ?? { month: key, n: 0 });
  }
  return months;
}

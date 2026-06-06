"use client";
import { ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip } from "recharts";
import CountUp from "./CountUp";

export type SatPoint = { month: string; avg: number };

export default function KpiLime({
  avgSatisfaction,
  series,
  total,
}: {
  avgSatisfaction: number;
  series: SatPoint[];
  total: number;
}) {
  const points = series.length >= 2 ? series : padTo(series, 6);
  const last = points[points.length - 1]?.avg ?? 0;
  const prev = points[points.length - 2]?.avg ?? 0;
  const delta = +(last - prev).toFixed(1);
  return (
    <div className="anim-fade-up delay-1 card-hover relative h-full bg-[#D4FF00] text-[#0F1F0F] rounded-[26px] p-6 overflow-hidden">
      <div className="absolute -top-20 -right-12 w-48 h-48 bg-black/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative">
        <div className="text-[22px] font-semibold leading-tight">Satisfacción</div>
        <div className="text-xs text-black/60 mt-0.5">Promedio histórico (1-5)</div>

        <div className="mt-3 flex items-baseline gap-2">
          <div className="text-[40px] font-bold leading-none">
            <CountUp to={avgSatisfaction} decimals={1} />
          </div>
          <div className="text-sm text-black/60 font-medium">/ 5</div>
          {delta !== 0 && (
            <div className={"ml-auto text-2xs font-semibold inline-flex items-center gap-1 px-2 py-0.5 rounded-full " +
              (delta > 0 ? "bg-black/85 text-[#D4FF00]" : "bg-black/15 text-black/70")
            }>
              <svg width="10" height="10" viewBox="0 0 10 10" className={delta < 0 ? "rotate-180" : ""}>
                <path d="M5 2 L8 7 H2 Z" fill="currentColor" />
              </svg>
              {Math.abs(delta).toFixed(1)} pts
            </div>
          )}
        </div>
        <div className="text-2xs text-black/60 mt-1">
          {total} entrevista{total === 1 ? "" : "s"} analizadas
        </div>

        <div className="mt-4 h-[110px] -mx-2">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={points} margin={{ top: 4, right: 4, bottom: 0, left: 0 }}>
              <defs>
                <linearGradient id="limefill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#0F1F0F" stopOpacity={0.35} />
                  <stop offset="100%" stopColor="#0F1F0F" stopOpacity={0.04} />
                </linearGradient>
              </defs>
              <XAxis dataKey="month" tickLine={false} axisLine={false} tick={{ fontSize: 10, fill: "#0F1F0F", opacity: 0.55 }} dy={4} />
              <YAxis hide domain={[0, 5]} />
              <Tooltip
                cursor={{ stroke: "#0F1F0F", strokeOpacity: 0.15 }}
                formatter={(v: any) => [Number(v).toFixed(2) + " / 5", "Satisfacción"]}
                contentStyle={{ background: "#0F1F0F", color: "#D4FF00", borderRadius: 8, border: "none", fontSize: 12 }}
                itemStyle={{ color: "#D4FF00" }}
                labelStyle={{ color: "#D4FF00" }}
              />
              <Area
                type="monotone"
                dataKey="avg"
                stroke="#0F1F0F"
                strokeWidth={2.5}
                fill="url(#limefill)"
                isAnimationActive
                animationDuration={1200}
                dot={{ r: 3, fill: "#0F1F0F", strokeWidth: 0 }}
                activeDot={{ r: 5, fill: "#0F1F0F" }}
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}

function padTo(arr: SatPoint[], n: number): SatPoint[] {
  if (arr.length >= n) return arr;
  const out: SatPoint[] = [];
  const now = new Date();
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(now);
    d.setMonth(d.getMonth() - i);
    const month = d.toLocaleDateString("es-AR", { month: "short" }).replace(".", "");
    const found = arr.find((p) => p.month.toLowerCase().startsWith(month.toLowerCase().slice(0, 3)));
    out.push(found ?? { month, avg: 0 });
  }
  return out;
}

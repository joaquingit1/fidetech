"use client";
import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from "recharts";
import CountUp from "./CountUp";

export type StatusSlice = { label: string; value: number; color: string };

export default function KpiPurple({
  total, slices,
}: {
  total: number;
  slices: StatusSlice[];
}) {
  const data = slices.filter((s) => s.value > 0);
  const hasData = data.length > 0;
  return (
    <div className="anim-fade-up delay-0 card-hover relative h-full bg-[#9B7BFF] text-white rounded-[26px] p-6 overflow-hidden">
      {/* Decorative blur orbs */}
      <div className="absolute -top-16 -right-16 w-48 h-48 bg-white/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-12 -left-12 w-40 h-40 bg-black/10 rounded-full blur-3xl pointer-events-none" />

      <div className="relative">
        <div className="text-[22px] font-semibold leading-tight">Familias</div>
        <div className="text-xs text-white/70 mt-0.5">Distribución por estado del monitoreo</div>

        <div className="mt-5 flex items-center gap-5">
          {/* Donut */}
          <div className="relative w-[140px] h-[140px] shrink-0">
            {hasData ? (
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={data}
                    dataKey="value"
                    nameKey="label"
                    innerRadius={42}
                    outerRadius={68}
                    paddingAngle={2}
                    strokeWidth={0}
                    startAngle={90}
                    endAngle={-270}
                    isAnimationActive
                    animationDuration={1100}
                  >
                    {data.map((s, i) => (
                      <Cell key={i} fill={s.color} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(v: any, name: any) => [v + " familias", name]}
                    contentStyle={{
                      background: "rgba(20, 10, 50, 0.95)", color: "white",
                      borderRadius: 8, border: "none", fontSize: 12,
                    }}
                    itemStyle={{ color: "white" }}
                    labelStyle={{ color: "white" }}
                  />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="w-full h-full rounded-full border-[16px] border-white/20" />
            )}
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <div className="text-center">
                <div className="text-[26px] font-bold leading-none">
                  <CountUp to={total} />
                </div>
                <div className="text-2xs text-white/70 mt-0.5">familias</div>
              </div>
            </div>
          </div>

          {/* Legend with percentages */}
          <div className="flex-1 min-w-0 space-y-1.5">
            {slices.map((s) => {
              const pct = total > 0 ? Math.round((s.value / total) * 100) : 0;
              return (
                <div key={s.label} className="flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: s.color }} />
                  <span className="flex-1 text-white/80 truncate">{s.label}</span>
                  <span className="font-semibold tabular-nums">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

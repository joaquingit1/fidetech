"use client";
import { BarChart, Bar, ResponsiveContainer, Cell, Tooltip, XAxis } from "recharts";

type Datum = { day: string; n: number; isToday?: boolean };

const PRIMARY = "#0E3D2E";
const MUTED = "#E7F2EC";

function MiniTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-lg border border-line shadow-md px-2.5 py-1.5 text-xs">
      <div className="text-2xs uppercase tracking-wider text-ink-subtle font-semibold">{payload[0].payload.day}</div>
      <div className="text-ink font-semibold tabular-nums">{payload[0].value} mensajes</div>
    </div>
  );
}

export default function WeeklyActivityChart({ items }: { items: Datum[] }) {
  const data = items.length >= 7 ? items.slice(-7) : padWeek(items);
  const highlightIdx = data.findIndex((d) => d.isToday);
  const total = data.reduce((s, d) => s + d.n, 0);
  const todayN = data[highlightIdx]?.n ?? 0;
  const prevDayN = data[Math.max(0, highlightIdx - 1)]?.n ?? 0;
  const deltaPct = prevDayN > 0 ? +(((todayN - prevDayN) / prevDayN) * 100).toFixed(1) : 0;
  const positive = deltaPct >= 0;

  return (
    <div className="bg-surface border border-line rounded-[24px] p-6 anim-fade-up card-hover">
      <div className="flex items-start justify-between">
        <div>
          <div className="text-sm text-ink-muted">Actividad semanal</div>
          <div className="mt-2 text-[28px] font-bold leading-none text-ink tracking-tight">
            {total}<span className="text-ink-subtle text-base font-medium ml-1">mensajes</span>
          </div>
          {prevDayN > 0 && (
            <div className={"mt-1.5 text-xs font-medium " + (positive ? "text-emerald-600" : "text-rose-500")}>
              {positive ? "+" : ""}{Math.abs(deltaPct).toFixed(1)}% vs ayer
            </div>
          )}
        </div>
      </div>

      <div className="h-[150px] mt-4 -mx-2">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} barCategoryGap={14} margin={{ top: 8, right: 8, bottom: 0, left: 0 }}>
            <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} dy={6} />
            <Tooltip
              content={<MiniTooltip />}
              cursor={{ fill: "rgba(14, 61, 46, 0.06)" }}
            />
            <Bar dataKey="n" radius={[8, 8, 0, 0]} maxBarSize={22} isAnimationActive animationDuration={900}>
              {data.map((_, i) => (
                <Cell key={i} fill={i === highlightIdx ? PRIMARY : MUTED} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>

      <a href="#" className="block mt-3 text-xs text-ink-muted hover:text-ink transition">
        Ver detalles ›
      </a>
    </div>
  );
}

function padWeek(items: Datum[]): Datum[] {
  const days = ["Lun","Mar","Mié","Jue","Vie","Sáb","Dom"];
  const today = new Date();
  const todayIdx = (today.getDay() + 6) % 7;
  const byDay = new Map(items.map((d) => [d.day, d]));
  return days.map((d, i) => byDay.get(d) ?? { day: d, n: 0, isToday: i === todayIdx });
}

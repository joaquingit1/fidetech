"use client";
import {
  ComposedChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer,
  CartesianGrid,
} from "recharts";

type Datum = { quarter: string; avg_score: number; n: number };

const PRIMARY = "#0E3D2E";  // forest — satisfaction
const SECONDARY = "#94A3B8"; // slate-400 — volume

function CustomTooltip({ active, payload, label }: any) {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-white rounded-xl border border-line shadow-xl px-3.5 py-2.5 min-w-[170px]">
      <div className="text-2xs uppercase tracking-wider text-ink-subtle mb-1.5 font-semibold">{label}</div>
      {payload.map((p: any, i: number) => (
        <div key={i} className="flex items-center justify-between gap-4 text-xs py-0.5">
          <span className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full shrink-0" style={{ background: p.color }} />
            <span className="text-ink-muted">{p.name}</span>
          </span>
          <span className="text-ink font-semibold tabular-nums">
            {typeof p.value === "number" && p.dataKey === "avg_score"
              ? p.value.toFixed(2)
              : p.value}
          </span>
        </div>
      ))}
    </div>
  );
}

export default function SatisfactionChart({ data }: { data: Datum[] }) {
  const padded = padQuarters(data, 6);
  const last = padded[padded.length - 1];
  const prev = padded[padded.length - 2];
  const latest = last?.avg_score ?? 0;
  const delta = prev?.avg_score ? +(((latest - prev.avg_score) / prev.avg_score) * 100).toFixed(1) : 0;
  const total = padded.reduce((s, d) => s + (d.n || 0), 0);
  const positiveDelta = delta >= 0;

  return (
    <div className="bg-surface border border-line rounded-[24px] p-6 anim-fade-up card-hover">
      <div className="flex items-start justify-between flex-wrap gap-3 mb-5">
        <div>
          <div className="text-sm text-ink-muted">Tendencia de satisfacción</div>
          <div className="mt-2 flex items-baseline gap-3">
            <div className="text-[34px] font-bold leading-none tracking-tight text-ink">
              {latest > 0 ? latest.toFixed(2) : "—"}
              <span className="text-ink-subtle text-base font-medium ml-1">/ 5</span>
            </div>
            {prev?.avg_score > 0 && (
              <div className={"inline-flex items-center gap-1 text-xs font-medium px-2 py-0.5 rounded-md " +
                (positiveDelta ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600")}>
                <svg width="8" height="8" viewBox="0 0 8 8" className={positiveDelta ? "" : "rotate-180"}>
                  <path d="M4 1 L7 6 H1 Z" fill="currentColor" />
                </svg>
                {Math.abs(delta).toFixed(1)}%
              </div>
            )}
          </div>
          <div className="text-xs text-ink-subtle mt-1.5">{total} entrevistas analizadas en {padded.length} trimestres</div>
        </div>

        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-forest" />
              <span className="text-ink-muted">Satisfacción</span>
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-slate-400" />
              <span className="text-ink-muted">Volumen</span>
            </span>
          </div>
          <button className="text-xs font-medium bg-bg border border-line rounded-md px-3 py-1.5 text-ink hover:border-ink-muted transition inline-flex items-center gap-2">
            Este año
            <svg width="8" height="8" viewBox="0 0 8 8" className="text-ink-muted">
              <path d="M1 2.5L4 5.5L7 2.5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" fill="none"/>
            </svg>
          </button>
        </div>
      </div>

      <div className="h-[270px] -mx-1">
        <ResponsiveContainer width="100%" height="100%">
          <ComposedChart data={padded} margin={{ top: 8, right: 18, bottom: 0, left: 0 }}>
            <CartesianGrid strokeDasharray="3 3" stroke="#EEF0F5" vertical={false} />
            <XAxis dataKey="quarter" tickLine={false} axisLine={false} tick={{ fontSize: 11 }} dy={6} />
            <YAxis yAxisId="left" domain={[0, 5]} tickLine={false} axisLine={false}
                   tick={{ fontSize: 11 }} width={28} ticks={[1, 2, 3, 4, 5]} />
            <YAxis yAxisId="right" orientation="right" tickLine={false} axisLine={false}
                   tick={{ fontSize: 11 }} width={28} allowDecimals={false} />
            <Tooltip
              content={<CustomTooltip />}
              cursor={{ stroke: "#10172A", strokeWidth: 1, strokeDasharray: "4 4", strokeOpacity: 0.4 }}
            />
            <Line
              yAxisId="left"
              type="monotone"
              dataKey="avg_score"
              name="Satisfacción"
              stroke={PRIMARY}
              strokeWidth={2.5}
              dot={{ r: 4, fill: "#FFFFFF", strokeWidth: 2, stroke: PRIMARY }}
              activeDot={{ r: 6, fill: PRIMARY, strokeWidth: 2, stroke: "#FFFFFF" }}
              isAnimationActive
              animationDuration={1200}
            />
            <Line
              yAxisId="right"
              type="monotone"
              dataKey="n"
              name="Volumen"
              stroke={SECONDARY}
              strokeWidth={2}
              strokeDasharray="0"
              dot={{ r: 3, fill: "#FFFFFF", strokeWidth: 2, stroke: SECONDARY }}
              activeDot={{ r: 5, fill: SECONDARY, strokeWidth: 2, stroke: "#FFFFFF" }}
              isAnimationActive
              animationDuration={1400}
            />
          </ComposedChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function padQuarters(data: Datum[], min: number): Datum[] {
  if (data.length >= min) return data;
  const now = new Date();
  const out: Datum[] = [];
  const need = min - data.length;
  for (let i = need; i > 0; i--) {
    const d = new Date(now);
    d.setMonth(d.getMonth() - i * 3);
    const q = Math.floor(d.getMonth() / 3) + 1;
    out.push({ quarter: `${d.getFullYear()}-Q${q}`, avg_score: 0, n: 0 });
  }
  return [...out, ...data];
}

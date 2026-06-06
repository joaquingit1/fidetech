"use client";
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from "recharts";

type Datum = { complaint: string; n: number };

// Warm scale — distinct from themes
const PALETTE = ["#0E3D2E", "#F59E0B", "#EF4444", "#EAB308", "#A16207", "#94A3B8"];

export default function ComplaintsChart({ data }: { data: Datum[] }) {
  const top = data.slice(0, 6);
  const total = top.reduce((s, d) => s + d.n, 0);
  return (
    <div className="bg-surface border border-line rounded-[24px] p-6 anim-fade-up card-hover">
      <div className="mb-5">
        <div className="text-sm text-ink-muted mb-1">Quejas frecuentes</div>
        <div className="text-base font-semibold text-ink">Lo que falta resolver</div>
      </div>

      {top.length === 0 ? (
        <div className="py-12 text-center text-sm text-ink-subtle">Sin quejas registradas todavía.</div>
      ) : (
        <div className="flex items-center gap-5">
          <div className="w-[140px] h-[140px] shrink-0 relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={top} dataKey="n" nameKey="complaint"
                     innerRadius={42} outerRadius={64} paddingAngle={2} strokeWidth={0}>
                  {top.map((_, i) => (<Cell key={i} fill={PALETTE[i % PALETTE.length]} />))}
                </Pie>
                <Tooltip formatter={(v: any, name: any) => [v + " menciones", name]} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 grid place-items-center pointer-events-none">
              <div className="text-center">
                <div className="text-lg font-bold text-ink leading-none">{total}</div>
                <div className="text-2xs text-ink-subtle mt-0.5">total</div>
              </div>
            </div>
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            {top.map((c, i) => {
              const pct = total ? Math.round((c.n / total) * 100) : 0;
              return (
                <div key={i} className="flex items-center gap-2 text-xs">
                  <span className="w-2 h-2 rounded-full shrink-0" style={{ background: PALETTE[i % PALETTE.length] }} />
                  <span className="flex-1 truncate text-ink-muted">{c.complaint}</span>
                  <span className="text-ink font-medium tabular-nums">{pct}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

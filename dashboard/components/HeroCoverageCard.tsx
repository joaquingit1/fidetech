"use client";
import { Eye, TrendingUp } from "lucide-react";
import CountUp from "./CountUp";

export type MonthBar = { label: string; n: number };

export default function HeroCoverageCard({
  coveragePct,
  totalFamilies,
  totalInterviews,
  monthly,
}: {
  coveragePct: number;
  totalFamilies: number;
  totalInterviews: number;
  monthly: MonthBar[];
}) {
  const max = monthly.reduce((m, b) => Math.max(m, b.n), 0);

  return (
    <div className="anim-fade-up delay-0 card-hover relative bg-forest text-white rounded-[28px] p-7 overflow-hidden flex flex-col w-full">
      {/* soft glow */}
      <div className="absolute -top-24 -right-24 w-72 h-72 bg-lime-500/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-12 w-72 h-72 bg-white/5 rounded-full blur-3xl pointer-events-none" />

      <div className="relative flex items-start justify-between">
        <div>
          <div className="text-sm text-white/70">Cobertura de seguimiento</div>
          <div className="mt-3 text-[64px] font-bold leading-none tracking-tight">
            <CountUp to={coveragePct} />%
          </div>
          <div className="mt-3 text-xs text-white/60">
            <span className="font-medium text-white">{totalInterviews}</span> de <span className="font-medium text-white">{totalFamilies}</span> familias con al menos una entrevista
          </div>
        </div>
        <button className="w-9 h-9 rounded-full bg-white/10 grid place-items-center text-white/70 hover:bg-white/20 transition">
          <Eye size={14} strokeWidth={1.75} />
        </button>
      </div>

      <div className="relative mt-auto pt-7">
        <div className="text-2xs uppercase tracking-wider text-white/55 mb-2.5">Entrevistas por mes</div>
        <div className="grid grid-cols-6 gap-2">
          {monthly.map((b, i) => {
            const h = max > 0 ? Math.max(8, (b.n / max) * 36) : 8;
            return (
              <div key={i} className="bg-white/[0.07] rounded-full px-3 py-2 flex flex-col items-center gap-1.5 hover:bg-white/10 transition">
                <div className="w-full flex items-end justify-center h-9">
                  <div
                    className="w-3 rounded-full bg-lime-400"
                    style={{ height: h + "px", animation: "barGrow 0.7s cubic-bezier(0.22, 1, 0.36, 1) both", animationDelay: `${i * 60}ms` }}
                  />
                </div>
                <div className="text-2xs text-white/70 font-medium">{b.label}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

"use client";
import { ArrowUpRight, Clock } from "lucide-react";
import CountUp from "./CountUp";

export default function KpiNeutral({
  queueSize,
  nextFamilyName,
  nextFamilyLocation,
  daysUntilNext,
}: {
  queueSize: number;
  nextFamilyName: string | null;
  nextFamilyLocation: string | null;
  daysUntilNext: number | null;
}) {
  const overdue = daysUntilNext != null && daysUntilNext < 0;
  return (
    <div className="anim-fade-up delay-2 card-hover relative h-full bg-[#E8EAE3] text-[#0F1F0F] rounded-[26px] p-6 overflow-hidden">
      <div className="absolute top-5 right-5">
        <button className="w-9 h-9 rounded-full bg-white border border-black/5 grid place-items-center text-black/70 hover:bg-[#0F1F0F] hover:text-white transition">
          <ArrowUpRight size={16} strokeWidth={2} />
        </button>
      </div>

      <div className="text-[22px] font-semibold leading-tight">En cola</div>
      <div className="text-xs text-black/55 mt-0.5">Próximas a entrevistar</div>

      <div className="mt-5 text-[64px] font-bold leading-none tracking-tight">
        <CountUp to={queueSize} />
      </div>

      <div className="mt-5 pt-4 border-t border-black/10">
        <div className="text-2xs uppercase tracking-wider text-black/55 mb-1.5">Siguiente</div>
        {nextFamilyName ? (
          <>
            <div className="text-sm font-semibold text-[#0F1F0F] truncate">{nextFamilyName}</div>
            <div className="text-xs text-black/60 mt-0.5 truncate">{nextFamilyLocation ?? "—"}</div>
            {daysUntilNext != null && (
              <div className={"mt-2 inline-flex items-center gap-1.5 text-2xs font-medium px-2 py-1 rounded-full " +
                (overdue
                  ? "bg-rose-500/15 text-rose-700"
                  : daysUntilNext <= 7
                  ? "bg-amber-500/20 text-amber-800"
                  : "bg-emerald-500/15 text-emerald-700")
              }>
                <Clock size={10} strokeWidth={2.5} />
                {overdue
                  ? `Vencida hace ${-daysUntilNext} d`
                  : daysUntilNext === 0
                  ? "Hoy"
                  : `En ${daysUntilNext} d`}
              </div>
            )}
          </>
        ) : (
          <div className="text-xs text-black/55">Cola vacía 🎉</div>
        )}
      </div>
    </div>
  );
}

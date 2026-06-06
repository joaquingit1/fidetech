"use client";
import { TrendingUp, TrendingDown } from "lucide-react";
import { BarChart, Bar, ResponsiveContainer, Cell } from "recharts";
import CountUp from "./CountUp";

type Props = {
  label: string;
  value: number;
  decimals?: number;
  unit?: string;
  delta?: { value: number; suffix?: string };
  intent?: "positive" | "negative" | "neutral";
  sparkline?: Array<{ label: string; n: number }>;
};

export default function DeltaCard({
  label, value, decimals = 0, unit, delta, intent = "neutral", sparkline,
}: Props) {
  const positive = intent === "positive" || (intent === "neutral" && (delta?.value ?? 0) >= 0);
  const Icon = positive ? TrendingUp : TrendingDown;
  const ringBg = positive ? "bg-emerald-50 text-emerald-600" : "bg-rose-50 text-rose-500";
  const deltaText = positive ? "text-emerald-600" : "text-rose-500";

  return (
    <div className="anim-fade-up card-hover bg-surface border border-line rounded-[24px] p-5 flex flex-col w-full">
      <div className="flex items-start justify-between">
        <div className="text-sm text-ink-muted">{label}</div>
        <div className={"w-7 h-7 rounded-full grid place-items-center " + ringBg}>
          <Icon size={13} strokeWidth={2.25} />
        </div>
      </div>

      <div className="mt-2.5 text-[28px] font-bold leading-none tracking-tight text-ink">
        <CountUp to={value} decimals={decimals} />
        {unit ? <span className="text-base text-ink-subtle font-medium ml-1">{unit}</span> : null}
      </div>

      {delta && Number.isFinite(delta.value) && (
        <div className={"mt-1.5 text-xs font-medium " + deltaText}>
          {delta.value > 0 ? "+" : ""}{Number(delta.value).toFixed(1)}{delta.suffix ?? "%"}{" "}
          <span className="text-ink-subtle font-normal">vs mes pasado</span>
        </div>
      )}

      {sparkline && sparkline.length > 0 && (
        <div className="flex-1 min-h-[44px] mt-3 -mx-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={sparkline} barCategoryGap={4}>
              <Bar dataKey="n" radius={[3, 3, 0, 0]} maxBarSize={9} isAnimationActive animationDuration={700}>
                {sparkline.map((_, i) => {
                  const isLast = i === sparkline.length - 1;
                  return (
                    <Cell key={i} fill={isLast ? (positive ? "#0E3D2E" : "#EF4444") : "#E2E8F0"} />
                  );
                })}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <a href="#" className="block mt-3 text-2xs text-ink-muted hover:text-ink transition">
        Ver detalles ›
      </a>
    </div>
  );
}

type Item = {
  responsable: string;
  interviews: number;
  avg_satisfaction: number;
};

// Tasteful, distinct palette — no purple
const COLORS = [
  "bg-amber-500",
  "bg-forest",
  "bg-sky-500",
  "bg-rose-500",
  "bg-teal-600",
  "bg-orange-500",
  "bg-slate-700",
];

function initials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "??";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return (parts[0][0] + parts[1][0]).toUpperCase();
}

export default function RepresentativesQuickGrid({ items }: { items: Item[] }) {
  const top = items.slice(0, 6);
  return (
    <div className="bg-surface border border-line rounded-[24px] p-6 anim-fade-up card-hover">
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="text-sm text-ink-muted">Equipo de monitoreo</div>
          <div className="text-base font-semibold text-ink mt-0.5">Quién está moviendo la aguja</div>
        </div>
        <a href="#" className="text-xs text-ink-muted hover:text-ink inline-flex items-center gap-1">
          Ver todos <span>›</span>
        </a>
      </div>

      {top.length === 0 ? (
        <div className="py-8 text-center text-sm text-ink-subtle">Sin entrevistas registradas todavía.</div>
      ) : (
        <div className="grid grid-cols-3 gap-4">
          {top.map((rep, i) => (
            <div key={i} className="flex flex-col items-center gap-2 text-center group">
              <div className={"w-12 h-12 rounded-full grid place-items-center text-white font-semibold text-sm shadow-sm group-hover:scale-105 transition " + COLORS[i % COLORS.length]}>
                {initials(rep.responsable)}
              </div>
              <div className="text-xs font-medium text-ink truncate w-full">{rep.responsable}</div>
              <div className="text-2xs text-ink-subtle tabular-nums">
                {rep.interviews} · {Number(rep.avg_satisfaction).toFixed(1)}/5
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

type Item = { tipo: string; interviews: number; avg_satisfaction: number };

export default function ConstructionPanel({ items }: { items: Item[] }) {
  return (
    <div className="bg-surface border border-line rounded-[24px] p-6 anim-fade-up card-hover">
      <div className="mb-5">
        <div className="text-sm text-ink-muted mb-1">Por tipo de vivienda</div>
        <div className="text-base font-semibold text-ink">Qué construcciones funcionan mejor</div>
      </div>
      {items.length === 0 ? (
        <div className="py-10 text-center text-sm text-ink-subtle">Sin datos suficientes todavía.</div>
      ) : (
        <ul className="space-y-4">
          {items.map((it, i) => {
            const sat = Number(it.avg_satisfaction);
            const pct = Math.min(100, (sat / 5) * 100);
            return (
              <li key={i}>
                <div className="flex items-center justify-between text-xs mb-1.5">
                  <span className="text-ink font-medium truncate">{it.tipo}</span>
                  <span className="text-ink-subtle tabular-nums shrink-0">
                    <span className="text-ink font-semibold">{sat.toFixed(1)}</span> / 5 · {it.interviews}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-ink/5 overflow-hidden">
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: pct + "%",
                      background: sat >= 4 ? "#0E3D2E" : sat >= 3 ? "#F59E0B" : "#EF4444",
                      animation: "barGrow 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
                      animationDelay: `${i * 80}ms`,
                    }}
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}

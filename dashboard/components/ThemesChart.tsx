"use client";

type Datum = { theme: string; n: number };

// Forest scale palette
const PALETTE = ["#0E3D2E", "#2F7E58", "#5DA07C", "#92C0A6", "#C5DFCF", "#E7F2EC"];

export default function ThemesChart({ data }: { data: Datum[] }) {
  const top = data.slice(0, 6);
  const total = top.reduce((s, d) => s + d.n, 0);
  if (top.length === 0) {
    return (
      <div className="bg-surface border border-line rounded-[24px] p-6 anim-fade-up">
        <div className="text-sm text-ink-muted mb-1">Temas más mencionados</div>
        <div className="py-12 text-sm text-ink-subtle text-center">Sin temas registrados todavía.</div>
      </div>
    );
  }
  return (
    <div className="bg-surface border border-line rounded-[24px] p-6 anim-fade-up card-hover">
      <div className="mb-5">
        <div className="text-sm text-ink-muted mb-1">Temas más mencionados</div>
        <div className="text-base font-semibold text-ink">Lo que destacan las familias</div>
      </div>
      <div className="space-y-3">
        {top.map((t, i) => {
          const pct = total > 0 ? (t.n / total) * 100 : 0;
          return (
            <div key={i}>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-ink font-medium truncate">{t.theme}</span>
                <span className="text-ink-subtle tabular-nums shrink-0">{t.n}</span>
              </div>
              <div className="h-2 rounded-full bg-ink/5 overflow-hidden">
                <div
                  className="h-full rounded-full"
                  style={{
                    width: pct + "%",
                    background: PALETTE[i % PALETTE.length],
                    animation: "barGrow 0.7s cubic-bezier(0.22, 1, 0.36, 1) both",
                    animationDelay: `${i * 80}ms`,
                  }}
                />
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

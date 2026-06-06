type Item = {
  id: string;
  created_at: string;
  satisfaction_score: number | null;
  summary: string | null;
  themes: string[] | null;
  complaints: string[] | null;
  families: { family_name: string; location_label: string | null } | null;
};

const AVATAR_COLORS = [
  "bg-amber-500",
  "bg-forest",
  "bg-sky-500",
  "bg-rose-500",
  "bg-teal-600",
  "bg-orange-500",
];

function initials(name: string): string {
  return name.replace(/^Familia\s+/, "").slice(0, 2).toUpperCase();
}

export default function RecentInterviews({ items }: { items: Item[] }) {
  return (
    <div className="bg-surface border border-line rounded-[24px] p-6 anim-fade-up card-hover">
      <div className="flex items-center justify-between mb-5">
        <div>
          <div className="text-sm text-ink-muted">Entrevistas recientes</div>
          <div className="text-base font-semibold text-ink mt-0.5">Lo último registrado por WhatsApp</div>
        </div>
        <a href="#" className="text-xs text-ink-muted hover:text-ink inline-flex items-center gap-1">
          Ver todas <span>›</span>
        </a>
      </div>
      <ul className="space-y-3">
        {items.length === 0 && (
          <li className="px-2 py-8 text-center text-sm text-ink-subtle">Sin entrevistas aún.</li>
        )}
        {items.map((iv, idx) => {
          const score = iv.satisfaction_score ?? 0;
          const color = AVATAR_COLORS[idx % AVATAR_COLORS.length];
          return (
            <li key={iv.id} className="flex items-start gap-4 px-2 py-2 rounded-2xl hover:bg-bg/70 transition">
              <div className={"shrink-0 w-11 h-11 rounded-full grid place-items-center text-white font-semibold text-xs " + color}>
                {initials(iv.families?.family_name ?? "??")}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-semibold text-ink truncate">{iv.families?.family_name ?? "Familia"}</div>
                    <div className="text-2xs text-ink-subtle truncate">
                      {iv.families?.location_label ?? "—"} · {fmtDate(iv.created_at)}
                    </div>
                  </div>
                  <ScoreBadge score={score} />
                </div>
                {iv.summary && (
                  <div className="mt-1.5 text-xs text-ink-muted leading-snug line-clamp-2">{iv.summary}</div>
                )}
                {iv.complaints && iv.complaints.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {iv.complaints.slice(0, 3).map((c, i) => (
                      <span key={i} className="text-2xs bg-bg border border-line px-2 py-0.5 rounded-full text-ink-muted">
                        {c}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

function ScoreBadge({ score }: { score: number }) {
  const palette = score >= 4
    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
    : score >= 3
    ? "bg-amber-50 text-amber-700 border border-amber-200"
    : "bg-rose-50 text-rose-600 border border-rose-200";
  return (
    <span className={"text-2xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap shrink-0 " + palette}>
      {score.toFixed(1)} / 5
    </span>
  );
}

function fmtDate(iso: string): string {
  const d = new Date(iso);
  return d.toLocaleDateString("es-AR", { day: "2-digit", month: "short" });
}

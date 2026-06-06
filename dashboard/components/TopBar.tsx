"use client";
import { Search, Bell, Calendar, Filter, Download } from "lucide-react";

export default function TopBar() {
  return (
    <header className="sticky top-0 z-10 bg-surface border-b border-line">
      <div className="px-8 py-3 flex items-center gap-4">
        <div className="relative flex-1 max-w-md">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" strokeWidth={2} />
          <input
            type="text"
            placeholder="Buscar familia, ID o responsable…"
            className="w-full pl-9 pr-12 py-2 rounded-lg bg-bg border border-line focus:bg-surface focus:border-ink-muted outline-none text-sm transition placeholder:text-ink-subtle"
          />
          <kbd className="absolute right-2 top-1/2 -translate-y-1/2 text-[10px] font-mono text-ink-subtle bg-surface border border-line rounded px-1.5 py-0.5">⌘F</kbd>
        </div>

        <div className="flex items-center gap-2">
          <button className="w-8 h-8 grid place-items-center rounded-lg text-ink-muted hover:text-ink hover:bg-bg transition">
            <Bell size={15} strokeWidth={1.75} />
          </button>
          <div className="flex items-center gap-2.5 ml-2 pl-3 border-l border-line">
            <div className="w-8 h-8 rounded-full bg-ink text-white grid place-items-center text-xs font-semibold">L</div>
            <div className="leading-tight">
              <div className="text-xs font-semibold text-ink">Lautaro</div>
              <div className="text-[10px] text-ink-subtle">Representante</div>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}

export function PageHeader({
  title, subtitle, actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex items-end justify-between gap-4 flex-wrap">
      <div>
        <h1 className="text-[20px] font-semibold text-ink leading-tight">{title}</h1>
        {subtitle && <p className="text-xs text-ink-muted mt-0.5">{subtitle}</p>}
      </div>
      {actions && <div className="flex items-center gap-2">{actions}</div>}
    </div>
  );
}

export function ActionPill({
  icon, children, onClick,
}: { icon?: React.ReactNode; children: React.ReactNode; onClick?: () => void }) {
  return (
    <button
      onClick={onClick}
      className="inline-flex items-center gap-2 text-xs bg-surface border border-line rounded-lg px-3 py-1.5 text-ink-muted hover:text-ink hover:border-ink-muted transition"
    >
      {icon}
      <span>{children}</span>
    </button>
  );
}

export function DatePill() {
  const now = new Date();
  const from = new Date(now);
  from.setDate(now.getDate() - 30);
  const fmt = (d: Date) => d.toLocaleDateString("es-AR", { day: "2-digit", month: "short" });
  return (
    <div className="inline-flex items-center gap-2 text-xs bg-surface border border-line rounded-lg px-3 py-1.5 text-ink">
      <Calendar size={13} strokeWidth={1.75} className="text-ink-muted" />
      <span>{fmt(from)} – {fmt(now)}</span>
    </div>
  );
}

export { Filter, Download };

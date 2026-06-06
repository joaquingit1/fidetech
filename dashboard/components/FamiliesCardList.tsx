"use client";
import { useMemo, useState } from "react";
import {
  MapPin, Wrench, CalendarCheck, CalendarClock, User, Mic, Search,
} from "lucide-react";

export type FamilyRow = {
  id: string;
  id_ben: string | null;
  family_name: string;
  contact_name: string | null;
  contact_phone: string | null;
  provincia: string | null;
  partido: string | null;
  barrio: string | null;
  tipo_construccion: string | null;
  status_cliente: string | null;
  ejecutivo_cuenta: string | null;
  built_at: string;
  ultimo_monitoreo: string | null;
  proximo_monitoreo: string | null;
  modalidad_proximo: string | null;
  responsable_proximo: string | null;
  se_monitorea: boolean | null;
  comentarios: string | null;
};

type Filter = "all" | "urgent" | "pending" | "scheduled";

function urgencyFromDates(row: FamilyRow): { label: string; tone: "ok" | "pending" | "urgent" | "neutral" } {
  const px = row.proximo_monitoreo ? new Date(row.proximo_monitoreo) : null;
  if (!px) return { label: "Sin agendar", tone: "neutral" };
  const today = new Date(); today.setHours(0, 0, 0, 0);
  const days = Math.floor((px.getTime() - today.getTime()) / 86400000);
  if (days < 0) return { label: `Vencida hace ${-days} d`, tone: "urgent" };
  if (days === 0) return { label: "Vence hoy", tone: "urgent" };
  if (days <= 7) return { label: `En ${days} d`, tone: "pending" };
  return { label: `En ${days} d`, tone: "ok" };
}

const TONE_PILL: Record<string, string> = {
  ok:      "bg-emerald-500/10 text-emerald-700 border border-emerald-500/20",
  pending: "bg-amber-500/15  text-amber-800   border border-amber-500/25",
  urgent:  "bg-rose-500/10   text-rose-600    border border-rose-500/20",
  neutral: "bg-ink/5         text-ink-muted   border border-ink/10",
};

const TONE_ACCENT: Record<string, string> = {
  ok:      "bg-emerald-500",
  pending: "bg-amber-500",
  urgent:  "bg-rose-500",
  neutral: "bg-ink-subtle",
};

export default function FamiliesCardList({ rows }: { rows: FamilyRow[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

  const counts = useMemo(() => {
    let urgent = 0, pending = 0, scheduled = 0;
    for (const r of rows) {
      const t = urgencyFromDates(r).tone;
      if (t === "urgent") urgent++;
      else if (t === "pending") pending++;
      else if (t === "ok") scheduled++;
    }
    return { urgent, pending, scheduled };
  }, [rows]);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return rows.filter((r) => {
      const u = urgencyFromDates(r);
      if (filter === "urgent" && u.tone !== "urgent") return false;
      if (filter === "pending" && u.tone !== "pending") return false;
      if (filter === "scheduled" && u.tone !== "ok") return false;
      if (!q) return true;
      const hay = [
        r.id_ben, r.family_name, r.contact_name, r.contact_phone,
        r.provincia, r.partido, r.barrio, r.tipo_construccion,
        r.responsable_proximo, r.ejecutivo_cuenta, r.status_cliente,
      ].filter(Boolean).join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [rows, filter, search]);

  return (
    <div className="space-y-4">
      {/* Toolbar */}
      <div className="bg-surface border border-line rounded-xl2 shadow-card px-4 py-3 flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1.5 overflow-x-auto">
          <Pill label="Todas" count={rows.length} active={filter === "all"} onClick={() => setFilter("all")} />
          <Pill label="Vencidas" count={counts.urgent} active={filter === "urgent"} onClick={() => setFilter("urgent")} tone="urgent" />
          <Pill label="Próximas" count={counts.pending} active={filter === "pending"} onClick={() => setFilter("pending")} tone="pending" />
          <Pill label="Agendadas" count={counts.scheduled} active={filter === "scheduled"} onClick={() => setFilter("scheduled")} tone="ok" />
        </div>
        <div className="flex-1" />
        <div className="relative w-full sm:w-64">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-subtle" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filtrar familias…"
            className="w-full pl-8 pr-3 py-1.5 text-xs bg-bg border border-line rounded-md outline-none focus:bg-surface focus:border-ink-muted placeholder:text-ink-subtle"
          />
        </div>
      </div>

      {/* Cards */}
      {filtered.length === 0 ? (
        <div className="bg-surface border border-line rounded-xl2 p-12 text-center text-sm text-ink-subtle">
          No hay familias que coincidan con tu búsqueda.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((r, idx) => (
            <FamilyCard key={r.id} row={r} idx={idx} />
          ))}
        </div>
      )}
    </div>
  );
}

function FamilyCard({ row, idx }: { row: FamilyRow; idx: number }) {
  const u = urgencyFromDates(row);
  const initials = row.family_name.replace(/^Familia\s+/, "").slice(0, 2).toUpperCase();
  const respInitial = (row.responsable_proximo ?? "").trim().slice(0, 1).toUpperCase();

  return (
    <div
      className="group relative bg-surface border border-line rounded-2xl px-5 py-4 hover:border-ink/15 hover:shadow-card transition card-hover anim-fade-up"
      style={{ animationDelay: `${Math.min(idx, 8) * 40}ms` }}
    >
      {/* Left accent bar — color reflects urgency */}
      <div className={"absolute left-0 top-3 bottom-3 w-[3px] rounded-full " + TONE_ACCENT[u.tone]} />

      <div className="flex items-start gap-4">
        {/* Avatar — neutral, no garish purple */}
        <div className="shrink-0 w-12 h-12 rounded-xl bg-ink/[0.04] border border-ink/[0.06] text-ink-muted grid place-items-center font-semibold text-sm">
          {initials}
        </div>

        <div className="flex-1 min-w-0">
          {/* Top row */}
          <div className="flex items-center gap-2.5 flex-wrap">
            <h3 className="text-[15px] font-semibold text-ink leading-tight">{row.family_name}</h3>
            {row.id_ben && (
              <span className="text-2xs font-mono text-ink-muted bg-ink/[0.04] border border-ink/5 px-1.5 py-0.5 rounded">
                {row.id_ben}
              </span>
            )}
            {row.status_cliente && row.status_cliente !== "OK" && (
              <span className="text-2xs text-ink-muted">· {row.status_cliente}</span>
            )}
            <div className="ml-auto flex items-center gap-1.5">
              <span className={"text-2xs font-medium px-2 py-0.5 rounded-full " + TONE_PILL[u.tone]}>
                {u.label}
              </span>
            </div>
          </div>

          {row.contact_name && (
            <div className="text-2xs text-ink-subtle mt-0.5">
              {row.contact_name}{row.contact_phone ? ` · ${row.contact_phone}` : ""}
            </div>
          )}

          {/* Meta row */}
          <div className="mt-3 grid grid-cols-2 md:grid-cols-4 gap-x-4 gap-y-2 text-xs">
            <Meta icon={<MapPin size={12} />} label="Localidad">
              {row.partido ?? row.barrio ?? "—"}
              {row.barrio && row.partido && (
                <span className="text-ink-subtle ml-1">· {row.barrio}</span>
              )}
            </Meta>
            <Meta icon={<Wrench size={12} />} label="Vivienda">
              {row.tipo_construccion ?? "—"}
            </Meta>
            <Meta icon={<CalendarCheck size={12} />} label="Último monitoreo">
              {fmtDate(row.ultimo_monitoreo) ?? "—"}
            </Meta>
            <Meta icon={<CalendarClock size={12} />} label="Próximo monitoreo">
              <span className="text-ink font-medium">{fmtDate(row.proximo_monitoreo) ?? "—"}</span>
              {row.modalidad_proximo && (
                <span className="text-ink-subtle ml-1">· {row.modalidad_proximo}</span>
              )}
            </Meta>
          </div>

          {/* Bottom row: responsable + last comment */}
          <div className="mt-3 pt-3 border-t border-line/60 flex items-center gap-3 flex-wrap">
            {row.responsable_proximo && (
              <div className="inline-flex items-center gap-1.5 text-xs">
                <div className="w-5 h-5 rounded-full bg-ink text-white grid place-items-center text-2xs font-semibold">
                  {respInitial}
                </div>
                <span className="text-ink-muted">A cargo de</span>
                <span className="text-ink font-medium">{row.responsable_proximo}</span>
              </div>
            )}
            {row.comentarios && (
              <div className="text-xs text-ink-muted truncate flex-1 min-w-0 italic">
                "{row.comentarios}"
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Meta({ icon, label, children }: { icon: React.ReactNode; label: string; children: React.ReactNode }) {
  return (
    <div className="min-w-0">
      <div className="flex items-center gap-1.5 text-2xs uppercase tracking-wider text-ink-subtle">
        <span className="text-ink-subtle">{icon}</span>
        <span>{label}</span>
      </div>
      <div className="mt-0.5 text-xs text-ink-muted truncate">{children}</div>
    </div>
  );
}

function Pill({ label, count, active, onClick, tone }: { label: string; count: number; active: boolean; onClick: () => void; tone?: "urgent" | "pending" | "ok" }) {
  const dotColor = tone === "urgent" ? "bg-rose-500" : tone === "pending" ? "bg-amber-500" : tone === "ok" ? "bg-emerald-500" : "bg-ink-subtle";
  return (
    <button
      onClick={onClick}
      className={
        "inline-flex items-center gap-2 text-xs font-medium px-3 py-1.5 rounded-md transition border whitespace-nowrap " +
        (active
          ? "bg-ink text-white border-ink"
          : "bg-surface text-ink-muted border-line hover:text-ink hover:border-ink-muted")
      }
    >
      {tone && <span className={"w-1.5 h-1.5 rounded-full " + dotColor} />}
      <span>{label}</span>
      <span className={(active ? "text-white/70" : "text-ink-subtle") + " tabular-nums"}>{count}</span>
    </button>
  );
}

function fmtDate(iso: string | null): string | null {
  if (!iso) return null;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("es-AR", { day: "2-digit", month: "short", year: "2-digit" });
}

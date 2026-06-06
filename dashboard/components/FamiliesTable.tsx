"use client";
import { useMemo, useState } from "react";
import { ChevronDown } from "lucide-react";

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

const STATUS_LOOKUP: Record<string, string> = {
  "OK": "ok",
  "Pago al día": "ok",
  "Pagada por completo": "ok",
  "Pendiente": "pending",
  "Urgente": "urgent",
  "N/E": "neutral",
};

function statusVariant(s: string | null): "ok" | "pending" | "urgent" | "neutral" {
  if (!s) return "neutral";
  return (STATUS_LOOKUP[s] as any) ?? "neutral";
}

function urgencyFromDates(row: FamilyRow): { label: string; tone: "ok" | "pending" | "urgent" } {
  const px = row.proximo_monitoreo ? new Date(row.proximo_monitoreo) : null;
  if (!px) return { label: "Sin agendar", tone: "pending" };
  const today = new Date();
  const days = Math.floor((px.getTime() - today.getTime()) / 86400000);
  if (days < 0) return { label: `Vencido (${-days} d)`, tone: "urgent" };
  if (days <= 7) return { label: `En ${days} d`, tone: "pending" };
  return { label: `En ${days} d`, tone: "ok" };
}

const TONE_CLASSES = {
  ok:       "bg-teal-500/10 text-teal-600 border border-teal-500/20",
  pending:  "bg-amber-500/10 text-amber-500 border border-amber-500/20",
  urgent:   "bg-rose-500/10 text-rose-500 border border-rose-500/20",
  neutral:  "bg-ink/5 text-ink-muted border border-ink/10",
};

type Filter = "all" | "urgent" | "pending" | "scheduled";

export default function FamiliesTable({ rows }: { rows: FamilyRow[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [search, setSearch] = useState("");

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

  const counts = useMemo(() => {
    let urgent = 0, pending = 0, scheduled = 0;
    for (const r of rows) {
      const t = urgencyFromDates(r).tone;
      if (t === "urgent") urgent++;
      else if (t === "pending") pending++;
      else scheduled++;
    }
    return { urgent, pending, scheduled };
  }, [rows]);

  return (
    <div className="bg-surface border border-line rounded-xl2 shadow-card overflow-hidden">
      <div className="px-5 py-3 border-b border-line flex items-center gap-3 flex-wrap">
        <div className="flex items-center gap-1">
          <Pill label={`Todas (${rows.length})`} active={filter === "all"} onClick={() => setFilter("all")} />
          <Pill label={`Vencidas (${counts.urgent})`} active={filter === "urgent"} onClick={() => setFilter("urgent")} tone="urgent" />
          <Pill label={`Próximas (${counts.pending})`} active={filter === "pending"} onClick={() => setFilter("pending")} tone="pending" />
          <Pill label={`Agendadas (${counts.scheduled})`} active={filter === "scheduled"} onClick={() => setFilter("scheduled")} tone="ok" />
        </div>
        <div className="flex-1" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Filtrar…"
          className="text-xs bg-bg border border-line rounded-md px-2.5 py-1.5 outline-none focus:border-ink-muted w-44 placeholder:text-ink-subtle"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="text-2xs uppercase tracking-wider text-ink-subtle border-b border-line">
              <Th>ID BEN</Th>
              <Th>Familia</Th>
              <Th>Tel</Th>
              <Th>Localidad</Th>
              <Th>Tipo</Th>
              <Th>Entrega</Th>
              <Th>Último</Th>
              <Th>Próximo</Th>
              <Th>Resp.</Th>
              <Th>Estado</Th>
            </tr>
          </thead>
          <tbody>
            {filtered.length === 0 && (
              <tr><td colSpan={10} className="px-5 py-12 text-center text-sm text-ink-subtle">No hay familias que coincidan.</td></tr>
            )}
            {filtered.map((r) => {
              const u = urgencyFromDates(r);
              const sv = statusVariant(r.status_cliente);
              return (
                <tr key={r.id} className="border-b border-line/70 last:border-b-0 hover:bg-bg/60 transition">
                  <td className="px-5 py-3 font-mono text-2xs text-ink-muted whitespace-nowrap">{r.id_ben ?? "—"}</td>
                  <td className="px-3 py-3">
                    <div className="font-medium text-ink leading-tight">{r.family_name}</div>
                    {r.contact_name && <div className="text-2xs text-ink-subtle">{r.contact_name}</div>}
                  </td>
                  <td className="px-3 py-3 text-ink-muted whitespace-nowrap font-mono text-xs">{r.contact_phone ?? "—"}</td>
                  <td className="px-3 py-3 text-ink-muted">
                    <div className="text-ink text-xs">{r.partido ?? r.barrio ?? "—"}</div>
                    {r.barrio && r.partido && <div className="text-2xs text-ink-subtle">{r.barrio}</div>}
                  </td>
                  <td className="px-3 py-3 text-ink-muted text-xs whitespace-nowrap">{r.tipo_construccion ?? "—"}</td>
                  <td className="px-3 py-3 text-ink-muted text-xs whitespace-nowrap">{fmtDate(r.built_at)}</td>
                  <td className="px-3 py-3 text-ink-muted text-xs whitespace-nowrap">{fmtDate(r.ultimo_monitoreo)}</td>
                  <td className="px-3 py-3 whitespace-nowrap">
                    <div className="text-ink text-xs">{fmtDate(r.proximo_monitoreo)}</div>
                    {r.modalidad_proximo && <div className="text-2xs text-ink-subtle">{r.modalidad_proximo}</div>}
                  </td>
                  <td className="px-3 py-3 text-ink-muted text-xs whitespace-nowrap">{r.responsable_proximo ?? "—"}</td>
                  <td className="px-5 py-3 whitespace-nowrap">
                    <span className={"inline-flex items-center text-2xs font-medium px-2 py-0.5 rounded-full " + TONE_CLASSES[u.tone]}>
                      {u.label}
                    </span>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function Th({ children }: { children: React.ReactNode }) {
  return <th className="text-left font-medium px-3 py-2.5 first:pl-5 last:pr-5 whitespace-nowrap">{children}</th>;
}

function Pill({ label, active, onClick, tone }: { label: string; active: boolean; onClick: () => void; tone?: "urgent" | "pending" | "ok" }) {
  const base = "text-2xs font-medium px-2.5 py-1 rounded-md transition border ";
  if (active) {
    return <button onClick={onClick} className={base + "bg-bg border-line text-ink"}>{label}</button>;
  }
  return (
    <button onClick={onClick} className={base + "border-transparent text-ink-muted hover:text-ink hover:bg-bg"}>
      {label}
    </button>
  );
}

function fmtDate(iso: string | null): string {
  if (!iso) return "—";
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("es-AR", { day: "2-digit", month: "short", year: "2-digit" });
}

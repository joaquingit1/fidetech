"use client";

import { FormEvent, KeyboardEvent, useEffect, useRef, useState } from "react";
import {
  ArrowUp,
  BarChart3,
  Bot,
  Database,
  FileText,
  LineChart as LineChartIcon,
  Loader2,
  Sparkles,
  User,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type Role = "user" | "assistant";
type ChartType = "bar" | "line" | "pie";

type Visualization = {
  type: ChartType;
  title: string;
  data: Array<{ label: string; value: number }>;
};

type ReportTable = {
  title: string;
  columns: string[];
  rows: Array<Record<string, string | number | null>>;
};

type Source = {
  key: string;
  label: string;
  recordCount: number;
};

type ReportResult = {
  answer: string;
  visualization: Visualization | null;
  table: ReportTable | null;
  sources: Source[];
};

type Message = {
  id: string;
  role: Role;
  content: string;
  report?: Omit<ReportResult, "answer">;
  isError?: boolean;
};

const STARTER_PROMPTS = [
  {
    icon: BarChart3,
    title: "Comparar satisfacción",
    prompt: "Compará la satisfacción por tipo de construcción y mostralo en un gráfico.",
  },
  {
    icon: FileText,
    title: "Resumen ejecutivo",
    prompt: "Generá un resumen ejecutivo del impacto actual, con los principales hallazgos y pendientes.",
  },
  {
    icon: LineChartIcon,
    title: "Analizar evolución",
    prompt: "Mostrá la evolución mensual de entrevistas y explicá la tendencia observada.",
  },
];

const CHART_COLORS = ["#0E3D2E", "#7C3AED", "#14B8A6", "#F59E0B", "#EF4444", "#94A3B8"];

export default function AIReportsChat() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: "smooth", block: "end" });
  }, [messages, isLoading]);

  async function submitPrompt(prompt: string) {
    const trimmed = prompt.trim();
    if (!trimmed || isLoading) return;

    const userMessage: Message = {
      id: crypto.randomUUID(),
      role: "user",
      content: trimmed,
    };
    const history = messages.slice(-6).map(({ role, content }) => ({ role, content }));

    setMessages((current) => [...current, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      const response = await fetch("/api/reportes-ia", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: trimmed, history }),
      });
      const payload = await response.json();

      if (!response.ok) {
        throw new Error(payload?.error || "No se pudo generar el reporte.");
      }

      const result = payload as ReportResult;
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: result.answer,
          report: {
            visualization: result.visualization,
            table: result.table,
            sources: result.sources,
          },
        },
      ]);
    } catch (error) {
      setMessages((current) => [
        ...current,
        {
          id: crypto.randomUUID(),
          role: "assistant",
          content: error instanceof Error ? error.message : "No se pudo generar el reporte.",
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
      textareaRef.current?.focus();
    }
  }

  function onSubmit(event: FormEvent) {
    event.preventDefault();
    void submitPrompt(input);
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void submitPrompt(input);
    }
  }

  return (
    <div className="bg-surface border border-line rounded-[24px] min-h-[calc(100vh-190px)] flex flex-col overflow-hidden shadow-card">
      <div className="px-5 py-3.5 border-b border-line flex items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-forest text-white grid place-items-center">
            <Sparkles size={15} strokeWidth={1.8} />
          </div>
          <div>
            <div className="text-sm font-semibold text-ink">Analista de impacto</div>
            <div className="text-2xs text-ink-subtle">Gemini · datos en vivo de Supabase</div>
          </div>
        </div>
        <div className="inline-flex items-center gap-1.5 text-2xs text-forest bg-forest-50 px-2.5 py-1.5 rounded-full">
          <span className="w-1.5 h-1.5 rounded-full bg-positive" />
          Solo datos reales
        </div>
      </div>

      <div className="flex-1 px-5 py-6 overflow-y-auto">
        {messages.length === 0 ? (
          <EmptyState onSelect={submitPrompt} />
        ) : (
          <div className="max-w-4xl mx-auto space-y-6">
            {messages.map((message) => (
              <ChatMessage key={message.id} message={message} />
            ))}
            {isLoading && <LoadingMessage />}
          </div>
        )}
        <div ref={endRef} />
      </div>

      <div className="p-4 border-t border-line bg-[#FAFBFC]">
        <form onSubmit={onSubmit} className="max-w-4xl mx-auto">
          <div className="bg-surface border border-line rounded-2xl p-2 flex items-end gap-2 focus-within:border-ink-muted focus-within:shadow-sm transition-[border-color,box-shadow] duration-150">
            <textarea
              ref={textareaRef}
              value={input}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={onKeyDown}
              rows={2}
              maxLength={2000}
              disabled={isLoading}
              placeholder="Pedí un reporte, una comparación o un gráfico sobre los datos de impacto..."
              className="flex-1 resize-none bg-transparent px-2 py-1.5 text-sm text-ink placeholder:text-ink-subtle outline-none disabled:opacity-60"
              aria-label="Consulta para el analista de impacto"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="w-9 h-9 rounded-xl bg-ink text-white grid place-items-center shrink-0 transition-[transform,opacity,background-color] duration-150 active:scale-[0.97] disabled:opacity-30 disabled:cursor-not-allowed"
              aria-label="Enviar consulta"
            >
              {isLoading
                ? <Loader2 size={16} className="animate-spin" />
                : <ArrowUp size={16} strokeWidth={2} />}
            </button>
          </div>
          <p className="text-[10px] text-ink-subtle text-center mt-2">
            Enter para enviar · Shift + Enter para nueva línea · la conversación se borra al recargar
          </p>
        </form>
      </div>
    </div>
  );
}

function EmptyState({ onSelect }: { onSelect: (prompt: string) => void }) {
  return (
    <div className="max-w-3xl mx-auto min-h-[430px] flex flex-col items-center justify-center text-center">
      <div className="w-12 h-12 rounded-2xl bg-forest text-white grid place-items-center mb-4">
        <Bot size={22} strokeWidth={1.7} />
      </div>
      <h2 className="text-xl font-semibold text-ink tracking-tight">¿Qué querés analizar?</h2>
      <p className="text-sm text-ink-muted mt-2 max-w-lg">
        Pedí reportes, comparaciones o gráficos. Las respuestas se generan únicamente con la información disponible en el backend.
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 w-full mt-8">
        {STARTER_PROMPTS.map(({ icon: Icon, title, prompt }) => (
          <button
            key={title}
            type="button"
            onClick={() => onSelect(prompt)}
            className="text-left bg-surface border border-line rounded-xl p-4 hover:border-ink-subtle hover:bg-bg transition-[border-color,background-color,transform] duration-150 active:scale-[0.98]"
          >
            <Icon size={16} className="text-forest mb-3" strokeWidth={1.8} />
            <div className="text-xs font-semibold text-ink">{title}</div>
            <div className="text-2xs text-ink-muted mt-1.5 leading-relaxed">{prompt}</div>
          </button>
        ))}
      </div>
    </div>
  );
}

function ChatMessage({ message }: { message: Message }) {
  const isUser = message.role === "user";
  return (
    <div className={`flex gap-3 ${isUser ? "justify-end" : "justify-start"}`}>
      {!isUser && (
        <div className="w-7 h-7 rounded-lg bg-forest text-white grid place-items-center shrink-0 mt-0.5">
          <Bot size={14} strokeWidth={1.8} />
        </div>
      )}
      <div className={isUser ? "max-w-[75%]" : "max-w-[calc(100%-40px)] w-full"}>
        <div
          className={
            isUser
              ? "bg-ink text-white rounded-2xl rounded-tr-md px-4 py-3 text-sm whitespace-pre-wrap"
              : message.isError
                ? "bg-rose-50 border border-rose-100 text-rose-700 rounded-2xl rounded-tl-md px-4 py-3 text-sm"
                : "text-sm text-ink leading-relaxed whitespace-pre-wrap"
          }
        >
          {message.content}
        </div>

        {!isUser && message.report?.visualization && (
          <ReportChart visualization={message.report.visualization} />
        )}
        {!isUser && message.report?.table && (
          <ReportDataTable table={message.report.table} />
        )}
        {!isUser && message.report?.sources?.length ? (
          <div className="mt-3 flex items-center gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1 text-2xs text-ink-subtle">
              <Database size={11} />
              Fuentes
            </span>
            {message.report.sources.map((source) => (
              <span
                key={source.key}
                className="text-[10px] text-ink-muted bg-bg border border-line rounded-full px-2 py-1"
              >
                {source.label} · {source.recordCount}
              </span>
            ))}
          </div>
        ) : null}
      </div>
      {isUser && (
        <div className="w-7 h-7 rounded-lg bg-bg border border-line text-ink-muted grid place-items-center shrink-0 mt-0.5">
          <User size={13} strokeWidth={1.8} />
        </div>
      )}
    </div>
  );
}

function LoadingMessage() {
  return (
    <div className="flex items-center gap-3">
      <div className="w-7 h-7 rounded-lg bg-forest text-white grid place-items-center shrink-0">
        <Bot size={14} strokeWidth={1.8} />
      </div>
      <div className="inline-flex items-center gap-2 text-xs text-ink-muted bg-bg rounded-xl px-3 py-2.5">
        <Loader2 size={13} className="animate-spin" />
        Analizando datos del backend...
      </div>
    </div>
  );
}

function ReportChart({ visualization }: { visualization: Visualization }) {
  return (
    <div className="mt-4 bg-surface border border-line rounded-2xl p-5">
      <div className="text-sm font-semibold text-ink mb-4">{visualization.title}</div>
      <div className="h-[280px]">
        <ResponsiveContainer width="100%" height="100%">
          {visualization.type === "line" ? (
            <LineChart data={visualization.data} margin={{ top: 8, right: 16, bottom: 18, left: 0 }}>
              <CartesianGrid stroke="#ECEEF2" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} interval={0} angle={-18} textAnchor="end" />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} width={35} />
              <Tooltip content={<ChartTooltip />} />
              <Line type="monotone" dataKey="value" stroke="#0E3D2E" strokeWidth={2.5} dot={{ r: 3, fill: "#FFFFFF", strokeWidth: 2 }} activeDot={{ r: 5 }} isAnimationActive={false} />
            </LineChart>
          ) : visualization.type === "pie" ? (
            <PieChart>
              <Pie data={visualization.data} dataKey="value" nameKey="label" innerRadius={58} outerRadius={94} paddingAngle={2} strokeWidth={0}>
                {visualization.data.map((_, index) => (
                  <Cell key={index} fill={CHART_COLORS[index % CHART_COLORS.length]} />
                ))}
              </Pie>
              <Tooltip content={<ChartTooltip />} />
            </PieChart>
          ) : (
            <BarChart data={visualization.data} margin={{ top: 8, right: 16, bottom: 26, left: 0 }}>
              <CartesianGrid stroke="#ECEEF2" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="label" tickLine={false} axisLine={false} tick={{ fontSize: 10 }} interval={0} angle={-18} textAnchor="end" />
              <YAxis tickLine={false} axisLine={false} tick={{ fontSize: 10 }} width={35} />
              <Tooltip content={<ChartTooltip />} cursor={{ fill: "rgba(14,61,46,0.05)" }} />
              <Bar dataKey="value" fill="#0E3D2E" radius={[5, 5, 0, 0]} isAnimationActive={false} />
            </BarChart>
          )}
        </ResponsiveContainer>
      </div>
    </div>
  );
}

function ChartTooltip({ active, payload }: any) {
  if (!active || !payload?.length) return null;
  const item = payload[0]?.payload;
  return (
    <div className="bg-white border border-line rounded-lg shadow-lg px-3 py-2 text-xs">
      <div className="text-ink-muted">{item?.label}</div>
      <div className="text-ink font-semibold tabular-nums mt-0.5">{item?.value}</div>
    </div>
  );
}

function ReportDataTable({ table }: { table: ReportTable }) {
  return (
    <div className="mt-4 bg-surface border border-line rounded-2xl overflow-hidden">
      <div className="px-5 py-3.5 border-b border-line text-sm font-semibold text-ink">{table.title}</div>
      <div className="overflow-x-auto">
        <table className="w-full text-xs">
          <thead className="bg-bg text-ink-muted">
            <tr>
              {table.columns.map((column) => (
                <th key={column} className="text-left font-medium px-4 py-2.5 whitespace-nowrap">{column}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {table.rows.map((row, index) => (
              <tr key={index} className="border-t border-line first:border-t-0">
                {table.columns.map((column) => (
                  <td key={column} className="px-4 py-3 text-ink whitespace-nowrap">
                    {row[column] ?? "—"}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

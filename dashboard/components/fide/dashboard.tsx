"use client"

import { Reveal } from "./motion-primitives"
import { Sparkles, MapPin, TrendingUp, Briefcase, GraduationCap, Home } from "lucide-react"
import {
  Area,
  AreaChart,
  ResponsiveContainer,
  XAxis,
  CartesianGrid,
  Tooltip,
} from "recharts"

const evolution = [
  { mes: "Ene", valor: 42 },
  { mes: "Feb", valor: 48 },
  { mes: "Mar", valor: 55 },
  { mes: "Abr", valor: 61 },
  { mes: "May", valor: 68 },
  { mes: "Jun", valor: 74 },
  { mes: "Jul", valor: 81 },
]

const metrics = [
  { icon: Home, label: "Calidad habitacional", value: "82%", delta: "+78%" },
  { icon: GraduationCap, label: "Escolaridad", value: "76%", delta: "+41%" },
  { icon: Briefcase, label: "Situación laboral", value: "64%", delta: "+29%" },
]

const barrios = [
  { name: "Barrio Norte", value: 88 },
  { name: "Barrio Sur", value: 71 },
  { name: "Barrio Este", value: 64 },
  { name: "Barrio Oeste", value: 52 },
]

export function Dashboard() {
  return (
    <section className="px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-forest md:text-5xl">
            De conversaciones a decisiones.
          </h2>
          <p className="mt-5 text-pretty text-lg leading-relaxed text-muted-foreground">
            FIDE permite visualizar el impacto real de cada intervención y detectar oportunidades de mejora con datos
            actualizados.
          </p>
        </Reveal>

        <Reveal delay={0.15}>
          <div className="mt-14 grid gap-5 lg:grid-cols-3">
            {/* Main chart */}
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm lg:col-span-2">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm font-semibold text-forest">Evolución familiar</p>
                  <p className="text-xs text-muted-foreground">Índice de bienestar agregado</p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-lime-soft px-3 py-1 text-xs font-semibold text-teal">
                  <TrendingUp className="h-3.5 w-3.5" /> +39 pts
                </span>
              </div>
              <div className="mt-6 h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={evolution} margin={{ left: 0, right: 8, top: 8 }}>
                    <defs>
                      <linearGradient id="fideArea" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#1c6b5a" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="#1c6b5a" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e4e4dc" vertical={false} />
                    <XAxis
                      dataKey="mes"
                      axisLine={false}
                      tickLine={false}
                      tick={{ fontSize: 12, fill: "#6b6b6b" }}
                    />
                    <Tooltip
                      contentStyle={{
                        borderRadius: 16,
                        border: "1px solid #e4e4dc",
                        fontSize: 12,
                      }}
                      labelStyle={{ color: "#0e4d3a", fontWeight: 600 }}
                    />
                    <Area
                      type="monotone"
                      dataKey="valor"
                      stroke="#0e4d3a"
                      strokeWidth={2.5}
                      fill="url(#fideArea)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* AI recommendation */}
            <div className="flex flex-col gap-5">
              <div className="rounded-3xl border border-teal/20 bg-forest p-6 shadow-sm">
                <div className="flex items-center gap-2">
                  <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime text-forest">
                    <Sparkles className="h-4 w-4" />
                  </span>
                  <p className="text-sm font-semibold text-lime">Recomendación de IA</p>
                </div>
                <p className="mt-4 text-sm leading-relaxed text-cream/90">
                  Se detectaron reportes repetidos de filtraciones en ventanas en{" "}
                  <span className="font-semibold text-cream">18 viviendas</span>. Recomendación: revisar proveedor o
                  proceso de instalación.
                </p>
              </div>
              <div className="rounded-3xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <p className="text-sm font-semibold text-forest">Alertas activas</p>
                  <span className="rounded-full bg-destructive/10 px-2.5 py-0.5 text-xs font-semibold text-destructive">
                    5 críticas
                  </span>
                </div>
                <div className="mt-4 space-y-2 text-xs text-muted-foreground">
                  <p className="flex items-center justify-between">
                    <span>Filtraciones</span> <span className="font-semibold text-forest">18</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span>Deterioro estructural</span> <span className="font-semibold text-forest">7</span>
                  </p>
                  <p className="flex items-center justify-between">
                    <span>Necesidades emergentes</span> <span className="font-semibold text-forest">7</span>
                  </p>
                </div>
              </div>
            </div>

            {/* Metric cards */}
            {metrics.map((m) => (
              <div key={m.label} className="rounded-3xl border border-border bg-card p-6 shadow-sm">
                <div className="flex items-center justify-between">
                  <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-lime-soft text-teal">
                    <m.icon className="h-4 w-4" />
                  </span>
                  <span className="text-xs font-semibold text-teal">{m.delta}</span>
                </div>
                <p className="mt-4 text-3xl font-extrabold text-forest">{m.value}</p>
                <p className="mt-1 text-sm text-muted-foreground">{m.label}</p>
              </div>
            ))}

            {/* Comparison by barrio */}
            <div className="rounded-3xl border border-border bg-card p-6 shadow-sm sm:col-span-2 lg:col-span-3">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-teal" />
                <p className="text-sm font-semibold text-forest">Comparación por barrio</p>
              </div>
              <div className="mt-5 space-y-4">
                {barrios.map((b) => (
                  <div key={b.name}>
                    <div className="mb-1.5 flex items-center justify-between text-xs">
                      <span className="font-medium text-foreground">{b.name}</span>
                      <span className="font-semibold text-forest">{b.value}%</span>
                    </div>
                    <div className="h-2.5 w-full overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-gradient-to-r from-teal to-forest"
                        style={{ width: `${b.value}%` }}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

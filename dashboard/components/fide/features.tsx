"use client"

import { Reveal } from "./motion-primitives"
import { Repeat, BrainCircuit, AlertTriangle, BarChart3, FileText, Quote } from "lucide-react"

const features = [
  {
    icon: Repeat,
    title: "Seguimiento automático",
    text: "Preguntas periódicas y personalizadas según la situación de cada familia.",
  },
  {
    icon: BrainCircuit,
    title: "Análisis con IA",
    text: "Respuestas abiertas convertidas en datos estructurados, patrones y aprendizajes.",
  },
  {
    icon: AlertTriangle,
    title: "Detección temprana",
    text: "Alertas sobre filtraciones, deterioro, problemas constructivos o necesidades emergentes.",
  },
  {
    icon: BarChart3,
    title: "Dashboard de impacto",
    text: "Indicadores claros para entender evolución habitacional, escolaridad, empleo y bienestar.",
  },
  {
    icon: FileText,
    title: "Reportes automáticos",
    text: "Informes listos para equipos internos, sponsors, donantes y presentaciones institucionales.",
  },
  {
    icon: Quote,
    title: "Historias reales",
    text: "Testimonios transformados en piezas útiles para comunicación, recaudación y transparencia.",
  },
]

export function Features() {
  return (
    <section className="px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-forest md:text-5xl">
            Cada conversación se transforma en conocimiento.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {features.map((f, i) => (
            <Reveal key={f.title} delay={(i % 3) * 0.08}>
              <div className="group h-full rounded-3xl border border-border bg-card p-7 shadow-sm transition-all hover:-translate-y-1 hover:shadow-xl">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-forest text-lime transition-colors group-hover:bg-teal">
                  <f.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-forest">{f.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{f.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

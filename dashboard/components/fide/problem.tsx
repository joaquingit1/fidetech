"use client"

import { Reveal } from "./motion-primitives"
import { ClipboardCheck, HelpCircle, Clock } from "lucide-react"

const cards = [
  {
    icon: ClipboardCheck,
    title: "Sabemos lo que hacemos.",
    text: "Las organizaciones registran viviendas construidas, actividades realizadas y familias alcanzadas.",
  },
  {
    icon: HelpCircle,
    title: "Pero no siempre sabemos qué cambia.",
    text: "El seguimiento posterior suele ser costoso, manual y difícil de sostener en el tiempo.",
  },
  {
    icon: Clock,
    title: "Decidimos con información desactualizada.",
    text: "Muchas veces los datos disponibles vienen de relevamientos aislados o estudios realizados hace años.",
  },
]

const timeline = [
  { label: "Entrega del proyecto", visibility: 100 },
  { label: "6 meses", visibility: 60 },
  { label: "1 año", visibility: 32 },
  { label: "2 años", visibility: 12 },
]

export function Problem() {
  return (
    <section id="producto" className="px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-forest md:text-5xl">
            Construir es solo el comienzo.
          </h2>
          <p className="mt-5 text-pretty text-lg leading-relaxed text-muted-foreground">
            Muchas organizaciones pueden medir cuántas acciones realizaron, pero no siempre pueden saber qué pasó
            después con las personas que acompañaron.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {cards.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.1}>
              <div className="h-full rounded-3xl border border-border bg-card p-7 shadow-sm transition-shadow hover:shadow-lg">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-soft text-teal">
                  <c.icon className="h-5 w-5" />
                </span>
                <h3 className="mt-5 text-lg font-bold text-forest">{c.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{c.text}</p>
              </div>
            </Reveal>
          ))}
        </div>

        {/* Timeline */}
        <Reveal delay={0.2}>
          <div className="mt-12 rounded-3xl border border-border bg-card p-8 shadow-sm">
            <p className="text-sm font-semibold text-forest">Visibilidad del impacto sin FIDE</p>
            <p className="mt-1 text-sm text-muted-foreground">
              La capacidad de saber qué pasa con las familias disminuye con el tiempo.
            </p>
            <div className="mt-8 grid grid-cols-4 items-end gap-3">
              {timeline.map((t) => (
                <div key={t.label} className="flex flex-col items-center gap-3">
                  <div className="flex h-40 w-full items-end justify-center">
                    <div
                      className="w-full max-w-20 rounded-t-2xl bg-gradient-to-t from-forest/10 to-forest/40"
                      style={{ height: `${t.visibility}%` }}
                    >
                      <div className="px-2 pt-2 text-center text-xs font-bold text-forest">{t.visibility}%</div>
                    </div>
                  </div>
                  <span className="text-center text-[11px] font-medium leading-tight text-muted-foreground md:text-xs">
                    {t.label}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

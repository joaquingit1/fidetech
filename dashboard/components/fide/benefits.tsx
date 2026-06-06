"use client"

import { Reveal } from "./motion-primitives"
import { Building2, HandHeart, Users, Check } from "lucide-react"

const columns = [
  {
    icon: Building2,
    title: "Para organizaciones",
    items: [
      "Información actualizada",
      "Menor costo de seguimiento",
      "Mejores decisiones operativas",
      "Detección de oportunidades de mejora",
    ],
  },
  {
    icon: HandHeart,
    title: "Para sponsors",
    items: [
      "Evidencia concreta del impacto",
      "Reportes claros y frecuentes",
      "Mayor transparencia",
      "Historias humanas respaldadas por datos",
    ],
    highlight: true,
  },
  {
    icon: Users,
    title: "Para comunidades",
    items: [
      "Seguimiento continuo",
      "Escucha activa",
      "Respuestas más rápidas",
      "Programas que mejoran con el tiempo",
    ],
  },
]

export function Benefits() {
  return (
    <section className="px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-3xl text-center">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-forest md:text-5xl">
            Una herramienta para decidir mejor, comunicar mejor y mejorar más rápido.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {columns.map((c, i) => (
            <Reveal key={c.title} delay={i * 0.1}>
              <div
                className={
                  c.highlight
                    ? "h-full rounded-3xl border border-teal/20 bg-forest p-7 shadow-lg"
                    : "h-full rounded-3xl border border-border bg-card p-7 shadow-sm"
                }
              >
                <span
                  className={
                    c.highlight
                      ? "flex h-12 w-12 items-center justify-center rounded-2xl bg-lime text-forest"
                      : "flex h-12 w-12 items-center justify-center rounded-2xl bg-lime-soft text-teal"
                  }
                >
                  <c.icon className="h-5 w-5" />
                </span>
                <h3 className={c.highlight ? "mt-5 text-xl font-bold text-cream" : "mt-5 text-xl font-bold text-forest"}>
                  {c.title}
                </h3>
                <ul className="mt-5 space-y-3">
                  {c.items.map((item) => (
                    <li key={item} className="flex items-start gap-2.5">
                      <span
                        className={
                          c.highlight
                            ? "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-lime text-forest"
                            : "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-forest text-lime"
                        }
                      >
                        <Check className="h-3 w-3" />
                      </span>
                      <span
                        className={
                          c.highlight ? "text-sm leading-snug text-cream/85" : "text-sm leading-snug text-foreground"
                        }
                      >
                        {item}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

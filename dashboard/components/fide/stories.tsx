"use client"

import { Reveal } from "./motion-primitives"
import { Shield, BookOpen, Briefcase, Heart } from "lucide-react"

const stories = [
  {
    quote:
      "Antes de tener la vivienda se nos mojaban los colchones cada vez que llovía. Este fue el primer invierno que dormimos tranquilos.",
    tag: "Seguridad",
    icon: Shield,
  },
  {
    quote: "Ahora tengo un espacio seco para que mis hijos estudien y guarden sus cosas.",
    tag: "Educación",
    icon: BookOpen,
  },
  {
    quote: "Después de mudarnos, pude organizar mejor mi trabajo y estar más tranquila con los chicos.",
    tag: "Trabajo",
    icon: Briefcase,
  },
]

const labels = [
  { label: "Seguridad", icon: Shield },
  { label: "Educación", icon: BookOpen },
  { label: "Trabajo", icon: Briefcase },
  { label: "Bienestar", icon: Heart },
]

export function Stories() {
  return (
    <section id="impacto" className="bg-cream-dark px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-forest md:text-5xl">
            No medimos viviendas. Medimos transformación.
          </h2>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-3">
          {stories.map((s, i) => (
            <Reveal key={s.tag} delay={i * 0.1}>
              <figure className="flex h-full flex-col rounded-3xl border border-border bg-card p-7 shadow-sm">
                <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-lime text-forest">
                  <s.icon className="h-5 w-5" />
                </span>
                <blockquote className="mt-5 flex-1 text-pretty text-base leading-relaxed text-foreground">
                  {`"${s.quote}"`}
                </blockquote>
                <figcaption className="mt-5 inline-flex w-fit items-center rounded-full bg-lime-soft px-3 py-1 text-xs font-semibold text-teal">
                  {s.tag}
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>

        <Reveal delay={0.2}>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-3">
            {labels.map((l) => (
              <span
                key={l.label}
                className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-card px-4 py-2 text-sm font-medium text-forest"
              >
                <l.icon className="h-4 w-4 text-teal" />
                {l.label}
              </span>
            ))}
          </div>
        </Reveal>
      </div>
    </section>
  )
}

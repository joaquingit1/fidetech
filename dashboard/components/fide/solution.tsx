"use client"

import { Reveal } from "./motion-primitives"
import { PhoneCall, MessageSquare, Cpu, LayoutDashboard } from "lucide-react"

const steps = [
  {
    n: "01",
    icon: PhoneCall,
    title: "Entrevista inicial",
    text: "Un referente realiza una llamada estructurada para entender la situación de la familia después de recibir la vivienda.",
  },
  {
    n: "02",
    icon: MessageSquare,
    title: "Seguimiento por WhatsApp",
    text: "La familia recibe preguntas simples y periódicas desde un canal que ya usa todos los días.",
  },
  {
    n: "03",
    icon: Cpu,
    title: "IA analiza respuestas",
    text: "FIDE identifica avances, riesgos, necesidades, testimonios y oportunidades de mejora.",
  },
  {
    n: "04",
    icon: LayoutDashboard,
    title: "Dashboard y reportes",
    text: "La organización accede a métricas actualizadas, alertas y reportes listos para compartir.",
  },
]

export function Solution() {
  return (
    <section id="como-funciona" className="bg-forest px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal className="mx-auto max-w-2xl text-center">
          <h2 className="text-balance text-4xl font-extrabold tracking-tight text-cream md:text-5xl">
            Seguimiento continuo del impacto.
          </h2>
          <p className="mt-5 text-pretty text-lg leading-relaxed text-cream/70">
            FIDE combina entrevistas humanas, WhatsApp e inteligencia artificial para acompañar a las familias en el
            tiempo y convertir cada respuesta en información útil.
          </p>
        </Reveal>

        <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          {steps.map((s, i) => (
            <Reveal key={s.n} delay={i * 0.1}>
              <div className="relative h-full rounded-3xl border border-cream/10 bg-forest-dark/60 p-7">
                <div className="flex items-center justify-between">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-lime text-forest">
                    <s.icon className="h-5 w-5" />
                  </span>
                  <span className="text-2xl font-extrabold text-cream/20">{s.n}</span>
                </div>
                <h3 className="mt-5 text-lg font-bold text-cream">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-cream/65">{s.text}</p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

"use client"

import { Reveal } from "./motion-primitives"
import { Button } from "@/components/ui/button"

export function FinalCta() {
  return (
    <section id="demo" className="px-4 py-24">
      <div className="mx-auto max-w-6xl">
        <Reveal>
          <div className="relative overflow-hidden rounded-[2.5rem] bg-forest px-6 py-16 text-center md:px-16 md:py-24">
            <div className="pointer-events-none absolute inset-0 -z-0">
              <div className="absolute -right-20 -top-20 h-72 w-72 rounded-full bg-lime/20 blur-[100px]" />
              <div className="absolute -bottom-24 -left-10 h-72 w-72 rounded-full bg-teal/30 blur-[100px]" />
            </div>
            <div className="relative z-10 mx-auto max-w-3xl">
              <h2 className="text-balance text-4xl font-extrabold leading-tight tracking-tight text-cream md:text-5xl">
                Porque el impacto no termina cuando se entrega un proyecto.
              </h2>
              <p className="mx-auto mt-6 max-w-xl text-pretty text-lg leading-relaxed text-cream/75">
                FIDE ayuda a entender qué cambia en la vida de las personas después de recibir ayuda.
              </p>
              <div className="mt-9 flex justify-center">
                <Button
                  asChild
                  size="lg"
                  className="rounded-full bg-lime px-8 text-forest hover:bg-lime/90"
                >
                  <a href="/dashboard">Probar demo</a>
                </Button>
              </div>
              <p className="mt-8 text-sm text-cream/60">
                Transformá conversaciones en evidencia. Transformá evidencia en mejores decisiones.
              </p>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

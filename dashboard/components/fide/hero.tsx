"use client"

import { motion } from "motion/react"
import { Button } from "@/components/ui/button"
import { Reveal, Counter } from "./motion-primitives"
import {
  MessageCircle,
  TrendingUp,
  Bell,
  ArrowUpRight,
  Home,
  GraduationCap,
  Sparkles,
  CheckCircle2,
} from "lucide-react"

function FloatingCard({
  children,
  className,
  delay = 0,
  amplitude = 10,
}: {
  children: React.ReactNode
  className?: string
  delay?: number
  amplitude?: number
}) {
  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.6, delay }}
      className={className}
    >
      <motion.div
        animate={{ y: [0, -amplitude, 0] }}
        transition={{ duration: 5 + delay, repeat: Number.POSITIVE_INFINITY, ease: "easeInOut" }}
      >
        {children}
      </motion.div>
    </motion.div>
  )
}

export function Hero() {
  return (
    <section className="relative overflow-hidden px-4 pb-20 pt-32 md:pt-40">
      {/* soft background glows */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute left-1/2 top-0 h-[480px] w-[820px] -translate-x-1/2 rounded-full bg-lime/25 blur-[120px]" />
        <div className="absolute -left-20 top-40 h-72 w-72 rounded-full bg-teal/10 blur-[100px]" />
      </div>

      <div className="mx-auto max-w-6xl text-center">
        <Reveal>
          <span className="inline-flex items-center gap-2 rounded-full border border-forest/15 bg-card px-4 py-1.5 text-sm font-medium text-forest shadow-sm">
            <Sparkles className="h-4 w-4 text-teal" />
            Inteligencia de impacto para organizaciones sociales
          </span>
        </Reveal>

        <Reveal delay={0.08}>
          <h1 className="mx-auto mt-6 max-w-4xl text-balance text-5xl font-extrabold leading-[1.05] tracking-tight text-forest md:text-7xl">
            Medí lo que pasa después.
          </h1>
        </Reveal>

        <Reveal delay={0.16}>
          <p className="mx-auto mt-6 max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
            FIDE ayuda a organizaciones sociales a entender cómo cambia la vida de las personas después de recibir
            ayuda, transformando entrevistas y conversaciones de WhatsApp en evidencia, aprendizajes y mejores
            decisiones.
          </p>
        </Reveal>

        <Reveal delay={0.24}>
          <div className="mt-9 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <Button
              asChild
              size="lg"
              className="rounded-full bg-forest px-7 text-primary-foreground hover:bg-forest-dark"
            >
              <a href="/dashboard">Probar demo</a>
            </Button>
            <Button
              asChild
              size="lg"
              variant="outline"
              className="rounded-full border-forest/20 bg-card px-7 text-forest hover:bg-muted"
            >
              <a href="#como-funciona">Ver cómo funciona</a>
            </Button>
          </div>
        </Reveal>
      </div>

      {/* Dashboard mockup */}
      <Reveal delay={0.3} className="relative mx-auto mt-16 max-w-5xl">
        <div className="relative rounded-[2rem] border border-border bg-card p-3 shadow-[0_40px_80px_-20px_rgba(14,77,58,0.25)] md:p-4">
          <DashboardMockup />
        </div>

        {/* Floating KPI cards */}
        <FloatingCard
          delay={0.1}
          className="absolute -left-3 top-16 hidden md:block lg:-left-10"
        >
          <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-xl">
            <div className="flex items-center gap-2 text-teal">
              <TrendingUp className="h-4 w-4" />
              <span className="text-xs font-medium text-muted-foreground">Mejora habitacional</span>
            </div>
            <p className="mt-1 text-2xl font-extrabold text-forest">
              +<Counter to={78} suffix="%" />
            </p>
          </div>
        </FloatingCard>

        <FloatingCard delay={0.5} className="absolute -right-3 top-8 hidden md:block lg:-right-10">
          <div className="rounded-2xl border border-border bg-forest px-5 py-4 shadow-xl">
            <span className="text-xs font-medium text-lime">Familias acompañadas</span>
            <p className="mt-1 text-2xl font-extrabold text-cream">
              <Counter to={1250} />
            </p>
          </div>
        </FloatingCard>

        <FloatingCard delay={0.9} className="absolute -left-3 bottom-16 hidden md:block lg:-left-12">
          <div className="rounded-2xl border border-border bg-card px-5 py-4 shadow-xl">
            <span className="text-xs font-medium text-muted-foreground">Tasa de respuesta</span>
            <p className="mt-1 text-2xl font-extrabold text-forest">
              <Counter to={94} suffix="%" />
            </p>
          </div>
        </FloatingCard>

        <FloatingCard delay={1.3} className="absolute -right-3 bottom-10 hidden md:block lg:-right-12">
          <div className="flex items-center gap-3 rounded-2xl border border-border bg-card px-5 py-4 shadow-xl">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-lime-soft text-teal">
              <Bell className="h-4 w-4" />
            </span>
            <div>
              <span className="text-xs font-medium text-muted-foreground">Alertas detectadas</span>
              <p className="text-2xl font-extrabold text-forest leading-none">
                <Counter to={32} />
              </p>
            </div>
          </div>
        </FloatingCard>
      </Reveal>
    </section>
  )
}

export function DashboardMockup() {
  return (
    <div className="grid gap-3 rounded-[1.6rem] bg-background p-4 md:grid-cols-3 md:p-5">
      {/* Left: WhatsApp conversation */}
      <div className="rounded-2xl border border-border bg-card p-4">
        <div className="flex items-center gap-2">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-forest text-lime">
            <MessageCircle className="h-4 w-4" />
          </span>
          <div>
            <p className="text-sm font-semibold text-forest">Familia Gómez</p>
            <p className="text-[11px] text-muted-foreground">Seguimiento por WhatsApp</p>
          </div>
        </div>
        <div className="mt-4 space-y-2">
          <div className="ml-auto max-w-[85%] rounded-2xl rounded-tr-sm bg-forest px-3 py-2 text-[11px] leading-snug text-cream">
            ¿Cómo se encuentra la vivienda este invierno?
          </div>
          <div className="max-w-[85%] rounded-2xl rounded-tl-sm bg-muted px-3 py-2 text-[11px] leading-snug text-foreground">
            Mucho mejor, ya no se filtra agua. Los chicos duermen tranquilos.
          </div>
          <div className="ml-auto max-w-[60%] rounded-2xl rounded-tr-sm bg-lime px-3 py-2 text-[11px] font-medium leading-snug text-forest">
            ¡Gracias por contarnos!
          </div>
        </div>
        <div className="mt-3 flex items-center gap-1.5 rounded-xl bg-lime-soft px-3 py-2">
          <Sparkles className="h-3.5 w-3.5 text-teal" />
          <span className="text-[11px] font-medium text-teal">IA: avance positivo detectado</span>
        </div>
      </div>

      {/* Center: indicators */}
      <div className="space-y-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <p className="text-xs font-medium text-muted-foreground">Evolución de familias</p>
          <div className="mt-3 flex h-20 items-end gap-1.5">
            {[40, 52, 48, 64, 72, 80, 88].map((h, i) => (
              <div key={i} className="flex-1 rounded-t-md bg-forest/15">
                <div
                  className="rounded-t-md bg-forest"
                  style={{ height: `${h}%`, minHeight: 6 }}
                />
              </div>
            ))}
          </div>
          <p className="mt-2 text-[11px] text-muted-foreground">Últimos 7 meses</p>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div className="rounded-2xl border border-border bg-card p-3">
            <Home className="h-4 w-4 text-teal" />
            <p className="mt-1.5 text-lg font-extrabold text-forest">+78%</p>
            <p className="text-[10px] text-muted-foreground">Habitacional</p>
          </div>
          <div className="rounded-2xl border border-border bg-card p-3">
            <GraduationCap className="h-4 w-4 text-teal" />
            <p className="mt-1.5 text-lg font-extrabold text-forest">+41%</p>
            <p className="text-[10px] text-muted-foreground">Escolaridad</p>
          </div>
        </div>
      </div>

      {/* Right: alerts + recommendation */}
      <div className="space-y-3">
        <div className="rounded-2xl border border-border bg-card p-4">
          <div className="flex items-center justify-between">
            <p className="text-xs font-medium text-muted-foreground">Alertas de IA</p>
            <span className="rounded-full bg-lime px-2 py-0.5 text-[10px] font-semibold text-forest">3 nuevas</span>
          </div>
          <div className="mt-3 space-y-2">
            <div className="flex items-start gap-2 rounded-xl bg-muted px-3 py-2">
              <Bell className="mt-0.5 h-3.5 w-3.5 shrink-0 text-destructive" />
              <p className="text-[11px] leading-snug text-foreground">Filtraciones en ventanas · 18 viviendas</p>
            </div>
            <div className="flex items-start gap-2 rounded-xl bg-muted px-3 py-2">
              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-teal" />
              <p className="text-[11px] leading-snug text-foreground">Mejora en empleo · barrio Norte</p>
            </div>
          </div>
        </div>
        <div className="rounded-2xl border border-teal/20 bg-forest p-4">
          <div className="flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-lime" />
            <p className="text-[11px] font-semibold text-lime">Recomendación</p>
          </div>
          <p className="mt-1.5 text-[11px] leading-snug text-cream/90">
            Revisar proveedor de aberturas para reducir reportes de filtraciones.
          </p>
          <button className="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-lime">
            Ver detalle <ArrowUpRight className="h-3 w-3" />
          </button>
        </div>
      </div>
    </div>
  )
}

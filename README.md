<h1 align="center">FIDE / Fidetech</h1>

<p align="center">
  <strong>De la conversación al dato, sin abrir una computadora.</strong>
</p>

<p align="center">
  Un sistema de seguimiento post-intervención para ONGs.<br/>
  Nota de voz por WhatsApp → transcripción → análisis con IA → dashboard en vivo.<br/>
  <em>Costo recurrente: <b>$0 por mes</b>.</em>
</p>

<p align="center">
  <a href="https://fidetech-dashboard.vercel.app">🌐 Dashboard live</a> ·
  <a href="#cómo-probarlo-en-30-segundos">📱 Probar el bot</a> ·
  <a href="#arquitectura">🏗 Arquitectura</a> ·
  <a href="#por-qué-cuesta-0">💸 Por qué $0</a>
</p>

---

## El problema

Las ONGs hacen un trabajo enorme: construyen viviendas, reparten alimentos, acompañan familias en situación de vulnerabilidad. **Pero casi ninguna mide qué pasa después.** El resultado:

- La organización no sabe si su intervención mejoró la vida de las personas.
- Los donantes no ven evidencia de impacto.
- El equipo de campo repite los mismos errores porque no hay forma sistemática de capturar lo que aprende cada visita.

**¿Por qué se pierde la información?** No por falta de voluntad. Por falta de *un momento operativo* en el que cargar el dato sea más barato que no cargarlo.

Hablamos con Techo Argentina y vimos su realidad:

- **Equipo chico** (4-5 personas para cientos de familias en seguimiento).
- **Sin presupuesto técnico** — no van a contratar developers ni pagar SaaS.
- **La planilla actual** tiene 70+ columnas, fechas vencidas, datos dispersos.
- **Las entrevistas se hacen por llamada**: el rep cuelga, vuelve a la oficina (o no), y la transcripción nunca pasa.
- **Alta rotación**: cuando alguien se va, su conocimiento sobre 30 familias se va con ella.

El síntoma es "hagamos un mejor sistema de carga de datos". **La causa raíz es: el momento entre la conversación y el dato es donde se pierde el impacto.** Atacamos ese momento exacto.

---

## La solución

**Un único número de WhatsApp.** Eso es todo lo que el rep de campo tiene que usar.

```
1. El rep llama a la familia y conversa (15-30 min).
2. Cuelga, mantiene apretado WhatsApp, dicta un resumen de 30 segundos.
3. Manda el audio al bot.
4. ~5 segundos después: el bot responde con
   ⭐ satisfacción (1-5), resumen, temas, quejas extraídas.
5. El dashboard del equipo de impacto se actualiza en vivo.
```

No hay app que instalar. No hay portal que aprender. No hay formulario que llenar. Solo una conversación de WhatsApp, como cualquier otra.

### Lo que hace el bot

| Comando del rep | Qué responde |
|---|---|
| `qué familias tengo que entrevistar` | Lista priorizada de sus familias asignadas con fechas, estado (🔴 vencida / 🟡 hoy / 🟢 agendada) **+ guía de entrevista antropológica de 14 preguntas** |
| `mostrame Familia Pérez` | Ficha completa con última entrevista, satisfacción, quejas, comentarios |
| `impacto` / `stats` | Resumen ejecutivo del trabajo del equipo |
| `agregá admin +54...` | Suma a un nuevo representante |
| `asigná Familia X a +54...` | Reasigna una familia a otro rep |
| **🎤 Audio de WhatsApp** | Lo procesa como entrevista — auto-detecta a qué familia se refiere |
| `ayuda` | Menú completo en lenguaje natural |

### Lo que ve el equipo de coordinación / impacto

Dashboard en Vercel con datos en vivo desde Supabase:

- **Familias** — lista operativa con ID BEN, partido/barrio, tipo de construcción, responsable, próximo monitoreo, estado de urgencia.
- **Reportes** — satisfacción promedio, cobertura, evolución mensual, top quejas, top temas, actividad semanal del bot, satisfacción por tipo de construcción, ranking de actividad por representante.
- **Reportes IA** — chat con Gemini sobre el dataset real. Preguntá *"hacé un gráfico de las familias que tardamos en entrevistar por impuntualidad"* o *"comparame la satisfacción por tipo de construcción"* y devuelve respuesta + gráfico + tabla, citando solo las fuentes reales.

---

## Cómo probarlo en 30 segundos

### 1. Dashboard

🌐 **https://fidetech-dashboard.vercel.app** — contraseña `fidetech-demo`

### 2. Bot de WhatsApp

📱 Mandale un mensaje a **+1 202 490 7916** (número real de Kapso).

Si tu número está en la lista de admins, podés ejecutar comandos. Si no, el bot te explica cómo te puede agregar el equipo.

### 3. Demo end-to-end (90 segundos)

1. **`qué familias tengo que entrevistar`** → bot devuelve cola priorizada + guía de entrevista de 14 preguntas.
2. **Mandá una nota de voz** (~25 s) hablando como si fueras la familia: *"Hola, soy Rosa Cabrera. La casa nos cambió la vida. Una sola queja: gotera en la cocina cuando llueve. Le pongo un cinco."*
3. ~5 s después, el bot responde con análisis estructurado (⭐ 5/5, temas, quejas).
4. Refrescá el dashboard → la nueva entrevista ya aparece. KPIs y charts actualizados.
5. En `/reportes-ia` tipeá *"hacé un gráfico de las casas que hicimos por barrio"* → Gemini devuelve bar chart real.

---

## Arquitectura

```
       ┌──────────────────────────────────┐
       │ Rep de campo (WhatsApp)          │
       │ +54 9 11 ...  ·  +54 9 11 ...    │
       └────────────┬─────────────────────┘
                    │ Voice / texto
                    ▼
              ┌───────────┐
              │   Kapso   │   WhatsApp Cloud API
              │           │   + transcripción (Whisper)
              └─────┬─────┘
                    │ HTTPS webhook (HMAC-firmado)
                    ▼
   ┌────────────────────────────────────────────────┐
   │       Supabase Edge Functions (Deno)           │
   │                                                │
   │  • whatsapp-webhook ─ router + admin commands  │
   │  • ai-reports       ─ NL → JSON con gráfico    │
   │  • impact-nudge     ─ cron semanal de cola     │
   │  • demo-control     ─ /state /reset            │
   │                                                │
   │  Todas las llamadas a Gemini pasan por         │
   │  _shared/llm.ts (primario + fallback + 429)    │
   └────────────────┬───────────────────────────────┘
                    │
        ┌───────────▼────────────────┐
        │  Supabase Postgres + PostGIS│
        │                             │
        │  families  · interviews     │
        │  admins    · messages       │
        │  v_impact_summary  ·  v_*   │  (5 views agregadas)
        └───────────┬─────────────────┘
                    │ service_role (server-side)
                    ▼
        ┌───────────────────────────┐
        │ Dashboard (Next.js 14)    │
        │ Hosted on Vercel          │
        │                           │
        │ /             Familias    │
        │ /reportes     Charts      │
        │ /reportes-ia  Chat IA     │
        └───────────────────────────┘
```

### Decisiones de diseño

- **WhatsApp es el único punto de entrada del campo.** Cero apps que instalar.
- **Postgres es la fuente de verdad.** Notion sync, exports, integraciones — todo opcional.
- **Service-role solo en el servidor.** El navegador nunca ve la clave. El dashboard tiene su propio password gate.
- **Gemini con anti-hallucination guards.** Prompts prohíben inventar nombres/categorías; permiten contar, agrupar y promediar sobre datos reales.
- **Pre-aggregaciones para preguntas frecuentes** (`overdue_monitoring`, `houses_by_barrio`, `v_satisfaction_by_construction`) → respuestas instantáneas + datos correctos.
- **La guía de entrevista es una constante compartida** entre el comando `qué familias tengo que entrevistar` y el cron semanal `impact-nudge`. Misma guía para todo el equipo → datos comparables.

---

## Por qué cuesta $0

| Componente | Servicio | Plan | Headroom |
|---|---|---|---|
| WhatsApp Cloud API | [Kapso](https://kapso.ai) | Developer | Suficiente para piloto con 1 ONG |
| Backend serverless | Supabase Edge Functions (Deno) | Free tier | 500k invocaciones/mes |
| Base de datos | Supabase Postgres + PostGIS | Free tier | 500 MB |
| Object storage | Supabase Storage | Free tier | 1 GB (audio guardado) |
| Cron jobs | pg_cron + pg_net | Free | sin límite operativo |
| LLM (transcripción → análisis) | Gemini Flash + Flash Lite vía Google AI Studio | Free tier | 15 req/min, 1500 req/día |
| Dashboard hosting | Vercel | Free (Hobby) | Suficiente |

**A 100 familias activas usamos ~3% de la cuota de Gemini y <1% de las invocaciones de Supabase.** El producto escala a varias ONGs sin pagar.

> No es "barato". No es "freemium". Es **$0 recurrentes verificables**, hoy. Si Techo lo adopta esta semana, la línea de gasto sigue en cero el mes que viene.

---

## Track 3 — Impacto

> **¿La información se puede registrar en el momento y el lugar, sin abrir una computadora?**

**Sí, ese es exactamente el corazón del producto.**

- **Sin computadora.** Nunca.
- **Sin app.** WhatsApp y nada más.
- **Sin formulario.** Una nota de voz.
- **Sin internet estable.** WhatsApp anda con 2G y reintenta solo.
- **Sin demora.** La entrevista se registra en el momento, no "cuando vuelva a la oficina" (= nunca).
- **Sin perder contexto.** El transcript completo se guarda, no solo el resumen.

Los reps de campo (Lautaro, Cata CIER, Dami Reinero, Maia Irazu, Virgilio Gregorini, Jonatan Alvarez en el dataset de Techo) operan donde están: en su casa, en el colectivo, en la cocina, con el teléfono en la mano. El dato existe donde antes había silencio.

---

## Estructura del repo

```
Fidetech/
├── README.md                              ← este archivo
├── supabase/
│   ├── config.toml                        ← Supabase project config
│   ├── migrations/                        ← Schema + seed data
│   │   ├── 20260606160000_impact.sql      ← families + interviews + views
│   │   ├── 20260606160100_impact_seed.sql ← demo families + interviews
│   │   ├── 20260606170000_families_expand ← columnas operativas
│   │   ├── 20260606170100_families_reseed ← 15 familias con datos reales-style
│   │   ├── 20260606180000_reportes_data   ← interviews extras + 2 vistas nuevas
│   │   └── ... cron + RPCs + drops
│   │
│   └── functions/                         ← Edge Functions (Deno)
│       ├── _shared/
│       │   ├── env.ts                     ← Validación de env vars
│       │   ├── db.ts                      ← Supabase client (service role)
│       │   ├── kapso.ts                   ← Cliente WhatsApp + verify signature
│       │   ├── llm.ts                     ← Gemini wrapper con fallback
│       │   ├── prompts.ts                 ← Prompts + InterviewGuide constante
│       │   └── report-llm.ts              ← LLM dedicado para reportes
│       ├── whatsapp-webhook/              ← Router principal del bot
│       ├── ai-reports/                    ← NL → reporte JSON + chart
│       ├── impact-nudge/                  ← Cron semanal de cola
│       └── demo-control/                  ← /state /reset
│
├── dashboard/                              ← Next.js 14 + Tailwind
│   ├── app/
│   │   ├── page.tsx                       ← Landing FIDE
│   │   ├── dashboard/                     ← Lista de familias
│   │   ├── reportes/                      ← Charts + análisis
│   │   ├── reportes-ia/                   ← Chat IA sobre dataset
│   │   ├── login/                         ← Password gate
│   │   └── api/
│   │       ├── login/route.ts             ← Cookie setter
│   │       └── reportes-ia/route.ts       ← Proxy al edge function
│   ├── components/                        ← UI (FamiliesCardList, ChartCards, etc.)
│   │   ├── fide/                          ← Componentes de la landing
│   │   ├── ui/                            ← shadcn primitives
│   │   └── *.tsx                          ← Componentes del dashboard
│   ├── lib/supabase.ts                    ← Server-only client
│   ├── middleware.ts                      ← Auth gate
│   ├── tailwind.config.ts                 ← Design tokens (forest green + lime)
│   └── package.json
│
└── docs/
    ├── PRD.md
    ├── DEMO.md
    └── ARCHITECTURE.md
```

---

## Stack técnico

**Backend**

- [Supabase](https://supabase.com) (Postgres 17 + PostGIS + pg_cron + Edge Functions + Storage)
- [Deno](https://deno.com) (runtime de las Edge Functions)
- [Kapso](https://kapso.ai) (WhatsApp Cloud API proxy + transcripción de audio con Whisper)
- [Gemini Flash + Flash Lite](https://ai.google.dev) (NLU + análisis de transcript + reportes IA)

**Frontend**

- [Next.js 14](https://nextjs.org) (App Router, Server Components, Server Actions)
- [Tailwind CSS](https://tailwindcss.com) (design tokens custom)
- [Recharts](https://recharts.org) (gráficos)
- [Lucide](https://lucide.dev) (íconos)
- [Vercel](https://vercel.com) (hosting)

**Lenguaje** TypeScript en todos lados.

---

## Cómo correrlo localmente

> ⚠ El producto **ya está deployado y funcionando**. Estas instrucciones son por si querés correr una instancia propia.

### Requisitos

- Node 20+, npm
- [Supabase CLI](https://supabase.com/docs/guides/cli) (`scoop install supabase` en Windows, `brew install supabase/tap/supabase` en macOS)
- Cuenta gratuita en Supabase, Vercel, Google AI Studio (para Gemini), y Kapso.

### 1. Backend (Supabase)

```bash
cd supabase
supabase login
supabase projects create fidetech --org-id <tu-org-id> --db-password <random> --region us-east-1 --yes
supabase link --project-ref <ref-que-te-devolvió>
supabase db push --include-all

supabase secrets set \
  KAPSO_API_KEY=... \
  KAPSO_PHONE_NUMBER_ID=... \
  KAPSO_BASE_URL=https://api.kapso.ai/meta/whatsapp \
  KAPSO_GRAPH_VERSION=v23.0 \
  KAPSO_WEBHOOK_SECRET=... \
  GEMINI_API_KEY=... \
  GEMINI_MODEL=gemini-2.5-flash-lite \
  GEMINI_FALLBACK_MODEL=gemini-2.5-flash \
  ADMIN_PHONES=+54... \
  DEMO_TOKEN=$(openssl rand -hex 16) \
  CRON_SECRET=$(openssl rand -hex 32)

supabase functions deploy whatsapp-webhook --no-verify-jwt
supabase functions deploy ai-reports
supabase functions deploy impact-nudge --no-verify-jwt
supabase functions deploy demo-control --no-verify-jwt
```

Registrá el webhook de Kapso apuntando a `https://<ref>.functions.supabase.co/whatsapp-webhook`.

### 2. Dashboard (Vercel)

```bash
cd dashboard
npm install
cp .env.example .env.local       # llená con tus valores
npm run dev                      # http://localhost:3000
# o, para deployar:
vercel link
vercel env add SUPABASE_URL production
vercel env add SUPABASE_SERVICE_ROLE_KEY production
vercel env add DASHBOARD_PASSWORD production
vercel deploy --prod
```

---

## Roadmap (próximos pasos si seguimos)

- [ ] **Piloto con 2 reps de Techo** durante 2 meses → métricas reales de adopción y cobertura.
- [ ] **Importar la base actual de Techo** (CSV de monitoreos) → mapping automático con confirmación humana.
- [ ] **Multi-ONG** (~4 semanas) → activar `org_id` partitioning + onboarding de la segunda ONG.
- [ ] **Dashboard read-only para donantes** (link público con código corto) → la ONG comparte el link en su reporte trimestral, los donantes ven el impacto en vivo.
- [ ] **Auto-refresh en vivo del dashboard** vía Supabase Realtime channels.
- [ ] **Sync bidireccional con Notion** para ONGs que ya viven ahí.
- [ ] **Modo offline-first** del rep: tipear `entrevista de Familia X: <texto>` como fallback si no hay tiempo de mandar audio.

---

## Rubrica — punteo

| # | Criterio | Cómo lo cumplimos |
|---|---|---|
| 1 | **Causa raíz + conocimiento ONG** | Identificamos el momento exacto donde se pierde el dato (entre la llamada y la planilla). Conocemos la realidad de equipos chicos, sin tech budget, con planillas de 70 columnas (usamos la real de Techo como referencia). |
| 2 | **WhatsApp + offline + $0** | WhatsApp es el único canal. Funciona en 2G en Android básico. Stack 100% gratuito documentado arriba. |
| 3 | **MVP funciona** | Está corriendo en producción **ahora mismo**. Dashboard + bot + IA, ambos con datos reales en Supabase y Gemini. |
| 4 | **Adopción <30 min** | Sin app. Sin documentación. `ayuda` enseña sola. El primer comando del rep nuevo *es* el tutorial. |
| 5 | **Impacto sectorial** | Schema multi-ONG. Funciona para Techo, Banco de Alimentos, Cáritas, Manos en Acción, Fundación Sí — solo cambia el contenido del KB. |
| 6 | **Claridad de pitch** | "De la conversación al dato, sin abrir una computadora." Demo de 90s en vivo. |
| 7 | **Track 3 — Impacto** | El dato se registra en el momento y lugar de la conversación, **sin abrir una computadora**. ✅ |

---

## Licencia

MIT.

---

<p align="center">
  Hecho para el hackathon · 2026<br/>
  <em>"De la conversación al dato, sin abrir una computadora."</em>
</p>

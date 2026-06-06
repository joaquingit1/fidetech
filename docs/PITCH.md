# Fidetech — pitch deck en una página

Para leer en el escenario o repartir en PDF.

---

## La promesa (30 segundos)

> Fidetech es un asistente de WhatsApp que reemplaza la planilla, los cinco grupos de obra y las horas de respuesta manual del Encargado. **Una sola conversación coordina al voluntario desde *"Hola, soy Lautaro"* hasta la foto de la casa terminada** — pasando por recordatorios, preguntas, derivaciones, y la próxima obra cerca tuyo. La ONG no aprende ninguna herramienta nueva: habla con Fidetech como con cualquier contacto. **Cuesta $0 al mes y se adopta en 30 minutos.**

---

## El problema concreto

Techo construye ~500 viviendas/año con voluntarios rotativos. La realidad de hoy:

- **5 grupos de WhatsApp por obra.** Información dispersa. Voluntarios duplicados. Mensajes que nadie ve.
- **4 hs/semana** del Encargado contestando *"¿qué llevo?"* y *"¿dónde estaciono?"*.
- **Un Excel** que nadie mantiene actualizado.
- **70%+ de churn** después de la primera obra: no hay foto del cierre, no hay invitación a la próxima, no hay seguimiento.
- **Equipo fijo de 10-15 personas**, sin perfil técnico, sin presupuesto SaaS.

Necesitan algo que **conviva** con WhatsApp, no que se los reemplace.

---

## La solución, en una imagen

```
        Voluntario                  Encargado / Admin
            │                              │
            ▼                              ▼
   ┌──────────────────────────────────────────────┐
   │              Fidetech (WhatsApp)             │
   │                                              │
   │ • Onboarding NL: "soy Lautaro de Escobar"    │
   │ • Q&A grounded (Gemini + KB)                 │
   │ • Voz transcripta (Kapso → Whisper)          │
   │ • Recordatorios día-antes + día-de           │
   │ • Foto del cierre → broadcast personalizado  │
   │ • Recomendación de próxima obra              │
   │ • Admin completo por chat                    │
   └──────────────────────────────────────────────┘
            │
            ▼
   Supabase Postgres + Storage + pg_cron  ←─ $0
```

---

## Lo que cambia para la ONG

| Antes | Con Fidetech |
|---|---|
| 5 grupos por obra | 1 número, 1 contacto |
| Encargado responde FAQs todo el día | Encargado solo ve escalaciones |
| Excel desactualizado | Postgres como fuente de verdad |
| 70% no vuelve a otra obra | Foto del cierre + recomendación al instante |
| Reportes a sponsors armados a mano | `stats` te lo da listo para captura |
| Onboarding: PDF + formulario + email | *"Hola soy Lautaro de Escobar"* en un mensaje |

---

## Por qué $0

| Componente | Servicio | Costo |
|---|---|---|
| WhatsApp Cloud API | Kapso (cuenta dev) | $0 |
| Backend | Supabase Edge Functions + Postgres + pg_cron + Storage | $0 (free tier, hasta 500k invocaciones/mes) |
| NLU + Q&A | Google AI Studio — Gemini Flash | $0 (15 req/min · 1500 req/día gratis) |
| Hosting | — (todo serverless) | $0 |

**100 voluntarios activos** = ~3% de la cuota Gemini, <1% de las invocaciones Supabase. El costo escala a varias ONGs sin pagar.

---

## Multi-NGO

El schema ya tiene `org_id`. Para una ONG distinta solo cambia el KB:

| ONG | Cambia |
|---|---|
| **Banco de Alimentos** | obras → jornadas de logística; KB con normas alimentarias |
| **Cáritas** | obras → eventos puntuales; KB con vestimenta para visitas |
| **Manos en Acción** | obras → expediciones rurales; KB con permisos y transporte |
| **Fundación Sí** | obras → recorridas; KB con protocolos de calle |

El modelo, el código, la infra: igual.

---

## Adopción real en 30 minutos

1. (5 min) NGO recibe el número del bot, lo agenda como contacto.
2. (5 min) Admin manda: *"crear obra Construcción Pilar el 20/6…"*. Aparece en DB.
3. (5 min) Admin manda: *"agregá admin +54… Camila"*. Camila ya tiene poderes.
4. (15 min) Equipo edita el KB inicial (lo damos pre-seedeado para Techo, fácil de adaptar).

A los 30 minutos están operativos. Sin web, sin app, sin reuniones de onboarding.

---

## Crosswalk con el rubric (1 línea cada uno)

| # | Criterio | Cómo lo cumplimos |
|---|---|---|
| 1 | **Causa raíz** | Atacamos churn de voluntarios y horas del Encargado, no solo "te avisamos cuando hay obra". |
| 2 | **WhatsApp + offline + $0** | WA es el cliente. Recordatorio del día anterior viene con toda la info — funciona sin datos el día de la obra. Stack 100% gratis verificable. |
| 3 | **MVP funciona** | Está corriendo en producción ahora. Demoable con dos teléfonos. |
| 4 | **Adopción <30 min** | NL en todos los frentes. `ayuda` enseña sola. Onboarding del equipo Techo en 4 pasos. |
| 5 | **Impacto sectorial** | `org_id` multi-NGO. Misma plataforma sirve a Cáritas, Banco de Alimentos, etc. |
| 6 | **Pitch claro** | Una frase de 60 palabras explica el producto entero. Demo en 90s. |
| 7 | **Track 1: convivencia con WhatsApp** | El bot es *un contacto más*. No reemplaza los grupos, los descomprime. |

---

## Próximos pasos (si pasamos)

- **Mes 1**: piloto con 2 Encargados de Techo (1 zona AMBA).
- **Mes 2**: multi-NGO (segunda ONG sumada).
- **Mes 3**: dashboard pasivo de impacto para sponsors (read-only sobre Postgres).
- **Mes 6**: Notion sync bidireccional para ONGs que ya viven en Notion.

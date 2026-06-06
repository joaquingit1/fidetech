# Demo — 90 segundos en WhatsApp

Dos teléfonos:

| Rol | Número |
|---|---|
| **Voluntario** (Lautaro) | `+5491162264126` |
| **Admin / Encargado** | `+5491134721150` |
| **Bot** (Kapso) | **+1 202-490-7916** |

Estado pre-demo: 7 obras pre-cargadas (Lomas mañana, Escobar, Pilar, La Matanza, San Justo, Quilmes, San Miguel), 16 KB articles, 1 admin, 0 voluntarios.

## 30 segundos antes de salir

Desde el admin:

```
reset
```

→ Limpia participaciones, recordatorios, broadcasts, recomendaciones, conversation_state. Obras y admins quedan.

## El guion (90 s)

| t | Quien manda | Qué manda | Qué pasa |
|---|---|---|---|
| 0:00 | — | (slide) | "Fidetech. WhatsApp. $0." |
| 0:05 | Voluntario | `Hola, soy Lautaro de la obra de Escobar` *(o audio equivalente)* | Bot extrae nombre + obra → registra → confirma → **manda obra info + Encargado en un solo mensaje** |
| 0:20 | Voluntario | *(audio)* "¿qué tengo que llevar?" | Kapso transcribe → Gemini contesta del KB |
| 0:32 | Voluntario | "Mi auto se rompió, ¿con quién voy?" | Bot escala → manda tarjeta de contacto del Encargado + link wa.me |
| 0:45 | Admin | *(envía la foto de una casa terminada con caption)* `manda esta foto de Escobar a los que confirmaron` | Bot identifica el broadcast intent → busca obra Escobar → manda la foto a Lautaro con agradecimiento personalizado |
| 1:00 | Admin | `recomendá obras` | Bot corre el scoring → Lautaro recibe: *"Lautaro, tenemos *Construcción Pilar* el 20/6 cerca tuyo. ¿Te sumás? Respondé *sí me sumo*"* |
| 1:15 | Voluntario | `sí me sumo` | Bot detecta CONFIRM_RECOMMENDATION → crea participación confirmada en Pilar → confirma con detalles |
| 1:25 | Admin | `stats` | Bot devuelve resumen de impacto: voluntarios, obras, asistencia, recomendaciones |
| 1:30 | — | (slide) | "Sin app. Sin dashboard. $0." |

## Comandos por si algo pasa

Todo en lenguaje natural — no hay verbos reservados:

```
mostrame las obras
quiénes confirmaron para Escobar
crear obra Construcción Tigre el 25/6 a las 8 en Av Cazón 1234, encargado Sofía +5491155551234, llevar guantes, traer DNI
manda recordatorio mañana para Escobar
manda recordatorio hoy
agregá admin +5491155551234 Camila
listá admins
ayuda
reset
```

## Talking points (memorizá 4)

1. **Una sola conversación cubre todo el ciclo.** Onboarding → reminders → Q&A → cierre → reenganche.
2. **WhatsApp natural, sin app y sin dashboard.** La ONG ya vive ahí. No hay que enseñarles nada.
3. **$0 recurrente verificable.** Supabase free + Gemini free + Kapso dev. Escala a varias ONGs sin pagar.
4. **El cierre cierra el círculo.** La foto del Encargado se reenvía con agradecimiento personalizado. Eso es lo que trae a Lautaro de vuelta a la próxima obra.

## Diferencias clave con otras propuestas

- No es un chatbot que sustituye al WhatsApp existente — **es un contacto más** en el WhatsApp que la ONG ya usa.
- No es un dashboard que la ONG tiene que aprender — **los admins escriben natural** y la ONG se entera.
- No requiere voluntario hábil con tech — **acepta audios**, **acepta texto**, **acepta fotos**, todo en español rioplatense.

## Para terminar

> *"Cualquier ONG de Argentina que coordine voluntarios rotativos puede empezar a usar Fidetech esta semana. Sin reuniones de onboarding, sin migración de datos, sin costo. Solo se agregan un contacto nuevo."*

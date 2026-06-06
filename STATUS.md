# Status — Impact tracking pivot (live)

Updated 2026-06-06 19:13 UTC. Backend + dashboard both online 24/7. **$0 recurring.**

## What this product is now

Fidetech tracks the **post-construction impact** of NGO interventions on families. Representatives interview families ~6 months after the house is delivered, via voice notes forwarded to a WhatsApp bot. The bot transcribes (Kapso), analyzes (Gemini), and stores. A Vercel-hosted dashboard visualizes everything: satisfaction trends, top complaints, interview queue, recent interviews.

## Live URLs

| Surface | URL | Auth |
|---|---|---|
| **WhatsApp bot** | Send a message to **+1 202-490-7916** | `+5491134721150` is the bootstrap admin |
| **Dashboard** | https://fidetech-dashboard.vercel.app | Password gate — `fidetech-demo` |
| Supabase project | https://supabase.com/dashboard/project/cymipedggqlsiwuxhsyb | Owner-only |

## What's deployed

### Edge Functions (Supabase)
| Function | Purpose |
|---|---|
| whatsapp-webhook | Inbound router. Admin lane only (non-admins get an internal-system message). Voice notes → Gemini → interview record. |
| impact-nudge | Weekly cron, pings each representative about their oldest pending family. |
| demo-control | Internal `state` / `reset` for ops. |
| send-reminders, recommend-obras, notion-sync | **Stale.** Reference dropped tables. Will be deleted in a cleanup pass. |

### Postgres schema (after pivot)
- `families` (10 seeded across AMBA)
- `interviews` (4 pre-existing entries)
- `admins`, `orgs`, `messages`, `app_config` (kept)
- Views: `v_interview_queue`, `v_impact_summary`, `v_satisfaction_quarterly`, `v_complaints_ranked`, `v_themes_ranked`
- **Dropped:** obras, volunteers, participations, reminders, broadcasts, recommendations, escalations, kb_articles, conversation_state, v_recommender_candidates

### Dashboard (Vercel)
- Next.js 14 App Router + Tailwind + Recharts
- Server components, service-role Supabase client (key never shipped to client)
- Password-gated middleware
- Components: Sidebar, TopBar, KpiCard×4, FeaturedTodayCard, SatisfactionChart, ComplaintsChart, QueueList, RecentInterviews, CalendarMini
- Mediline-inspired green palette, mint background, soft shadows

## Demo (90 s, real voice note flow)

| t | Pantalla | Quien y qué |
|---|---|---|
| 0:00 | Slide | "Fidetech. Medí el impacto real de tu ONG. WhatsApp + dashboard. $0." |
| 0:08 | WhatsApp (admin `+5491134721150`) | `qué familias tengo que entrevistar` → bot lista 3 familias |
| 0:20 | WhatsApp (admin) | Manda voice note simulando la entrevista de Familia Cabrera: "Hola, soy Rosa Cabrera, la casa nos cambió la vida, todo perfecto, solo una grieta chiquita en la pared del fondo, le pongo un cinco." |
| 0:30 | WhatsApp (bot) | "🎧 Recibí el audio. Analizando…" → "✅ Entrevista de *Familia Cabrera* guardada. ⭐⭐⭐⭐⭐ (5/5). Resumen: …. Quejas: grieta en pared." |
| 0:45 | Dashboard | Refresh → KPI "4 entrevistas" → "5". Cola baja de 3 → 2. Aparece Cabrera en RecentInterviews. |
| 1:00 | Dashboard | Scroll → mostrar bar chart satisfacción + chart de quejas (goteras / canilla / grieta tienen tally) |
| 1:15 | WhatsApp (admin) | `mostrame Familia Pérez` → ficha + última entrevista |
| 1:25 | Slide | "Antes era invisible. Ahora se mide. $0/mes, WhatsApp + Vercel." |
| 1:30 | — | Fin |

## What's pre-seeded

- **10 families** spread across AMBA, built dates from 2 to 14 months ago.
- **4 pre-existing interviews** so the dashboard has data on first load.
- **3 families in the queue** (>6 months, no interview yet): Villalba (12m), González (9m), Cabrera (6m).
- **1 admin/representative**: Lautaro `+5491134721150`.

## Resetting between runs

From the admin phone:
```
reset
```
Wipes the interviews table. Families + admins stay.

## Re-deploy

Backend:
```powershell
cd C:\Users\jo\Documents\Fidetech
supabase db push                                            # if you changed migrations
supabase functions deploy whatsapp-webhook --no-verify-jwt
supabase functions deploy impact-nudge --no-verify-jwt
supabase functions deploy demo-control --no-verify-jwt
```

Dashboard:
```powershell
cd C:\Users\jo\Documents\Fidetech\dashboard
vercel deploy --prod --yes
```

## Caveats

- The stale edge functions (send-reminders, recommend-obras, notion-sync) are still deployed but their tables are gone. They'll error if called. Safe to delete with `supabase functions delete <name>` once you're sure no cron job references them.
- Gemini free-tier still has rate caps; current primary is `gemini-2.5-flash-lite` (1000 RPD, 15 RPM), fallback `gemini-2.5-flash`. The wrapper auto-retries 429 once with the server-supplied delay.
- The password gate stores the password in plaintext in the cookie. Fine for demo; rotate the password if the URL leaks.

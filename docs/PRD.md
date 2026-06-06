# Fidetech — Product Requirements (v0.1, hackathon scope)

## 1. Problem

NGOs in Argentina that operate with rotating volunteers — **Techo** is the canonical example — lose enormous value to logistics:
- volunteers churn at ~70% after 1–2 events,
- coordination happens in scattered WhatsApp groups + Google Sheets + word-of-mouth,
- the *Encargado* of each *obra* spends hours on reminders and same-day questions,
- there is no closing-the-loop story for the volunteer ("you built this house"), which is the single biggest driver of retention,
- volunteers near a new obra never hear about it.

## 2. Vision

A WhatsApp-first concierge that replaces the spreadsheet + group-chat sprawl with a single phone number. The volunteer experience is: text the number, get onboarded, get reminded, get answered, get a thank-you photo, get invited back. The NGO experience is: a Notion DB that auto-fills, an inbox that auto-clears, and a re-engagement engine.

## 3. Personas

### 3.1 Volunteer (Lucía, 23, student)
- New to Techo, signed up after seeing an IG story.
- Has WhatsApp, hates email, won't install an app.
- Needs: a friendly voice telling her *exactly* where to go, what to bring, who to call.
- Success: she shows up, builds a house, gets a photo of the finished home, comes back for the next one.

### 3.2 Encargado (Martín, 31, architect, leads obras on Saturdays)
- Manages a team of 12 volunteers per obra.
- Today: spends 4 hours/week answering "where do I park" and "do I need DNI?" on his personal WhatsApp.
- Needs: a bot that absorbs FAQs and pings him only for real edge cases. A one-tap way to broadcast the after-photo.

### 3.3 NGO operations (Camila, Techo program lead)
- Owns the Notion DB of volunteers + obras.
- Needs: real-time visibility (who confirmed, who attended, who submitted a photo), zero double-entry, evidence for sponsor reports.

## 4. Goals & non-goals

**Goals (hackathon demo, end-to-end working):**
1. A single WhatsApp number that onboards, reminds, answers, and broadcasts.
2. Bi-directional sync with a Notion volunteer + obras database.
3. Automated day-before / day-of reminders with location + what-to-bring + documents.
4. Q&A grounded in NGO knowledge base; smart escalation to the Encargado when out of scope.
5. Post-obra photo flow: optional from volunteers, broadcast from Encargado.
6. Recommendation: "next obra near you" message after a configurable cooldown.
7. Full backend runs on Supabase free tier (Postgres + Edge Functions + pg_cron + Storage). No Node server, no Render/Railway.
8. Reproducible 1m30 demo, triggered from a one-page control panel.

**Non-goals:**
- Multi-NGO tenancy, billing, white-label.
- Native mobile app.
- Voice notes transcription (nice-to-have, not for v0.1).
- Multi-language beyond es-AR.

## 5. Functional requirements

### 5.1 Onboarding
- F-1.1 New phone number messaging the bot triggers an onboarding flow: name → barrio → availability.
- F-1.2 On completion, row is created in `volunteers` and pushed to Notion.
- F-1.3 Idempotent: re-messaging an existing volunteer never duplicates.

### 5.2 Volunteer + Obras data
- F-2.1 Authoritative state lives in Postgres; Notion is the human-editable mirror.
- F-2.2 Notion edits are reconciled on cron (every 10 min) + on-demand via `/notion-sync?direction=pull`.
- F-2.3 Each obra has: name, date, start_time, location_label, address, lat/lng, encargado phone, what_to_bring (list), documents_required (list), notes, status.
- F-2.4 Each volunteer has: name, phone, barrio, availability, joined_at, last_obra_at, total_obras, opt_out.

### 5.3 Reminders
- F-3.1 Day-before reminder: sent at 18:00 ART, one message per `participations.status=confirmed` row whose obra is tomorrow.
- F-3.2 Day-of reminder: sent at 07:00 ART, with map link + Encargado contact card.
- F-3.3 Both reminders are idempotent (`reminders` table records `sent_at`).

### 5.4 Inbound conversation router
- F-4.1 Every inbound message hits `whatsapp-webhook`.
- F-4.2 Bot classifies the message: greeting, onboarding-step, Q&A, complex/escalation, photo-submission, encargado-broadcast, opt-out.
- F-4.3 Q&A is answered from `kb_articles` retrieved via simple keyword score (no vector DB needed for hackathon scope) + Claude grounding.
- F-4.4 Complex/out-of-scope → reply with the Encargado's contact card + log a row in `escalations`.

### 5.5 Encargado broadcast
- F-5.1 If sender phone matches `obras.encargado_phone` and message contains an image, treat as the obra-completion photo.
- F-5.2 Backend forwards the image + caption to every volunteer in `participations` for that obra (most recent obra by default; disambiguate by caption if multiple).
- F-5.3 Each forward is logged.

### 5.6 Volunteer photo submission
- F-6.1 Within 24h of obra end, prompting message goes out: "¿Querés mandar una foto? (opcional)".
- F-6.2 Inbound image from a volunteer in `participations.status=attended` is stored in Supabase Storage, linked to the row.

### 5.7 Recommendation
- F-7.1 Weekly cron: for each volunteer with `total_obras >= 1` and `last_obra_at >= 14 days ago`, find obras in the next 30 days within 25 km of their barrio centroid that they haven't participated in.
- F-7.2 Send a single message per volunteer per week max.

### 5.8 Admin / demo
- F-8.1 `demo-control` function exposes button-triggers for: `seed`, `trigger-day-before`, `trigger-day-of`, `simulate-encargado-photo`, `run-recommender`, `reset`.
- F-8.2 `admin/index.html` calls those endpoints with a token. All other surfaces are WhatsApp.

## 6. Non-functional

- **Cost**: $0 on Supabase free tier + Kapso developer tier. Stays under 500k function invocations/month at expected hackathon + pilot load.
- **Reliability**: webhooks idempotent (message ID dedupe). Cron retries on next tick on failure.
- **Privacy**: phone numbers are PII; never logged in plaintext outside Postgres. Storage bucket is private with signed URLs.
- **Latency**: bot replies < 3 s p95 (one Claude call + one Kapso send).

## 7. Success metrics (post-pilot)

- Time from "I want to volunteer" → first obra: < 7 days (today: 3+ weeks).
- % of confirmed volunteers who attend: > 75% (today: ~50%).
- % of volunteers who do a second obra within 60 days: > 35% (today: ~15%).
- Encargado WhatsApp inbound volume: −60%.

## 8. Open questions / future

- Voice notes (most volunteers send audio): plug Whisper or Claude audio.
- Multi-NGO: turn the schema into `org_id` partitioning.
- Sponsor-facing dashboard from `obras` + `participations` + photo storage.

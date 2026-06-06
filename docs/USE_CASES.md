# Use cases — step by step

Each use case lists: trigger → backend path → outbound message.

---

## UC-1: New volunteer onboards

**Trigger:** unknown phone sends any text to the WhatsApp number.

```
1. Kapso POSTs payload → whatsapp-webhook
2. router.ts: phone not in `volunteers` → start onboarding state machine
   2a. session row in `conversation_state` with step='ask_name'
3. reply: "¡Hola! Soy el asistente de Techo. ¿Cómo te llamás?"
4. user replies "Lucía"
5. router: state=ask_name → update name, step='ask_barrio'
6. reply: "Genial Lucía. ¿En qué barrio o localidad vivís?"
7. user replies "Lomas de Zamora"
8. router: → step='ask_availability'
9. reply: "¿Qué días podés ofrecer? (sábados / domingos / ambos)"
10. user replies "sábados"
11. router: write `volunteers` row → enqueue notion-sync push
12. reply: "Listo, te avisamos cuando haya una obra cerca tuyo 🏠"
```

---

## UC-2: Day-before reminder

**Trigger:** pg_cron job at 18:00 ART → `send-reminders` edge function with `kind=day_before`.

```
1. SQL: SELECT participations + obras WHERE obra.date = tomorrow
        AND status='confirmed'
        AND NOT EXISTS reminder(kind='day_before')
2. For each row:
   - render template with obra.what_to_bring + documents_required + map link
   - Kapso send text
   - INSERT reminders(kind='day_before', sent_at=now())
3. Idempotent: if cron fires twice, the NOT EXISTS guards it.
```

Example outbound:

```
🏠 Mañana hay obra en Lomas de Zamora (08:00).
📍 Coronel D'Elía 1234. https://maps.app.goo.gl/abc
🧰 Llevá: zapatillas cerradas, gorra, agua.
📄 Documentos: DNI.
👷 Encargado: Martín — +54 9 11 5555 1234
Responde STOP para no recibir más recordatorios.
```

---

## UC-3: Day-of reminder

**Trigger:** pg_cron at 07:00 ART → `send-reminders` with `kind=day_of`.

Same shape as UC-2, different copy ("Hoy a las 08:00…"), same idempotency key.

---

## UC-4: Q&A from knowledge base

**Trigger:** known volunteer sends "¿qué llevo?"

```
1. router classifies intent=Q&A (Claude → JSON {intent, query})
2. retrieve.ts: keyword-score over `kb_articles` (Spanish, lowercased, accent-stripped) → top 3
3. claude.answer(question, articles, obra_context_if_any) → grounded reply
4. Kapso send text
5. log to `messages` table
```

If retrieval score < threshold or Claude refuses → fall through to UC-5.

---

## UC-5: Complex question → forward to Encargado

**Trigger:** intent=ESCALATE *or* low-confidence Q&A *or* explicit "quiero hablar con alguien".

```
1. infer relevant obra: nearest confirmed obra to volunteer in next 7d
2. fetch obra.encargado_phone + encargado_name
3. reply with a vCard-style contact card + message:
   "Te paso con Martín, encargado de la obra. Mandale un wpp ahora ↓"
   + contact: WhatsApp link wa.me/<phone>
4. INSERT escalations(volunteer_id, obra_id, reason, created_at)
```

The Encargado's number is *always* sent — the bot never tries to multi-turn through complex logistics.

---

## UC-6: Post-obra volunteer photo (optional)

**Trigger:** scheduled 4h after `obra.end_time` (pg_cron @ 18:00 daily looking back).

```
1. for each volunteer in participations(status=attended) NOT prompted yet:
   send: "¿Cómo estuvo la obra de hoy? Si querés mandar una foto, dale 📸 (opcional)"
2. inbound image from that volunteer → store in Storage bucket `obra-photos`
3. update participations.photo_url, kind='volunteer'
```

---

## UC-7: Encargado broadcasts the finished-home photo

**Trigger:** any image inbound from a phone matching `obras.encargado_phone`.

```
1. router detects sender ∈ encargado_phones
2. find the encargado's most recent obra (status=in_progress or finished_today)
3. download Kapso media → upload to Storage bucket
4. for each participations(obra_id, status=attended):
   Kapso send image (URL or media_id) + caption:
     "¡Terminamos la obra en {{location}} 🏡! Gracias por ser parte, {{first_name}}."
5. INSERT broadcasts(obra_id, photo_storage_path, sent_count)
6. reply to Encargado: "Listo, mandé la foto a 12 voluntarios ✅"
```

If the encargado leads multiple recent obras, the caption disambiguates by name match.

---

## UC-8: Re-engagement / "similar obra near you"

**Trigger:** weekly pg_cron Sundays 18:00 → `recommend-obras`.

```
SELECT v.* FROM volunteers v
WHERE v.opt_out = false
  AND v.total_obras >= 1
  AND v.last_obra_at <= now() - interval '14 days'

For each v:
  candidates = obras
    WHERE date BETWEEN now() AND now()+30d
      AND ST_DWithin(obra.geo, v.barrio_geo, 25000)  -- 25 km
      AND id NOT IN (SELECT obra_id FROM participations WHERE volunteer_id=v.id)
  pick top 1 by date proximity + barrio match
  send: "Lucía, encontramos una obra cerca tuyo el {{date}} en {{barrio}}. ¿Te sumás?"
  log to recommendations table to throttle (max 1/week)
```

---

## UC-9: Opt-out / STOP

Any inbound containing `STOP`, `BAJA`, or `no quiero más` → set `volunteers.opt_out=true`, reply ack.

---

## UC-10: Admin / demo control

`admin/index.html` → calls `demo-control` function with `X-Demo-Token`:

| Button | Endpoint | Effect |
| --- | --- | --- |
| 🌱 Seed demo data | `POST /demo-control/seed` | Wipe + insert 1 obra tomorrow, 3 volunteers, kb_articles |
| ⏰ Trigger reminder (day-before) | `POST /demo-control/trigger?kind=day_before` | Forces UC-2 ignoring date guard |
| 🌅 Trigger reminder (day-of) | `POST /demo-control/trigger?kind=day_of` | Forces UC-3 |
| 📸 Simulate Encargado photo | `POST /demo-control/simulate-photo` | Plays UC-7 with a built-in sample image |
| 🔁 Run recommender | `POST /demo-control/recommend` | Forces UC-8 |
| ♻ Reset conversation state | `POST /demo-control/reset` | Clear `conversation_state` for a given phone |

---

## Edge cases handled

- **Duplicate inbound** (Kapso retries): dedupe on `whatsapp_message_id` unique index.
- **Volunteer in two obras same day**: reminders sent per-obra, contact-card uses the matching Encargado.
- **Encargado who is also a volunteer**: phone match precedence: Encargado role wins for image broadcasts; Q&A still works.
- **Number not in obras at all** but messages: bot replies with the org default escalation contact.
- **Notion offline / Notion 429**: write to Postgres always succeeds; sync retries on next cron.

# Architecture

## Stack

| Concern              | Choice                              | Why                                                    |
| -------------------- | ----------------------------------- | ------------------------------------------------------ |
| WhatsApp transport   | Kapso (Meta WhatsApp Cloud API)      | One number, REST, no Meta provisioning friction         |
| Backend runtime      | Supabase Edge Functions (Deno)       | Free tier, 500k invocations/mo, no idle server          |
| Database             | Supabase Postgres + PostGIS          | Geo queries for the recommender                         |
| Scheduling           | pg_cron + pg_net `http_post`         | Free, in-DB, calls Edge Functions on a schedule          |
| Object storage       | Supabase Storage (private bucket)    | For obra photos                                         |
| NLU / Q&A grounding  | Google Gemini Flash (`gemini-flash-latest`, AI Studio free tier) | $0 quota covers hackathon + early pilot; one model call per inbound |
| Mirror / human CRUD  | Notion API                          | NGO already uses Notion; humans edit there              |

Total recurring cost at hackathon + early pilot scale: **$0**. Gemini Flash is on the free AI Studio quota (~15 RPM / 1500 RPD), Supabase free tier covers DB + functions + cron + storage, Kapso developer tier covers the WhatsApp number.

## Data model

```
volunteers
  id uuid pk
  phone text unique           -- E.164, e.g. +5491155551234
  name text
  barrio text
  barrio_geo geography(point) -- centroid
  availability text[]         -- ['sat','sun']
  joined_at timestamptz
  last_obra_at timestamptz
  total_obras int default 0
  opt_out bool default false
  notion_page_id text
  org_id uuid                 -- ready for multi-tenant later

obras
  id uuid pk
  org_id uuid
  name text
  date date
  start_time time
  end_time time
  location_label text
  address text
  geo geography(point)
  encargado_name text
  encargado_phone text
  what_to_bring text[]
  documents_required text[]
  notes text
  status text                 -- planned | confirmed | in_progress | finished | cancelled
  notion_page_id text

participations
  id uuid pk
  volunteer_id uuid fk
  obra_id uuid fk
  status text                 -- invited | confirmed | attended | no_show
  rsvp_at timestamptz
  attended_at timestamptz
  photo_url text
  unique(volunteer_id, obra_id)

kb_articles
  id uuid pk
  org_id uuid
  question text
  answer text
  tags text[]
  embedding vector(384)       -- optional, for vector search later

conversation_state
  phone text pk
  step text                   -- onboarding step or 'idle'
  data jsonb
  updated_at timestamptz

messages
  id uuid pk
  whatsapp_message_id text unique
  phone text
  direction text              -- in | out
  body text
  media_url text
  intent text
  obra_id uuid
  created_at timestamptz

reminders
  id uuid pk
  obra_id uuid fk
  volunteer_id uuid fk
  kind text                   -- day_before | day_of | post_obra
  sent_at timestamptz
  unique(obra_id, volunteer_id, kind)

broadcasts
  id uuid pk
  obra_id uuid fk
  photo_storage_path text
  sent_count int
  created_at timestamptz

escalations
  id uuid pk
  volunteer_id uuid fk
  obra_id uuid
  reason text
  encargado_phone text
  created_at timestamptz

recommendations
  id uuid pk
  volunteer_id uuid fk
  obra_id uuid fk
  sent_at timestamptz
  unique(volunteer_id, obra_id)
```

## Edge functions

```
supabase/functions/
├── _shared/
│   ├── env.ts           validated env reader
│   ├── db.ts            supabase-js client (service role)
│   ├── kapso.ts         send text / send image / download media
│   ├── llm.ts           Gemini wrapper (intent + answer + admin parse)
│   ├── notion.ts        push/pull volunteers + obras
│   ├── prompts.ts       intent + Q&A system prompts (ES-AR)
│   ├── retrieve.ts      keyword scoring for kb_articles
│   └── render.ts        message templates for reminders + broadcasts
├── whatsapp-webhook/    inbound: route + reply (incl. chat-admin)
├── send-reminders/      cron: day-before + day-of + post-obra-prompt
├── recommend-obras/     cron: weekly "next obra near you"
├── notion-sync/         cron + manual: pull/push Notion <-> Postgres
└── demo-control/        internal HTTP called by chat-admin (no public surface)
```

Each function is one `index.ts` that:
1. validates the env,
2. authenticates the caller (Kapso signature for webhook, `DEMO_TOKEN` for demo-control, service role for cron),
3. does its job,
4. returns JSON.

## Inbound router decision tree (`whatsapp-webhook`)

```
verify Kapso signature
normalize payload (Kapso v2 → unified message)
dedupe on whatsapp_message_id
load volunteer by phone

if sender ∈ ADMIN_PHONES and has text:
  parse admin command via Gemini → if matches: run + reply, stop
elif message contains image and sender ∈ encargado_phones:
  → UC-7 broadcast
elif volunteer not found:
  → start onboarding state machine
elif conversation_state.step starts with 'onboarding_':
  → continue onboarding state machine
elif message contains image:
  → UC-6 store as volunteer photo
elif intent ∈ {STOP, BAJA, opt-out}:
  → UC-9 opt-out
else:
  classify intent via Gemini → {QNA | ESCALATE | THANKS | UNKNOWN}
  if QNA:
    retrieve top kb_articles; llm.answer; reply
    if low_confidence: fall through to ESCALATE
  if ESCALATE:
    → UC-5 escalation
  if THANKS:
    short ack
  if UNKNOWN:
    → UC-5 escalation
```

## Cron jobs (in `migrations/0002_cron.sql`)

```sql
select cron.schedule('reminders-day-before', '0 21 * * *',  -- 18:00 ART (UTC-3)
  $$ select net.http_post(
       url := 'https://<ref>.functions.supabase.co/send-reminders',
       headers := '{"x-cron-secret": "<secret>"}',
       body := '{"kind":"day_before"}'::jsonb
     ) $$);
select cron.schedule('reminders-day-of', '0 10 * * *',
  $$ ... kind=day_of $$);
select cron.schedule('reminders-post-obra', '0 21 * * *',
  $$ ... kind=post_obra $$);
select cron.schedule('recommend-obras', '0 21 * * 0',  -- Sunday 18:00 ART
  $$ ... /recommend-obras $$);
select cron.schedule('notion-pull', '*/10 * * * *',
  $$ ... /notion-sync?direction=pull $$);
```

## Sequence diagrams

### Inbound message

```
User → Kapso → POST /whatsapp-webhook
                 ↓ verifySignature
                 ↓ normalize
                 ↓ dedupe (messages.whatsapp_message_id)
                 ↓ load volunteer
                 ↓ Claude.classify  ──┐
                 ↓ retrieve.kb        │
                 ↓ Claude.answer      │ (parallel where possible)
                 ↓ Kapso.send  ───────┘
                 ↓ INSERT messages(direction='out')
              200 OK
```

### Reminder

```
pg_cron @ 18:00 ART
  → net.http_post → /send-reminders {kind:'day_before'}
                       ↓ SELECT participations + obras (tomorrow)
                       ↓ for each: render + Kapso.send + INSERT reminders
                    200 OK
```

### Encargado photo

```
Encargado → image → Kapso → /whatsapp-webhook
   ↓ phone ∈ encargado_phones
   ↓ Kapso.media.download → Storage.put
   ↓ SELECT participations(obra_id, status='attended')
   ↓ for each volunteer: Kapso.send(image, caption)
   ↓ INSERT broadcasts
   ← Kapso.send Encargado: "Listo, mandé la foto a N voluntarios"
```

## Security

- **Service role key** lives only as a function secret; never exposed.
- **Webhook signature** verified with `X-Kapso-Signature` HMAC-SHA256 over raw body.
- **DEMO_TOKEN** required on `demo-control` — rotated per event.
- **Storage** bucket is private; outbound image sends use signed URLs valid 24h.
- **Phone numbers** are PII; only stored in Postgres, never logged.

## What we'd add for production

1. Real vector search on `kb_articles` with `pgvector` instead of keyword score.
2. Two-way Notion webhooks (currently we poll).
3. Voice-note transcription (Claude audio).
4. Multi-tenant `org_id` partitioning + per-NGO Kapso phone numbers.
5. Sponsor dashboard reading from `obras` + `participations` + Storage.

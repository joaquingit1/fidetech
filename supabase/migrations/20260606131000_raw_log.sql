-- Raw inbound capture so we can debug what Kapso is actually sending.
-- Written to before any other processing in whatsapp-webhook. Safe to drop later.
create table if not exists webhook_raw_log (
  id uuid primary key default gen_random_uuid(),
  received_at timestamptz not null default now(),
  headers jsonb,
  body text,
  signature_header text
);

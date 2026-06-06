-- Cron jobs. pg_cron + pg_net are both available on Supabase free tier.
-- The function URLs and the secret are read from the `app.settings` GUC so the
-- migration can be deployed without hard-coding the project ref.
--
-- Set these once (e.g. from a Supabase SQL editor):
--   alter database postgres set "app.functions_base"
--     = 'https://<project-ref>.functions.supabase.co';
--   alter database postgres set "app.cron_secret" = '<random hex>';
--
-- Both Edge Functions read CRON_SECRET and 401 if it does not match.

create extension if not exists pg_cron;
create extension if not exists pg_net;

-- Helper: small wrapper so each scheduled call reads the live GUC values.
create or replace function _cron_call(path text, payload jsonb)
returns void language plpgsql security definer as $$
declare
  base text := current_setting('app.functions_base', true);
  secret text := current_setting('app.cron_secret', true);
begin
  if base is null then return; end if;
  perform net.http_post(
    url := base || path,
    headers := jsonb_build_object(
      'Content-Type', 'application/json',
      'x-cron-secret', coalesce(secret, '')
    ),
    body := payload
  );
end $$;

-- Reminders: day-before at 18:00 ART (= 21:00 UTC during AR standard time)
select cron.schedule(
  'reminders-day-before', '0 21 * * *',
  $$ select _cron_call('/send-reminders', jsonb_build_object('kind','day_before')) $$);

-- Reminders: day-of at 07:00 ART (= 10:00 UTC)
select cron.schedule(
  'reminders-day-of', '0 10 * * *',
  $$ select _cron_call('/send-reminders', jsonb_build_object('kind','day_of')) $$);

-- Post-obra prompt: 21:00 ART (= 00:00 UTC next day)
select cron.schedule(
  'reminders-post-obra', '0 0 * * *',
  $$ select _cron_call('/send-reminders', jsonb_build_object('kind','post_obra_prompt')) $$);

-- Recommender: Sunday 18:00 ART
select cron.schedule(
  'recommend-obras', '0 21 * * 0',
  $$ select _cron_call('/recommend-obras', jsonb_build_object()) $$);

-- Notion pull: every 10 minutes
select cron.schedule(
  'notion-pull', '*/10 * * * *',
  $$ select _cron_call('/notion-sync?direction=pull', jsonb_build_object()) $$);

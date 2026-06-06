-- Config table for pg_cron. We can't ALTER DATABASE in a Supabase migration
-- (no superuser), so we keep these as ordinary rows. demo-control and
-- whatsapp-webhook write these on first deploy via the service role.

create table if not exists app_config (
  key text primary key,
  value text
);

create or replace function _cron_call(path text, payload jsonb)
returns void language plpgsql security definer as $$
declare
  base text;
  secret text;
begin
  select value into base   from app_config where key = 'functions_base';
  select value into secret from app_config where key = 'cron_secret';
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

-- Weekly impact nudge: Mondays at 10:00 ART (= 13:00 UTC).
-- Sends a WhatsApp ping to each representative about their oldest pending family.
select cron.schedule(
  'impact-weekly-nudge', '0 13 * * 1',
  $$ select _cron_call('/impact-nudge', '{}'::jsonb) $$);

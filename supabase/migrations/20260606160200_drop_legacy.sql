-- Drop the volunteer-coordination tables now that we've pivoted to impact
-- tracking. Done as a single migration so the schema reflects the current
-- product reality. Per the user decision (2026-06-06).

drop view if exists v_recommender_candidates;
drop view if exists v_satisfaction_quarterly cascade;  -- recreated by impact migration; safe drop here
drop view if exists v_complaints_ranked cascade;
drop view if exists v_themes_ranked cascade;
drop view if exists v_interview_queue cascade;
drop view if exists v_impact_summary cascade;

-- We'll recreate the impact views below. Keep them last.

drop table if exists recommendations cascade;
drop table if exists escalations cascade;
drop table if exists broadcasts cascade;
drop table if exists reminders cascade;
drop table if exists participations cascade;
drop table if exists conversation_state cascade;
drop table if exists volunteers cascade;
drop table if exists obras cascade;
drop table if exists kb_articles cascade;

-- RPCs no longer used
drop function if exists set_volunteer_barrio_geo(uuid, double precision, double precision);
drop function if exists set_obra_geo(uuid, double precision, double precision);
drop function if exists _cron_call(text, jsonb);  -- recreated below

-- Recreate impact views (since they depend on tables that are still here).
create or replace view v_interview_queue as
  select
    f.*,
    (current_date - f.built_at)::int as days_since_build,
    (select count(*) from interviews i where i.family_id = f.id) as interviews_count,
    (select max(created_at) from interviews i where i.family_id = f.id) as last_interview_at
  from families f
  where f.built_at <= (current_date - interval '180 days')
    and not exists (select 1 from interviews i where i.family_id = f.id)
  order by f.built_at asc;

create or replace view v_impact_summary as
  select
    (select count(*) from families)::int as total_families,
    (select count(*) from interviews)::int as total_interviews,
    (select coalesce(round(avg(satisfaction_score)::numeric, 1), 0)
       from interviews where satisfaction_score is not null) as avg_satisfaction,
    (select count(*) from v_interview_queue)::int as queue_size,
    (select count(*) from interviews
       where created_at >= date_trunc('month', current_date))::int as interviews_this_month;

create or replace view v_satisfaction_quarterly as
  select
    to_char(date_trunc('quarter', created_at), 'YYYY-"Q"Q') as quarter,
    round(avg(satisfaction_score)::numeric, 2)::float as avg_score,
    count(*)::int as n
  from interviews
  where satisfaction_score is not null
  group by 1
  order by 1;

create or replace view v_complaints_ranked as
  select c as complaint, count(*)::int as n
  from interviews, unnest(complaints) as c
  group by c
  order by n desc;

create or replace view v_themes_ranked as
  select t as theme, count(*)::int as n
  from interviews, unnest(themes) as t
  group by t
  order by n desc;

-- Recreate the cron caller (drops/recreates from earlier migrations).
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

-- Unschedule the old volunteer crons (idempotent).
do $$ begin
  perform cron.unschedule('reminders-day-before');
  perform cron.unschedule('reminders-day-of');
  perform cron.unschedule('reminders-post-obra');
  perform cron.unschedule('recommend-obras');
  perform cron.unschedule('notion-pull');
exception when others then null;
end $$;

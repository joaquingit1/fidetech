-- Enrich the families table with the columns used by the NGO monitoring spreadsheet
-- (base de monitoreos). Lets the dashboard show a real operational view instead of
-- a generic "name + location" list.

alter table families add column if not exists id_ben text;
alter table families add column if not exists provincia text;
alter table families add column if not exists partido text;
alter table families add column if not exists barrio text;
alter table families add column if not exists tipo_construccion text;
alter table families add column if not exists status_cliente text;
alter table families add column if not exists ejecutivo_cuenta text;
alter table families add column if not exists ultimo_monitoreo date;
alter table families add column if not exists proximo_monitoreo date;
alter table families add column if not exists modalidad_proximo text;
alter table families add column if not exists responsable_proximo text;
alter table families add column if not exists se_monitorea boolean default true;
alter table families add column if not exists comentarios text;

create index if not exists families_id_ben_idx on families(id_ben);
create index if not exists families_proximo_monitoreo_idx on families(proximo_monitoreo);
create index if not exists families_status_idx on families(status_cliente);

-- Refresh the queue view to use the explicit `proximo_monitoreo` field when set,
-- falling back to "built_at + 180d" for legacy rows that don't have it.
drop view if exists v_interview_queue cascade;
create view v_interview_queue as
  select
    f.*,
    coalesce(f.proximo_monitoreo, (f.built_at + interval '180 days')::date) as scheduled_for,
    (current_date - f.built_at)::int as days_since_build,
    case
      when f.proximo_monitoreo is not null then (f.proximo_monitoreo - current_date)::int
      else null
    end as days_until_check,
    (select count(*) from interviews i where i.family_id = f.id) as interviews_count,
    (select max(created_at) from interviews i where i.family_id = f.id) as last_interview_at
  from families f
  where coalesce(f.se_monitorea, true) = true
    and not exists (select 1 from interviews i where i.family_id = f.id)
    and (
      f.proximo_monitoreo is not null
      or f.built_at <= (current_date - interval '180 days')
    )
  order by coalesce(f.proximo_monitoreo, (f.built_at + interval '180 days')::date) asc;

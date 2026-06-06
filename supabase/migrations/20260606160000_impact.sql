-- Impact tracking pivot: families + interviews + priority queue.
-- This replaces the volunteer coordination tables — those are dropped in a
-- subsequent migration so each step is reversible.

create table if not exists families (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  family_name text not null,                -- "Familia Pérez"
  contact_name text,                        -- "Marta Pérez"
  contact_phone text,                       -- E.164
  address text,
  location_label text,                      -- "Lomas de Zamora"
  geo geography(point, 4326),
  built_at date not null,                   -- handover date
  assigned_representative_phone text,       -- FK loosely to admins.phone
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists families_built_at_idx on families(built_at);
create index if not exists families_rep_idx on families(assigned_representative_phone);
create index if not exists families_geo_idx on families using gist (geo);

create trigger families_updated_at before update on families
  for each row execute function set_updated_at();

create table if not exists interviews (
  id uuid primary key default gen_random_uuid(),
  family_id uuid not null references families(id) on delete cascade,
  conducted_by_phone text,
  audio_url text,
  transcript text,
  satisfaction_score int check (satisfaction_score between 1 and 5),
  themes text[] default '{}',
  complaints text[] default '{}',
  summary text,
  raw_message_id text,                       -- whatsapp_message_id for audit
  created_at timestamptz not null default now()
);
create index if not exists interviews_family_idx on interviews(family_id);
create index if not exists interviews_created_at_idx on interviews(created_at desc);

-- Priority queue: families with build_at + 6 months <= today, no interview.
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

-- Single-row impact summary for the dashboard KPI cards.
create or replace view v_impact_summary as
  select
    (select count(*) from families)::int as total_families,
    (select count(*) from interviews)::int as total_interviews,
    (select coalesce(round(avg(satisfaction_score)::numeric, 1), 0)
       from interviews where satisfaction_score is not null) as avg_satisfaction,
    (select count(*) from v_interview_queue)::int as queue_size,
    (select count(*) from interviews
       where created_at >= date_trunc('month', current_date))::int as interviews_this_month;

-- Quarterly satisfaction series for the dashboard bar chart.
create or replace view v_satisfaction_quarterly as
  select
    to_char(date_trunc('quarter', created_at), 'YYYY-"Q"Q') as quarter,
    round(avg(satisfaction_score)::numeric, 2)::float as avg_score,
    count(*)::int as n
  from interviews
  where satisfaction_score is not null
  group by 1
  order by 1;

-- Flatten complaints + count for the ranking chart.
create or replace view v_complaints_ranked as
  select c as complaint, count(*)::int as n
  from interviews, unnest(complaints) as c
  group by c
  order by n desc;

-- Flatten themes too for richer reporting.
create or replace view v_themes_ranked as
  select t as theme, count(*)::int as n
  from interviews, unnest(themes) as t
  group by t
  order by n desc;

create or replace function set_family_geo(family_id uuid, lat double precision, lng double precision)
returns void language sql security definer as $$
  update families
  set geo = ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography
  where id = family_id;
$$;

-- Fidetech initial schema.
-- One NGO for now (Techo). Multi-tenancy is wired via org_id but not enforced.

create extension if not exists "pgcrypto";
create extension if not exists "postgis";

create table if not exists orgs (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  timezone text not null default 'America/Argentina/Buenos_Aires',
  default_escalation_phone text,
  created_at timestamptz not null default now()
);

create table if not exists volunteers (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  phone text not null unique,
  name text,
  barrio text,
  barrio_geo geography(point, 4326),
  availability text[] default '{}',
  joined_at timestamptz not null default now(),
  last_obra_at timestamptz,
  total_obras int not null default 0,
  opt_out boolean not null default false,
  notion_page_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists volunteers_org_idx on volunteers(org_id);
create index if not exists volunteers_phone_idx on volunteers(phone);
create index if not exists volunteers_barrio_geo_idx on volunteers using gist (barrio_geo);

create table if not exists obras (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  name text not null,
  date date not null,
  start_time time not null default '08:00',
  end_time time not null default '17:00',
  location_label text,
  address text,
  geo geography(point, 4326),
  encargado_name text,
  encargado_phone text,
  what_to_bring text[] default '{}',
  documents_required text[] default '{}',
  notes text,
  status text not null default 'planned'
    check (status in ('planned','confirmed','in_progress','finished','cancelled')),
  notion_page_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists obras_org_idx on obras(org_id);
create index if not exists obras_date_idx on obras(date);
create index if not exists obras_geo_idx on obras using gist (geo);
create index if not exists obras_encargado_idx on obras(encargado_phone);

create table if not exists participations (
  id uuid primary key default gen_random_uuid(),
  volunteer_id uuid not null references volunteers(id) on delete cascade,
  obra_id uuid not null references obras(id) on delete cascade,
  status text not null default 'invited'
    check (status in ('invited','confirmed','attended','no_show','cancelled')),
  rsvp_at timestamptz,
  attended_at timestamptz,
  photo_url text,
  created_at timestamptz not null default now(),
  unique (volunteer_id, obra_id)
);

create index if not exists participations_obra_idx on participations(obra_id);
create index if not exists participations_volunteer_idx on participations(volunteer_id);

create table if not exists kb_articles (
  id uuid primary key default gen_random_uuid(),
  org_id uuid not null references orgs(id) on delete cascade,
  question text not null,
  answer text not null,
  tags text[] default '{}',
  created_at timestamptz not null default now()
);

create index if not exists kb_org_idx on kb_articles(org_id);
create index if not exists kb_tags_idx on kb_articles using gin (tags);

create table if not exists conversation_state (
  phone text primary key,
  step text not null default 'idle',
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

create table if not exists messages (
  id uuid primary key default gen_random_uuid(),
  whatsapp_message_id text unique,
  phone text not null,
  direction text not null check (direction in ('in','out')),
  body text,
  media_url text,
  intent text,
  obra_id uuid references obras(id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists messages_phone_idx on messages(phone, created_at desc);

create table if not exists reminders (
  id uuid primary key default gen_random_uuid(),
  obra_id uuid not null references obras(id) on delete cascade,
  volunteer_id uuid not null references volunteers(id) on delete cascade,
  kind text not null check (kind in ('day_before','day_of','post_obra_prompt')),
  sent_at timestamptz not null default now(),
  unique (obra_id, volunteer_id, kind)
);

create table if not exists broadcasts (
  id uuid primary key default gen_random_uuid(),
  obra_id uuid not null references obras(id) on delete cascade,
  photo_storage_path text not null,
  caption text,
  sent_count int not null default 0,
  created_at timestamptz not null default now()
);

create table if not exists escalations (
  id uuid primary key default gen_random_uuid(),
  volunteer_id uuid references volunteers(id) on delete set null,
  obra_id uuid references obras(id) on delete set null,
  reason text,
  encargado_phone text,
  created_at timestamptz not null default now()
);

create table if not exists recommendations (
  id uuid primary key default gen_random_uuid(),
  volunteer_id uuid not null references volunteers(id) on delete cascade,
  obra_id uuid not null references obras(id) on delete cascade,
  sent_at timestamptz not null default now(),
  unique (volunteer_id, obra_id)
);

-- Bump updated_at on relevant rows
create or replace function set_updated_at() returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

create trigger volunteers_updated_at before update on volunteers
  for each row execute function set_updated_at();
create trigger obras_updated_at before update on obras
  for each row execute function set_updated_at();

-- View for the recommender: candidate (volunteer, obra) pairs
create or replace view v_recommender_candidates as
select
  v.id as volunteer_id,
  v.name as volunteer_name,
  v.phone as volunteer_phone,
  v.barrio as volunteer_barrio,
  o.id as obra_id,
  o.name as obra_name,
  o.date as obra_date,
  o.location_label as obra_label,
  ST_Distance(v.barrio_geo, o.geo) as distance_m
from volunteers v
cross join obras o
where v.opt_out = false
  and v.total_obras >= 1
  and (v.last_obra_at is null or v.last_obra_at <= now() - interval '14 days')
  and o.date between current_date and current_date + interval '30 days'
  and o.status in ('planned','confirmed')
  and v.barrio_geo is not null and o.geo is not null
  and ST_DWithin(v.barrio_geo, o.geo, 25000)
  and not exists (
    select 1 from participations p
    where p.volunteer_id = v.id and p.obra_id = o.id
  )
  and not exists (
    select 1 from recommendations r
    where r.volunteer_id = v.id and r.obra_id = o.id
  );

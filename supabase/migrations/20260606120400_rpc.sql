-- RPCs callable from supabase-js to set geography columns safely.
-- The supabase JS client serializes values as JSON, and Postgres geography
-- has no implicit cast from text, so we wrap the cast here.

create or replace function set_volunteer_barrio_geo(
  volunteer_id uuid, lat double precision, lng double precision
) returns void language sql security definer as $$
  update volunteers
  set barrio_geo = ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography
  where id = volunteer_id;
$$;

create or replace function set_obra_geo(
  obra_id uuid, lat double precision, lng double precision
) returns void language sql security definer as $$
  update obras
  set geo = ST_SetSRID(ST_MakePoint(lng, lat), 4326)::geography
  where id = obra_id;
$$;

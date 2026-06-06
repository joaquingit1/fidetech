-- Private bucket for obra photos. The Edge Functions use the service role key,
-- which bypasses RLS, so we don't need permissive policies here.
insert into storage.buckets (id, name, public)
values ('obra-photos', 'obra-photos', false)
on conflict (id) do nothing;

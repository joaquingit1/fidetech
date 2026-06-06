-- Admin whitelist for chat-admin commands.
-- Bootstrapped via PostgREST after first deploy; afterwards any existing admin
-- can add more via the WhatsApp command "agregar admin +XXXXXXX".
create table if not exists admins (
  phone text primary key,
  name text,
  added_by text,
  created_at timestamptz not null default now()
);

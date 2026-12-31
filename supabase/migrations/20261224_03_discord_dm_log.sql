-- Phase 5 — logged Discord DMs for cert pass results and event attendance.
create table if not exists pitboss.discord_dm_log (
  id uuid primary key default gen_random_uuid(),
  league_id uuid,
  kind text not null,
  recipient_discord_id text not null,
  ok boolean not null default false,
  error text,
  context jsonb not null default '{}'::jsonb,
  created_at timestamp with time zone not null default now()
);

alter table pitboss.discord_dm_log enable row level security;

grant all on pitboss.discord_dm_log to service_role;

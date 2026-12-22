-- Phase 2 — Authentication and bidirectional role sync audit log.
--
-- Rollback:
--   drop table if exists pitboss.role_sync_runs;

create table if not exists pitboss.role_sync_runs (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null,
  direction text not null check (direction in ('to_discord', 'from_discord', 'both')),
  mode text not null check (mode in ('preview', 'apply')),
  actor_user_id uuid,
  actor_discord_id text,
  ok boolean not null default true,
  summary jsonb not null default '{}'::jsonb,
  error text,
  created_at timestamptz not null default now()
);

create index if not exists role_sync_runs_league_created_idx
  on pitboss.role_sync_runs (league_id, created_at desc);

create index if not exists role_sync_runs_created_idx
  on pitboss.role_sync_runs (created_at desc);

alter table pitboss.role_sync_runs enable row level security;
grant select, insert, update, delete on pitboss.role_sync_runs to service_role;

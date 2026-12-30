-- ============================================================================
-- 2026-12-27  Rise Dynasty weekly ops (/weekly-ops)
-- ============================================================================
--
-- What this adds
-- --------------
-- rise_os.weekly_ops — one row per published official weekly post.
--   kind            'matchup' (currently the only kind)
--   title           "Away @ Home"
--   body            the card text that was posted
--   team_one / team_two   home / away team names
--   channel_id / message_id   where the Discord card lives, so
--                             /weekly-ops remove can delete it
--   season_number / week      dynasty season and week at publish time
--
-- RLS: enabled with no policies; service_role only, matching the rest of the
-- rise_os SportsBoss tables.
--
-- Idempotent: create table/index if not exists, GRANT is idempotent.
--
-- Rollback:
--   drop table if exists rise_os.weekly_ops;

create table if not exists rise_os.weekly_ops (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null,
  dynasty_id uuid not null,
  season_number integer not null default 1,
  week integer not null default 0,
  kind text not null default 'matchup',
  title text not null,
  body text,
  team_one text,
  team_two text,
  channel_id text,
  message_id text,
  created_by_discord_id text,
  created_at timestamptz not null default now()
);

create index if not exists weekly_ops_dynasty_idx
  on rise_os.weekly_ops (dynasty_id, created_at desc);

create index if not exists weekly_ops_league_week_idx
  on rise_os.weekly_ops (league_id, week);

alter table rise_os.weekly_ops enable row level security;

grant select, insert, update, delete on rise_os.weekly_ops to service_role;

-- ============================================================================
-- 2026-12-26  SportsBoss league tools: history records and coach careers
-- ============================================================================
--
-- What this adds
-- --------------
-- 1. rise_os.league_history
--    Historical league records for one dynasty: the season champion
--    (`/league champion`) and other records such as conference winners,
--    division winners and awards (`/league history-record`).
--    One row per dynasty, kind, season and label: recording a season's
--    champion again replaces it, while two conference winners in one season
--    keep their own labels. Shown by `/league history-panel`.
--
-- 2. rise_os.league_coach_careers
--    Recorded coach career tenures: coach, team, seasons, wins, losses and
--    titles (`/league coach-career`). One row per dynasty, coach and team,
--    so updating a tenure replaces it. Used by `/league coach-legacy` and
--    `/league coach-panel`.
--
-- The two public panels (`/league coach-panel`, `/league history-panel`)
-- reuse rise_os.sportsboss_discord_panels (migration 20261226_03) with
-- panel_kind 'coach_profiles' and 'league_history'.
--
-- RLS: enabled with no policies; service_role only, matching the rest of the
-- rise_os dynasty tables.
--
-- Idempotent: create table/index if not exists, GRANT is idempotent.
--
-- Rollback:
--   drop table if exists rise_os.league_coach_careers;
--   drop table if exists rise_os.league_history;
-- ============================================================================

create table if not exists rise_os.league_history (
  id uuid primary key default gen_random_uuid(),
  dynasty_id uuid not null references rise_os.dynasties(id) on delete cascade,
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  kind text not null default 'champion'
    check (kind in ('champion', 'conference', 'division', 'award', 'other')),
  season_number integer not null,
  label text not null default '',
  team text not null,
  runner_up text,
  record text,
  notes text,
  created_by_discord_id text,
  created_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint league_history_unique unique (dynasty_id, kind, season_number, label)
);

create index if not exists league_history_lookup_idx
  on rise_os.league_history (dynasty_id, season_number desc, kind);

alter table rise_os.league_history enable row level security;

grant select, insert, update, delete on rise_os.league_history to service_role;

create table if not exists rise_os.league_coach_careers (
  id uuid primary key default gen_random_uuid(),
  dynasty_id uuid not null references rise_os.dynasties(id) on delete cascade,
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  coach_discord_id text not null,
  coach_name text,
  team text not null,
  seasons text,
  wins integer not null default 0,
  losses integer not null default 0,
  titles integer not null default 0,
  notes text,
  created_by_discord_id text,
  created_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint league_coach_careers_unique unique (dynasty_id, coach_discord_id, team)
);

create index if not exists league_coach_careers_lookup_idx
  on rise_os.league_coach_careers (dynasty_id, coach_discord_id);

alter table rise_os.league_coach_careers enable row level security;

grant select, insert, update, delete on rise_os.league_coach_careers to service_role;

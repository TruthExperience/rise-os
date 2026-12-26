-- ============================================================================
-- 2026-12-26  SportsBoss score reports
-- ============================================================================
--
-- What this adds
-- --------------
-- 1. rise_os.sportsboss_score_reports
--    Game scores a coach submits for staff approval (`/league report`). Each
--    row holds the league, dynasty, season, week, both teams and the score,
--    plus who submitted it. Staff approve a pending report (`/league report
--    report:R-001`) and the score is written to rise_os.games, or reject it.
--    One report per submission; `report_number` is sequential per league
--    (R-001, R-002, ...) so a report can be named in the channel.
--
--    /league result records or corrects a final score directly and does not
--    use this table.
--
-- RLS: enabled with no policies; service_role only, matching the rest of the
-- rise_os SportsBoss tables.
--
-- Idempotent: create table/index if not exists, GRANT is idempotent.
--
-- Rollback:
--   drop table if exists rise_os.sportsboss_score_reports;
-- ============================================================================

create table if not exists rise_os.sportsboss_score_reports (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  dynasty_id uuid references rise_os.dynasties(id) on delete set null,
  report_number integer not null check (report_number >= 1),
  season_number integer,
  week integer not null check (week between 0 and 60),
  home_franchise_id uuid references rise_os.franchises(id) on delete set null,
  away_franchise_id uuid references rise_os.franchises(id) on delete set null,
  home_team text not null,
  away_team text not null,
  home_score integer not null check (home_score between 0 and 500),
  away_score integer not null check (away_score between 0 and 500),
  notes text,
  status text not null default 'pending'
    check (status in ('pending', 'approved', 'rejected')),
  submitted_by_discord_id text,
  submitted_by_name text,
  reviewed_by_discord_id text,
  reviewed_by_name text,
  reviewed_at timestamptz,
  review_note text,
  game_id uuid,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sportsboss_score_reports_number_unique unique (league_id, report_number)
);

create index if not exists sportsboss_score_reports_league_idx
  on rise_os.sportsboss_score_reports (league_id, status, created_at desc);

alter table rise_os.sportsboss_score_reports enable row level security;

grant select, insert, update, delete on rise_os.sportsboss_score_reports to service_role;

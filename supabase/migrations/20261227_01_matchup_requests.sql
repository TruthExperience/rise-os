-- ============================================================================
-- 2026-12-27  Rise Dynasty scheduling requests (/matchup)
-- ============================================================================
--
-- What this adds
-- --------------
-- rise_os.matchup_requests
--   One row per game-time request between two coaches in a dynasty.
--   `/matchup propose` creates an open request numbered per dynasty (M-001,
--   M-002, ...); `/matchup respond` marks it accepted, declined or countered;
--   `/matchup cancel` stops an open request; `/matchup list` reads recent ones.
--   The opponent answers with accept, decline or a counter time; a counter
--   leaves the request open for the other coach with `counter_time` filled.
--
-- RLS: enabled with no policies; service_role only, matching the rest of the
-- rise_os dynasty tables.
--
-- Idempotent: create table/index if not exists, GRANT is idempotent.
--
-- Rollback:
--   drop table if exists rise_os.matchup_requests;
-- ============================================================================

create table if not exists rise_os.matchup_requests (
  id uuid primary key default gen_random_uuid(),
  dynasty_id uuid not null references rise_os.dynasties(id) on delete cascade,
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  request_number integer not null,
  season_number integer not null,
  proposer_discord_id text not null,
  proposer_name text,
  proposer_team text,
  opponent_discord_id text not null,
  opponent_name text,
  opponent_team text,
  proposed_time text not null,
  note text,
  status text not null default 'open'
    check (status in ('open', 'accepted', 'declined', 'cancelled', 'countered')),
  counter_time text,
  response_note text,
  responded_by_discord_id text,
  responded_by_name text,
  responded_at timestamptz,
  created_by_discord_id text,
  created_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint matchup_requests_unique unique (dynasty_id, request_number)
);

create index if not exists matchup_requests_lookup_idx
  on rise_os.matchup_requests (dynasty_id, created_at desc);

alter table rise_os.matchup_requests enable row level security;

grant select, insert, update, delete on rise_os.matchup_requests to service_role;

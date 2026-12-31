-- ============================================================================
-- 2026-12-26  SportsBoss player development and disputes
-- ============================================================================
--
-- What this adds
-- --------------
-- 1. rise_os.sportsboss_player_development
--    One row per player in a league whose potential/focus a commissioner set.
--    The player's current overall stays in rise_os.players.ovr; this table
--    holds the potential ceiling (40-99), the development focus and the last
--    season whose growth was applied (applied_season), so /development apply
--    can only run once per season per player.
--
-- 2. rise_os.sportsboss_disputes
--    League dispute cases: a coach opens one (D-001, D-002, …), staff get a
--    queue, assign it to a commissioner/admin, and record a decision
--    (resolved or dismissed). Dispute history is the decided rows.
--
-- RLS: enabled with no policies; service_role only, matching the rest of the
-- rise_os SportsBoss tables.
--
-- Idempotent: create table/index if not exists, and GRANT is idempotent.
--
-- Rollback:
--   drop table if exists rise_os.sportsboss_player_development;
--   drop table if exists rise_os.sportsboss_disputes;
-- ============================================================================

create table if not exists rise_os.sportsboss_player_development (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  player_id uuid not null references rise_os.players(id) on delete cascade,
  potential integer not null check (potential between 40 and 99),
  focus text,
  applied_season integer,
  updated_by text,
  updated_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sportsboss_player_development_unique unique (league_id, player_id)
);

create index if not exists sportsboss_player_development_league_idx
  on rise_os.sportsboss_player_development (league_id);

alter table rise_os.sportsboss_player_development enable row level security;

grant select, insert, update, delete on rise_os.sportsboss_player_development to service_role;

create table if not exists rise_os.sportsboss_disputes (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  dispute_number integer not null,
  title text not null,
  body text not null,
  category text not null default 'other'
    check (category in ('game', 'roster', 'rules', 'conduct', 'other')),
  status text not null default 'open'
    check (status in ('open', 'assigned', 'resolved', 'dismissed')),
  filed_by_discord_id text,
  filed_by_name text,
  assigned_to_discord_id text,
  assigned_to_name text,
  decision text,
  decided_by_discord_id text,
  decided_by_name text,
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sportsboss_disputes_number_unique unique (league_id, dispute_number)
);

create index if not exists sportsboss_disputes_league_idx
  on rise_os.sportsboss_disputes (league_id, created_at desc);

alter table rise_os.sportsboss_disputes enable row level security;

grant select, insert, update, delete on rise_os.sportsboss_disputes to service_role;

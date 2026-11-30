-- ============================================================================
-- 2026-11-30  Dynasty backbone: dynasties, teams and coaches
-- ============================================================================
--
-- What this is
-- ------------
-- Rise OS had leagues, franchises and (racing) drivers, but nothing that says
-- "this server runs a CFB/Madden dynasty, these are its teams, and these are
-- the people coaching them". The Rise Dynasty bot's whole command surface
-- hangs off that: season state, scheduling, recruiting and honours all key on
-- a dynasty and the teams inside it. This migration adds the three tables that
-- those layers will point at, and nothing else.
--
-- Why rise_os and not a new schema
-- --------------------------------
-- Supabase's REST API only serves schemas listed under Project Settings ->
-- API -> Exposed schemas. `rise_os` and `pitboss` are already exposed; a new
-- `dynasty` schema would silently 404 through supabase-js until someone added
-- it in the dashboard. The dynasty is the team-sport side of rise_os (it sits
-- next to franchises and leagues, and every query joins rise_os.leagues), so it
-- lives there under a `dynasty_` prefix instead.
--
-- Shape
-- -----
-- rise_os.dynasties        one per league (league_id is unique). Holds the
--                          season/week state machine the later phases advance,
--                          the timezone, and a settings bag for the things that
--                          are still being decided (quarter length, difficulty,
--                          advance cadence) so they need no migration.
-- rise_os.dynasty_teams    the teams in that dynasty: name, abbreviation,
--                          conference/division, emoji and colour for panels.
--                          Deleted with the dynasty; never with a coach.
-- rise_os.dynasty_coaches  a Discord member's membership in the dynasty, their
--                          role, and the team they hold (team_id). Leaving sets
--                          status = 'left' and releases the team instead of
--                          deleting the row, so /dynasty join can restore the
--                          same coach and history keeps the name.
--
-- Rules the database enforces (so no code path can break them):
--   - one dynasty per league                      unique (league_id)
--   - one team name per dynasty (case-insensitive) unique (dynasty_id, lower(name))
--   - one coach row per Discord member per dynasty unique (dynasty_id, discord_id)
--   - one ACTIVE coach per team                    partial unique index
--
-- RLS: enabled with no policies. Every bot and API path uses the service-role
-- client, which bypasses RLS; enabling it means the exposed rise_os schema
-- serves nothing to anon/authenticated without a policy being written on
-- purpose.
--
-- Idempotent: every object uses if-not-exists, and the trigger is dropped and
-- recreated, so re-running changes nothing.
-- ============================================================================

create table if not exists rise_os.dynasties (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  name text not null,
  -- Catalog id from src/lib/games/titles.ts (cfb27, madden26, ...). Null when
  -- the league predates the catalog; readers fall back to the league's sport.
  game_title text,
  season_number integer not null default 1,
  -- 0 = preseason. Phase 1 (week + season state) advances both.
  week integer not null default 0,
  phase text not null default 'setup'
    check (phase in ('setup', 'preseason', 'regular', 'postseason', 'offseason')),
  timezone text not null default 'America/New_York',
  max_teams integer not null default 32,
  settings jsonb not null default '{}'::jsonb,
  created_by_discord_id text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dynasties_league_unique unique (league_id)
);

create table if not exists rise_os.dynasty_teams (
  id uuid primary key default gen_random_uuid(),
  dynasty_id uuid not null references rise_os.dynasties(id) on delete cascade,
  name text not null,
  abbreviation text,
  conference text,
  division text,
  emoji text,
  -- Optional hex accent for panels, e.g. '#B22222'.
  color text,
  is_user_controlled boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists rise_os.dynasty_coaches (
  id uuid primary key default gen_random_uuid(),
  dynasty_id uuid not null references rise_os.dynasties(id) on delete cascade,
  discord_id text not null,
  display_name text,
  team_id uuid references rise_os.dynasty_teams(id) on delete set null,
  role text not null default 'coach'
    check (role in ('commissioner', 'admin', 'coach')),
  status text not null default 'active'
    check (status in ('active', 'left', 'removed')),
  joined_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint dynasty_coaches_member_unique unique (dynasty_id, discord_id)
);

-- Team names are compared case-insensitively ("Alabama" == "alabama"), and a
-- duplicated team would quietly split a conference in half.
create unique index if not exists dynasty_teams_name_key
  on rise_os.dynasty_teams (dynasty_id, lower(name));

create index if not exists dynasty_teams_dynasty_idx
  on rise_os.dynasty_teams (dynasty_id, sort_order);

create index if not exists dynasty_coaches_dynasty_status_idx
  on rise_os.dynasty_coaches (dynasty_id, status);

create index if not exists dynasty_coaches_discord_idx
  on rise_os.dynasty_coaches (discord_id);

-- A team holds at most one active coach. Coaches who left keep their history
-- with status = 'left' and team_id released, so they do not compete for the
-- slot; a transfer therefore has to clear the old row first.
create unique index if not exists dynasty_coaches_one_active_per_team
  on rise_os.dynasty_coaches (team_id)
  where status = 'active' and team_id is not null;

create or replace function rise_os.touch_dynasty_updated_at()
returns trigger language plpgsql as $fn$
begin
  new.updated_at = now();
  return new;
end;
$fn$;

drop trigger if exists dynasties_touch_updated_at on rise_os.dynasties;
create trigger dynasties_touch_updated_at
  before update on rise_os.dynasties
  for each row execute function rise_os.touch_dynasty_updated_at();

drop trigger if exists dynasty_teams_touch_updated_at on rise_os.dynasty_teams;
create trigger dynasty_teams_touch_updated_at
  before update on rise_os.dynasty_teams
  for each row execute function rise_os.touch_dynasty_updated_at();

drop trigger if exists dynasty_coaches_touch_updated_at on rise_os.dynasty_coaches;
create trigger dynasty_coaches_touch_updated_at
  before update on rise_os.dynasty_coaches
  for each row execute function rise_os.touch_dynasty_updated_at();

alter table rise_os.dynasties enable row level security;
alter table rise_os.dynasty_teams enable row level security;
alter table rise_os.dynasty_coaches enable row level security;

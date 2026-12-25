-- ============================================================================
-- 2026-12-25  SportsBoss scouting board and coaching profiles
-- ============================================================================
--
-- What this is
-- ------------
-- 1. rise_os.sportsboss_prospects — the CFB 27 recruiting board coaches fill
--    out. One row per prospect: name, position, class year, stars, vitals,
--    hometown, recruiting status, priority and notes. team_id is the team of
--    the coach who added the prospect, so the board shows who is recruiting
--    whom. Both the Rise OS app and the Rise Dynasty Discord bot read and write
--    these rows through src/lib/sportsboss/scouting-data.ts, so they stay in
--    sync without a separate job.
--
-- 2. rise_os.sportsboss_coach_profiles — one profile per dynasty coach:
--    offense scheme, defense scheme and notes. Written from the Coaching page
--    and from the bot's /coach profile command through the same module.
--
-- Rules the database enforces:
--   - status is one of target, offered, committed, signed, dropped
--   - stars 1..5, priority 1..5
--   - one prospect per league and position (case-insensitive name)
--   - one profile per dynasty coach (dynasty_id, discord_id)
--
-- RLS: enabled with no policies. Every app path uses the service-role client,
-- which bypasses RLS, so an exposed schema serves nothing to anon/authenticated.
-- Idempotent: every object uses if-not-exists, and triggers are dropped and
-- recreated.
--
-- Rollback:
--   drop table if exists rise_os.sportsboss_prospects;
--   drop table if exists rise_os.sportsboss_coach_profiles;
-- ============================================================================

create table if not exists rise_os.sportsboss_prospects (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  name text not null,
  position text not null,
  recruit_class text,
  stars integer check (stars is null or stars between 1 and 5),
  height text,
  weight integer check (weight is null or weight between 100 and 500),
  hometown text,
  state text,
  status text not null default 'target'
    check (status in ('target', 'offered', 'committed', 'signed', 'dropped')),
  priority integer check (priority is null or priority between 1 and 5),
  notes text,
  team_id uuid references rise_os.dynasty_teams(id) on delete set null,
  created_by text,
  created_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists sportsboss_prospects_league_name_position_key
  on rise_os.sportsboss_prospects (league_id, lower(name), lower(position));

create index if not exists sportsboss_prospects_league_idx
  on rise_os.sportsboss_prospects (league_id, status, stars desc);

create table if not exists rise_os.sportsboss_coach_profiles (
  id uuid primary key default gen_random_uuid(),
  dynasty_id uuid not null references rise_os.dynasties(id) on delete cascade,
  discord_id text not null,
  offense_scheme text,
  defense_scheme text,
  notes text,
  updated_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sportsboss_coach_profiles_coach_key unique (dynasty_id, discord_id)
);

drop trigger if exists sportsboss_prospects_touch_updated_at on rise_os.sportsboss_prospects;
create trigger sportsboss_prospects_touch_updated_at
  before update on rise_os.sportsboss_prospects
  for each row execute function rise_os.touch_sportsboss_updated_at();

drop trigger if exists sportsboss_coach_profiles_touch_updated_at on rise_os.sportsboss_coach_profiles;
create trigger sportsboss_coach_profiles_touch_updated_at
  before update on rise_os.sportsboss_coach_profiles
  for each row execute function rise_os.touch_sportsboss_updated_at();

alter table rise_os.sportsboss_prospects enable row level security;
alter table rise_os.sportsboss_coach_profiles enable row level security;

-- service_role only, exactly the operations the app and bots perform.
grant usage on schema rise_os to service_role;
grant select, insert, update, delete on rise_os.sportsboss_prospects to service_role;
grant select, insert, update, delete on rise_os.sportsboss_coach_profiles to service_role;

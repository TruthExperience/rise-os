-- ============================================================================
-- 2026-12-25  SportsBoss draft: drafts and picks
-- ============================================================================
--
-- What this is
-- ------------
-- A team-sport league runs a rookie or free-agent draft. SportsBoss stores the
-- draft (its name, rounds, status and team order) and every pick made, so the
-- board, the team on the clock and the pick history live in the app instead of
-- a spreadsheet.
--
-- Tables (both in rise_os, next to leagues and dynasties — see
-- 20261130_01_dynasty_backbone.sql for why):
--   rise_os.sportsboss_drafts       one draft for a league. team_order is a
--                                   snapshot of the dynasty teams in pick order
--                                   ({id, name}[]), so a later team rename or
--                                   removal does not rewrite a past draft.
--                                   status: open while picks are being made,
--                                   complete automatically when the last pick
--                                   lands.
--   rise_os.sportsboss_draft_picks  one pick: overall pick_number (1-based
--                                   across the whole draft), round, the team
--                                   name, the player, and who recorded it.
--
-- Rules the database enforces:
--   - one pick number per draft            unique (draft_id, pick_number)
--   - one player per draft (case-insensitive) unique (draft_id, lower(player_name))
--   - known status, rounds 1..20, pick_number >= 1 via check constraints
--
-- RLS: enabled with no policies. Every app path uses the service-role client,
-- which bypasses RLS, so an exposed schema serves nothing to anon/authenticated.
-- Idempotent: every object uses if-not-exists, and the trigger is dropped and
-- recreated.
--
-- Rollback:
--   drop table if exists rise_os.sportsboss_draft_picks;
--   drop table if exists rise_os.sportsboss_drafts;
-- ============================================================================

create table if not exists rise_os.sportsboss_drafts (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  name text not null,
  season_number integer not null default 1,
  rounds integer not null default 3 check (rounds between 1 and 20),
  status text not null default 'open' check (status in ('open', 'complete')),
  team_order jsonb not null default '[]'::jsonb,
  created_by text,
  created_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists rise_os.sportsboss_draft_picks (
  id uuid primary key default gen_random_uuid(),
  draft_id uuid not null references rise_os.sportsboss_drafts(id) on delete cascade,
  pick_number integer not null check (pick_number >= 1),
  round integer not null check (round >= 1),
  team_id uuid,
  team_name text not null,
  player_name text not null,
  position text,
  picked_by text,
  picked_by_name text,
  created_at timestamptz not null default now(),
  constraint sportsboss_draft_picks_number_unique unique (draft_id, pick_number)
);

-- A player is drafted once: same name (any case) cannot be picked twice in the
-- same draft.
create unique index if not exists sportsboss_draft_picks_player_key
  on rise_os.sportsboss_draft_picks (draft_id, lower(player_name));

create index if not exists sportsboss_drafts_league_idx
  on rise_os.sportsboss_drafts (league_id, created_at desc);

create index if not exists sportsboss_draft_picks_draft_idx
  on rise_os.sportsboss_draft_picks (draft_id, pick_number);

drop trigger if exists sportsboss_drafts_touch_updated_at on rise_os.sportsboss_drafts;
create trigger sportsboss_drafts_touch_updated_at
  before update on rise_os.sportsboss_drafts
  for each row execute function rise_os.touch_sportsboss_updated_at();

alter table rise_os.sportsboss_drafts enable row level security;
alter table rise_os.sportsboss_draft_picks enable row level security;

-- service_role only, exactly the operations the app performs.
grant usage on schema rise_os to service_role;
grant select, insert, update, delete on rise_os.sportsboss_drafts to service_role;
grant select, insert, update, delete on rise_os.sportsboss_draft_picks to service_role;

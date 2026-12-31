-- ============================================================================
-- 2026-12-25  SportsBoss governance: motions and votes
-- ============================================================================
--
-- What this is
-- ------------
-- The governance packet (pitboss.rule_books, seeded from
-- src/lib/games/governance.ts) says what a league must publish: constitution,
-- bylaws, competition rules, roster rules, conduct, discipline. SportsBoss is
-- where the league uses those rules: members put a motion (rule change) to a
-- vote, and the bylaws say how it passes.
--
-- Tables (both in rise_os, next to leagues and dynasties, which are already
-- exposed to the API — see 20261130_01_dynasty_backbone.sql for the reason):
--   rise_os.sportsboss_motions  one rule-change proposal. motion_number counts
--                               from 1 per league ("M-001"). Status is open
--                               until a commissioner closes it (passed/failed
--                               from the votes and the threshold) or withdraws
--                               it. Threshold is simple_majority, two_thirds or
--                               unanimous.
--   rise_os.sportsboss_votes    one ballot per voter per motion (unique), so a
--                               voter can change their mind while the motion is
--                               open but cannot vote twice.
--
-- Rules the database enforces:
--   - one motion number per league          unique (league_id, motion_number)
--   - one ballot per voter per motion       unique (motion_id, voter_id)
--   - known category, threshold, status and vote choice via check constraints
--
-- RLS: enabled with no policies. Every app path uses the service-role client,
-- which bypasses RLS, so an exposed schema serves nothing to anon/authenticated.
-- Idempotent: every object uses if-not-exists, and the trigger is dropped and
-- recreated.
--
-- Rollback:
--   drop table if exists rise_os.sportsboss_votes;
--   drop table if exists rise_os.sportsboss_motions;
--   drop function if exists rise_os.touch_sportsboss_updated_at();
-- ============================================================================

create table if not exists rise_os.sportsboss_motions (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  motion_number integer not null,
  title text not null,
  body text not null default '',
  category text not null default 'other'
    check (category in ('bylaws', 'competition', 'roster', 'draft', 'conduct', 'discipline', 'other')),
  threshold text not null default 'simple_majority'
    check (threshold in ('simple_majority', 'two_thirds', 'unanimous')),
  status text not null default 'open'
    check (status in ('open', 'passed', 'failed', 'withdrawn')),
  created_by text,
  created_by_name text,
  opened_at timestamptz not null default now(),
  decided_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sportsboss_motions_number_unique unique (league_id, motion_number)
);

create table if not exists rise_os.sportsboss_votes (
  id uuid primary key default gen_random_uuid(),
  motion_id uuid not null references rise_os.sportsboss_motions(id) on delete cascade,
  -- Discord id of the voter (the same key dynasty_coaches uses).
  voter_id text not null,
  voter_name text,
  choice text not null check (choice in ('yes', 'no', 'abstain')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sportsboss_votes_one_per_voter unique (motion_id, voter_id)
);

create index if not exists sportsboss_motions_league_idx
  on rise_os.sportsboss_motions (league_id, created_at desc);

create index if not exists sportsboss_votes_motion_idx
  on rise_os.sportsboss_votes (motion_id, created_at);

create or replace function rise_os.touch_sportsboss_updated_at()
returns trigger language plpgsql as $fn$
begin
  new.updated_at = now();
  return new;
end;
$fn$;

drop trigger if exists sportsboss_motions_touch_updated_at on rise_os.sportsboss_motions;
create trigger sportsboss_motions_touch_updated_at
  before update on rise_os.sportsboss_motions
  for each row execute function rise_os.touch_sportsboss_updated_at();

drop trigger if exists sportsboss_votes_touch_updated_at on rise_os.sportsboss_votes;
create trigger sportsboss_votes_touch_updated_at
  before update on rise_os.sportsboss_votes
  for each row execute function rise_os.touch_sportsboss_updated_at();

alter table rise_os.sportsboss_motions enable row level security;
alter table rise_os.sportsboss_votes enable row level security;

-- service_role only, exactly the operations the app performs.
grant usage on schema rise_os to service_role;
grant select, insert, update, delete on rise_os.sportsboss_motions to service_role;
grant select, insert, update, delete on rise_os.sportsboss_votes to service_role;

-- ============================================================================
-- 2026-12-26  Dynasty advance log: every /advance recorded for review
-- ============================================================================
--
-- What this is
-- ------------
-- `/advance` moves a dynasty's week and phase, but until now it kept only the
-- latest move in rise_os.dynasties.settings.last_advance. `/advance-audit`
-- needs the recent history: who moved the dynasty, from which state to which,
-- whether it was forced past unplayed games, and what stopped it short.
--
-- Shape
-- -----
-- rise_os.dynasty_advances  one row per successful /advance (even when it only
--                           moved some of the weeks asked for). The row is
--                           written after applyDynastyState succeeds; a failed
--                           log write never blocks the advance.
--
-- RLS: enabled with no policies; service_role only, matching the rest of the
-- rise_os dynasty tables.
--
-- Idempotent: create table/index if not exists, and GRANT is idempotent.
--
-- Rollback: drop table if exists rise_os.dynasty_advances;
-- ============================================================================

create table if not exists rise_os.dynasty_advances (
  id uuid primary key default gen_random_uuid(),
  dynasty_id uuid not null references rise_os.dynasties(id) on delete cascade,
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  season_number integer not null,
  from_phase text not null,
  from_week integer not null,
  to_phase text not null,
  to_week integer not null,
  weeks_advanced integer not null default 0,
  forced boolean not null default false,
  blocked_label text,
  blocked_unplayed integer,
  notes jsonb not null default '[]'::jsonb,
  by_discord_id text,
  by_name text,
  created_at timestamptz not null default now()
);

create index if not exists dynasty_advances_dynasty_idx
  on rise_os.dynasty_advances (dynasty_id, created_at desc);

alter table rise_os.dynasty_advances enable row level security;

grant select, insert on rise_os.dynasty_advances to service_role;

-- ============================================================================
-- 2026-12-26  Dynasty tools: coach timezones, ready checks, audit log, backups
-- ============================================================================
--
-- What this adds
-- --------------
-- 1. rise_os.dynasty_coaches.timezone
--    Each coach's own IANA timezone (`/dynasty timezone`). Used to show the
--    coach's local 9 PM advance reminder time beside the league timezone.
--
-- 2. rise_os.dynasty_ready
--    One row per coach, season, week and phase: whether the coach marked
--    themselves ready for the next advance (`/dynasty ready`). A new week is
--    a new set of rows, so last week's ready marks never carry over.
--
-- 3. rise_os.dynasty_audit_log
--    Recorded changes for a dynasty: who changed what and when
--    (`/league audit-log`). Rows are written by the bot commands; a failed
--    log write never blocks the change it describes.
--
-- 4. rise_os.dynasty_backups
--    Timestamped snapshots of all dynasty data — the dynasty row, its teams,
--    coaches and ready rows — as JSON (`/league backup-create` and
--    `/league backup-list`). Read-only snapshots: no restore command yet.
--
-- RLS: enabled with no policies; service_role only, matching the rest of the
-- rise_os dynasty tables.
--
-- Idempotent: add column if not exists, create table/index if not exists,
-- GRANT is idempotent.
--
-- Rollback:
--   drop table if exists rise_os.dynasty_backups;
--   drop table if exists rise_os.dynasty_audit_log;
--   drop table if exists rise_os.dynasty_ready;
--   alter table rise_os.dynasty_coaches drop column if exists timezone;
-- ============================================================================

alter table rise_os.dynasty_coaches
  add column if not exists timezone text;

create table if not exists rise_os.dynasty_ready (
  id uuid primary key default gen_random_uuid(),
  dynasty_id uuid not null references rise_os.dynasties(id) on delete cascade,
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  discord_id text not null,
  display_name text,
  season_number integer not null,
  week integer not null,
  phase text not null,
  ready boolean not null default true,
  note text,
  updated_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  constraint dynasty_ready_unique unique (dynasty_id, discord_id, season_number, week, phase)
);

create index if not exists dynasty_ready_lookup_idx
  on rise_os.dynasty_ready (dynasty_id, season_number, week, phase);

alter table rise_os.dynasty_ready enable row level security;

grant select, insert, update, delete on rise_os.dynasty_ready to service_role;

create table if not exists rise_os.dynasty_audit_log (
  id uuid primary key default gen_random_uuid(),
  dynasty_id uuid not null references rise_os.dynasties(id) on delete cascade,
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  action text not null,
  summary text not null,
  details jsonb not null default '{}'::jsonb,
  actor_discord_id text,
  actor_name text,
  created_at timestamptz not null default now()
);

create index if not exists dynasty_audit_log_dynasty_idx
  on rise_os.dynasty_audit_log (dynasty_id, created_at desc);

alter table rise_os.dynasty_audit_log enable row level security;

grant select, insert on rise_os.dynasty_audit_log to service_role;

create table if not exists rise_os.dynasty_backups (
  id uuid primary key default gen_random_uuid(),
  dynasty_id uuid not null references rise_os.dynasties(id) on delete cascade,
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  label text,
  snapshot jsonb not null,
  team_count integer not null default 0,
  coach_count integer not null default 0,
  ready_count integer not null default 0,
  created_by_discord_id text,
  created_by_name text,
  created_at timestamptz not null default now()
);

create index if not exists dynasty_backups_dynasty_idx
  on rise_os.dynasty_backups (dynasty_id, created_at desc);

alter table rise_os.dynasty_backups enable row level security;

grant select, insert on rise_os.dynasty_backups to service_role;

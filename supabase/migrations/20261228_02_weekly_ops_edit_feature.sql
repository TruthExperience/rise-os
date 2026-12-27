-- ============================================================================
-- 2026-12-27  Rise Dynasty weekly ops: edit, feature and team schedule
-- ============================================================================
--
-- What this adds to rise_os.weekly_ops (from 20261228_01):
--   note        short note under the matchup card, kept so /weekly-ops edit
--               can rebuild the card exactly
--   featured    true for the Game of the Week (/weekly-ops feature)
--   updated_at  last edit time
--
-- Idempotent: add column if not exists, create index if not exists.
--
-- Rollback:
--   alter table rise_os.weekly_ops drop column if exists note;
--   alter table rise_os.weekly_ops drop column if exists featured;
--   alter table rise_os.weekly_ops drop column if exists updated_at;
--   drop index if exists rise_os.weekly_ops_featured_idx;

alter table rise_os.weekly_ops add column if not exists note text;
alter table rise_os.weekly_ops add column if not exists featured boolean not null default false;
alter table rise_os.weekly_ops add column if not exists updated_at timestamptz not null default now();

create index if not exists weekly_ops_featured_idx
  on rise_os.weekly_ops (dynasty_id, season_number, week)
  where featured;

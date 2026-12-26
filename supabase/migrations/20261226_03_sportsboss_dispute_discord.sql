-- ============================================================================
-- 2026-12-26  SportsBoss disputes: screenshot evidence, Discord rulings, panel
-- ============================================================================
--
-- What this adds
-- --------------
-- 1. rise_os.sportsboss_disputes — new columns:
--    evidence_path / evidence_filename   screenshot copied into the private
--                                        `incident-evidence` storage bucket
--    ruling_channel_id / ruling_message_id / ruling_posted_at
--                                        where the public ruling message was
--                                        posted, so /dispute reconcile can
--                                        restore it if it is deleted
--    notify_status / notify_at / notify_error
--                                        outcome of the DM sent to the coach
--                                        who filed the case; 'failed' rows are
--                                        retried by /dispute retry-notifications
--
-- 2. rise_os.sportsboss_discord_panels
--    One saved Discord message per league per panel kind (currently only
--    'dispute_support'). /dispute panel posts or refreshes that message, so
--    running it again edits the same message instead of posting a second one.
--
-- RLS: enabled with no policies; service_role only, matching the rest of the
-- rise_os SportsBoss tables.
--
-- Idempotent: add column if not exists, create table/index if not exists,
-- GRANT is idempotent.
--
-- Rollback:
--   drop table if exists rise_os.sportsboss_discord_panels;
--   alter table rise_os.sportsboss_disputes
--     drop column if exists evidence_path,
--     drop column if exists evidence_filename,
--     drop column if exists ruling_channel_id,
--     drop column if exists ruling_message_id,
--     drop column if exists ruling_posted_at,
--     drop column if exists notify_status,
--     drop column if exists notify_at,
--     drop column if exists notify_error;
-- ============================================================================

alter table rise_os.sportsboss_disputes
  add column if not exists evidence_path text,
  add column if not exists evidence_filename text,
  add column if not exists ruling_channel_id text,
  add column if not exists ruling_message_id text,
  add column if not exists ruling_posted_at timestamptz,
  add column if not exists notify_status text
    check (notify_status in ('pending', 'sent', 'failed', 'skipped')),
  add column if not exists notify_at timestamptz,
  add column if not exists notify_error text;

create table if not exists rise_os.sportsboss_discord_panels (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  panel_kind text not null default 'dispute_support',
  channel_id text not null,
  message_id text not null,
  updated_by text,
  updated_by_name text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint sportsboss_discord_panels_unique unique (league_id, panel_kind)
);

alter table rise_os.sportsboss_discord_panels enable row level security;

grant select, insert, update, delete on rise_os.sportsboss_discord_panels to service_role;

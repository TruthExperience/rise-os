-- ============================================================================
-- 2026-12-27  Rise Dynasty notification history (/teamnotifications)
-- ============================================================================
--
-- What this adds
-- --------------
-- rise_os.notification_log
--   One row per notification the Rise Dynasty bot tried to deliver: public
--   channel announcements (final scores, advances, playoff endings, game-time
--   request cards, test announcements) and direct messages (matchup requests
--   and answers, dispute ruling DMs). Each row records the kind (channel or
--   dm), category, target (channel or user id), outcome (sent, failed or
--   skipped) and the Discord error when one happened.
--
--   `/teamnotifications health` reads outcomes and counts, `alerts` looks for
--   repeated failures, and `export` returns the history as a CSV attachment.
--
-- RLS: enabled with no policies; service_role only, matching the rest of the
-- rise_os dynasty tables.
--
-- Idempotent: create table/index if not exists, GRANT is idempotent.
--
-- Rollback:
--   drop table if exists rise_os.notification_log;
-- ============================================================================

create table if not exists rise_os.notification_log (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  dynasty_id uuid references rise_os.dynasties(id) on delete set null,
  kind text not null default 'channel'
    check (kind in ('channel', 'dm')),
  category text not null default 'other',
  target text,
  status text not null default 'sent'
    check (status in ('sent', 'failed', 'skipped')),
  error text,
  summary text,
  related_kind text,
  related_id text,
  created_by_discord_id text,
  created_at timestamptz not null default now()
);

create index if not exists notification_log_league_idx
  on rise_os.notification_log (league_id, created_at desc);

create index if not exists notification_log_dynasty_idx
  on rise_os.notification_log (dynasty_id, created_at desc);

alter table rise_os.notification_log enable row level security;

grant select, insert, update, delete on rise_os.notification_log to service_role;

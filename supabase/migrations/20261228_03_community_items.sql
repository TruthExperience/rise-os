-- ============================================================================
-- 2026-12-27  Rise Dynasty community requests (/community setup|queue|review)
-- ============================================================================
--
-- What this adds
-- --------------
-- rise_os.community_items
--   Community requests that staff review from Discord: one row per request
--   with a title, body, who sent it, and the review decision. The queue lists
--   rows by status; review sets approved, declined or pending.
--
-- RLS: enabled with no policies; service_role only, matching the rest of the
-- rise_os dynasty tables.
--
-- Idempotent: create table/index if not exists, GRANT is idempotent.
--
-- Rollback:
--   drop table if exists rise_os.community_items;
-- ============================================================================

create table if not exists rise_os.community_items (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  dynasty_id uuid references rise_os.dynasties(id) on delete set null,
  kind text not null default 'suggestion',
  title text not null,
  body text not null,
  submitted_by_discord_id text,
  submitted_by_name text,
  status text not null default 'pending',
  decision_note text,
  reviewed_by_discord_id text,
  reviewed_by_name text,
  reviewed_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint community_items_status_check
    check (status in ('pending', 'approved', 'declined'))
);

create index if not exists community_items_dynasty_idx
  on rise_os.community_items (dynasty_id, status, created_at desc);

alter table rise_os.community_items enable row level security;

grant select, insert, update, delete on rise_os.community_items to service_role;

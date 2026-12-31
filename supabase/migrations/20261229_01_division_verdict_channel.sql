-- ============================================================================
-- 2026-12-29  Division verdicts channel
-- ============================================================================
-- A division can now keep its verdicts in their own channel
-- (div-1-verdicts), separate from its report tickets channel.
-- Verdict announcements prefer this channel and fall back to the division
-- incident channel, then the league incident channel, when it is empty.
-- Auto-detect and `/division link verdict_channel:` fill it.

alter table rise_os.league_divisions
  add column if not exists discord_verdict_channel_id text;

comment on column rise_os.league_divisions.discord_verdict_channel_id is
  'Discord channel where resolved verdicts for this division are posted. Falls back to discord_incident_channel_id when null.';

-- Phase 5 — one logged DM per notification event and recipient.
alter table pitboss.discord_dm_log add column if not exists dedupe_key text;

create unique index if not exists discord_dm_log_dedupe_key_idx
  on pitboss.discord_dm_log (dedupe_key)
  where dedupe_key is not null;

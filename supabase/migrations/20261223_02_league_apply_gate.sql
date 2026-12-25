-- Phase 3 follow-up — require applications for leagues that use the
-- application flow, so direct self-service join (/api/leagues/join) cannot
-- bypass commissioner approval.
--
-- Rollback:
--   alter table rise_os.leagues drop column if exists requires_application;

alter table rise_os.leagues
  add column if not exists requires_application boolean not null default true;

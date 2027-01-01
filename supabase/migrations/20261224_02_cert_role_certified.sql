-- Phase 4 follow-up — role-specific certification on driver_leagues.
-- Avoid marking a driver as certified for the driver role just because they
-- passed a steward/BSAC practical. Each pass records its role code.
--
-- Rollback:
--   alter table pitboss.driver_leagues drop column if exists certified_roles;

alter table pitboss.driver_leagues
  add column if not exists certified_roles text[] not null default '{}';

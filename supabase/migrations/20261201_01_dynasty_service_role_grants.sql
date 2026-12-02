-- ============================================================================
-- 2026-12-01  Grant the service role access to the dynasty tables
-- ============================================================================
--
-- What this fixes
-- ---------------
-- 20261130_01_dynasty_backbone.sql created rise_os.dynasties, dynasty_teams and
-- dynasty_coaches and enabled RLS on all three, but granted nothing to the roles
-- the app connects as. Every dynasty query goes through the service-role client
-- (createAdminClient in src/lib/supabase/server.ts), so PostgREST answered
-- 42501 and /dynasty create replied "permission denied for table dynasties".
--
-- Reads failed the same way and were less obvious: store.ts treats a failed read
-- as "no row", so /season status reported "this league doesn't have a dynasty
-- yet" instead of an error, and /dynasty join, /teams setup and /season start
-- would all have failed the same silent way.
--
-- Why explicit grants
-- -------------------
-- rise_os is granted per table in this project, not through default privileges:
-- calendar_rounds_archive, f1_teams and hbcu_players have no service_role
-- grants either, while every table the app reads does. So the three dynasty
-- tables are granted explicitly, with exactly the operations the bot performs.
--
-- Scope
-- -----
-- service_role only. RLS stays enabled with no policies, so anon and
-- authenticated still see nothing from these tables; the grants do not widen
-- what an exposed schema can serve to a browser session.
--
-- Idempotent: GRANT is idempotent, so re-running changes nothing.
--
-- Rollback: revoke all on rise_os.dynasties, rise_os.dynasty_teams and
-- rise_os.dynasty_coaches from service_role;
-- ============================================================================

grant usage on schema rise_os to service_role;

grant select, insert, update, delete on rise_os.dynasties to service_role;
grant select, insert, update, delete on rise_os.dynasty_teams to service_role;
grant select, insert, update, delete on rise_os.dynasty_coaches to service_role;

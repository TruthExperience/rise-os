-- 20261229_02_coaching_reference_session.sql
--
-- Let a coaching report compare a lap against a lap from another session:
-- the telemetry coach scans the driver's laps of the same session type at
-- the same track (and car class and conditions) and uses the fastest faster
-- lap as the comparison lap when no in-session reference is chosen.
--
-- reference_lap_num alone cannot tell which session that lap belongs to
-- (two sessions can both have a "lap 6"), so store the reference lap's
-- session UID next to it. NULL means the reference lap is from the same
-- session (all rows written before this change).
--
-- Idempotent: safe to run more than once.
-- Rollback: alter table pitboss.coaching_reports drop column if exists reference_session_uid;

alter table pitboss.coaching_reports
  add column if not exists reference_session_uid text;

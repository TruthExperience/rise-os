-- 20261229_03_telemetry_payload_formula.sql
--
-- The track comparison scan must not pull a lap whose stored car class does
-- not match the car that set the lap. Session 1724... had laps 1-3 uploaded
-- under F2 2024 while the payload says formula = f1_2026, and those laps
-- (1:25.4 at Albert Park) became the comparison lap for an F2 lap.
--
-- Store the payload's formula as a small generated column so the scan can
-- read it without fetching the whole telemetry payload. Existing rows fill
-- in on creation, future ingests keep it current automatically.
--
-- Idempotent: safe to run more than once.
-- Rollback: alter table pitboss.setup_telemetry_uploads drop column if exists payload_formula;

alter table pitboss.setup_telemetry_uploads
  add column if not exists payload_formula text generated always as (raw_payload->>'formula') stored;

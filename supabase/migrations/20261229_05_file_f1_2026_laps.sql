-- 20261229_05_file_f1_2026_laps.sql
--
-- The upload auto-detector maps a payload formula of f1_2026 to the F1 2026
-- class (car_classes.code = F1_2026). Existing laps with that formula were
-- stored under F1 2025 (and three of them were first moved from F2 2024 in
-- migration 20261229_04). Move every f1_2026 lap, its submission, and its
-- cached coaching report to F1 2026.
--
-- Idempotent: safe to run more than once (each statement only touches rows
-- that are not yet on F1 2026).
-- Rollback: set the same rows back to
-- car_class_id = 'a580b3e0-fcab-4522-a191-7f4c7ec4e459' (F1 2025).

update pitboss.setup_telemetry_uploads u
set car_class_id = '3cbbd45c-7a2e-4501-8f51-a6b5f6b33326'
where u.payload_formula = 'f1_2026'
  and u.car_class_id <> '3cbbd45c-7a2e-4501-8f51-a6b5f6b33326';

update pitboss.setup_submissions s
set car_class_id = '3cbbd45c-7a2e-4501-8f51-a6b5f6b33326'
where s.car_class_id <> '3cbbd45c-7a2e-4501-8f51-a6b5f6b33326'
  and s.id in (
    select u.submission_id
    from pitboss.setup_telemetry_uploads u
    where u.payload_formula = 'f1_2026'
  );

update pitboss.coaching_reports r
set car_class_id = '3cbbd45c-7a2e-4501-8f51-a6b5f6b33326'
where r.car_class_id <> '3cbbd45c-7a2e-4501-8f51-a6b5f6b33326'
  and exists (
    select 1
    from pitboss.setup_telemetry_uploads u
    where u.session_uid = r.session_uid
      and u.lap_num = r.lap_num
      and u.payload_formula = 'f1_2026'
  );

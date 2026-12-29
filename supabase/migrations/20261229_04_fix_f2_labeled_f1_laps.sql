-- 20261229_04_fix_f2_labeled_f1_laps.sql
--
-- Session 1724... (driver f91b6c86...) has laps 1-3 uploaded under F2 2024
-- while their telemetry payload says formula = f1_2026 and the rest of the
-- same session is stored under F1 2025. Move those three laps, their
-- submissions, and their cached coaching reports to the F1 2025 class that
-- the rest of the session uses, so class labels and car class agree.
--
-- Idempotent: safe to run more than once (each statement only touches rows
-- that still hold the F2 class).
-- Rollback: set the same rows back to
-- car_class_id = 'b8a3244b-cf4f-4048-88ae-6eb8383508c1'.

update pitboss.setup_telemetry_uploads u
set car_class_id = 'a580b3e0-fcab-4522-a191-7f4c7ec4e459'
where u.session_uid = 'f91b6c86-78df-4161-8287-15afef342357:17242897817100642000'
  and u.lap_num in (1, 2, 3)
  and u.payload_formula = 'f1_2026'
  and u.car_class_id = 'b8a3244b-cf4f-4048-88ae-6eb8383508c1';

update pitboss.setup_submissions s
set car_class_id = 'a580b3e0-fcab-4522-a191-7f4c7ec4e459'
where s.id in (
  select u.submission_id
  from pitboss.setup_telemetry_uploads u
  where u.session_uid = 'f91b6c86-78df-4161-8287-15afef342357:17242897817100642000'
    and u.lap_num in (1, 2, 3)
)
  and s.car_class_id = 'b8a3244b-cf4f-4048-88ae-6eb8383508c1';

update pitboss.coaching_reports r
set car_class_id = 'a580b3e0-fcab-4522-a191-7f4c7ec4e459'
where r.session_uid = 'f91b6c86-78df-4161-8287-15afef342357:17242897817100642000'
  and r.lap_num in (1, 2, 3)
  and r.car_class_id = 'b8a3244b-cf4f-4048-88ae-6eb8383508c1';

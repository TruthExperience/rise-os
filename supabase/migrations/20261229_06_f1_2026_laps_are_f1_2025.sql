-- 20261229_06_f1_2026_laps_are_f1_2025.sql
--
-- Supersedes 20261229_05. The 12 laps with payload formula = f1_2026 are
-- base F1 25 (2025 regulations) cars: their payloads report
-- regulations2026 = false and carry no engineBraking setting (the 2026
-- Season Pack cars report regulations2026 = true and expose engineBraking).
-- Move those laps, their submissions, and their cached coaching reports back
-- to F1 2025.
--
-- Idempotent: safe to run more than once (each statement only touches rows
-- that are not yet on F1 2025).
-- Rollback: set the same rows back to
-- car_class_id = '3cbbd45c-7a2e-4501-8f51-a6b5f6b33326' (F1 2026).

update pitboss.setup_telemetry_uploads u
set car_class_id = 'a580b3e0-fcab-4522-a191-7f4c7ec4e459'
where u.payload_formula = 'f1_2026'
  and coalesce(u.raw_payload->>'regulations2026', 'false') <> 'true'
  and u.raw_payload->'carSetup'->'transmission'->'engineBraking' is null
  and u.raw_payload->'carSetup'->'engineBraking' is null
  and u.car_class_id <> 'a580b3e0-fcab-4522-a191-7f4c7ec4e459';

update pitboss.setup_submissions s
set car_class_id = 'a580b3e0-fcab-4522-a191-7f4c7ec4e459'
where s.car_class_id <> 'a580b3e0-fcab-4522-a191-7f4c7ec4e459'
  and s.id in (
    select u.submission_id
    from pitboss.setup_telemetry_uploads u
    where u.payload_formula = 'f1_2026'
      and u.car_class_id = 'a580b3e0-fcab-4522-a191-7f4c7ec4e459'
  );

update pitboss.coaching_reports r
set car_class_id = 'a580b3e0-fcab-4522-a191-7f4c7ec4e459'
where r.car_class_id <> 'a580b3e0-fcab-4522-a191-7f4c7ec4e459'
  and exists (
    select 1
    from pitboss.setup_telemetry_uploads u
    where u.session_uid = r.session_uid
      and u.lap_num = r.lap_num
      and u.payload_formula = 'f1_2026'
      and u.car_class_id = 'a580b3e0-fcab-4522-a191-7f4c7ec4e459'
  );

-- Give the F1 2026 and F1 World (F1 26) classes the F1 2025 defaults.
--
-- 20261212_01 widened their ranges to the F1 25 in-game limits, but those
-- classes still had no default_value for any param. The generator falls back
-- to the midpoint of the range when a driver has no telemetry submissions
-- yet (buildRecommendation's "range_midpoint" origin), so a brand-new 2026
-- request started at rear ride height 70 instead of 50 and front toe 0.25
-- instead of 0.08 — legal values, but not a sensible baseline.
--
-- F1 2025 carries a seeded default for every param it exposes, so copy those
-- across. Only null targets are filled; the source must have a value. Params
-- with no F1 2025 row or no F1 2025 default stay null on purpose:
--   * ballast and fuel_load have no F1 2025 default either.
--   * engine_braking exists only on the 2026-spec cars, so there is no F1 2025
--     default to copy. It keeps the midpoint (50).
-- 20261212_01 gave these classes the same ranges, and every copied default
-- sits inside its window (checked values: ride heights 25/50, camber -3.40 /
-- -1.90, toe 0.08 / 0.18), so no default lands outside its own range.

begin;

update pitboss.setup_parameter_ranges t
   set default_value = s.default_value,
       updated_at    = now()
  from pitboss.car_classes tc,
       pitboss.car_classes sc,
       pitboss.setup_parameter_ranges s
 where t.car_class_id = tc.id
   and s.car_class_id = sc.id
   and tc.code in ('F1_2026', 'F1_WORLD_F126')
   and sc.code = 'F1_2025'
   and s.param_key = t.param_key
   and t.default_value is null
   and s.default_value is not null
   and s.default_value between t.min_value and t.max_value;

commit;

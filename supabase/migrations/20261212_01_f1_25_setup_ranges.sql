-- Give the F1 25 car classes the F1 25 in-game slider limits.
--
-- These rows were seeded with the F2 2024/2025 windows ("range confirmed
-- identical to F2 2024/2025 by user"), and for the F1 25 classes that is not
-- what the F1 25 setup screen shows. The stored rows were narrower on both
-- ends, so the generator could never reach a legal F1 25 value (rear ride
-- height 70, rear camber -2.10, front toe 0.40) and telemetry ingest dropped
-- submissions outside the narrow window as if the car could not produce them
-- (buildRecommendation rejects values outside [min_value, max_value]).
--
-- Limits verified against the F1 25 in-game range bars (F1Laps F1 25 meta
-- pages, e.g. Brazil and Las Vegas, 0-50 wings / 1-41 suspension / 1-21 ARBs /
-- 10-40 and 40-100 ride height / 50-70 bias / 80-100 pressure / 22.5-29.5 and
-- 20.5-26.5 psi / 10-100 diff), which match the EA F1 25 menu.
--
-- All of the range edits widen or shift the window, so no value already
-- stored in generated_setup becomes illegal: rear camber's max moves from
-- -1.00 to -0.70, front toe-out gains 0.20-0.50, rear toe-in gains 0.00-0.10
-- and 0.25-0.50, front ride height regains 10-15 and 35-40, rear 60-100.

begin;

update pitboss.setup_parameter_ranges r
   set min_value  = v.min_value,
       max_value  = v.max_value,
       source     = 'researched',
       notes      = 'F1 25 in-game slider bounds (F1Laps F1 25 meta range bars). Replaces the F2 2024/2025 window, which the F1 25 setup screen does not show.',
       updated_at = now()
  from pitboss.car_classes c,
       (values ('front_ride_height',  10::numeric,   40::numeric),
               ('rear_ride_height',   40::numeric,  100::numeric),
               ('rear_camber',        -2.20::numeric, -0.70::numeric),
               ('front_toe_out',       0.00::numeric,  0.50::numeric),
               ('rear_toe_in',         0.00::numeric,  0.50::numeric)
       ) as v(param_key, min_value, max_value)
 where r.car_class_id = c.id
   and c.code in ('F1_2025', 'F1_2026', 'F1_WORLD', 'F1_WORLD_F126')
   and r.param_key = v.param_key
   and (r.min_value <> v.min_value or r.max_value <> v.max_value);

-- The F1 25 front-camber slider moves in 0.05° steps. At a 0.1 step the
-- generator could only name every second position on the scale (-3.50, -3.40,
-- ...), so values the driver can select in the game (-3.45, -3.35, ...) were
-- unreachable. Every 0.05 value inside the unchanged -3.50..-2.50 window is a
-- legal slider position, so no stored value becomes illegal.
update pitboss.setup_parameter_ranges r
   set step       = 0.05,
       updated_at = now()
  from pitboss.car_classes c
 where r.car_class_id = c.id
   and c.code in ('F1_2025', 'F1_2026', 'F1_WORLD', 'F1_WORLD_F126')
   and r.param_key = 'front_camber'
   and r.step <> 0.05;

-- F1 25's 2025-spec cars have no engine-braking slider; the 2026 Season Pack
-- cars do. The F1 World (F1 25) row's own note already said ballast and engine
-- braking are not exposed on that car "same as the F1 25 base cars", yet the
-- F1 2025 class carried an engine_braking row, so the generator could put a
-- slider the setup screen does not have into a generated setup. The F1 2026 /
-- F1 World (F1 26) rows stay.
delete from pitboss.setup_parameter_ranges r
 using pitboss.car_classes c
 where r.car_class_id = c.id
   and c.code in ('F1_2025', 'F1_WORLD')
   and r.param_key = 'engine_braking';

commit;

-- Give the F1 24 classes (F1_2024 and F1_WORLD_F124) the step sizes the game
-- uses on camber and the differential.
--
-- Two faults in the stored rows:
--   1. step 0.1 on front and rear camber. The F1 24 camber sliders move in
--      0.05, so a step of 0.1 could reach only -3.50, -3.40 ... -2.50 at the
--      front and -2.20, -2.10 ... -0.70 at the rear. Everything between those
--      points was unreachable, and published F1 24 setups sit on the 0.05
--      points (for example -3.50 front, -2.20 rear). 0.05 also sits on both
--      ends of the stored range, so no position is lost.
--   2. step 5 on the differential on and off throttle. The slider is a whole
--      percentage from 10 to 100 and moves in 1, so a step of 5 hid four out
--      of every five legal settings. Published setups use values such as 25,
--      45, 65 and 85 that a step of 5 cannot reach.
--
-- Ranges are not touched: front camber -3.50..-2.50, rear camber -2.20..-0.70,
-- both differentials 10..100. Both edits only add legal positions, so no value
-- already stored becomes illegal. Neither class holds a stored default, a
-- generated recommendation or a driver submission, so nothing else is read.

begin;

-- Camber: 0.05 per click.
update pitboss.setup_parameter_ranges r
   set step       = 0.05,
       source     = 'researched',
       notes      = 'F1 24 camber slider moves in 0.05 steps.',
       updated_at = now()
  from pitboss.car_classes c
 where r.car_class_id = c.id
   and c.code in ('F1_2024', 'F1_WORLD_F124')
   and r.param_key in ('front_camber', 'rear_camber')
   and r.step <> 0.05;

-- Differential on and off throttle: 1% per click.
update pitboss.setup_parameter_ranges r
   set step       = 1,
       source     = 'researched',
       notes      = 'F1 24 differential slider moves in 1% steps.',
       updated_at = now()
  from pitboss.car_classes c
 where r.car_class_id = c.id
   and c.code in ('F1_2024', 'F1_WORLD_F124')
   and r.param_key in ('diff_adjustment_on_throttle', 'diff_adjustment_off_throttle')
   and r.step <> 1;

commit;

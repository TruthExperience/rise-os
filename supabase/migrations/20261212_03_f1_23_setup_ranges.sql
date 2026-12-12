-- Give the F1 2023 classes (F1 23 game and F1 World F1 23) the F1 23 in-game
-- slider values, and drop the engine-braking slider they never had.
--
-- Three faults in the stored rows:
--   1. engine_braking 0-100. Engine braking was added to the setup menu in
--      F1 24, so no F1 23 car has that slider. The generator could put a
--      control the setup screen does not have into a generated setup, and
--      telemetry could never fill it.
--   2. rear toe-in max 0.30. The F1 23 range bar opens to 0.40, so the
--      generator could not reach the top of the scale.
--   3. step 1 on camber, toe and tyre pressure. The game moves camber and toe
--      in 0.01 and tyre pressure in 0.1 psi (F1 23 changed pressures from 0.3
--      to 0.1 psi steps), so a step of 1 could only name a handful of points
--      on each scale: every legal toe value except 0.00/0.10 and every legal
--      pressure except the whole numbers were unreachable.
--
-- Ranges checked against the F1 23 setup screen: front camber -3.50..-2.50,
-- rear camber -2.00..-1.00, front toe-out 0.00..0.10, rear toe-in 0.10..0.40,
-- front tyre pressure 22.0..25.0 psi, rear 20.0..23.0 psi. The other rows
-- (wings 0-50, suspension 1-41, ARBs 1-21, ride height 30-50 both, brake
-- pressure 80-100, bias 50-70, diff 50-100) already match and are left alone.
--
-- The rear toe-in edit only widens the window and the step edits only add
-- legal positions, so no value already stored in a generated setup becomes
-- illegal. The engine_braking rows have no stored defaults and no driver can
-- submit one, so deleting them cannot orphan data.

begin;

delete from pitboss.setup_parameter_ranges r
 using pitboss.car_classes c
 where r.car_class_id = c.id
   and c.code in ('F1_2023', 'F1_WORLD_F123')
   and r.param_key = 'engine_braking';

update pitboss.setup_parameter_ranges r
   set max_value  = 0.40,
       source     = 'researched',
       notes      = 'F1 23 rear toe-in opens to 0.40 on the in-game range bar.',
       updated_at = now()
  from pitboss.car_classes c
 where r.car_class_id = c.id
   and c.code in ('F1_2023', 'F1_WORLD_F123')
   and r.param_key = 'rear_toe_in'
   and r.max_value <> 0.40;

-- Camber and toe: 0.01 per click.
update pitboss.setup_parameter_ranges r
   set step       = 0.01,
       source     = 'researched',
       notes      = 'F1 23 slider moves in 0.01 steps.',
       updated_at = now()
  from pitboss.car_classes c
 where r.car_class_id = c.id
   and c.code in ('F1_2023', 'F1_WORLD_F123')
   and r.param_key in ('front_camber', 'rear_camber', 'front_toe_out', 'rear_toe_in')
   and r.step <> 0.01;

-- Tyre pressure: 0.1 psi per click (F1 23 moved from 0.3 to 0.1).
update pitboss.setup_parameter_ranges r
   set step       = 0.1,
       source     = 'researched',
       notes      = 'F1 23 tyre pressure moves in 0.1 psi steps.',
       updated_at = now()
  from pitboss.car_classes c
 where r.car_class_id = c.id
   and c.code in ('F1_2023', 'F1_WORLD_F123')
   and r.param_key in ('front_left_tyre_pressure', 'front_right_tyre_pressure',
                       'rear_left_tyre_pressure', 'rear_right_tyre_pressure')
   and r.step <> 0.1;

commit;

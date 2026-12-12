-- Drop the engine-braking slider from the F2 2024 (F1 25 game) and F2 2025
-- classes, and take the dead key out of the setups that already hold it.
--
-- Engine braking was added to the setup menu in F1 24, but only the F1 cars
-- got the control: the F2 cars kept the smaller setup screen, so a row for
-- engine_braking in an F2 class lets the generator name a slider that is not
-- there. F2_2026 already has no such row (21 params against 23 on the other
-- two), so removing it here makes all three F2 classes agree.
--
-- The range rows have no stored defaults and no driver submission for either
-- class contains the key. 23 stored recommendations on F2_2024_F125 do hold
-- engine_braking in generated_setup and rationale, all generated between
-- 2026-11-10 and 2026-11-25. None of them is saved (saved_at is null) and
-- none names the key in llm_validation or feedback_tags, so this migration
-- removes the key from generated_setup and rationale on that class. The rest
-- of each setup is not touched. The generator reads ranges only, so a stored
-- key with no range cannot come back.

begin;

delete from pitboss.setup_parameter_ranges r
 using pitboss.car_classes c
 where r.car_class_id = c.id
   and c.code in ('F2_2024_F125', 'F2_2025')
   and r.param_key = 'engine_braking';

update pitboss.setup_recommendations s
   set generated_setup = s.generated_setup - 'engine_braking',
       rationale       = s.rationale - 'engine_braking'
  from pitboss.car_classes c
 where s.car_class_id = c.id
   and c.code in ('F2_2024_F125', 'F2_2025')
   and (s.generated_setup ? 'engine_braking' or s.rationale ? 'engine_braking');

commit;

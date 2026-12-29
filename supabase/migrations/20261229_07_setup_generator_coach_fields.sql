-- Setup generator improvements: save the balance diagnosis, the on-track test
-- plan, and the ranked telemetry setups on each recommendation so the page can
-- show them and a saved setup keeps them.
--
--   balance_diagnosis  one-line read from the driver's own analysed corners
--                      (understeer / oversteer / neutral), null with no data
--   test_plan          two or three values to try on the next run, each with
--                      the measured reason
--   ranked_setups      telemetry setups ranked by fastest lap, with the time
--                      gap to the best setup
--
-- All three are nullable: an older recommendation or one generated with no
-- telemetry has none. Idempotent (add column if not exists).

begin;

alter table pitboss.setup_recommendations
  add column if not exists balance_diagnosis text,
  add column if not exists test_plan jsonb,
  add column if not exists ranked_setups jsonb;

commit;

-- Test plan results: the driver marks each proposed test plan step as kept or
-- reverted after the next run. The marks feed the feedback route and the
-- past-feedback layer for future recommendations.
--
--   test_plan_results  jsonb array of { param_key, outcome, marked_at } where
--                      outcome is 'kept' or 'reverted'; null when nothing is
--                      marked.
--
-- Nullable: older recommendations and unmarked plans have none.
-- Idempotent (add column if not exists).

begin;

alter table pitboss.setup_recommendations
  add column if not exists test_plan_results jsonb;

commit;

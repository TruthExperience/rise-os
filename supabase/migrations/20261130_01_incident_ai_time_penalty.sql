-- The AI steward suggestion now carries the penalty scale's standard time
-- penalty (+3 s, +5 s, +10 s ...) beside the penalty points, so a steward can
-- see both without opening the rulebook.
--
-- Nullable on purpose: NULL means the model did not state one (or the analysis
-- predates this column), while 0 means the scale prescribes no time penalty
-- (no further action, DSQ, ban). The web panel and the Discord summary both
-- render it through src/lib/pitboss/timePenalty.ts so the two agree.
alter table pitboss.incidents
  add column if not exists ai_time_penalty_seconds integer;

comment on column pitboss.incidents.ai_time_penalty_seconds is
  'AI-suggested standard time penalty in seconds (penalty scale). NULL = not stated, 0 = none.';

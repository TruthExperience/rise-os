-- Record the telemetry insights the setup generator derived for a
-- recommendation, so the Setup Generator page can show them and a saved setup
-- keeps them.
--
-- The generator already fetched the measured telemetry summary for the
-- requested track / car class / session and stored it on the row as
-- telemetry_context, but nothing read it back. It now turns that summary
-- (lap times, setups tried, tyre surface temperature and wear per corner)
-- into plain-English insights and small per-corner tyre pressure changes.
-- telemetry_context stays the raw summary; this column holds the sentences
-- shown to the driver. Nullable: a recommendation generated where no
-- telemetry exists has no insights.

begin;

alter table pitboss.setup_recommendations
  add column if not exists telemetry_insights jsonb;

commit;

-- Incident telemetry replay link.
-- An incident can point at one uploaded telemetry session and lap. The marker
-- is the distance into that lap (metres) where the incident happened.
--
-- Rollback:
--   alter table pitboss.incidents
--     drop column if exists telemetry_session_uid,
--     drop column if exists telemetry_lap_num,
--     drop column if exists telemetry_incident_distance_m;

alter table pitboss.incidents
  add column if not exists telemetry_session_uid text,
  add column if not exists telemetry_lap_num integer,
  add column if not exists telemetry_incident_distance_m numeric;

comment on column pitboss.incidents.telemetry_session_uid is
  'Uploaded telemetry session linked to this incident (pitboss.setup_telemetry_uploads.session_uid).';
comment on column pitboss.incidents.telemetry_lap_num is
  'Lap number in the linked telemetry session used for incident replay.';
comment on column pitboss.incidents.telemetry_incident_distance_m is
  'Distance into the linked lap, in metres, where the incident marker sits.';

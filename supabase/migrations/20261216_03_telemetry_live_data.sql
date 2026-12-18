-- Latest full packet snapshot for each live UDP session.
-- The forwarder sends a snapshot of every packet type (motion, session,
-- lap data, event, participants, setups, telemetry, status, classification,
-- lobby, damage, history, tyre sets, motion extended, time trial, lap
-- positions and F1 26 car telemetry 2) every couple of seconds.
--
-- Rollback: drop table pitboss.telemetry_live_data;

create table if not exists pitboss.telemetry_live_data (
  session_id uuid primary key references pitboss.telemetry_sessions(id) on delete cascade,
  data jsonb not null,
  updated_at timestamptz not null default now()
);

alter table pitboss.telemetry_live_data enable row level security;
grant select, insert, update, delete on pitboss.telemetry_live_data to service_role;

-- Shareable read-only "engineer links" for recorded telemetry sessions.
--
-- One row per session_uid: creating a new link replaces the token, removing
-- the row kills the old link. token is a random opaque string, so a shared
-- URL never exposes the session_uid and cannot be guessed from it.
--
-- RLS is enabled with no policies: the app only reads/writes this table with
-- the service-role client (createAdminClient), so anon and authenticated
-- sessions cannot list tokens. Shared pages resolve a token server-side and
-- read the session through the existing admin telemetry loader.
--
-- Rollback: drop table pitboss.telemetry_share_links;

create table if not exists pitboss.telemetry_share_links (
  session_uid text primary key,
  token text not null unique,
  created_by uuid not null,
  created_at timestamptz not null default now()
);

alter table pitboss.telemetry_share_links enable row level security;

grant select, insert, update, delete on pitboss.telemetry_share_links to service_role;

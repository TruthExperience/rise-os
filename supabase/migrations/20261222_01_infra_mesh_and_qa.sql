-- Phase 1 — Oracle VPS mesh registry and phase QA sign-offs.
--
-- Rollback:
--   drop table if exists pitboss.qa_signoffs;
--   drop table if exists pitboss.infra_nodes;

create table if not exists pitboss.infra_nodes (
  id text primary key,
  name text not null,
  role text not null check (role in ('core', 'edge', 'standby')),
  region text,
  public_ip text,
  version text,
  status text not null default 'online' check (status in ('online', 'degraded')),
  started_at timestamptz,
  last_heartbeat_at timestamptz not null default now(),
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists infra_nodes_last_heartbeat_idx
  on pitboss.infra_nodes (last_heartbeat_at desc);

alter table pitboss.infra_nodes enable row level security;
grant select, insert, update, delete on pitboss.infra_nodes to service_role;

create table if not exists pitboss.qa_signoffs (
  phase integer primary key check (phase between 1 and 15),
  phase_name text not null,
  gates jsonb not null default '{}'::jsonb,
  status text not null default 'in_progress' check (status in ('in_progress', 'signed_off')),
  notes text,
  signed_off_by uuid,
  signed_off_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table pitboss.qa_signoffs enable row level security;
grant select, insert, update, delete on pitboss.qa_signoffs to service_role;

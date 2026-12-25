-- Phase 3 — League system: registry verification, tiers, organizations and applications.
--
-- Rollback:
--   drop table if exists rise_os.league_applications;
--   alter table rise_os.leagues drop column if exists org_id;
--   alter table rise_os.leagues drop column if exists applications_open;
--   alter table rise_os.leagues drop column if exists verified_by;
--   alter table rise_os.leagues drop column if exists verified_at;
--   alter table rise_os.leagues drop column if exists verified;
--   alter table rise_os.leagues drop column if exists tier;
--   drop table if exists rise_os.organizations;

create table if not exists rise_os.organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique,
  owner_user_id uuid not null,
  tier text not null default 'free' check (tier in ('free', 'pro', 'enterprise', 'white_label')),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table rise_os.organizations enable row level security;
grant select, insert, update, delete on rise_os.organizations to service_role;

alter table rise_os.leagues
  add column if not exists tier text not null default 'free',
  add column if not exists verified boolean not null default false,
  add column if not exists verified_at timestamptz,
  add column if not exists verified_by uuid,
  add column if not exists org_id uuid references rise_os.organizations(id) on delete set null,
  add column if not exists applications_open boolean not null default true;

do $$
begin
  alter table rise_os.leagues
    add constraint rise_os_leagues_tier_check
    check (tier in ('free', 'pro', 'enterprise', 'white_label'));
exception
  when duplicate_object then null;
end $$;

create table if not exists rise_os.league_applications (
  id uuid primary key default gen_random_uuid(),
  league_id uuid not null references rise_os.leagues(id) on delete cascade,
  user_id uuid not null,
  driver_id uuid,
  display_name text,
  discord_username text,
  message text,
  status text not null default 'pending' check (status in ('pending', 'approved', 'denied')),
  reviewed_by uuid,
  reviewed_at timestamptz,
  review_note text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create unique index if not exists league_applications_one_pending_idx
  on rise_os.league_applications (league_id, user_id)
  where status = 'pending';

create index if not exists league_applications_league_status_idx
  on rise_os.league_applications (league_id, status, created_at desc);

create index if not exists league_applications_user_idx
  on rise_os.league_applications (user_id, created_at desc);

alter table rise_os.league_applications enable row level security;
grant select, insert, update, delete on rise_os.league_applications to service_role;

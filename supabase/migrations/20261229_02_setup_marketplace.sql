-- ============================================================================
-- 2026-12-29  Setup Marketplace (driver-to-driver paid setup sales)
-- ============================================================================
--
-- What this adds
-- --------------
-- pitboss.marketplace_sellers
--   Stripe Express account per driver who sells setups. charges_enabled is
--   copied from Stripe so a listing can be blocked until the seller can get
--   paid.
--
-- pitboss.marketplace_listings
--   A setup a driver offers for sale: car class, track, conditions, session
--   type, the setup values, a price in minor units and an active flag.
--   Removing a listing sets is_active = false so paid buyers keep access.
--
-- pitboss.marketplace_purchases
--   One row per checkout attempt. starts as pending with the Stripe Checkout
--   session id; the webhook flips it to paid. A partial unique index stops a
--   buyer from holding two paid purchases for the same listing.
--
-- RLS: enabled with no policies; service_role only, matching the rest of the
-- pitboss schema tables.
--
-- Idempotent: create table/index if not exists, GRANT is idempotent.
--
-- Rollback:
--   drop table if exists pitboss.marketplace_purchases;
--   drop table if exists pitboss.marketplace_listings;
--   drop table if exists pitboss.marketplace_sellers;
-- ============================================================================

create table if not exists pitboss.marketplace_sellers (
  driver_id uuid primary key references pitboss.drivers(id) on delete cascade,
  stripe_account_id text unique not null,
  charges_enabled boolean not null default false,
  payouts_enabled boolean not null default false,
  details_submitted boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists pitboss.marketplace_listings (
  id uuid primary key default gen_random_uuid(),
  seller_driver_id uuid not null references pitboss.drivers(id) on delete cascade,
  title text not null,
  description text,
  car_class_id uuid not null,
  track_id uuid not null,
  conditions text not null,
  session_type text not null,
  setup_values jsonb not null,
  price_cents integer not null check (price_cents > 0),
  currency text not null default 'gbp',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint marketplace_listings_conditions_check
    check (conditions in ('dry', 'wet', 'mixed')),
  constraint marketplace_listings_session_type_check
    check (session_type in ('race', 'qualifying', 'sprint', 'time_trial', 'practice'))
);

create index if not exists marketplace_listings_active_idx
  on pitboss.marketplace_listings (is_active, created_at desc);

create index if not exists marketplace_listings_seller_idx
  on pitboss.marketplace_listings (seller_driver_id, created_at desc);

create table if not exists pitboss.marketplace_purchases (
  id uuid primary key default gen_random_uuid(),
  listing_id uuid not null references pitboss.marketplace_listings(id) on delete cascade,
  buyer_driver_id uuid not null references pitboss.drivers(id) on delete cascade,
  seller_driver_id uuid not null references pitboss.drivers(id),
  amount_cents integer not null,
  currency text not null default 'gbp',
  stripe_checkout_session_id text unique,
  stripe_payment_intent_id text,
  status text not null default 'pending',
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  constraint marketplace_purchases_status_check
    check (status in ('pending', 'paid', 'refunded', 'failed', 'expired'))
);

create index if not exists marketplace_purchases_buyer_idx
  on pitboss.marketplace_purchases (buyer_driver_id, created_at desc);

create index if not exists marketplace_purchases_listing_idx
  on pitboss.marketplace_purchases (listing_id, status);

create unique index if not exists marketplace_purchases_paid_unique
  on pitboss.marketplace_purchases (listing_id, buyer_driver_id)
  where status = 'paid';

alter table pitboss.marketplace_sellers enable row level security;
alter table pitboss.marketplace_listings enable row level security;
alter table pitboss.marketplace_purchases enable row level security;

grant select, insert, update, delete on pitboss.marketplace_sellers to service_role;
grant select, insert, update, delete on pitboss.marketplace_listings to service_role;
grant select, insert, update, delete on pitboss.marketplace_purchases to service_role;

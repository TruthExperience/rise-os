-- ============================================================================
-- 2026-12-30  Setup Marketplace: currencies, alerts, refunds and disputes
-- ============================================================================
--
-- What this adds
-- --------------
-- marketplace_listings.currency / marketplace_purchases.currency
--   New listings default to USD because Rise OS is based in the US. Sellers
--   pick the currency per listing.
--
-- marketplace_purchases status check
--   Adds 'disputed' so a card dispute has its own state next to 'refunded'.
--
-- pitboss.marketplace_alerts
--   In-app notices per driver: a sale for the seller, payment failed or
--   checkout expired for the buyer, refunds and disputes for both sides.
--   One row per driver, purchase and kind so the webhook and the checkout
--   confirm route cannot create duplicates.
--
-- Idempotent: alter ... set default is a no-op if already set; the status
-- constraint is dropped and recreated with the same name; table/index use
-- if not exists.
--
-- Rollback:
--   drop table if exists pitboss.marketplace_alerts;
--   alter table pitboss.marketplace_purchases drop constraint if exists marketplace_purchases_status_check;
--   alter table pitboss.marketplace_purchases add constraint marketplace_purchases_status_check check (status in ('pending', 'paid', 'refunded', 'failed', 'expired'));
--   alter table pitboss.marketplace_listings alter column currency set default 'gbp';
--   alter table pitboss.marketplace_purchases alter column currency set default 'gbp';
-- ============================================================================

alter table pitboss.marketplace_listings alter column currency set default 'usd';
alter table pitboss.marketplace_purchases alter column currency set default 'usd';

alter table pitboss.marketplace_purchases
  drop constraint if exists marketplace_purchases_status_check;

alter table pitboss.marketplace_purchases
  add constraint marketplace_purchases_status_check
  check (status in ('pending', 'paid', 'refunded', 'disputed', 'failed', 'expired'));

create table if not exists pitboss.marketplace_alerts (
  id uuid primary key default gen_random_uuid(),
  driver_id uuid not null references pitboss.drivers(id) on delete cascade,
  kind text not null,
  purchase_id uuid references pitboss.marketplace_purchases(id) on delete cascade,
  listing_id uuid references pitboss.marketplace_listings(id) on delete set null,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now(),
  constraint marketplace_alerts_kind_check
    check (kind in ('sale', 'payment_failed', 'checkout_expired', 'refund', 'dispute'))
);

create unique index if not exists marketplace_alerts_once_idx
  on pitboss.marketplace_alerts (driver_id, purchase_id, kind);

create index if not exists marketplace_alerts_driver_idx
  on pitboss.marketplace_alerts (driver_id, created_at desc);

alter table pitboss.marketplace_alerts enable row level security;

grant select, insert, update, delete on pitboss.marketplace_alerts to service_role;

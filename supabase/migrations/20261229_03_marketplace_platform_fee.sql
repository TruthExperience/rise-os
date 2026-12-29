-- ============================================================================
-- 2026-12-29  Setup Marketplace platform fee tracking
-- ============================================================================
--
-- What this adds
-- --------------
-- pitboss.marketplace_purchases.platform_fee_cents
--   The share Rise OS keeps from the sale (kept on the platform Stripe
--   account through the Checkout application fee). Stored per purchase for
--   reporting. Existing rows default to 0.
--
-- Idempotent: add column if not exists.
--
-- Rollback:
--   alter table pitboss.marketplace_purchases drop column if exists platform_fee_cents;
-- ============================================================================

alter table if exists pitboss.marketplace_purchases
  add column if not exists platform_fee_cents integer not null default 0;

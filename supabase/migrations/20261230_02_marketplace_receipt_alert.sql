-- ============================================================================
-- 2026-12-30  Setup Marketplace: buyer receipt alert kind
-- ============================================================================
--
-- What this adds
-- --------------
-- marketplace_alerts.kind now allows 'receipt', so a paid purchase can send
-- the buyer an email receipt. The unique index on (driver_id, purchase_id,
-- kind) still prevents duplicates when both the webhook and the checkout
-- confirm route report the same paid purchase.
--
-- Idempotent: the kind constraint is dropped and recreated with the same name.
--
-- Rollback:
--   alter table pitboss.marketplace_alerts drop constraint if exists marketplace_alerts_kind_check;
--   alter table pitboss.marketplace_alerts add constraint marketplace_alerts_kind_check
--     check (kind in ('sale', 'payment_failed', 'checkout_expired', 'refund', 'dispute'));
-- ============================================================================

alter table pitboss.marketplace_alerts
  drop constraint if exists marketplace_alerts_kind_check;

alter table pitboss.marketplace_alerts
  add constraint marketplace_alerts_kind_check
  check (kind in ('sale', 'receipt', 'payment_failed', 'checkout_expired', 'refund', 'dispute'));

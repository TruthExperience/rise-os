-- Switch old marketplace listings to USD. The price number stays the same
-- (for example 100 cents stays 100 cents, now shown as $1.00).
-- Purchases are left alone: they record the currency actually charged in Stripe.

update pitboss.marketplace_listings
set currency = 'usd'
where currency <> 'usd';

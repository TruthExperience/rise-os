-- ============================================================================
-- 2026-11-28  TRL: the five league_financial_config rows the cap, DDV and
--             wallet code reads.
-- ============================================================================
--
-- What this fixes
-- ---------------
-- TRL's cap/DDV/wallet numbers live in pitboss.league_financial_config, one row
-- per franchise division. All five rows existed only on the live database, so a
-- rebuilt environment had no cap, no DDV band and no starting wallet for TRL:
-- /sign-driver refused to price a contract ("No financial config exists for this
-- franchise's division"), /cap and /ddv had nothing to read, and
-- /api/admin/wallets/initialize could not size a season-start grant. F2_26 in
-- particular was seeded by hand on 2026-11-25 alongside the franchises and
-- wallets in 20261128_01, and that migration noted the gap.
--
-- The numbers
-- -----------
--   division   soft cap     hard apron   starting wallet   DDV starting
--   F1         150,000,000  175,000,000   40,000,000        5,000,000
--   F1_25      150,000,000  175,000,000   40,000,000        5,000,000
--   F2_24       28,000,000   42,000,000    7,500,000        5,000,000
--   F2_25       28,000,000   42,000,000    7,500,000        5,000,000
--   F2_26       28,000,000   42,000,000    7,500,000        5,000,000
--
-- The other columns are uniform across all five divisions: effective_date
-- 2026-09-02, dnf_parts_pct 0.02, performance_bonus_cap_pct 0.25,
-- contract_floor_pct 1.00, contract_ceiling_pct 1.10, rookie contracts
-- 1,000,000–8,000,000 and both dead-cap flags on.
--
-- These are the values the 2026-11-08 cap/wallet restructure left in place.
-- The starting wallets are the same numbers 20261126_01_trl_opening_balances
-- grants and 20261126_02_trl_config_resets restates, so the three migrations
-- together reproduce each TRL ledger from nothing.
--
-- Dates
-- -----
-- effective_date matches the live rows (2026-09-02, when the 2026 numbers took
-- effect). created_at is the live row's timestamp rather than now(), so a
-- rebuilt database is indistinguishable from production and the F2_26 row keeps
-- the 2026-11-25 date it was actually added on.
--
-- Idempotent: a division that already has a config row for TRL is left alone, so
-- re-running this against the live database inserts nothing and never rewrites
-- numbers someone has since changed with /financial config.
-- ============================================================================

insert into pitboss.league_financial_config
  (league_id, division, effective_date, created_at, soft_cap, hard_apron,
   starting_wallet, dnf_parts_pct, performance_bonus_cap_pct, contract_floor_pct,
   contract_ceiling_pct, ddv_starting, rookie_contract_min, rookie_contract_max,
   dead_cap_counts_soft, dead_cap_counts_apron)
select l.id,
       c.division,
       c.effective_date,
       c.created_at,
       c.soft_cap,
       c.hard_apron,
       c.starting_wallet,
       c.dnf_parts_pct,
       c.performance_bonus_cap_pct,
       c.contract_floor_pct,
       c.contract_ceiling_pct,
       c.ddv_starting,
       c.rookie_contract_min,
       c.rookie_contract_max,
       c.dead_cap_counts_soft,
       c.dead_cap_counts_apron
  from rise_os.leagues l
  cross join (values
                ('F1',    date '2026-09-02', timestamptz '2026-09-02 01:13:17.894918+00',
                 150000000::numeric, 175000000::numeric, 40000000::numeric,
                 0.02::numeric, 0.25::numeric, 1.00::numeric, 1.10::numeric,
                 5000000::numeric, 1000000::numeric, 8000000::numeric, true, true),
                ('F1_25', date '2026-09-02', timestamptz '2026-09-02 03:25:53.320489+00',
                 150000000::numeric, 175000000::numeric, 40000000::numeric,
                 0.02::numeric, 0.25::numeric, 1.00::numeric, 1.10::numeric,
                 5000000::numeric, 1000000::numeric, 8000000::numeric, true, true),
                ('F2_24', date '2026-09-02', timestamptz '2026-09-02 01:13:17.894918+00',
                 28000000::numeric, 42000000::numeric, 7500000::numeric,
                 0.02::numeric, 0.25::numeric, 1.00::numeric, 1.10::numeric,
                 5000000::numeric, 1000000::numeric, 8000000::numeric, true, true),
                ('F2_25', date '2026-09-02', timestamptz '2026-09-02 23:08:30.605676+00',
                 28000000::numeric, 42000000::numeric, 7500000::numeric,
                 0.02::numeric, 0.25::numeric, 1.00::numeric, 1.10::numeric,
                 5000000::numeric, 1000000::numeric, 8000000::numeric, true, true),
                ('F2_26', date '2026-09-02', timestamptz '2026-11-25 21:25:24.907472+00',
                 28000000::numeric, 42000000::numeric, 7500000::numeric,
                 0.02::numeric, 0.25::numeric, 1.00::numeric, 1.10::numeric,
                 5000000::numeric, 1000000::numeric, 8000000::numeric, true, true)
             ) as c(division, effective_date, created_at, soft_cap, hard_apron,
                    starting_wallet, dnf_parts_pct, performance_bonus_cap_pct,
                    contract_floor_pct, contract_ceiling_pct, ddv_starting,
                    rookie_contract_min, rookie_contract_max, dead_cap_counts_soft,
                    dead_cap_counts_apron)
 where l.slug = 'trl'
   and not exists (
     select 1
       from pitboss.league_financial_config f
      where f.league_id = l.id
        and f.division = c.division
   );

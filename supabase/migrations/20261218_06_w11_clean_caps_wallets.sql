-- ============================================================================
-- 2026-12-18  W11 season 2: clean old contracts and season 1 wallets
-- ============================================================================
-- 1. Delete the 34 expired W11 rollover contracts. That includes Ferrari's
--    old deals for Faze loushen, harrymanutd10 and w1ntermcc. Only the 8 active
--    season 2 contracts stay:
--      Julian Majer, Carsyn, Connor, Logiemond, Tom, SV05, arees2761, cloud_691.
-- 2. Remove W11 season 1 wallets and their wallet_transactions rows, so only
--    season 2 wallets remain.
-- 3. Confirm every W11 team has one season 2 wallet with 40,000,000 starting
--    wallet, 40,000,000 balance, and its single 40,000,000 season start grant.
-- Season 2 roster placements are not changed.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_deleted_contracts integer;
  v_deleted_tx integer;
  v_deleted_wallets integer;
  v_s2_wallets integer;
  v_active integer;
begin
  -- 1. Old rollover contracts out of all cap views.
  delete from pitboss.driver_contracts
   where league_id = v_league
     and status = 'expired';
  get diagnostics v_deleted_contracts = row_count;
  if v_deleted_contracts <> 34 then
    raise exception 'Expected 34 expired W11 contracts to delete, deleted %', v_deleted_contracts;
  end if;

  select count(*) into v_active
    from pitboss.driver_contracts
   where league_id = v_league
     and status = 'active';
  if v_active <> 8 then
    raise exception 'Expected 8 active W11 contracts, found %', v_active;
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where league_id = v_league
       and (status <> 'active' or season_start <> '2' or season_end <> '2')
  ) then
    raise exception 'Non-season-2 or inactive W11 contract rows remain.';
  end if;

  if exists (
    select 1
      from pitboss.driver_contracts c
      join pitboss.drivers d on d.id = c.driver_id
     where c.league_id = v_league
       and d.discord_username in ('fazeloushen_', 'harrymanutd10', 'w1ntermcc')
  ) then
    raise exception 'A removed Ferrari rollover contract still exists.';
  end if;

  -- 2. Remove season 1 wallet ledger rows, then season 1 wallets.
  delete from pitboss.wallet_transactions t
   using pitboss.franchise_wallets w
   where t.wallet_id = w.id
     and w.league_id = v_league
     and w.season = '1';
  get diagnostics v_deleted_tx = row_count;
  if v_deleted_tx <> 22 then
    raise exception 'Expected 22 W11 season 1 wallet transactions to delete, deleted %', v_deleted_tx;
  end if;

  delete from pitboss.franchise_wallets
   where league_id = v_league
     and season = '1';
  get diagnostics v_deleted_wallets = row_count;
  if v_deleted_wallets <> 11 then
    raise exception 'Expected 11 W11 season 1 wallets to delete, deleted %', v_deleted_wallets;
  end if;

  -- 3. Reset every team's season 2 wallet to the 40M starting amount.
  update pitboss.franchise_wallets
     set starting_wallet = 40000000,
         balance = 40000000,
         updated_at = now()
   where league_id = v_league
     and season = '2';

  select count(*) into v_s2_wallets
    from pitboss.franchise_wallets
   where league_id = v_league
     and season = '2';
  if v_s2_wallets <> 11 then
    raise exception 'Expected 11 W11 season 2 wallets, found %', v_s2_wallets;
  end if;

  if exists (
    select 1 from pitboss.franchise_wallets
     where league_id = v_league
       and (season <> '2'
            or starting_wallet <> 40000000
            or balance <> 40000000)
  ) then
    raise exception 'A W11 wallet is not a 40M season 2 wallet.';
  end if;

  if exists (
    select 1 from pitboss.wallet_transactions
     where league_id = v_league
       and season = '1'
  ) then
    raise exception 'Season 1 wallet transactions still remain.';
  end if;

  if exists (
    select 1
      from pitboss.wallet_transactions t
      join pitboss.franchise_wallets w on w.id = t.wallet_id
     where w.league_id = v_league
     group by w.id
    having count(*) <> 1
        or sum(t.amount) <> 40000000
        or min(t.transaction_type) <> 'season_start_grant'
  ) then
    raise exception 'A season 2 wallet ledger is not one 40M season start grant.';
  end if;

  raise notice 'Deleted % contracts, % season 1 ledgers, % season 1 wallets; % season 2 wallets at 40M.',
    v_deleted_contracts, v_deleted_tx, v_deleted_wallets, v_s2_wallets;
end $$;

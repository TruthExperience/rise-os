-- ============================================================================
-- 2026-12-18  W11 season 2: Ernie Hayward signs for Haas, 1 season
-- ============================================================================
-- Ernie (ernie__hayward) -> Haas (HAA)
--   - 1 season (season 2 only)
--   - value at 110% of his 3-round rolling DDV (T1 ceiling)
--   - 3,000,000 signing bonus, debited from the Haas wallet by trigger
--   - performance clauses recorded in special_conditions:
--       25,000 for top 5 finishes; 75,000 for P4 or higher in the WDC
--   - no standard bonus template, because the agreed clauses replace it
--
-- Ernie's RBU roster row was released earlier today, so there is no active
-- roster row to move. Haas has no active contracts yet.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_driver constant uuid := '6eb8b592-8870-4ae1-b503-842036c49eff'; -- ernie__hayward
  v_haas constant uuid := '0791f315-2f4f-44c3-a7bd-e59d47af4044';
  v_clause constant text := 'Performance clauses: 25,000 for top 5 finishes; 75,000 for P4 or higher in the WDC';
  cfg pitboss.league_financial_config;
  v_ddv numeric;
  v_salary numeric;
  v_dry jsonb;
  v_applied jsonb;
  v_contract_id uuid;
  v_roster_id uuid;
  v_balance numeric;
  v_tx_count integer;
begin
  select * into cfg
    from pitboss.league_financial_config
   where league_id = v_league
     and division = 'T1'
   order by effective_date desc nulls last, created_at desc
   limit 1;

  if cfg.id is null then
    raise exception 'W11 T1 financial config is missing.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_haas and league_id = v_league
  ) then
    raise exception 'Haas (HAA) not found in W11.';
  end if;

  if not exists (select 1 from pitboss.drivers where id = v_driver) then
    raise exception 'Driver ernie__hayward not found.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_driver
       and league_id = v_league
       and status = 'active'
  ) then
    raise exception 'ernie__hayward already has an active W11 contract.';
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_driver
       and league_id = v_league
       and released_at is null
  ) then
    raise exception 'ernie__hayward already has an active W11 roster row.';
  end if;

  -- Value at 110% of his 3-round rolling DDV.
  select pitboss.rolling_ddv(v_driver, v_league, 3) into v_ddv;
  if v_ddv is null then
    raise exception 'ernie__hayward has no DDV row; cannot price at 110%%.';
  end if;
  v_salary := round(v_ddv * cfg.contract_ceiling_pct, 2);

  v_dry := pitboss.create_driver_contract(
    p_driver             => v_driver,
    p_league             => v_league,
    p_franchise          => v_haas,
    p_division           => 'T1',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_salary,
    p_contract_class     => 'T1',
    p_tier               => null,
    p_signing_bonus      => 3000000,
    p_special_conditions => v_clause,
    p_actor              => 'admin:w11-s2-signings',
    p_dry_run            => true
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Ernie at Haas: %', v_dry->'errors';
  end if;

  insert into pitboss.driver_leagues (driver_id, league_id, is_driver)
  values (v_driver, v_league, true)
  on conflict (driver_id, league_id) do update set is_driver = true;

  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  values
    (v_driver, v_haas, v_league, 'T1', '2', 'Tier 1',
     'manual:w11-s2-signings', 'admin:w11-s2-signings')
  returning id into v_roster_id;

  v_applied := pitboss.create_driver_contract(
    p_driver             => v_driver,
    p_league             => v_league,
    p_franchise          => v_haas,
    p_division           => 'T1',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_salary,
    p_contract_class     => 'T1',
    p_tier               => null,
    p_signing_bonus      => 3000000,
    p_special_conditions => v_clause,
    p_actor              => 'admin:w11-s2-signings',
    p_dry_run            => false
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Contract refused Ernie at Haas: %', v_applied->'errors';
  end if;
  v_contract_id := (v_applied->>'contract_id')::uuid;

  if not exists (
    select 1 from pitboss.driver_contracts
     where id = v_contract_id
       and driver_id = v_driver
       and league_id = v_league
       and franchise_id = v_haas
       and division = 'T1'
       and status = 'active'
       and season_start = '2'
       and season_end = '2'
       and contract_value = v_salary
       and signing_bonus = 3000000
       and special_conditions = v_clause
  ) then
    raise exception 'Ernie Haas contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters
     where id = v_roster_id
       and driver_id = v_driver
       and franchise_id = v_haas
       and league_id = v_league
       and season = '2'
       and released_at is null
  ) then
    raise exception 'Ernie active Haas roster row is missing.';
  end if;

  select balance into v_balance
    from pitboss.franchise_wallets
   where franchise_id = v_haas
     and league_id = v_league
     and division = 'T1'
     and season = '2';

  if v_balance is distinct from 37000000 then
    raise exception 'Expected Haas wallet balance 37000000 after signing bonus, found %', v_balance;
  end if;

  select count(*) into v_tx_count
    from pitboss.wallet_transactions
   where related_id = v_contract_id
     and related_type = 'contract'
     and transaction_type = 'contract_signing'
     and amount = -3000000;

  if v_tx_count <> 1 then
    raise exception 'Expected 1 signing bonus transaction for Ernie, found %', v_tx_count;
  end if;

  raise notice 'Signed ernie__hayward to Haas for 1 season at % with 3,000,000 signing bonus and clauses: %',
    v_salary, v_clause;
end $$;

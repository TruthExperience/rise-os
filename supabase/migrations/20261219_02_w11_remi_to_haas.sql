-- ============================================================================
-- 2026-12-19  W11 season 2: Remi has aviation signs for Haas, 1 season
-- ============================================================================
-- Remi (remihasaviation) -> Haas (HAA)
--   - 1 season (season 2 only)
--   - value at the T1 DDV floor on ddv_starting (no W11 DDV row yet)
--   - 3,000,000 signing bonus, debited from the Haas wallet by trigger
--   - performance clauses recorded as a keyed schedule:
--       25,000 per top 5 finish; 75,000 for P4 or higher in the WDC;
--       50,000 for top 5 WCC standings
--   - must race in the majority of the races
--   - no standard bonus template, because the agreed clauses replace it
--
-- Remi has no active W11 contract, roster row, reserve row or division seat.
-- The active T1 roster row places him on Haas for season 2.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_driver constant uuid := '921e1f9c-a136-4d2e-a052-4fb84964f385'; -- remihasaviation
  v_haas constant uuid := '0791f315-2f4f-44c3-a7bd-e59d47af4044';
  v_clause constant text := E'1 season\nConditions:\n• Race in the majority of the races\nPerformance clauses: 25,000 per top 5 finish (repeatable each round); 75,000 for P4 or higher in the WDC; 50,000 for top 5 WCC standings';
  v_schedule constant jsonb := '[
    {"key": "race_top5", "amount": 25000},
    {"key": "wdc_top4", "amount": 75000, "group": "wdc"},
    {"key": "wcc_top5", "amount": 50000, "group": "wcc"}
  ]'::jsonb;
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

  if not exists (
    select 1 from pitboss.drivers
     where id = v_driver and discord_username = 'remihasaviation'
  ) then
    raise exception 'Driver remihasaviation not found.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_driver
       and league_id = v_league
       and status = 'active'
  ) then
    raise exception 'remihasaviation already has an active W11 contract.';
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_driver
       and league_id = v_league
       and released_at is null
  ) then
    raise exception 'remihasaviation already has an active W11 roster row.';
  end if;

  -- No DDV row yet: use the division's starting DDV at the floor.
  select pitboss.rolling_ddv(v_driver, v_league, 3) into v_ddv;
  if v_ddv is null then
    v_ddv := cfg.ddv_starting;
  end if;
  v_salary := round(v_ddv * cfg.contract_floor_pct, 2);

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
    p_dry_run            => true,
    p_bonus_schedule     => v_schedule
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Remi at Haas: %', v_dry->'errors';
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
    p_dry_run            => false,
    p_bonus_schedule     => v_schedule
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Contract refused Remi at Haas: %', v_applied->'errors';
  end if;
  v_contract_id := (v_applied->>'contract_id')::uuid;

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract_id
       and c.driver_id = v_driver
       and c.league_id = v_league
       and c.franchise_id = v_haas
       and c.division = 'T1'
       and c.contract_class = 'T1'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = v_salary
       and c.signing_bonus = 3000000
       and c.special_conditions = v_clause
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'race_top5') = 25000
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'wdc_top4') = 75000
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'wcc_top5') = 50000
  ) then
    raise exception 'Remi Haas contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract_id
       and e.event_type = 'created'
       and e.actor = 'admin:w11-s2-signings'
  ) then
    raise exception 'Remi contract create event missing.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster_id
       and r.driver_id = v_driver
       and r.franchise_id = v_haas
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T1'
       and r.tier = 'Tier 1'
       and r.released_at is null
  ) then
    raise exception 'Remi active Haas roster row is missing.';
  end if;

  select balance into v_balance
    from pitboss.franchise_wallets
   where franchise_id = v_haas
     and league_id = v_league
     and division = 'T1'
     and season = '2';

  if v_balance is distinct from 34000000 then
    raise exception 'Expected Haas wallet balance 34000000 after signing bonus, found %', v_balance;
  end if;

  select count(*) into v_tx_count
    from pitboss.wallet_transactions
   where related_id = v_contract_id
     and related_type = 'contract'
     and transaction_type = 'contract_signing'
     and amount = -3000000;

  if v_tx_count <> 1 then
    raise exception 'Expected 1 signing bonus transaction for Remi, found %', v_tx_count;
  end if;

  raise notice 'Signed remihasaviation to Haas for 1 season at % with 3,000,000 signing bonus and clauses: %',
    v_salary, v_clause;
end $$;

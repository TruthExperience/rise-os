-- ============================================================================
-- 2026-12-20  W11 season 2: Stef (stefan11__) signs for Haas as reserve
-- ============================================================================
-- Agreed offer in Discord (TruthExperience -> Stef):
--   - Haas reserve for 1 season (season 2 only)
--   - 2,000,000 signing bonus, debited from the Haas wallet by trigger
--   - 50,000 for top 5 in the WCC standings
--
-- Value is the T1 DDV floor on his rolling DDV. No standard bonus template,
-- because the agreed WCC clause replaces it. Stef has no active W11 contract,
-- roster row or reserve row. He was on the season 1 rollover Alpine seat,
-- released on 19 December 2026.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_driver constant uuid := '0bdfdf03-b581-44a0-a65f-b71e33d3dbbd'; -- stefan11__
  v_haas constant uuid := '0791f315-2f4f-44c3-a7bd-e59d47af4044';
  v_t1_division constant uuid := '4cabbd6d-b65b-42a2-af3d-0a2054cceefa';
  v_actor constant text := 'admin:w11-haas-reserve-contract';
  v_clause constant text := E'1 season\nConditions:\n• Haas T1 reserve driver\n• 2,000,000 signing bonus\n• 50,000 for top 5 WCC standings';
  v_schedule constant jsonb := '[
    {"key": "wcc_top5", "amount": 50000, "group": "wcc"}
  ]'::jsonb;
  cfg pitboss.league_financial_config;
  v_ddv numeric;
  v_salary numeric;
  v_dry jsonb;
  v_applied jsonb;
  v_contract_id uuid;
  v_roster_id uuid;
  v_reserve_id uuid;
  v_balance_before numeric;
  v_balance_after numeric;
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
    select 1 from pitboss.drivers
     where id = v_driver
       and discord_username = 'stefan11__'
  ) then
    raise exception 'Driver stefan11__ not found.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_haas and league_id = v_league
  ) then
    raise exception 'Haas not found in W11.';
  end if;

  if not exists (
    select 1 from rise_os.league_divisions
     where id = v_t1_division and league_id = v_league
  ) then
    raise exception 'W11 T1 division not found.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_driver
       and league_id = v_league
       and status = 'active'
  ) then
    raise exception 'stefan11__ already has an active W11 contract.';
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_driver
       and league_id = v_league
       and released_at is null
  ) then
    raise exception 'stefan11__ already has an active W11 roster row.';
  end if;

  if exists (
    select 1 from pitboss.division_reserves
     where driver_id = v_driver
       and league_id = v_league
       and division_id = v_t1_division
       and active
  ) then
    raise exception 'stefan11__ is already an active T1 reserve.';
  end if;

  select balance into v_balance_before
    from pitboss.franchise_wallets
   where franchise_id = v_haas
     and league_id = v_league
     and division = 'T1'
     and season = '2';

  if v_balance_before is null or v_balance_before < 2000000 then
    raise exception 'Haas wallet cannot cover the 2,000,000 signing bonus (balance %).', v_balance_before;
  end if;

  if exists (
    select 1 from pitboss.driver_ddv
     where driver_id = v_driver and league_id = v_league
  ) then
    select pitboss.rolling_ddv(v_driver, v_league, 3) into v_ddv;
  end if;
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
    p_tier               => 'Reserve',
    p_signing_bonus      => 2000000,
    p_special_conditions => v_clause,
    p_actor              => v_actor,
    p_dry_run            => true,
    p_bonus_schedule     => v_schedule
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Stef Haas reserve contract: %', v_dry->'errors';
  end if;

  insert into pitboss.driver_leagues (driver_id, league_id, is_driver)
  values (v_driver, v_league, true)
  on conflict (driver_id, league_id) do update set is_driver = true;

  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  values
    (v_driver, v_haas, v_league, 'T1', '2', 'Reserve',
     'manual:w11-s2-reserve', v_actor)
  returning id into v_roster_id;

  insert into pitboss.division_reserves
    (division_id, driver_id, league_id, active, assigned_by, assigned_at)
  values
    (v_t1_division, v_driver, v_league, true, v_actor, now())
  returning id into v_reserve_id;

  v_applied := pitboss.create_driver_contract(
    p_driver             => v_driver,
    p_league             => v_league,
    p_franchise          => v_haas,
    p_division           => 'T1',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_salary,
    p_contract_class     => 'T1',
    p_tier               => 'Reserve',
    p_signing_bonus      => 2000000,
    p_special_conditions => v_clause,
    p_actor              => v_actor,
    p_dry_run            => false,
    p_bonus_schedule     => v_schedule
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Stef Haas reserve contract refused: %', v_applied->'errors';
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
       and c.tier = 'Reserve'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = v_salary
       and c.signing_bonus = 2000000
       and c.special_conditions = v_clause
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'wcc_top5') = 50000
       and jsonb_array_length(coalesce(c.performance_bonuses, '[]'::jsonb)) = 1
  ) then
    raise exception 'Stef Haas reserve contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract_id
       and e.event_type = 'created'
       and e.actor = v_actor
  ) then
    raise exception 'Stef contract create event missing.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster_id
       and r.driver_id = v_driver
       and r.franchise_id = v_haas
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T1'
       and r.tier = 'Reserve'
       and r.released_at is null
  ) then
    raise exception 'Stef active Haas reserve roster row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.division_reserves dr
     where dr.id = v_reserve_id
       and dr.driver_id = v_driver
       and dr.division_id = v_t1_division
       and dr.league_id = v_league
       and dr.active
  ) then
    raise exception 'Stef T1 reserve row is missing.';
  end if;

  select balance into v_balance_after
    from pitboss.franchise_wallets
   where franchise_id = v_haas
     and league_id = v_league
     and division = 'T1'
     and season = '2';

  if v_balance_after is distinct from v_balance_before - 2000000 then
    raise exception 'Expected Haas wallet balance % after signing bonus, found %',
      v_balance_before - 2000000, v_balance_after;
  end if;

  select count(*) into v_tx_count
    from pitboss.wallet_transactions
   where related_id = v_contract_id
     and related_type = 'contract'
     and transaction_type = 'contract_signing'
     and amount = -2000000;

  if v_tx_count <> 1 then
    raise exception 'Expected 1 signing bonus transaction for Stef, found %', v_tx_count;
  end if;

  raise notice 'Signed stefan11__ to Haas as T1 reserve for 1 season at % with 2,000,000 signing bonus and WCC top 5 bonus 50,000.',
    v_salary;
end $$;

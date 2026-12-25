-- ============================================================================
-- 2026-12-25  W11 season 2: Aarav signs for Haas as T2
-- ============================================================================
-- Agreed in Discord (TruthExperience -> AaravSinghChahal):
--   - Haas T2 contract for 1 season (season 2 only)
--   - valued at the T1 DDV floor on ddv_starting (no W11 DDV row yet)
--   - no signing bonus
--   - performance clauses recorded as a keyed schedule:
--       25,000 per top 5 finish; 75,000 for P4 or higher in the WDC;
--       50,000 for top 5 WCC standings
--   - no standard bonus template, because the agreed clauses replace it
--
-- The driver profile is created by Discord username because no Discord ID was
-- supplied. The active T1 roster row places him on Haas for season 2 with
-- tier T2. T1 division seats stay with the two full-time Haas drivers.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_username constant text := 'aaravsinghchahal123';
  v_display constant text := 'AaravSinghChahal';
  v_haas constant uuid := '0791f315-2f4f-44c3-a7bd-e59d47af4044';
  v_actor constant text := 'admin:w11-haas-t2-contract';
  v_clause constant text := E'1 season\nConditions:\n• Haas T2 driver\nPerformance clauses: 25,000 per top 5 finish (repeatable each round); 75,000 for P4 or higher in the WDC; 50,000 for top 5 WCC standings';
  v_schedule constant jsonb := '[
    {"key": "race_top5", "amount": 25000},
    {"key": "wdc_top4", "amount": 75000, "group": "wdc"},
    {"key": "wcc_top5", "amount": 50000, "group": "wcc"}
  ]'::jsonb;
  cfg pitboss.league_financial_config;
  v_driver uuid;
  v_ddv numeric;
  v_salary numeric;
  v_dry jsonb;
  v_applied jsonb;
  v_contract_id uuid;
  v_roster_id uuid;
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
    select 1 from rise_os.franchises
     where id = v_haas and league_id = v_league
  ) then
    raise exception 'Haas not found in W11.';
  end if;

  select id into v_driver
    from pitboss.drivers
   where lower(discord_username) = lower(v_username)
   order by created_at asc
   limit 1;

  if v_driver is null then
    insert into pitboss.drivers (discord_username, display_name)
    values (v_username, v_display)
    returning id into v_driver;
  elsif not exists (
    select 1 from pitboss.drivers
     where id = v_driver and display_name is not null
  ) then
    update pitboss.drivers set display_name = v_display where id = v_driver;
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_driver
       and league_id = v_league
       and status = 'active'
  ) then
    raise exception 'Aarav already has an active W11 contract.';
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_driver
       and league_id = v_league
       and released_at is null
  ) then
    raise exception 'Aarav already has an active W11 roster row.';
  end if;

  select balance into v_balance_before
    from pitboss.franchise_wallets
   where franchise_id = v_haas
     and league_id = v_league
     and division = 'T1'
     and season = '2';

  if v_balance_before is null then
    raise exception 'Haas wallet not found.';
  end if;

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
    p_contract_class     => 'T2',
    p_tier               => 'T2',
    p_signing_bonus      => 0,
    p_special_conditions => v_clause,
    p_actor              => v_actor,
    p_dry_run            => true,
    p_bonus_schedule     => v_schedule
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Aarav Haas T2 contract: %', v_dry->'errors';
  end if;

  insert into pitboss.driver_leagues (driver_id, league_id, is_driver)
  values (v_driver, v_league, true)
  on conflict (driver_id, league_id) do update set is_driver = true;

  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  values
    (v_driver, v_haas, v_league, 'T1', '2', 'T2',
     'manual:w11-s2-haas-t2', v_actor)
  returning id into v_roster_id;

  v_applied := pitboss.create_driver_contract(
    p_driver             => v_driver,
    p_league             => v_league,
    p_franchise          => v_haas,
    p_division           => 'T1',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_salary,
    p_contract_class     => 'T2',
    p_tier               => 'T2',
    p_signing_bonus      => 0,
    p_special_conditions => v_clause,
    p_actor              => v_actor,
    p_dry_run            => false,
    p_bonus_schedule     => v_schedule
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Aarav Haas T2 contract refused: %', v_applied->'errors';
  end if;
  v_contract_id := (v_applied->>'contract_id')::uuid;

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract_id
       and c.driver_id = v_driver
       and c.league_id = v_league
       and c.franchise_id = v_haas
       and c.division = 'T1'
       and c.contract_class = 'T2'
       and c.tier = 'T2'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = v_salary
       and c.signing_bonus = 0
       and c.special_conditions = v_clause
       and c.ddv_at_signing = v_salary
       and c.contract_floor = v_salary
       and c.contract_ceiling = round(v_ddv * cfg.contract_ceiling_pct, 2)
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'race_top5') = 25000
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'wdc_top4') = 75000
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'wcc_top5') = 50000
       and jsonb_array_length(coalesce(c.performance_bonuses, '[]'::jsonb)) = 3
  ) then
    raise exception 'Aarav Haas T2 contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract_id
       and e.event_type = 'created'
       and e.actor = v_actor
  ) then
    raise exception 'Aarav contract create event missing.';
  end if;

  if not exists (
    select 1 from pitboss.driver_ddv
     where driver_id = v_driver
       and league_id = v_league
       and current_ddv = cfg.ddv_starting
       and tier_at_calc = 'T2'
  ) then
    raise exception 'Aarav seeded W11 DDV row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster_id
       and r.driver_id = v_driver
       and r.franchise_id = v_haas
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T1'
       and r.tier = 'T2'
       and r.released_at is null
  ) then
    raise exception 'Aarav active Haas T2 roster row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.driver_leagues
     where driver_id = v_driver
       and league_id = v_league
       and is_driver
  ) then
    raise exception 'Aarav W11 driver membership is missing.';
  end if;

  select balance into v_balance_after
    from pitboss.franchise_wallets
   where franchise_id = v_haas
     and league_id = v_league
     and division = 'T1'
     and season = '2';

  if v_balance_after is distinct from v_balance_before then
    raise exception 'Expected Haas wallet balance % unchanged, found %',
      v_balance_before, v_balance_after;
  end if;

  select count(*) into v_tx_count
    from pitboss.wallet_transactions
   where related_id = v_contract_id
     and related_type = 'contract';

  if v_tx_count <> 0 then
    raise exception 'Expected no wallet transactions for Aarav, found %', v_tx_count;
  end if;

  raise notice 'Signed aaravsinghchahal123 to Haas as T2 for 1 season at % with clauses: %',
    v_salary, v_clause;
end $$;

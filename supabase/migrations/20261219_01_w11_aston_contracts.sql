-- ============================================================================
-- 2026-12-19  W11 season 2: Aston Martin contracts
-- ============================================================================
-- Harry (harrymanutd10) is already on Aston Martin for one season at the T1
-- DDV floor. Record the five conditions from the signed offer on his contract.
--
-- Theo (theo094386) signs for Aston Martin as a reserve for one season with
-- two conditions. He has no W11 contract, membership or roster row yet.
-- Record a T1 contract at the DDV floor with the W11 T1 standard bonus
-- template and reserve tier, add the active T1 reserve row, and place him on
-- the Aston Martin roster so the attendance post shows him under his team.
-- No main-seat division_members row is added for a reserve.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_aston constant uuid := 'ca7bd54a-be6f-4e07-bc56-5bc43706781c';
  v_t1_division constant uuid := '4cabbd6d-b65b-42a2-af3d-0a2054cceefa';
  v_harry constant uuid := 'e1159dce-7417-425b-898e-aba1c8a764d3';
  v_harry_contract constant uuid := '5288d919-d398-46e9-8abc-70629617a650';
  v_theo constant uuid := '098ebeee-38e9-4450-ab5c-046647c22a33';
  v_harry_clause constant text := E'1 season with optional 1 extra season extension.\nConditions:\n• Attend most races\n• Get at least 20 points\n• Finish P14 or higher in the championship\n• Work with teammate\n• Get into Q3 at least once';
  v_theo_clause constant text := E'1 season\nConditions:\n• Must complete 2 races in the season\n• Must score points in 1 of the 2 races';
  cfg pitboss.league_financial_config;
  v_row pitboss.driver_contracts;
  v_salary numeric;
  v_dry jsonb;
  v_applied jsonb;
  v_contract_id uuid;
  v_roster_id uuid;
  v_reserve_id uuid;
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

  -- Harry: keep the same season and value, replace the placeholder clause.
  select * into v_row
    from pitboss.driver_contracts
   where id = v_harry_contract
     and league_id = v_league
     and driver_id = v_harry
     and franchise_id = v_aston
     and status = 'active'
     for update;

  if v_row.id is null then
    raise exception 'Harry active Aston Martin contract not found.';
  end if;

  if v_row.season_start <> '2'
     or v_row.season_end <> '2'
     or v_row.contract_value <> 4507501.38
     or v_row.tier is not null then
    raise exception 'Unexpected Harry contract terms; refusing to edit.';
  end if;

  v_dry := pitboss.edit_driver_contract(
    p_contract => v_harry_contract,
    p_actor => 'admin:w11-aston-contracts',
    p_reason => 'Match Aston Martin contract clauses to the signed offer',
    p_special_conditions => v_harry_clause,
    p_dry_run => true
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Harry clause edit: %', v_dry->'errors';
  end if;

  v_applied := pitboss.edit_driver_contract(
    p_contract => v_harry_contract,
    p_actor => 'admin:w11-aston-contracts',
    p_reason => 'Match Aston Martin contract clauses to the signed offer',
    p_special_conditions => v_harry_clause,
    p_dry_run => false
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Harry clause edit failed: %', v_applied->'errors';
  end if;

  select * into v_row
    from pitboss.driver_contracts
   where id = v_harry_contract;

  if v_row.special_conditions <> v_harry_clause
     or v_row.contract_value <> 4507501.38
     or v_row.season_start <> '2'
     or v_row.season_end <> '2'
     or v_row.status <> 'active' then
    raise exception 'Harry contract verification failed.';
  end if;

  -- Theo: guard the current state before writing anything.
  if not exists (
    select 1 from pitboss.drivers
     where id = v_theo
       and discord_username = 'theo094386'
  ) then
    raise exception 'Theo driver record not found.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_aston and league_id = v_league
  ) then
    raise exception 'Aston Martin not found in W11.';
  end if;

  if not exists (
    select 1 from rise_os.league_divisions
     where id = v_t1_division and league_id = v_league
  ) then
    raise exception 'W11 T1 division not found.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_theo
       and league_id = v_league
       and status = 'active'
  ) then
    raise exception 'Theo already has an active W11 contract.';
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_theo
       and league_id = v_league
       and released_at is null
  ) then
    raise exception 'Theo already has an active W11 roster row.';
  end if;

  if exists (
    select 1 from pitboss.division_reserves
     where driver_id = v_theo
       and league_id = v_league
       and division_id = v_t1_division
       and active
  ) then
    raise exception 'Theo is already an active T1 reserve.';
  end if;

  if exists (
    select 1 from pitboss.driver_ddv
     where driver_id = v_theo and league_id = v_league
  ) then
    select pitboss.rolling_ddv(v_theo, v_league, 3) into v_salary;
  end if;
  if v_salary is null then
    v_salary := round(cfg.ddv_starting * cfg.contract_floor_pct, 2);
  end if;

  v_dry := pitboss.create_driver_contract(
    p_driver => v_theo,
    p_league => v_league,
    p_franchise => v_aston,
    p_division => 'T1',
    p_season_start => '2',
    p_seasons => 1,
    p_value => v_salary,
    p_contract_class => 'T1',
    p_tier => 'Reserve',
    p_signing_bonus => 0,
    p_special_conditions => v_theo_clause,
    p_actor => 'admin:w11-aston-contracts',
    p_dry_run => true,
    p_template => 'W11 T1 standard'
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Theo reserve contract: %', v_dry->'errors';
  end if;

  insert into pitboss.driver_leagues (driver_id, league_id, is_driver)
  values (v_theo, v_league, true)
  on conflict (driver_id, league_id) do update set is_driver = true;

  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  values
    (v_theo, v_aston, v_league, 'T1', '2', 'Reserve',
     'manual:w11-aston-contracts', 'admin:w11-aston-contracts')
  returning id into v_roster_id;

  insert into pitboss.division_reserves
    (division_id, driver_id, league_id, active, assigned_by, assigned_at)
  values
    (v_t1_division, v_theo, v_league, true, 'admin:w11-aston-contracts', now())
  returning id into v_reserve_id;

  v_applied := pitboss.create_driver_contract(
    p_driver => v_theo,
    p_league => v_league,
    p_franchise => v_aston,
    p_division => 'T1',
    p_season_start => '2',
    p_seasons => 1,
    p_value => v_salary,
    p_contract_class => 'T1',
    p_tier => 'Reserve',
    p_signing_bonus => 0,
    p_special_conditions => v_theo_clause,
    p_actor => 'admin:w11-aston-contracts',
    p_dry_run => false,
    p_template => 'W11 T1 standard'
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Theo reserve contract refused: %', v_applied->'errors';
  end if;
  v_contract_id := (v_applied->>'contract_id')::uuid;

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract_id
       and c.driver_id = v_theo
       and c.league_id = v_league
       and c.franchise_id = v_aston
       and c.division = 'T1'
       and c.contract_class = 'T1'
       and c.tier = 'Reserve'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = v_salary
       and c.special_conditions = v_theo_clause
       and jsonb_array_length(coalesce(c.performance_bonuses, '[]'::jsonb)) > 0
  ) then
    raise exception 'Theo contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster_id
       and r.driver_id = v_theo
       and r.franchise_id = v_aston
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T1'
       and r.tier = 'Reserve'
       and r.released_at is null
  ) then
    raise exception 'Theo Aston Martin roster row verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.division_reserves dr
     where dr.id = v_reserve_id
       and dr.driver_id = v_theo
       and dr.division_id = v_t1_division
       and dr.league_id = v_league
       and dr.active
  ) then
    raise exception 'Theo T1 reserve row verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract_id
       and e.event_type = 'created'
       and e.actor = 'admin:w11-aston-contracts'
  ) then
    raise exception 'Theo contract create event missing.';
  end if;

  raise notice 'Updated Harry Aston Martin clauses and added Theo as an Aston Martin T1 reserve.';
end $$;

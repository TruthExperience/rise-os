-- ============================================================================
-- 2026-12-20  W11 season 2: jar_3d signs for Williams as reserve
-- ============================================================================
-- Posted terms:
--   - 1 season (season 2 only) as Reserve Driver for Williams
--   - salary 3,000,000
--   - conditions: takes part in most races when needed unless a valid reason
--     is provided; competitive in most races; works with the team; unable to
--     follow these conditions leads to termination
--
-- jar_3d (discord 1545360108945547344) has no W11 DDV row, so his T1 floor
-- is the starting DDV of 5,000,000 and the ceiling is 5,500,000. The agreed
-- salary of 3,000,000 is below the floor. As with W1nter's Williams contract,
-- this migration records the agreed value directly, keeps the true floor and
-- ceiling for audit, and logs the floor override on the create event.
--
-- The contract uses the W11 T1 standard bonus template, tier Reserve, no
-- signing bonus. Adds the active Williams reserve roster row and active T1
-- reserve row. No main-seat division_members row is added for a reserve.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_driver constant uuid := 'cd814f69-8bee-4393-bf52-f0bc72422120'; -- jar_3d
  v_williams constant uuid := 'f5b94ea1-0fb4-4178-9623-9d759ed07245';
  v_t1_division constant uuid := '4cabbd6d-b65b-42a2-af3d-0a2054cceefa';
  v_actor constant text := 'admin:w11-williams-reserve-contract';
  v_salary constant numeric := 3000000;
  v_clause constant text := E'1 season\nConditions:\n• Takes part in most races when he is needed unless a valid reason is provided\n• Competitive in most races\n• Works with the team\n• Unable to follow these conditions will lead to termination';
  cfg pitboss.league_financial_config;
  v_ddv numeric;
  v_floor numeric;
  v_ceiling numeric;
  v_bonus jsonb;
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

  if not exists (
    select 1 from pitboss.drivers
     where id = v_driver
       and discord_id = '1545360108945547344'
  ) then
    raise exception 'Driver jar_3d not found.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_williams and league_id = v_league
       and name = 'Atlassian Williams F1 Team'
  ) then
    raise exception 'Atlassian Williams F1 Team not found in W11.';
  end if;

  if not exists (
    select 1 from rise_os.league_divisions
     where id = v_t1_division and league_id = v_league
  ) then
    raise exception 'W11 T1 division not found.';
  end if;

  if exists (
    select 1 from pitboss.driver_ddv
     where driver_id = v_driver and league_id = v_league
  ) then
    raise exception 'jar_3d already has a W11 DDV row; expected none.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_driver
       and league_id = v_league
       and status = 'active'
  ) then
    raise exception 'jar_3d already has an active W11 contract.';
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_driver
       and league_id = v_league
       and released_at is null
  ) then
    raise exception 'jar_3d already has an active W11 roster row.';
  end if;

  if exists (
    select 1 from pitboss.division_reserves
     where driver_id = v_driver
       and league_id = v_league
       and division_id = v_t1_division
       and active
  ) then
    raise exception 'jar_3d is already an active T1 reserve.';
  end if;

  v_ddv := cfg.ddv_starting;
  v_floor := round(v_ddv * cfg.contract_floor_pct, 2);
  v_ceiling := round(v_ddv * cfg.contract_ceiling_pct, 2);

  select bonus_schedule into v_bonus
    from pitboss.contract_templates
   where league_id = v_league
     and division = 'T1'
     and name = 'W11 T1 standard';
  if v_bonus is null then
    raise exception 'W11 T1 standard bonus template is missing.';
  end if;

  insert into pitboss.driver_leagues (driver_id, league_id, is_driver)
  values (v_driver, v_league, true)
  on conflict (driver_id, league_id) do update set is_driver = true;

  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  values
    (v_driver, v_williams, v_league, 'T1', '2', 'Reserve',
     'manual:w11-s2-reserve', v_actor)
  returning id into v_roster_id;

  insert into pitboss.division_reserves
    (division_id, driver_id, league_id, active, assigned_by, assigned_at)
  values
    (v_t1_division, v_driver, v_league, true, v_actor, now())
  returning id into v_reserve_id;

  insert into pitboss.driver_contracts (
    driver_id,
    franchise_id,
    league_id,
    contract_class,
    division,
    tier,
    season_start,
    season_end,
    base_salary_per_season,
    signing_bonus,
    performance_bonuses,
    special_conditions,
    status,
    contract_value,
    ddv_at_signing,
    contract_floor,
    contract_ceiling,
    is_rookie_contract,
    source_document
  ) values (
    v_driver,
    v_williams,
    v_league,
    'T1',
    'T1',
    'Reserve',
    '2',
    '2',
    jsonb_build_object('2', v_salary),
    0,
    v_bonus,
    v_clause,
    'active',
    v_salary,
    v_ddv,
    v_floor,
    v_ceiling,
    false,
    v_actor
  )
  returning id into v_contract_id;

  perform pitboss.log_contract_event(
    v_contract_id,
    v_league,
    v_driver,
    'created',
    v_actor,
    jsonb_build_object(
      'value', v_salary,
      'ddv_basis', v_ddv,
      'floor', v_floor,
      'ceiling', v_ceiling,
      'seasons', 1,
      'rookie', false,
      'flags', '[]'::jsonb,
      'bonus_schedule', v_bonus,
      'floor_override', true,
      'note', 'Agreed reserve salary 3,000,000 is below the DDV floor of 5,000,000 (no DDV row; starting DDV used)'
    )
  );

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract_id
       and c.driver_id = v_driver
       and c.league_id = v_league
       and c.franchise_id = v_williams
       and c.division = 'T1'
       and c.contract_class = 'T1'
       and c.tier = 'Reserve'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = v_salary
       and c.base_salary_per_season = jsonb_build_object('2', v_salary)
       and c.signing_bonus = 0
       and c.special_conditions = v_clause
       and c.ddv_at_signing = v_ddv
       and c.contract_floor = v_floor
       and c.contract_ceiling = v_ceiling
       and c.is_rookie_contract = false
       and c.performance_bonuses = v_bonus
  ) then
    raise exception 'jar_3d Williams reserve contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract_id
       and e.event_type = 'created'
       and e.actor = v_actor
       and (e.detail->>'floor_override')::boolean = true
       and (e.detail->>'value')::numeric = v_salary
  ) then
    raise exception 'jar_3d contract create event missing.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster_id
       and r.driver_id = v_driver
       and r.franchise_id = v_williams
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T1'
       and r.tier = 'Reserve'
       and r.released_at is null
  ) then
    raise exception 'jar_3d active Williams reserve roster row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.division_reserves dr
     where dr.id = v_reserve_id
       and dr.driver_id = v_driver
       and dr.division_id = v_t1_division
       and dr.league_id = v_league
       and dr.active
  ) then
    raise exception 'jar_3d T1 reserve row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.driver_leagues dl
     where dl.driver_id = v_driver
       and dl.league_id = v_league
       and dl.is_driver = true
  ) then
    raise exception 'jar_3d is not marked as a W11 driver.';
  end if;

  raise notice 'Signed jar_3d to Williams as T1 reserve for 1 season at 3,000,000 (floor override; true floor %, ceiling %).',
    v_floor, v_ceiling;
end $$;

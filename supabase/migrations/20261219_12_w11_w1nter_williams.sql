-- ============================================================================
-- 2026-12-19  W11 season 2: W1nter signs for Williams, 1 season
-- ============================================================================
-- W1nter (w1ntermcc) -> Atlassian Williams F1 Team (WIL)
--   - 1 season (season 2 only)
--   - agreed salary 3,500,000 per season
--   - no signing bonus
--   - "W11 T1 standard" bonus template
--   - agreed conditions recorded on the contract
--
-- The active Ferrari academy roster row is released and replaced with an
-- active Williams Tier 1 roster row. W1nter already holds an active T1
-- division seat and is marked as a W11 driver.
--
-- The agreed salary is 80,044.10 below the T1 DDV floor of 3,580,044.10
-- (rolling 3-round DDV 3,580,044.10). The owner agreed 3,500,000, so this
-- migration records that value directly and keeps the true floor and
-- ceiling on the contract for audit.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_driver constant uuid := 'f2b59833-f7df-48da-a375-05c8d2cfe327'; -- w1ntermcc
  v_williams constant uuid := 'f5b94ea1-0fb4-4178-9623-9d759ed07245';
  v_ferrari constant uuid := '448c54a4-2d17-4773-b850-c9088eb4f859';
  v_ferrari_roster constant uuid := 'ffb1597f-aeab-404b-ae50-3aef7d31c6f8';
  v_salary constant numeric := 3500000;
  v_clause constant text := E'1 season\nConditions:\n• Takes part in most races unless a valid reason is provided\n• Competitive in most races\n• Works with the team\n• Unable to follow these conditions will lead to termination';
  cfg pitboss.league_financial_config;
  v_ddv numeric;
  v_floor numeric;
  v_ceiling numeric;
  v_bonus jsonb;
  v_contract_id uuid;
  v_roster_id uuid;
  v_released integer;
  v_pay record;
  v_balance numeric;
  v_active integer;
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
     where id = v_williams and league_id = v_league
       and name = 'Atlassian Williams F1 Team'
  ) then
    raise exception 'Atlassian Williams F1 Team not found in W11.';
  end if;

  if not exists (
    select 1 from pitboss.drivers
     where id = v_driver and discord_username = 'w1ntermcc'
  ) then
    raise exception 'Driver w1ntermcc not found.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_driver
       and league_id = v_league
       and status = 'active'
  ) then
    raise exception 'w1ntermcc already has an active W11 contract.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters
     where id = v_ferrari_roster
       and driver_id = v_driver
       and league_id = v_league
       and franchise_id = v_ferrari
       and season = '2'
       and tier = 'academy'
       and released_at is null
  ) then
    raise exception 'w1ntermcc active Ferrari academy roster row is not in the expected state.';
  end if;

  select pitboss.rolling_ddv(v_driver, v_league, 3) into v_ddv;
  if v_ddv <> 3580044.10 then
    raise exception 'Unexpected rolling DDV for w1ntermcc: %', v_ddv;
  end if;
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

  -- Move W1nter from the Ferrari academy roster to Williams.
  update pitboss.franchise_rosters
     set released_at = now(),
         released_reason = 'Season 2 signing with Atlassian Williams F1 Team'
   where id = v_ferrari_roster
     and released_at is null;

  get diagnostics v_released = row_count;
  if v_released <> 1 then
    raise exception 'Expected 1 Ferrari roster row released for W1nter, released %', v_released;
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_driver
       and league_id = v_league
       and released_at is null
       and franchise_id <> v_williams
  ) then
    raise exception 'W1nter still has an active roster row outside Williams.';
  end if;

  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  values
    (v_driver, v_williams, v_league, 'T1', '2', 'Tier 1',
     'manual:w11-s2-signings', 'admin:w11-s2-signings')
  returning id into v_roster_id;

  update pitboss.driver_leagues
     set is_driver = true
   where driver_id = v_driver
     and league_id = v_league;
  get diagnostics v_released = row_count;
  if v_released <> 1 then
    raise exception 'Expected 1 W11 driver_leagues row for W1nter, updated %', v_released;
  end if;

  -- The agreed salary is below the DDV floor, so create_driver_contract would
  -- refuse it. Record the contract directly with the true DDV floor/ceiling.
  insert into pitboss.driver_contracts (
    driver_id,
    franchise_id,
    league_id,
    contract_class,
    division,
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
    'admin:w11-s2-signings'
  )
  returning id into v_contract_id;

  perform pitboss.log_contract_event(
    v_contract_id,
    v_league,
    v_driver,
    'created',
    'admin:w11-s2-signings',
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
      'note', 'Agreed salary 3,500,000 is below the DDV floor of 3,580,044.10'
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
    raise exception 'W1nter Williams contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract_id
       and e.event_type = 'created'
       and e.actor = 'admin:w11-s2-signings'
       and (e.detail->>'floor_override')::boolean = true
       and (e.detail->>'value')::numeric = v_salary
  ) then
    raise exception 'W1nter contract create event missing.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster_id
       and r.driver_id = v_driver
       and r.franchise_id = v_williams
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T1'
       and r.tier = 'Tier 1'
       and r.released_at is null
  ) then
    raise exception 'W1nter active Williams roster row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.driver_leagues dl
     where dl.driver_id = v_driver
       and dl.league_id = v_league
       and dl.is_driver = true
  ) then
    raise exception 'W1nter is not marked as a W11 driver.';
  end if;

  select * into v_pay
    from pitboss.franchise_cap_payroll(v_league, v_williams, 'T1', '2');
  if v_pay.active_total <> 8219776.84 then
    raise exception 'Expected Williams active payroll 8219776.84, found %', v_pay.active_total;
  end if;

  select balance into v_balance
    from pitboss.franchise_wallets
   where franchise_id = v_williams
     and league_id = v_league
     and division = 'T1'
     and season = '2';
  if v_balance is distinct from 40000000 then
    raise exception 'Expected Williams wallet balance 40000000, found %', v_balance;
  end if;

  select count(*) into v_active
    from pitboss.driver_contracts
   where league_id = v_league
     and status = 'active';
  if v_active <> 15 then
    raise exception 'Expected 15 active W11 contracts after W1nter signing, found %', v_active;
  end if;

  raise notice 'Signed w1ntermcc to Williams for 1 season at 3,500,000 (floor override).';
end $$;

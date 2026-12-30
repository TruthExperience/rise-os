-- ============================================================================
-- 2026-12-27  W11 T2: Cynn (Alpine) and Stefan (Racing Bulls) sign
-- ============================================================================
-- Lineup post in Discord (#lineup, 2026-12-23):
--   - @Cynn | Alpine T2 5M        (juanthe2nd_)
--   - @Stefan | Racing Bulls T2 5M (stefannien)
--
-- Both were missing a contract. Each had only a stale season 1 role-sync
-- seat and an inactive season 1 T1 division row, so those seats are released
-- and the T2 deal is added: 5,000,000, 1 season (S2), T2, no signing bonus,
-- no clauses on file yet, plus the T2 roster seat and T2 division membership.
--
-- Cynn's W11 DDV is 5,000,000 and his rolling DDV is 5,000,000, so the deal
-- sits exactly on the T2 floor (ceiling 5,500,000) and goes through
-- create_driver_contract normally.
--
-- Stefan's DDV is below 5,000,000: current 3,981,927.50, rolling 4,067,927.50
-- (floor 4,067,927.50, ceiling 4,474,720.25). The agreed salary of 5,000,000
-- is above the ceiling. As with the W11 reserve contracts that overrode the
-- floor (jar_3d, W1nter), the agreed value is recorded directly, the true
-- floor and ceiling are kept for audit, and the ceiling override is logged on
-- the create event.
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_t2_division constant uuid := '56349cde-a53b-4f8d-940c-591277e4844c';
  v_alpine constant uuid := '437781a8-feaf-4029-af81-551760e8eb38';
  v_rbulls constant uuid := '97d5e30d-7716-404b-b307-ad3473c8a1a0';
  v_cynn constant uuid := 'a62f21b6-8c7b-4f6d-b91e-8f65ab676d7a';
  v_stefan constant uuid := 'c9572f2e-4fe9-4c1f-8399-f0cf15c2c89c';
  v_actor constant text := 'admin:w11-s2-t2-contracts-2';
  v_value constant numeric := 5000000;
  v_cynn_ddv numeric;
  v_cynn_floor numeric;
  v_cynn_ceiling numeric;
  v_stefan_ddv numeric;
  v_stefan_floor numeric;
  v_stefan_ceiling numeric;
  v_dry jsonb;
  v_applied jsonb;
  v_contract_id uuid;
  v_roster_id uuid;
  v_released integer;
  v_count integer;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_cynn and discord_id = '1448081183312449656'
       and lower(discord_username) = 'juanthe2nd_'
  ) then
    raise exception 'Cynn driver row not found.';
  end if;

  if not exists (
    select 1 from pitboss.drivers
     where id = v_stefan and discord_id = '1057602975322873956'
       and lower(discord_username) = 'stefannien'
  ) then
    raise exception 'Stefan driver row not found.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_alpine and league_id = v_league and name = 'Alpine'
  ) then
    raise exception 'Alpine franchise not found in W11.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_rbulls and league_id = v_league
       and name = 'Visa Cash App Racing Bulls Formula One Team'
  ) then
    raise exception 'Racing Bulls franchise not found in W11.';
  end if;

  if not exists (
    select 1 from rise_os.league_divisions
     where id = v_t2_division and league_id = v_league and division_code = 'T2'
  ) then
    raise exception 'W11 T2 division not found.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id in (v_cynn, v_stefan)
       and league_id = v_league
       and status = 'active'
  ) then
    raise exception 'Cynn or Stefan already has an active W11 contract.';
  end if;

  if exists (
    select 1 from pitboss.division_members
     where driver_id in (v_cynn, v_stefan)
       and league_id = v_league
       and active
  ) then
    raise exception 'Cynn or Stefan already has an active W11 division membership.';
  end if;

  -- Release the stale season 1 role-sync seats so the T2 seats can take over.
  update pitboss.franchise_rosters
     set released_at = now(),
         released_reason = 'Season 1 role-sync seat; replaced by season 2 T2 contract'
   where driver_id in (v_cynn, v_stefan)
     and league_id = v_league
     and released_at is null
     and season = '1'
     and source = 'discord:roles-sync';
  get diagnostics v_released = row_count;
  if v_released <> 2 then
    raise exception 'Expected to release 2 stale season 1 seats, released %.', v_released;
  end if;

  insert into pitboss.driver_leagues (driver_id, league_id, is_driver)
  values (v_cynn, v_league, true), (v_stefan, v_league, true)
  on conflict (driver_id, league_id) do update set is_driver = true;

  -- ---- Cynn: Alpine T2 at the T2 floor (normal contract path) ------------
  select pitboss.rolling_ddv(v_cynn, v_league, 3) into v_cynn_ddv;
  if v_cynn_ddv is null or v_cynn_ddv <> 5000000 then
    raise exception 'Cynn rolling DDV changed (%), expected 5,000,000.', v_cynn_ddv;
  end if;
  v_cynn_floor := round(v_cynn_ddv * 1.00, 2);
  v_cynn_ceiling := round(v_cynn_ddv * 1.10, 2);

  v_dry := pitboss.create_driver_contract(
    p_driver             => v_cynn,
    p_league             => v_league,
    p_franchise          => v_alpine,
    p_division           => 'T2',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_value,
    p_contract_class     => 'T2',
    p_tier               => 'T2',
    p_signing_bonus      => 0,
    p_special_conditions => null,
    p_actor              => v_actor,
    p_dry_run            => true
  );
  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Cynn T2 contract: %', v_dry->'errors';
  end if;

  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  values
    (v_cynn, v_alpine, v_league, 'T2', '2', 'T2',
     'manual:w11-s2-t2-contract', v_actor)
  returning id into v_roster_id;

  insert into pitboss.division_members
    (division_id, driver_id, league_id, active, assigned_by, assigned_at)
  values
    (v_t2_division, v_cynn, v_league, true, v_actor, now());

  v_applied := pitboss.create_driver_contract(
    p_driver             => v_cynn,
    p_league             => v_league,
    p_franchise          => v_alpine,
    p_division           => 'T2',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_value,
    p_contract_class     => 'T2',
    p_tier               => 'T2',
    p_signing_bonus      => 0,
    p_special_conditions => null,
    p_actor              => v_actor,
    p_dry_run            => false
  );
  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Cynn T2 contract refused: %', v_applied->'errors';
  end if;
  v_contract_id := (v_applied->>'contract_id')::uuid;

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract_id
       and c.driver_id = v_cynn
       and c.league_id = v_league
       and c.franchise_id = v_alpine
       and c.division = 'T2'
       and c.contract_class = 'T2'
       and c.tier = 'T2'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = v_value
       and c.signing_bonus = 0
       and c.ddv_at_signing = v_cynn_ddv
       and c.contract_floor = v_cynn_floor
       and c.contract_ceiling = v_cynn_ceiling
       and c.special_conditions is null
       and c.performance_bonuses is null
       and c.base_salary_per_season = jsonb_build_object('2', v_value)
  ) then
    raise exception 'Cynn T2 contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract_id
       and e.event_type = 'created'
       and e.actor = v_actor
  ) then
    raise exception 'Cynn contract create event missing.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster_id
       and r.driver_id = v_cynn
       and r.franchise_id = v_alpine
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T2'
       and r.tier = 'T2'
       and r.released_at is null
  ) then
    raise exception 'Cynn active T2 roster row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.division_members m
     where m.division_id = v_t2_division
       and m.driver_id = v_cynn
       and m.league_id = v_league
       and m.active
       and m.assigned_by = v_actor
  ) then
    raise exception 'Cynn T2 division membership is missing.';
  end if;

  if not exists (
    select 1 from pitboss.driver_ddv dd
     where dd.driver_id = v_cynn
       and dd.league_id = v_league
       and dd.current_ddv = 5000000
  ) then
    raise exception 'Cynn W11 DDV row is missing or changed.';
  end if;

  -- ---- Stefan: Racing Bulls T2, agreed 5,000,000 above DDV ceiling ------
  select pitboss.rolling_ddv(v_stefan, v_league, 3) into v_stefan_ddv;
  if v_stefan_ddv is null then
    raise exception 'Stefan has no rolling W11 DDV.';
  end if;
  v_stefan_floor := round(v_stefan_ddv * 1.00, 2);
  v_stefan_ceiling := round(v_stefan_ddv * 1.10, 2);

  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  values
    (v_stefan, v_rbulls, v_league, 'T2', '2', 'T2',
     'manual:w11-s2-t2-contract', v_actor)
  returning id into v_roster_id;

  insert into pitboss.division_members
    (division_id, driver_id, league_id, active, assigned_by, assigned_at)
  values
    (v_t2_division, v_stefan, v_league, true, v_actor, now());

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
    v_stefan,
    v_rbulls,
    v_league,
    'T2',
    'T2',
    'T2',
    '2',
    '2',
    jsonb_build_object('2', v_value),
    0,
    null,
    null,
    'active',
    v_value,
    v_stefan_ddv,
    v_stefan_floor,
    v_stefan_ceiling,
    false,
    v_actor
  )
  returning id into v_contract_id;

  perform pitboss.log_contract_event(
    v_contract_id,
    v_league,
    v_stefan,
    'created',
    v_actor,
    jsonb_build_object(
      'value', v_value,
      'ddv_basis', v_stefan_ddv,
      'floor', v_stefan_floor,
      'ceiling', v_stefan_ceiling,
      'seasons', 1,
      'rookie', false,
      'flags', '[]'::jsonb,
      'bonus_schedule', null,
      'ceiling_override', true,
      'note', 'Agreed T2 salary 5,000,000 is above the DDV ceiling (rolling DDV 4,067,927.50, ceiling 4,474,720.25)'
    )
  );

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract_id
       and c.driver_id = v_stefan
       and c.league_id = v_league
       and c.franchise_id = v_rbulls
       and c.division = 'T2'
       and c.contract_class = 'T2'
       and c.tier = 'T2'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = v_value
       and c.base_salary_per_season = jsonb_build_object('2', v_value)
       and c.signing_bonus = 0
       and c.special_conditions is null
       and c.performance_bonuses is null
       and c.ddv_at_signing = v_stefan_ddv
       and c.contract_floor = v_stefan_floor
       and c.contract_ceiling = v_stefan_ceiling
       and c.is_rookie_contract = false
  ) then
    raise exception 'Stefan T2 contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract_id
       and e.event_type = 'created'
       and e.actor = v_actor
       and (e.detail->>'ceiling_override')::boolean = true
       and (e.detail->>'value')::numeric = v_value
  ) then
    raise exception 'Stefan contract create event missing.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster_id
       and r.driver_id = v_stefan
       and r.franchise_id = v_rbulls
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T2'
       and r.tier = 'T2'
       and r.released_at is null
  ) then
    raise exception 'Stefan active T2 roster row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.division_members m
     where m.division_id = v_t2_division
       and m.driver_id = v_stefan
       and m.league_id = v_league
       and m.active
       and m.assigned_by = v_actor
  ) then
    raise exception 'Stefan T2 division membership is missing.';
  end if;

  if not exists (
    select 1 from pitboss.driver_ddv dd
     where dd.driver_id = v_stefan
       and dd.league_id = v_league
  ) then
    raise exception 'Stefan W11 DDV row is missing.';
  end if;

  select count(*) into v_count
    from pitboss.driver_contracts
   where league_id = v_league
     and division = 'T2'
     and status = 'active';
  if v_count <> 8 then
    raise exception 'Expected 8 active W11 T2 contracts, found %.', v_count;
  end if;

  select count(*) into v_count
    from pitboss.division_members
   where league_id = v_league
     and division_id = v_t2_division
     and active;
  if v_count <> 11 then
    raise exception 'Expected 11 active W11 T2 members, found %.', v_count;
  end if;

  raise notice 'Added W11 T2 contracts: Cynn (Alpine, 5,000,000) and Stefan (Racing Bulls, 5,000,000, ceiling override).';
end $$;

commit;

-- ============================================================================
-- 2026-12-30  W11: Diaz (megateve.) signs for Haas as reserve
-- ============================================================================
-- Agreed in Discord DMs (TruthExperience -> Diaz):
--   - 1 season (season 2 only)
--   - 5 million
--   - Race as a reserve when needed
--   - Try to get points as often as you can to help the team get top 5 in the WCC
--
-- Diaz (megateve., discord id 1247770240973013104) has no W11 contract, roster
-- seat, division membership or DDV row yet. He is a new driver, so
-- create_driver_contract seeds his DDV at the T2 starting value (5,000,000).
-- The 5,000,000 salary sits exactly on the T2 floor (ceiling 5,500,000).
--
-- League rule: the T1 reserve drivers are T2 drivers. The reserve deal is
-- filed under T2 at Haas, with no signing bonus and no bonus schedule.
-- The T2 roster seat, T2 division membership and T1 reserve row are added.
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_t1_division constant uuid := '4cabbd6d-b65b-42a2-af3d-0a2054cceefa';
  v_t2_division constant uuid := '56349cde-a53b-4f8d-940c-591277e4844c';
  v_haas constant uuid := '0791f315-2f4f-44c3-a7bd-e59d47af4044';
  v_diaz constant uuid := '69de15f9-b48f-4442-9e42-aec8abd6e5cc';
  v_actor constant text := 'admin:w11-diaz-haas-reserve';
  v_value constant numeric := 5000000;
  v_ddv constant numeric := 5000000;
  v_floor constant numeric := 5000000;
  v_ceiling constant numeric := 5500000;
  v_clause constant text := E'1 season\nConditions:\n• Haas reserve driver\n• Race as a reserve when needed\n• Try to get points as often as you can to help the team get top 5 in the WCC';
  v_dry jsonb;
  v_applied jsonb;
  v_contract_id uuid;
  v_roster_id uuid;
  v_reserve_id uuid;
  v_count integer;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_diaz and discord_id = '1247770240973013104'
       and lower(discord_username) = 'megateve.'
  ) then
    raise exception 'Diaz driver row not found.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_haas and league_id = v_league and name = 'Haas'
  ) then
    raise exception 'Haas franchise not found in W11.';
  end if;

  if not exists (
    select 1 from rise_os.league_divisions
     where id = v_t2_division and league_id = v_league and division_code = 'T2'
  ) then
    raise exception 'W11 T2 division not found.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_diaz and league_id = v_league and status = 'active'
  ) then
    raise exception 'Diaz already has an active W11 contract.';
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_diaz and league_id = v_league and released_at is null
  ) then
    raise exception 'Diaz already has an active W11 roster seat.';
  end if;

  if exists (
    select 1 from pitboss.division_members
     where driver_id = v_diaz and league_id = v_league and active
  ) then
    raise exception 'Diaz already has an active W11 division membership.';
  end if;

  if exists (
    select 1 from pitboss.driver_ddv
     where driver_id = v_diaz and league_id = v_league
  ) then
    raise exception 'Diaz already has a W11 DDV row; refusing to overwrite.';
  end if;

  v_dry := pitboss.create_driver_contract(
    p_driver             => v_diaz,
    p_league             => v_league,
    p_franchise          => v_haas,
    p_division           => 'T2',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_value,
    p_contract_class     => 'T2',
    p_tier               => 'T2',
    p_signing_bonus      => 0,
    p_special_conditions => v_clause,
    p_actor              => v_actor,
    p_dry_run            => true
  );
  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Diaz Haas reserve contract: %', v_dry->'errors';
  end if;
  if (v_dry->>'ddv_basis')::numeric <> v_ddv
     or (v_dry->>'floor')::numeric <> v_floor
     or (v_dry->>'ceiling')::numeric <> v_ceiling then
    raise exception 'Diaz DDV band changed: %', v_dry;
  end if;

  insert into pitboss.driver_leagues (driver_id, league_id, is_driver)
  values (v_diaz, v_league, true)
  on conflict (driver_id, league_id) do update set is_driver = true;

  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  values
    (v_diaz, v_haas, v_league, 'T2', '2', 'T2',
     'manual:w11-s2-haas-reserve', v_actor)
  returning id into v_roster_id;

  insert into pitboss.division_members
    (division_id, driver_id, league_id, active, assigned_by, assigned_at)
  values
    (v_t2_division, v_diaz, v_league, true, v_actor, now());

  insert into pitboss.division_reserves
    (division_id, driver_id, league_id, active, assigned_by, assigned_at)
  values
    (v_t1_division, v_diaz, v_league, true, v_actor, now())
  returning id into v_reserve_id;

  v_applied := pitboss.create_driver_contract(
    p_driver             => v_diaz,
    p_league             => v_league,
    p_franchise          => v_haas,
    p_division           => 'T2',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_value,
    p_contract_class     => 'T2',
    p_tier               => 'T2',
    p_signing_bonus      => 0,
    p_special_conditions => v_clause,
    p_actor              => v_actor,
    p_dry_run            => false
  );
  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Diaz Haas reserve contract refused: %', v_applied->'errors';
  end if;
  v_contract_id := (v_applied->>'contract_id')::uuid;

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract_id
       and c.driver_id = v_diaz
       and c.league_id = v_league
       and c.franchise_id = v_haas
       and c.division = 'T2'
       and c.contract_class = 'T2'
       and c.tier = 'T2'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = v_value
       and c.signing_bonus = 0
       and c.ddv_at_signing = v_ddv
       and c.contract_floor = v_floor
       and c.contract_ceiling = v_ceiling
       and c.special_conditions = v_clause
       and c.performance_bonuses is null
       and c.is_rookie_contract = false
       and c.base_salary_per_season = jsonb_build_object('2', v_value)
  ) then
    raise exception 'Diaz Haas reserve contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract_id
       and e.driver_id = v_diaz
       and e.league_id = v_league
       and e.event_type = 'created'
       and e.actor = v_actor
       and (e.detail->>'value')::numeric = v_value
  ) then
    raise exception 'Diaz contract create event missing.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster_id
       and r.driver_id = v_diaz
       and r.franchise_id = v_haas
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T2'
       and r.tier = 'T2'
       and r.released_at is null
  ) then
    raise exception 'Diaz active T2 roster row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.division_members m
     where m.division_id = v_t2_division
       and m.driver_id = v_diaz
       and m.league_id = v_league
       and m.active
       and m.assigned_by = v_actor
  ) then
    raise exception 'Diaz T2 division membership is missing.';
  end if;

  if not exists (
    select 1 from pitboss.division_reserves dr
     where dr.id = v_reserve_id
       and dr.division_id = v_t1_division
       and dr.driver_id = v_diaz
       and dr.league_id = v_league
       and dr.active
  ) then
    raise exception 'Diaz T1 reserve row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.driver_ddv dd
     where dd.driver_id = v_diaz
       and dd.league_id = v_league
       and dd.current_ddv = v_ddv
       and dd.tier_at_calc = 'T2'
  ) then
    raise exception 'Diaz W11 DDV row is missing or not seeded at 5,000,000.';
  end if;

  select count(*) into v_count
    from pitboss.driver_contracts
   where league_id = v_league
     and division = 'T2'
     and status = 'active';
  if v_count <> 18 then
    raise exception 'Expected 18 active W11 T2 contracts, found %.', v_count;
  end if;

  select count(*) into v_count
    from pitboss.division_members
   where league_id = v_league
     and division_id = v_t2_division
     and active;
  if v_count <> 13 then
    raise exception 'Expected 13 active W11 T2 members, found %.', v_count;
  end if;

  if (select active_total
        from pitboss.franchise_cap_payroll(v_league, v_haas, 'T1', '2'))
     <> 37127604.29 then
    raise exception 'Expected Haas active payroll 37127604.29 after Diaz.';
  end if;

  raise notice 'Added W11 T2 contract: Diaz (Haas reserve, 5,000,000, 1 season, DDV seeded at 5,000,000).';
end $$;

commit;

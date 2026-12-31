-- ============================================================================
-- 2026-12-27  W11 T2: Max (max930906) signs for Audi
-- ============================================================================
-- Lineup post in Discord (#lineup, 2026-12-23): "@Max Audi T2 1M".
-- The league minimum for a new signing is 5,000,000 (same as Jack), so the
-- deal is recorded at the T2 floor: 5,000,000, 1 season (S2), T2, no signing
-- bonus, no bonus clauses on file yet.
--
-- Max's only roster row is a stale season 1 role-sync seat at Audi (Tier 1,
-- F1_26) with no contract. Release it, then add:
--   - the active T2 contract (division T2)
--   - the active T2 roster seat (division T2, tier T2)
--   - the active T2 division membership (Thursday Pitlane check-in)
--   - the seeded W11 DDV row (5,000,000, tier_at_calc T2)
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_t2_division constant uuid := '56349cde-a53b-4f8d-940c-591277e4844c';
  v_franchise constant uuid := '10a65c6a-0ed2-486a-aae1-23d56ebdd683';
  v_driver constant uuid := '0f96ef1b-16a3-4f40-bb56-7911801f10b9';
  v_actor constant text := 'admin:w11-s2-t2-max';
  v_value constant numeric := 5000000;
  v_contract_id uuid;
  v_roster_id uuid;
  v_dry jsonb;
  v_applied jsonb;
  v_released integer;
  v_count integer;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_driver
       and discord_id = '1341153844230623353'
       and lower(discord_username) = 'max930906'
  ) then
    raise exception 'Max driver row not found.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_franchise and league_id = v_league and name ilike 'Audi%'
  ) then
    raise exception 'Audi franchise not found in W11.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_driver and league_id = v_league and status = 'active'
  ) then
    raise exception 'Max already has an active W11 contract.';
  end if;

  if exists (
    select 1 from pitboss.driver_ddv
     where driver_id = v_driver and league_id = v_league
  ) then
    raise exception 'Max already has a W11 DDV row.';
  end if;

  if exists (
    select 1 from pitboss.division_members
     where driver_id = v_driver and league_id = v_league and active
  ) then
    raise exception 'Max already has an active W11 division membership.';
  end if;

  -- The daily role sync wrote a season 1 seat for Max because he holds the
  -- Audi Discord role. Release it so his T2 seat can take its place.
  update pitboss.franchise_rosters
     set released_at = now(),
         released_reason = 'Season 1 role-sync seat; replaced by season 2 T2 contract'
   where driver_id = v_driver
     and league_id = v_league
     and released_at is null
     and season = '1'
     and source = 'discord:roles-sync';
  get diagnostics v_released = row_count;
  if v_released <> 1 then
    raise exception 'Expected to release 1 stale season 1 seat for Max, released %.', v_released;
  end if;

  insert into pitboss.driver_leagues (driver_id, league_id, is_driver)
  values (v_driver, v_league, true)
  on conflict (driver_id, league_id) do update set is_driver = true;

  v_dry := pitboss.create_driver_contract(
    p_driver             => v_driver,
    p_league             => v_league,
    p_franchise          => v_franchise,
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
    raise exception 'Dry run refused Max T2 contract: %', v_dry->'errors';
  end if;

  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  values
    (v_driver, v_franchise, v_league, 'T2', '2', 'T2',
     'manual:w11-s2-t2-contract', v_actor)
  returning id into v_roster_id;

  insert into pitboss.division_members
    (division_id, driver_id, league_id, active, assigned_by, assigned_at)
  values
    (v_t2_division, v_driver, v_league, true, v_actor, now());

  v_applied := pitboss.create_driver_contract(
    p_driver             => v_driver,
    p_league             => v_league,
    p_franchise          => v_franchise,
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
    raise exception 'Max T2 contract refused: %', v_applied->'errors';
  end if;
  v_contract_id := (v_applied->>'contract_id')::uuid;

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract_id
       and c.driver_id = v_driver
       and c.league_id = v_league
       and c.franchise_id = v_franchise
       and c.division = 'T2'
       and c.contract_class = 'T2'
       and c.tier = 'T2'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = v_value
       and c.signing_bonus = 0
       and c.ddv_at_signing = 5000000
       and c.contract_floor = 5000000
       and c.contract_ceiling = 5500000
       and c.special_conditions is null
       and c.performance_bonuses is null
       and c.base_salary_per_season = jsonb_build_object('2', v_value)
  ) then
    raise exception 'Max T2 contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract_id
       and e.event_type = 'created'
       and e.actor = v_actor
  ) then
    raise exception 'Max contract create event missing.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster_id
       and r.driver_id = v_driver
       and r.franchise_id = v_franchise
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T2'
       and r.tier = 'T2'
       and r.released_at is null
  ) then
    raise exception 'Max active T2 roster row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.division_members m
     where m.division_id = v_t2_division
       and m.driver_id = v_driver
       and m.league_id = v_league
       and m.active
       and m.assigned_by = v_actor
  ) then
    raise exception 'Max T2 division membership is missing.';
  end if;

  if not exists (
    select 1 from pitboss.driver_ddv dd
     where dd.driver_id = v_driver
       and dd.league_id = v_league
       and dd.current_ddv = 5000000
       and dd.tier_at_calc = 'T2'
  ) then
    raise exception 'Max W11 DDV row is missing.';
  end if;

  select count(*) into v_count
    from pitboss.driver_contracts
   where league_id = v_league
     and division = 'T2'
     and status = 'active';
  if v_count <> 6 then
    raise exception 'Expected 6 active W11 T2 contracts, found %.', v_count;
  end if;

  select count(*) into v_count
    from pitboss.division_members
   where league_id = v_league
     and division_id = v_t2_division
     and active;
  if v_count <> 9 then
    raise exception 'Expected 9 active W11 T2 members, found %.', v_count;
  end if;

  raise notice 'Added Max (max930906) W11 T2 contract with Audi: 1 season, 5,000,000.';
end $$;

commit;

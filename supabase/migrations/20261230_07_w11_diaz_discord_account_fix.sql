-- ============================================================================
-- 2026-12-30  W11: Diaz's Haas reserve records move to his real Discord account
-- ============================================================================
-- The 20261230_06 migration filed Diaz's Haas reserve contract on the driver
-- row synced for the wrong account (megateve., discord id
-- 1247770240973013104). The real Diaz account is dlkf1 (discord id
-- 1194314216811802725); the role sync created his driver row at 20:02 UTC.
-- /contract view driver:@Diaz looked up the picked account and found no
-- driver profile because the contract sat on the other row.
--
-- This migration moves every Diaz record to the dlkf1 row, marks the dlkf1
-- league link as a driver, and deletes the duplicate Diaz row.
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_t1_division constant uuid := '4cabbd6d-b65b-42a2-af3d-0a2054cceefa';
  v_t2_division constant uuid := '56349cde-a53b-4f8d-940c-591277e4844c';
  v_haas constant uuid := '0791f315-2f4f-44c3-a7bd-e59d47af4044';
  v_old constant uuid := '69de15f9-b48f-4442-9e42-aec8abd6e5cc';
  v_new constant uuid := 'da363f03-f1fc-4374-9274-b4928fe54573';
  v_contract constant uuid := '88113183-9ea1-4068-8f72-2bbcc7b3cd16';
  v_count integer;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_new and discord_id = '1194314216811802725'
       and lower(discord_username) = 'dlkf1'
  ) then
    raise exception 'Diaz dlkf1 driver row not found.';
  end if;

  if not exists (
    select 1 from pitboss.drivers
     where id = v_old and discord_id = '1247770240973013104'
       and lower(discord_username) = 'megateve.'
  ) then
    raise exception 'Old Diaz megateve. driver row not found.';
  end if;

  if not exists (
    select 1 from pitboss.driver_contracts
     where id = v_contract and driver_id = v_old and status = 'active'
  ) then
    raise exception 'Diaz Haas reserve contract is not on the old row.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_new and league_id = v_league and status = 'active'
  ) then
    raise exception 'Diaz dlkf1 row already has an active W11 contract.';
  end if;

  if exists (
    select 1 from pitboss.driver_ddv
     where driver_id = v_new and league_id = v_league
  ) then
    raise exception 'Diaz dlkf1 row already has a W11 DDV row; refusing to overwrite.';
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_new and league_id = v_league and released_at is null
  ) then
    raise exception 'Diaz dlkf1 row already has an active W11 roster seat.';
  end if;

  if exists (
    select 1 from pitboss.division_members
     where driver_id = v_new and league_id = v_league and active
  ) then
    raise exception 'Diaz dlkf1 row already has an active W11 division membership.';
  end if;

  update pitboss.driver_contracts set driver_id = v_new where driver_id = v_old;
  update pitboss.contract_events set driver_id = v_new where driver_id = v_old;
  update pitboss.franchise_rosters set driver_id = v_new where driver_id = v_old;
  update pitboss.division_members set driver_id = v_new where driver_id = v_old;
  update pitboss.division_reserves set driver_id = v_new where driver_id = v_old;
  update pitboss.driver_ddv set driver_id = v_new where driver_id = v_old;

  -- The dlkf1 league link exists (synced as not-yet-a-driver). Promote it and
  -- drop the old account's link so the duplicate row can be removed.
  update pitboss.driver_leagues
     set is_driver = true, role = 'driver'
   where driver_id = v_new and league_id = v_league;
  delete from pitboss.driver_leagues where driver_id = v_old;

  if exists (select 1 from pitboss.driver_leagues where driver_id = v_old)
     or exists (select 1 from pitboss.driver_contracts where driver_id = v_old)
     or exists (select 1 from pitboss.contract_events where driver_id = v_old)
     or exists (select 1 from pitboss.franchise_rosters where driver_id = v_old)
     or exists (select 1 from pitboss.division_members where driver_id = v_old)
     or exists (select 1 from pitboss.division_reserves where driver_id = v_old)
     or exists (select 1 from pitboss.driver_ddv where driver_id = v_old) then
    raise exception 'Old Diaz row still has linked rows; refusing to delete.';
  end if;

  delete from pitboss.drivers where id = v_old;

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract
       and c.driver_id = v_new
       and c.league_id = v_league
       and c.franchise_id = v_haas
       and c.division = 'T2'
       and c.contract_class = 'T2'
       and c.tier = 'T2'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = 5000000
       and c.signing_bonus = 0
       and c.base_salary_per_season = jsonb_build_object('2', 5000000)
  ) then
    raise exception 'Diaz Haas reserve contract did not move to the dlkf1 row.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract
       and e.driver_id = v_new
       and e.event_type = 'created'
  ) then
    raise exception 'Diaz contract create event did not move to the dlkf1 row.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = 'c49b60f5-8294-4816-b639-3fa1bfe9f616'
       and r.driver_id = v_new
       and r.franchise_id = v_haas
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T2'
       and r.tier = 'T2'
       and r.released_at is null
  ) then
    raise exception 'Diaz active T2 roster row did not move to the dlkf1 row.';
  end if;

  if not exists (
    select 1 from pitboss.division_members m
     where m.id = '1cc433e3-ed9d-4a9b-97d8-e1cb3896df4b'
       and m.division_id = v_t2_division
       and m.driver_id = v_new
       and m.league_id = v_league
       and m.active
  ) then
    raise exception 'Diaz T2 division membership did not move to the dlkf1 row.';
  end if;

  if not exists (
    select 1 from pitboss.division_reserves dr
     where dr.id = '0fac4c69-e597-4026-a00e-ca3ba81e2d7d'
       and dr.division_id = v_t1_division
       and dr.driver_id = v_new
       and dr.league_id = v_league
       and dr.active
  ) then
    raise exception 'Diaz T1 reserve row did not move to the dlkf1 row.';
  end if;

  if not exists (
    select 1 from pitboss.driver_ddv dd
     where dd.id = 'c9fe0541-788f-48fe-ab84-f7a9b13a93d5'
       and dd.driver_id = v_new
       and dd.league_id = v_league
       and dd.current_ddv = 5000000
       and dd.tier_at_calc = 'T2'
  ) then
    raise exception 'Diaz W11 DDV row did not move to the dlkf1 row.';
  end if;

  if not exists (
    select 1 from pitboss.driver_leagues dl
     where dl.driver_id = v_new
       and dl.league_id = v_league
       and dl.is_driver
  ) then
    raise exception 'Diaz dlkf1 league link is not marked is_driver.';
  end if;

  if exists (select 1 from pitboss.drivers where id = v_old) then
    raise exception 'Old Diaz duplicate row still exists.';
  end if;

  if (select count(*) from pitboss.driver_contracts
       where league_id = v_league and division = 'T2' and status = 'active') <> 18 then
    raise exception 'Expected 18 active W11 T2 contracts after the move.';
  end if;

  if (select count(*) from pitboss.division_members
       where league_id = v_league and division_id = v_t2_division and active) <> 13 then
    raise exception 'Expected 13 active W11 T2 members after the move.';
  end if;

  if (select active_total
        from pitboss.franchise_cap_payroll(v_league, v_haas, 'T1', '2'))
     <> 37127604.29 then
    raise exception 'Expected Haas active payroll 37127604.29 after the move.';
  end if;

  raise notice 'Moved Diaz (Haas reserve) to the dlkf1 Discord account and removed the megateve. duplicate row.';
end $$;

commit;

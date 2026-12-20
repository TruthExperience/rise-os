-- ============================================================================
-- 2026-12-20  W11: move Theo's Aston Martin reserve contract to fooliganpro
-- ============================================================================
-- The posted Aston Martin contract names Discord account 1249103875642757241
-- (fooliganpro). Theo's active T1 reserve contract, T1 reserve roster row,
-- T1 reserve seat and DDV row are on the duplicate theo094386 record
-- (Discord 1472349907036672160). The terms already match the post:
--   - 1 season (season 2 only)
--   - Aston Martin T1 reserve
--   - conditions: must complete 2 races in the season; must score points in
--     1 of the 2 races
-- Move those rows to fooliganpro and stop counting theo094386 as a W11 driver.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_fooligan constant uuid := '63a8fdfe-9097-40ad-8ca9-a1bb464075f8'; -- fooliganpro
  v_theo constant uuid := '098ebeee-38e9-4450-ab5c-046647c22a33';     -- theo094386
  v_contract constant uuid := 'f8f8c717-919a-47ee-ada0-c1f265eeedb1';
  v_roster constant uuid := 'f89daa2d-5908-4e11-9ea4-1fc2f77dae26';
  v_reserve constant uuid := '5058a327-87af-4abe-b2bf-e3fc608f5315';
  v_ddv constant uuid := '42d0c308-070b-4ddf-83eb-ca3537833a93';
  v_clause constant text := E'1 season\nConditions:\n• Must complete 2 races in the season\n• Must score points in 1 of the 2 races';
  v_count integer;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_fooligan
       and discord_id = '1249103875642757241'
       and discord_username = 'fooliganpro'
  ) then
    raise exception 'Driver fooliganpro (1249103875642757241) not found.';
  end if;

  if not exists (
    select 1 from pitboss.drivers
     where id = v_theo
       and discord_username = 'theo094386'
  ) then
    raise exception 'Driver theo094386 not found.';
  end if;

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract
       and c.driver_id = v_theo
       and c.league_id = v_league
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_class = 'T1'
       and c.division = 'T1'
       and c.tier = 'Reserve'
       and c.special_conditions = v_clause
  ) then
    raise exception 'Theo active Aston reserve contract is not in the expected state.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_fooligan
       and league_id = v_league
       and status = 'active'
  ) then
    raise exception 'fooliganpro already has an active W11 contract.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster
       and r.driver_id = v_theo
       and r.league_id = v_league
       and r.division = 'T1'
       and r.season = '2'
       and r.tier = 'Reserve'
       and r.released_at is null
  ) then
    raise exception 'Theo active Aston reserve roster row is not in the expected state.';
  end if;

  if not exists (
    select 1 from pitboss.division_reserves dr
     where dr.id = v_reserve
       and dr.driver_id = v_theo
       and dr.league_id = v_league
       and dr.division_id = '4cabbd6d-b65b-42a2-af3d-0a2054cceefa'
       and dr.active
  ) then
    raise exception 'Theo active T1 reserve row is not in the expected state.';
  end if;

  if exists (
    select 1 from pitboss.driver_ddv
     where driver_id = v_fooligan
       and league_id = v_league
  ) then
    raise exception 'fooliganpro already has a W11 DDV row.';
  end if;

  -- Move the contract and its event history to fooliganpro.
  update pitboss.driver_contracts
     set driver_id = v_fooligan
   where id = v_contract
     and driver_id = v_theo;
  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'Expected 1 contract moved, moved %', v_count;
  end if;

  update pitboss.contract_events
     set driver_id = v_fooligan
   where contract_id = v_contract
     and driver_id = v_theo;
  get diagnostics v_count = row_count;
  if v_count < 1 then
    raise exception 'Expected contract events moved for Theo, moved %', v_count;
  end if;

  -- Move the active Aston reserve roster row and T1 reserve seat.
  update pitboss.franchise_rosters
     set driver_id = v_fooligan
   where id = v_roster
     and driver_id = v_theo;
  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'Expected 1 roster row moved, moved %', v_count;
  end if;

  update pitboss.division_reserves
     set driver_id = v_fooligan
   where id = v_reserve
     and driver_id = v_theo;
  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'Expected 1 reserve row moved, moved %', v_count;
  end if;

  update pitboss.driver_ddv
     set driver_id = v_fooligan
   where id = v_ddv
     and driver_id = v_theo;
  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'Expected 1 DDV row moved, moved %', v_count;
  end if;

  -- Swap the W11 driver flag between the two records.
  update pitboss.driver_leagues
     set is_driver = true
   where driver_id = v_fooligan
     and league_id = v_league;
  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'Expected 1 fooliganpro driver_leagues row updated, updated %', v_count;
  end if;

  update pitboss.driver_leagues
     set is_driver = false
   where driver_id = v_theo
     and league_id = v_league
     and is_driver = true;
  get diagnostics v_count = row_count;
  if v_count <> 1 then
    raise exception 'Expected 1 theo094386 driver_leagues row updated, updated %', v_count;
  end if;

  -- Verify the new owner holds the contract, roster, reserve seat and DDV.
  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract
       and c.driver_id = v_fooligan
       and c.franchise_id = 'ca7bd54a-be6f-4e07-bc56-5bc43706781c'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.tier = 'Reserve'
       and c.special_conditions = v_clause
  ) then
    raise exception 'Moved contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster
       and r.driver_id = v_fooligan
       and r.franchise_id = 'ca7bd54a-be6f-4e07-bc56-5bc43706781c'
       and r.tier = 'Reserve'
       and r.released_at is null
  ) then
    raise exception 'Moved roster verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.division_reserves dr
     where dr.id = v_reserve
       and dr.driver_id = v_fooligan
       and dr.active
  ) then
    raise exception 'Moved reserve seat verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.driver_ddv dd
     where dd.id = v_ddv
       and dd.driver_id = v_fooligan
  ) then
    raise exception 'Moved DDV verification failed.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_theo
       and league_id = v_league
       and status = 'active'
  ) then
    raise exception 'theo094386 still holds an active W11 contract.';
  end if;

  raise notice 'Moved Theo Aston reserve contract, roster, reserve seat and DDV to fooliganpro.';
end $$;

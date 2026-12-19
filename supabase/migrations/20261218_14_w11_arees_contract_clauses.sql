-- ============================================================================
-- 2026-12-18  W11: Arees Ferrari contract clauses and roster fix
-- ============================================================================
-- The signed Ferrari offer records these terms:
--   - 1 season with options to extend based on performance and meeting all
--     conditions
--   - attend most races
--   - get at least 1 win
--   - do not crash into your teammate
--   - work with your teammate
--   - finish 1st in constructors
--
-- The contract is already at Ferrari for season 2 at the DDV floor. This edit
-- replaces the condensed single-line special conditions with the agreed
-- clauses as a readable list, and records the edit event. It also moves the
-- active season 2 roster row from McLaren to Ferrari so the roster matches
-- the Ferrari contract created from the signed offer.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_driver constant uuid := '01658be4-0f30-4a06-8ba3-14766b29703e'; -- arees2761
  v_contract constant uuid := '7d2b0026-a86f-4b48-8c45-429c1d2f3605'; -- Ferrari S2
  v_ferrari constant uuid := '448c54a4-2d17-4773-b850-c9088eb4f859';
  v_reason constant text := 'Match Arees Ferrari contract clauses to the signed offer';
  v_clause constant text := E'1 season with options to extend based on performance and meeting all conditions.\nConditions:\n• Attend most races\n• Get at least 1 win\n• Do not crash into your teammate\n• Work with your teammate (if you are fighting for the win, treat it differently than fighting for P4-5, where the faster driver should be let through)\n• Finish 1st in constructors';
  v_row pitboss.driver_contracts;
  v_dry jsonb;
  v_applied jsonb;
  v_released integer;
  v_roster_id uuid;
begin
  select * into v_row
    from pitboss.driver_contracts
   where id = v_contract
     and league_id = v_league
     and driver_id = v_driver
     and franchise_id = v_ferrari
     and status = 'active'
     for update;

  if v_row.id is null then
    raise exception 'Arees active Ferrari contract not found.';
  end if;

  if v_row.season_start <> '2' or v_row.season_end <> '2' then
    raise exception 'Expected Arees contract to cover season 2 only, found % to %.',
      v_row.season_start, v_row.season_end;
  end if;

  if v_row.contract_value <> 6531091.72 then
    raise exception 'Unexpected Arees contract value %, refusing to edit.',
      v_row.contract_value;
  end if;

  v_dry := pitboss.edit_driver_contract(
    p_contract => v_contract,
    p_actor => 'admin:w11-arees-contract',
    p_reason => v_reason,
    p_special_conditions => v_clause,
    p_dry_run => true
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Arees contract clause edit: %', v_dry->'errors';
  end if;

  v_applied := pitboss.edit_driver_contract(
    p_contract => v_contract,
    p_actor => 'admin:w11-arees-contract',
    p_reason => v_reason,
    p_special_conditions => v_clause,
    p_dry_run => false
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Arees contract clause edit failed: %', v_applied->'errors';
  end if;

  select * into v_row
    from pitboss.driver_contracts
   where id = v_contract;

  if v_row.special_conditions <> v_clause
     or v_row.contract_value <> 6531091.72
     or v_row.season_start <> '2'
     or v_row.season_end <> '2'
     or v_row.status <> 'active' then
    raise exception 'Arees contract verification failed.';
  end if;

  update pitboss.franchise_rosters
     set released_at = now(),
         released_reason = 'Corrected to the Scuderia Ferrari HP contract'
   where driver_id = v_driver
     and league_id = v_league
     and season = '2'
     and released_at is null
     and franchise_id <> v_ferrari;

  get diagnostics v_released = row_count;
  if v_released <> 1 then
    raise exception 'Expected 1 active non-Ferrari season 2 roster row for Arees, released %', v_released;
  end if;

  select id into v_roster_id
    from pitboss.franchise_rosters
   where driver_id = v_driver
     and league_id = v_league
     and season = '2'
     and released_at is null
     and franchise_id = v_ferrari;

  if v_roster_id is null then
    insert into pitboss.franchise_rosters
      (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
    values
      (v_driver, v_ferrari, v_league, 'T1', '2', null,
       'manual:w11-arees-contract', 'admin:w11-arees-contract')
    returning id into v_roster_id;
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters
     where id = v_roster_id
       and driver_id = v_driver
       and franchise_id = v_ferrari
       and league_id = v_league
       and season = '2'
       and released_at is null
  ) then
    raise exception 'Arees active Ferrari season 2 roster row is missing.';
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_driver
       and league_id = v_league
       and released_at is null
       and franchise_id <> v_ferrari
  ) then
    raise exception 'Arees still has an active roster row outside Ferrari.';
  end if;

  raise notice 'Updated Arees Ferrari contract clauses and moved season 2 roster row to Ferrari.';
end $$;

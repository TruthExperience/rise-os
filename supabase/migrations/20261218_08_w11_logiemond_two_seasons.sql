-- ============================================================================
-- 2026-12-18  W11 season 2: Logiemond signs for two seasons at Aston Martin
-- ============================================================================
-- Logiemond's active Aston Martin deal changes from 1 season to 2 seasons
-- (seasons 2 and 3). Value stays at the existing T1 DDV floor, 3,458,824.99
-- per season, with the same W11 T1 standard bonus schedule and no signing
-- bonus. Uses pitboss.edit_driver_contract so the update and contract event
-- are recorded the same way as /contract edit.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_contract constant uuid := '45440f9d-7729-4ada-82e5-90b1d4e1f9d7';
  v_reason constant text := 'Logiemond signed at Aston Martin for two seasons';
  v_row pitboss.driver_contracts;
  v_dry jsonb;
  v_applied jsonb;
begin
  select * into v_row
    from pitboss.driver_contracts
   where id = v_contract
     and league_id = v_league
     and status = 'active'
     for update;

  if v_row.id is null then
    raise exception 'Logiemond active Aston Martin contract not found.';
  end if;

  if v_row.season_start <> '2' or v_row.season_end <> '2' then
    raise exception 'Expected Logiemond contract to cover season 2 only before edit, found % to %.',
      v_row.season_start, v_row.season_end;
  end if;

  v_dry := pitboss.edit_driver_contract(
    p_contract   => v_contract,
    p_actor      => 'admin:w11-s2-signings',
    p_reason     => v_reason,
    p_value      => null,
    p_seasons    => 2,
    p_dry_run    => true
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Logiemond two-season edit: %', v_dry->'errors';
  end if;

  v_applied := pitboss.edit_driver_contract(
    p_contract   => v_contract,
    p_actor      => 'admin:w11-s2-signings',
    p_reason     => v_reason,
    p_value      => null,
    p_seasons    => 2,
    p_dry_run    => false
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Logiemond two-season edit failed: %', v_applied->'errors';
  end if;

  select * into v_row
    from pitboss.driver_contracts
   where id = v_contract;

  if v_row.status <> 'active'
     or v_row.season_start <> '2'
     or v_row.season_end <> '3'
     or v_row.contract_value <> 3458824.99
     or (v_row.base_salary_per_season->>'2')::numeric <> 3458824.99
     or (v_row.base_salary_per_season->>'3')::numeric <> 3458824.99 then
    raise exception 'Logiemond two-season contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events
     where contract_id = v_contract
       and event_type = 'edited'
       and actor = 'admin:w11-s2-signings'
  ) then
    raise exception 'Logiemond contract edit event was not logged.';
  end if;

  raise notice 'Logiemond Aston Martin contract extended to seasons 2-3 at 3458824.99 per season.';
end $$;

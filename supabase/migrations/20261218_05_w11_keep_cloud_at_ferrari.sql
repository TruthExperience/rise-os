-- ============================================================================
-- 2026-12-18  W11 season 2: Cloud remains at Ferrari
-- ============================================================================
-- The season 2 rollover cleanup expired Cloud's season 2 Ferrari contract.
-- Cloud stays at Ferrari for season 2, so restore that same contract.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_restored integer;
  v_active integer;
begin
  update pitboss.driver_contracts
     set status = 'active',
         released_at = null,
         released_reason = null
   where id = 'e39db9e0-1a59-468d-8830-4862edebd7e4'::uuid
     and league_id = v_league
     and driver_id = '135c2d2f-13ba-413a-be4c-addca6c8ac25'::uuid
     and franchise_id = '448c54a4-2d17-4773-b850-c9088eb4f859'::uuid
     and status = 'expired';

  get diagnostics v_restored = row_count;
  if v_restored <> 1 then
    raise exception 'Expected to restore 1 Cloud contract, restored %', v_restored;
  end if;

  select count(*) into v_active
    from pitboss.driver_contracts c
   where c.league_id = v_league
     and c.status = 'active';

  if v_active <> 8 then
    raise exception 'Expected 8 active W11 contracts after restoring Cloud, found %', v_active;
  end if;

  raise notice 'Restored Cloud at Ferrari; % active W11 contracts.', v_active;
end $$;

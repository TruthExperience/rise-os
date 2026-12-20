-- ============================================================================
-- 2026-12-20  W11: clean up the duplicate fooliganpro driver record
-- ============================================================================
-- fooliganpro and theo094386 are the same person (Theo). His Aston Martin T1
-- reserve contract, T1 roster row and DDV live on theo094386. The fooliganpro
-- record has no contract and no DDV, only a stale active F1_26 Tier 1 Aston
-- Martin roster row from Discord role sync. Release that row and stop
-- counting fooliganpro as a W11 driver.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_dup constant uuid := '63a8fdfe-9097-40ad-8ca9-a1bb464075f8'; -- fooliganpro
  v_roster constant uuid := 'b7741cb1-f79f-415b-a937-bb07c9ee6edd';
  v_released integer;
  v_updated integer;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_dup and discord_username = 'fooliganpro'
  ) then
    raise exception 'Duplicate driver fooliganpro not found.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_dup and league_id = v_league and status = 'active'
  ) then
    raise exception 'fooliganpro has an active W11 contract; refusing to release.';
  end if;

  update pitboss.franchise_rosters
     set released_at = now(),
         released_reason = 'Duplicate of theo094386 (same person, Theo); contract and reserve seat are on theo094386'
   where id = v_roster
     and driver_id = v_dup
     and league_id = v_league
     and released_at is null;
  get diagnostics v_released = row_count;
  if v_released <> 1 then
    raise exception 'Expected 1 stale fooliganpro roster row released, released %', v_released;
  end if;

  update pitboss.driver_leagues
     set is_driver = false
   where driver_id = v_dup
     and league_id = v_league
     and is_driver = true;
  get diagnostics v_updated = row_count;
  if v_updated <> 1 then
    raise exception 'Expected 1 fooliganpro driver_leagues row updated, updated %', v_updated;
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_dup and league_id = v_league and released_at is null
  ) then
    raise exception 'fooliganpro still has an active W11 roster row.';
  end if;

  if exists (
    select 1 from pitboss.driver_leagues
     where driver_id = v_dup and league_id = v_league and is_driver = true
  ) then
    raise exception 'fooliganpro is still marked as a W11 driver.';
  end if;

  raise notice 'Released fooliganpro duplicate roster row and removed W11 driver flag.';
end $$;

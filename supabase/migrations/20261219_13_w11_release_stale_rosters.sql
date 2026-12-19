-- ============================================================================
-- 2026-12-19  W11: release stale season 2 roster seats with no active contract
-- ============================================================================
-- The season 1 -> season 2 rollover copied 41 active W11 roster seats, and 31
-- rollover contracts were expired on 2026-12-18 because only confirmed season
-- 2 signings count. The old seats stayed active, so the check-in card's
-- "No Answer Yet" list and /roster still showed drivers who left or did not
-- re-sign (for example Tomas tomatur at Williams and Remi's old RBU seat).
--
-- Release every active W11 roster row whose driver has no active W11 contract.
-- All confirmed season 2 signings and the retained contracts keep their seats.
-- History is kept: rows are stamped with released_at, not deleted.
-- ============================================================================

do $$
declare
  v_league   constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_released integer := 0;
  v_left     integer := 0;
begin
  update pitboss.franchise_rosters fr
     set released_at = now(),
         released_reason = 'Season 1 rollover seat; no active season 2 contract'
   where fr.league_id = v_league
     and fr.released_at is null
     and not exists (
       select 1
         from pitboss.driver_contracts dc
        where dc.driver_id = fr.driver_id
          and dc.league_id = v_league
          and dc.status = 'active'
     );
  get diagnostics v_released = row_count;

  select count(*) into v_left
    from pitboss.franchise_rosters
   where league_id = v_league
     and released_at is null;

  if v_released <> 26 then
    raise exception 'Expected to release 26 stale W11 roster rows, released %.', v_released;
  end if;

  if v_left <> 15 then
    raise exception 'Expected 15 active W11 roster rows after cleanup, found %.', v_left;
  end if;

  if exists (
    select 1
      from pitboss.franchise_rosters fr
     where fr.league_id = v_league
       and fr.released_at is null
       and not exists (
         select 1
           from pitboss.driver_contracts dc
          where dc.driver_id = fr.driver_id
            and dc.league_id = v_league
            and dc.status = 'active'
       )
  ) then
    raise exception 'A roster seat without an active contract remains.';
  end if;

  raise notice 'Released % stale W11 roster rows; % active seats remain.',
    v_released, v_left;
end $$;

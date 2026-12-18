-- ============================================================================
-- 2026-12-18  W11: clear season 1 roster placements
-- ============================================================================
-- Season 1 contracts expired at the end of Singapore. Remove every season 1
-- placement from pitboss.franchise_rosters (including the 3 still-active
-- roles-sync rows), leaving only the season 2 placements in /roster view.
--
-- Season 2 roster rows (active and released history) are untouched.
-- driver_contracts rows are untouched (no season 1 contract is active; all
-- active deals are season 2).
-- ============================================================================

do $$
declare
  v_deleted    integer := 0;
  v_remaining  integer := 0;
  v_active_s2  integer := 0;
begin
  delete from pitboss.franchise_rosters
   where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and season <> '2';
  get diagnostics v_deleted = row_count;

  select count(*) into v_remaining
    from pitboss.franchise_rosters
   where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and season <> '2';

  select count(*) into v_active_s2
    from pitboss.franchise_rosters
   where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and season = '2'
     and released_at is null;

  if v_remaining <> 0 then
    raise exception 'Expected 0 non-season-2 roster rows left, found %.', v_remaining;
  end if;

  if v_deleted <> 44 then
    raise exception 'Expected to remove 44 season 1 roster rows, removed %.', v_deleted;
  end if;

  if v_active_s2 <> 38 then
    raise exception 'Expected 38 active season 2 roster rows, found %.', v_active_s2;
  end if;

  raise notice 'Removed % W11 season 1 roster rows; % active season 2 roster rows remain.',
    v_deleted, v_active_s2;
end $$;

-- ============================================================================
-- 2026-12-19  W11: remove stale T1 reserve and division seats
-- ============================================================================
-- After the roster cleanup (20261219_13) the only active T1 contracts are the
-- 14 main seats and Aston's reserve theo094386. Two stale sets remain:
--
--   * division_reserves: TheTruthExperience is still an active T1 reserve
--     (season 1, assigned 2026-11-07) with no contract and no team. The
--     check-in card lists active reserves under "No Answer Yet", so he would
--     appear there.
--   * division_members: 14 drivers keep an active T1 seat from the
--     "Saturday pitlane drivers" bulk assignment of 2026-11-30, but have no
--     active W11 contract and no roster seat.
--
-- Deactivate every active T1 reserve and division member who has no active
-- W11 contract. Rows are kept (active = false), the same way /division remove
-- does. Contracted main drivers keep their seats, and theo094386 stays active
-- as Aston's reserve.
-- ============================================================================

do $$
declare
  v_league   constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_division constant uuid := '4cabbd6d-b65b-42a2-af3d-0a2054cceefa';
  v_reserves integer := 0;
  v_members  integer := 0;
  v_left_res integer := 0;
  v_left_mem integer := 0;
begin
  update pitboss.division_reserves dr
     set active = false
   where dr.league_id = v_league
     and dr.division_id = v_division
     and dr.active = true
     and not exists (
       select 1
         from pitboss.driver_contracts dc
        where dc.driver_id = dr.driver_id
          and dc.league_id = v_league
          and dc.status = 'active'
     );
  get diagnostics v_reserves = row_count;

  if v_reserves <> 1 then
    raise exception 'Expected to deactivate 1 stale T1 reserve, deactivated %.', v_reserves;
  end if;

  update pitboss.division_members dm
     set active = false
   where dm.league_id = v_league
     and dm.division_id = v_division
     and dm.active = true
     and not exists (
       select 1
         from pitboss.driver_contracts dc
        where dc.driver_id = dm.driver_id
          and dc.league_id = v_league
          and dc.status = 'active'
     );
  get diagnostics v_members = row_count;

  if v_members <> 14 then
    raise exception 'Expected to deactivate 14 stale T1 division members, deactivated %.', v_members;
  end if;

  select count(*) into v_left_res
    from pitboss.division_reserves
   where league_id = v_league
     and division_id = v_division
     and active = true;

  select count(*) into v_left_mem
    from pitboss.division_members
   where league_id = v_league
     and division_id = v_division
     and active = true;

  if v_left_res <> 1 then
    raise exception 'Expected 1 active T1 reserve left, found %.', v_left_res;
  end if;

  if v_left_mem <> 14 then
    raise exception 'Expected 14 active T1 division members left, found %.', v_left_mem;
  end if;

  if exists (
    select 1
      from pitboss.division_reserves dr
     where dr.league_id = v_league
       and dr.division_id = v_division
       and dr.active = true
       and not exists (
         select 1
           from pitboss.driver_contracts dc
          where dc.driver_id = dr.driver_id
            and dc.league_id = v_league
            and dc.status = 'active'
       )
  ) then
    raise exception 'A T1 reserve without an active contract remains.';
  end if;

  if exists (
    select 1
      from pitboss.division_members dm
     where dm.league_id = v_league
       and dm.division_id = v_division
       and dm.active = true
       and not exists (
         select 1
           from pitboss.driver_contracts dc
          where dc.driver_id = dm.driver_id
            and dc.league_id = v_league
            and dc.status = 'active'
       )
  ) then
    raise exception 'A T1 division member without an active contract remains.';
  end if;

  raise notice 'Deactivated % stale T1 reserve and % stale T1 division members; % reserve and % members remain.',
    v_reserves, v_members, v_left_res, v_left_mem;
end $$;

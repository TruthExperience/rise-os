-- ============================================================================
-- 2026-12-25  W11 T2: the T1 reserve drivers are the T2 members
-- ============================================================================
-- Division 2 (T2) is the second F1 tier. Its members are the three active T1
-- reserves:
--   - jar_3d (Williams reserve)
--   - fooliganpro / Theo (Aston Martin reserve)
--   - stefan11__ (Haas reserve)
-- They already hold the Division 2 Discord role, but the bot only had them as
-- T1 reserves (division_reserves), so /division list and check-in treated T2
-- as Aarav alone.
--
-- This adds their active T2 division_members rows and keeps their active T1
-- division_reserves rows. It also replaces pitboss._checkin_roster_ids so a
-- division's active members are part of its check-in roster (needed because
-- their franchise_rosters seats are labelled T1).
--
-- The T2 check-in channel and role linked in Discord are recorded here too:
-- channel 1585330520848605265, role 1585828286443950251 (Thursday Pitlane
-- Driver).
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_t1_division constant uuid := '4cabbd6d-b65b-42a2-af3d-0a2054cceefa';
  v_t2_division constant uuid := '56349cde-a53b-4f8d-940c-591277e4844c';
  v_aarav constant uuid := '3b9d4fa0-75df-4879-929d-179861017cce';
  v_actor constant text := 'admin:w11-t2-division';
  v_driver uuid;
  v_existing uuid;
  v_count integer;
  v_drivers constant uuid[] := array[
    'cd814f69-8bee-4393-bf52-f0bc72422120'::uuid, -- jar_3d
    '63a8fdfe-9097-40ad-8ca9-a1bb464075f8'::uuid, -- fooliganpro / Theo
    '0bdfdf03-b581-44a0-a65f-b71e33d3dbbd'::uuid  -- stefan11__
  ];
begin
  if not exists (
    select 1
      from rise_os.league_divisions
     where id = v_t2_division
       and league_id = v_league
       and division_code = 'T2'
       and division_name = 'Division 2'
       and series_label = 'F1'
       and roster_division = 'T2'
  ) then
    raise exception 'W11 T2 (Division 2) division row not found.';
  end if;

  -- Record the Discord check-in channel and role linked for T2.
  update rise_os.league_divisions
     set discord_checkin_channel_id = '1585330520848605265',
         discord_checkin_role_id = '1585828286443950251'
   where id = v_t2_division
     and league_id = v_league;

  if not exists (
    select 1
      from rise_os.league_divisions
     where id = v_t2_division
       and discord_checkin_channel_id = '1585330520848605265'
       and discord_checkin_role_id = '1585828286443950251'
  ) then
    raise exception 'W11 T2 check-in channel/role verification failed.';
  end if;

  select count(*) into v_count
    from pitboss.division_reserves dr
   where dr.league_id = v_league
     and dr.division_id = v_t1_division
     and dr.active;
  if v_count <> 3 then
    raise exception 'Expected 3 active W11 T1 reserves, found %.', v_count;
  end if;

  foreach v_driver in array v_drivers loop
    if not exists (
      select 1
        from pitboss.division_reserves dr
       where dr.driver_id = v_driver
         and dr.league_id = v_league
         and dr.division_id = v_t1_division
         and dr.active
    ) then
      raise exception 'Driver % is not an active W11 T1 reserve.', v_driver;
    end if;

    if not exists (
      select 1
        from pitboss.franchise_rosters r
       where r.driver_id = v_driver
         and r.league_id = v_league
         and r.released_at is null
         and r.division = 'T1'
         and r.tier = 'Reserve'
    ) then
      raise exception 'Driver % has no active T1 reserve roster row.', v_driver;
    end if;

    select dm.id
      into v_existing
      from pitboss.division_members dm
     where dm.driver_id = v_driver
       and dm.league_id = v_league
       and dm.active
     limit 1;

    if v_existing is not null then
      if not exists (
        select 1
          from pitboss.division_members dm
         where dm.id = v_existing
           and dm.division_id = v_t2_division
      ) then
        raise exception 'Driver % already has an active membership in another division.', v_driver;
      end if;
    else
      insert into pitboss.division_members
        (division_id, driver_id, league_id, active, assigned_by, assigned_at)
      values
        (v_t2_division, v_driver, v_league, true, v_actor, now());
    end if;
  end loop;

  select count(*) into v_count
    from pitboss.division_members dm
   where dm.league_id = v_league
     and dm.division_id = v_t2_division
     and dm.active
     and dm.driver_id = any(v_drivers);
  if v_count <> 3 then
    raise exception 'Expected the 3 T1 reserves as active T2 members, found %.', v_count;
  end if;

  if not exists (
    select 1
      from pitboss.division_members dm
     where dm.league_id = v_league
       and dm.division_id = v_t2_division
       and dm.driver_id = v_aarav
       and dm.active
  ) then
    raise exception 'Aarav is not an active W11 T2 member.';
  end if;

  select count(*) into v_count
    from pitboss.division_members dm
   where dm.league_id = v_league
     and dm.division_id = v_t2_division
     and dm.active;
  if v_count <> 4 then
    raise exception 'Expected 4 active W11 T2 members, found %.', v_count;
  end if;

  select count(*) into v_count
    from pitboss.division_members dm
   where dm.league_id = v_league
     and dm.division_id = v_t1_division
     and dm.active;
  if v_count <> 22 then
    raise exception 'Expected T1 active members to stay 22, found %.', v_count;
  end if;

  raise notice 'W11 T2 members: Aarav plus the 3 active T1 reserves.';
end $$;

-- Check-in roster: a division's active members belong on its check-in roster
-- as well as its roster seats and reserve rows.
create or replace function pitboss._checkin_roster_ids(
  p_round_id uuid,
  p_division_id uuid,
  p_missing_only boolean
)
returns jsonb
language sql
stable security definer
set search_path to 'pitboss', 'rise_os', 'public'
as $function$
  with members as (
    select fr.driver_id
    from rise_os.calendar_rounds cr
    join pitboss.franchise_rosters fr
      on fr.league_id = cr.league_id
     and fr.season = cr.season_number::text
     and fr.released_at is null
    left join rise_os.league_divisions ld on ld.id = p_division_id
    where cr.id = p_round_id
      and (ld.roster_division is null or fr.division is null or fr.division = ld.roster_division)
    union
    select dm.driver_id
    from pitboss.division_members dm
    where dm.division_id = p_division_id
      and dm.active
    union
    select r.driver_id
    from pitboss.division_reserves r
    where r.division_id = p_division_id
      and r.active
  )
  select coalesce(jsonb_agg(distinct d.discord_id), '[]'::jsonb)
  from members m
  join pitboss.drivers d on d.id = m.driver_id
  where d.discord_id is not null
    and (
      not p_missing_only
      or not exists (
        select 1 from pitboss.round_checkins c
        where c.round_id = p_round_id
          and c.division_id = p_division_id
          and c.driver_id = m.driver_id
      )
    );
$function$;

commit;

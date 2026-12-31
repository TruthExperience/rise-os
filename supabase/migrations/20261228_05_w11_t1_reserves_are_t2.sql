-- ============================================================================
-- 2026-12-28  W11: the T1 reserve drivers are the T2 drivers
-- ============================================================================
-- League rule: the three T1 reserve drivers are T2 drivers.
--   - jar_3d (Williams reserve)
--   - fooliganpro / Theo (Aston Martin reserve)
--   - stefan11__ / Stef (Haas reserve)
--
-- Their active season 2 contracts, roster seats and DDV rows were still
-- filed under T1 / Reserve, while every other T2 member is filed under T2.
-- This moves the three deals to T2:
--   - driver_contracts: division, contract_class and tier -> T2
--   - franchise_rosters: division and tier -> T2 (season 2 active seat)
--   - driver_ddv: tier_at_calc -> T2
-- Agreed money and terms do not change (salaries, signing bonus, clauses,
-- floor/ceiling stay as signed). Their active T2 division membership and
-- active T1 reserve rows stay as they are: they check in for T2 and can
-- still stand in for their T1 team.
--
-- An 'edited' event is logged on each contract with the classification
-- before and after.
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_t2_division constant uuid := '56349cde-a53b-4f8d-940c-591277e4844c';
  v_actor constant text := 'admin:w11-t1-reserves-are-t2';
  v_count integer;
  rec record;
begin
  if not exists (
    select 1 from rise_os.league_divisions
     where id = v_t2_division and league_id = v_league and division_code = 'T2'
  ) then
    raise exception 'W11 T2 division not found.';
  end if;

  for rec in
    select *
      from (values
        ('cd814f69-8bee-4393-bf52-f0bc72422120'::uuid, 'jar_3d.',  'd18bb5d3-388b-4fd2-ba63-950ff9c00a00'::uuid),
        ('63a8fdfe-9097-40ad-8ca9-a1bb464075f8'::uuid, 'fooliganpro', 'f8f8c717-919a-47ee-ada0-c1f265eeedb1'::uuid),
        ('0bdfdf03-b581-44a0-a65f-b71e33d3dbbd'::uuid, 'stefan11__', 'fac4fd45-aa75-463f-a780-793865fd2e6a'::uuid)
      ) as t(driver_id, discord_username, contract_id)
  loop
    if not exists (
      select 1 from pitboss.drivers d
       where d.id = rec.driver_id and d.discord_username = rec.discord_username
    ) then
      raise exception 'Driver % not found.', rec.discord_username;
    end if;

    if not exists (
      select 1 from pitboss.driver_contracts c
       where c.id = rec.contract_id
         and c.driver_id = rec.driver_id
         and c.league_id = v_league
         and c.status = 'active'
         and c.season_start = '2'
         and c.contract_class = 'T1'
         and c.division = 'T1'
         and c.tier = 'Reserve'
    ) then
      raise exception '% active T1 Reserve contract is not in the expected state.', rec.discord_username;
    end if;

    if not exists (
      select 1 from pitboss.franchise_rosters r
       where r.driver_id = rec.driver_id
         and r.league_id = v_league
         and r.released_at is null
         and r.season = '2'
         and r.division = 'T1'
         and r.tier = 'Reserve'
    ) then
      raise exception '% active T1 Reserve roster seat is not in the expected state.', rec.discord_username;
    end if;

    if not exists (
      select 1 from pitboss.division_members m
       where m.driver_id = rec.driver_id
         and m.league_id = v_league
         and m.division_id = v_t2_division
         and m.active
    ) then
      raise exception '% is not an active W11 T2 division member.', rec.discord_username;
    end if;

    if not exists (
      select 1 from pitboss.driver_ddv dd
       where dd.driver_id = rec.driver_id and dd.league_id = v_league
    ) then
      raise exception '% has no W11 DDV row.', rec.discord_username;
    end if;

    perform pitboss.log_contract_event(
      rec.contract_id,
      v_league,
      rec.driver_id,
      'edited',
      v_actor,
      jsonb_build_object(
        'reason', 'T1 reserve drivers are the T2 drivers; reclassified under T2',
        'before', jsonb_build_object('division', 'T1', 'contract_class', 'T1', 'tier', 'Reserve'),
        'after', jsonb_build_object('division', 'T2', 'contract_class', 'T2', 'tier', 'T2')
      )
    );

    update pitboss.driver_contracts
       set division = 'T2',
           contract_class = 'T2',
           tier = 'T2'
     where id = rec.contract_id
       and driver_id = rec.driver_id;
    get diagnostics v_count = row_count;
    if v_count <> 1 then
      raise exception 'Expected 1 contract updated for %, updated %.', rec.discord_username, v_count;
    end if;

    update pitboss.franchise_rosters
       set division = 'T2',
           tier = 'T2'
     where driver_id = rec.driver_id
       and league_id = v_league
       and released_at is null
       and season = '2'
       and division = 'T1'
       and tier = 'Reserve';
    get diagnostics v_count = row_count;
    if v_count <> 1 then
      raise exception 'Expected 1 roster seat updated for %, updated %.', rec.discord_username, v_count;
    end if;

    update pitboss.driver_ddv
       set tier_at_calc = 'T2'
     where driver_id = rec.driver_id
       and league_id = v_league;
    get diagnostics v_count = row_count;
    if v_count <> 1 then
      raise exception 'Expected 1 DDV row updated for %, updated %.', rec.discord_username, v_count;
    end if;

    if not exists (
      select 1 from pitboss.driver_contracts c
       where c.id = rec.contract_id
         and c.division = 'T2'
         and c.contract_class = 'T2'
         and c.tier = 'T2'
         and c.status = 'active'
    ) then
      raise exception '% T2 contract verification failed.', rec.discord_username;
    end if;

    if not exists (
      select 1 from pitboss.franchise_rosters r
       where r.driver_id = rec.driver_id
         and r.league_id = v_league
         and r.released_at is null
         and r.season = '2'
         and r.division = 'T2'
         and r.tier = 'T2'
    ) then
      raise exception '% T2 roster seat verification failed.', rec.discord_username;
    end if;
  end loop;

  select count(*) into v_count
    from pitboss.driver_contracts
   where league_id = v_league
     and status = 'active'
     and tier = 'Reserve';
  if v_count <> 0 then
    raise exception 'Expected 0 active W11 Reserve contracts, found %.', v_count;
  end if;

  select count(*) into v_count
    from pitboss.driver_contracts
   where league_id = v_league
     and division = 'T2'
     and status = 'active';
  if v_count <> 11 then
    raise exception 'Expected 11 active W11 T2 contracts, found %.', v_count;
  end if;

  select count(*) into v_count
    from pitboss.division_members
   where league_id = v_league
     and division_id = v_t2_division
     and active;
  if v_count <> 11 then
    raise exception 'Expected 11 active W11 T2 members, found %.', v_count;
  end if;

  raise notice 'Moved jar_3d, fooliganpro (Theo) and stefan11__ (Stef) from T1 Reserve to T2.';
end $$;

commit;

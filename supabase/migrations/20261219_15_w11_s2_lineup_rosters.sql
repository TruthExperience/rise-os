-- ============================================================================
-- 2026-12-19  W11: restore season 2 full-time lineup seats from lineup graphic
-- ============================================================================
-- The published Season 2 Driver Line-Up lists 22 full-time drivers. The
-- database has contracts and seats for 14 of them; the following 8 drivers
-- are on the graphic but have no active W11 roster row or T1 seat after the
-- stale-seat cleanup:
--
--   Kobe      -> McLaren
--   Thomas    -> Audi
--   Sigurberg -> Oracle Red Bull Racing
--   Altin     -> Oracle Red Bull Racing
--   David     -> Mercedes-AMG F1 Team
--   Ak47      -> Mercedes-AMG F1 Team
--   Elli      -> Alpine
--   Dvin      -> Alpine
--
-- Add an active season 2 T1 roster row and an active T1 division seat for
-- each, and mark them as W11 drivers. No contracts are created here: their
-- contract terms were not supplied with the lineup. Aston's reserve
-- theo094386 keeps his active reserve seat.
-- ============================================================================

do $$
declare
  v_league   constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_division constant uuid := '4cabbd6d-b65b-42a2-af3d-0a2054cceefa';
  v_roster   integer := 0;
  v_members  integer := 0;
  v_drivers  integer := 0;
  rec        record;
begin
  for rec in
    select *
      from (values
        ('Kobe',      '3dee031d-1c8c-4c95-9581-63c3c844542d'::uuid, '5e65cf7c-3110-4bd7-a24c-7ab74650e797'::uuid, 'McLaren'),
        ('Thomas',    'e1b51b23-5712-42fb-b927-2eb850df526b'::uuid, '10a65c6a-0ed2-486a-aae1-23d56ebdd683'::uuid, 'Audi Revolut F1 Team'),
        ('Sigurberg', '4df5640d-b3c3-4407-8dea-283c19a8fa1e'::uuid, 'e779dcfb-0914-4115-9003-0b7a3efc4adc'::uuid, 'Oracle Red Bull Racing'),
        ('Altin',     '630868f7-bbc5-4736-a8e6-7c63e4162df1'::uuid, 'e779dcfb-0914-4115-9003-0b7a3efc4adc'::uuid, 'Oracle Red Bull Racing'),
        ('David',     'e78fcdb6-fed8-4321-b2ff-1f8bd2c049b4'::uuid, '824e82c5-2103-4773-b0d0-8faae59a8b67'::uuid, 'Mercedes-AMG F1 Team'),
        ('Ak47',      '047d0bcf-bcf4-44a6-b931-bb2d3b402bb9'::uuid, '824e82c5-2103-4773-b0d0-8faae59a8b67'::uuid, 'Mercedes-AMG F1 Team'),
        ('Elli',      '41e38024-92f6-4ca6-ac21-49fa05751398'::uuid, '437781a8-feaf-4029-af81-551760e8eb38'::uuid, 'Alpine'),
        ('Dvin',      'c31cf30e-588e-4675-a768-0dfd01809fbd'::uuid, '437781a8-feaf-4029-af81-551760e8eb38'::uuid, 'Alpine')
      ) as t(label, driver_id, franchise_id, franchise_name)
  loop
    if not exists (
      select 1 from rise_os.franchises
       where id = rec.franchise_id and league_id = v_league
    ) then
      raise exception 'Franchise % not found in W11.', rec.franchise_name;
    end if;

    if not exists (
      select 1 from pitboss.drivers where id = rec.driver_id
    ) then
      raise exception 'Driver % not found.', rec.label;
    end if;

    if exists (
      select 1 from pitboss.driver_contracts
       where driver_id = rec.driver_id
         and league_id = v_league
         and status = 'active'
    ) then
      raise exception 'Driver % already has an active W11 contract.', rec.label;
    end if;

    if exists (
      select 1 from pitboss.franchise_rosters
       where driver_id = rec.driver_id
         and league_id = v_league
         and released_at is null
    ) then
      raise exception 'Driver % already has an active W11 roster row.', rec.label;
    end if;

    insert into pitboss.franchise_rosters
      (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
    values
      (rec.driver_id, rec.franchise_id, v_league, 'T1', '2', 'Tier 1',
       'manual:w11-s2-lineup', 'admin:w11-s2-lineup');
    v_roster := v_roster + 1;

    insert into pitboss.division_members
      (division_id, driver_id, league_id, active, assigned_by, assigned_at)
    select v_division, rec.driver_id, v_league, true, 'admin:w11-s2-lineup', now()
     where not exists (
       select 1 from pitboss.division_members dm
        where dm.division_id = v_division
          and dm.driver_id = rec.driver_id
          and dm.league_id = v_league
          and dm.active = true
     );
    if found then
      v_members := v_members + 1;
    end if;

    update pitboss.driver_leagues
       set is_driver = true
     where driver_id = rec.driver_id
       and league_id = v_league;
    if not found then
      insert into pitboss.driver_leagues (driver_id, league_id, is_driver)
      values (rec.driver_id, v_league, true);
    end if;
    v_drivers := v_drivers + 1;
  end loop;

  if v_roster <> 8 or v_members <> 8 or v_drivers <> 8 then
    raise exception 'Lineup update incomplete: roster %, members %, drivers %.',
      v_roster, v_members, v_drivers;
  end if;

  if (select count(*) from pitboss.franchise_rosters
       where league_id = v_league and released_at is null) <> 23 then
    raise exception 'Expected 23 active W11 roster rows (22 full-time + 1 reserve).';
  end if;

  if (select count(*) from pitboss.division_members
       where league_id = v_league and division_id = v_division and active = true) <> 22 then
    raise exception 'Expected 22 active T1 division members.';
  end if;

  raise notice 'Added % lineup roster rows, % T1 members, % driver flags.',
    v_roster, v_members, v_drivers;
end $$;

-- ============================================================================
-- 2026-12-27  W11 T2: T2 contracts posted in #t2-contract-signing✅
-- ============================================================================
-- Posted in Discord (#t2-contract-signing✅):
--   - Recycled (recyclablefart), McLaren, 1 season, 5,000,000
--       reserve and tier 2 driver; step up when needed, support the team,
--       do not fight the teammate, prioritise the driver in front
--   - The horizon (thehorizon02), VCARB, 1 season, 5,000,000
--   - Topiiz, Aston Martin, 2 seasons, 5,000,000
--       tier 2 driver; top 6 constructors, do not fight the teammate,
--       40+ points
--   - Jack (jackterry1372), Audi, 1 season, 5,000,000
--       tier 2 driver; top 5 constructors, 40+ points, do not fight the
--       teammate (posted at 1,000,000; league minimum for new signings is
--       5,000,000, per TheTruthExperience)
--
-- Each deal uses the T2 financial config (same cap group as T1), the DDV
-- floor of 5,000,000 (T2 ceiling 5,500,000), no signing bonus, tier T2, and
-- adds:
--   - the active T2 contract (division T2)
--   - the active T2 roster seat (division T2, tier T2)
--   - the active T2 division membership (Thursday Pitlane check-in)
--   - the seeded W11 DDV row (tier_at_calc T2)
--
-- Topiiz has no PitBoss driver row yet (not in the last Discord role sync),
-- so a profile is created by username 'topiiz' and must be linked/merged
-- once the Discord member sync sees the real Discord ID.
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_t2_division constant uuid := '56349cde-a53b-4f8d-940c-591277e4844c';
  v_actor constant text := 'admin:w11-t2-contracts';
  v_value constant numeric := 5000000;
  v_driver uuid;
  v_topiiz uuid;
  v_contract_id uuid;
  v_roster_id uuid;
  v_dry jsonb;
  v_applied jsonb;
  v_count integer;
  v_released integer;
  rec record;
begin
  if not exists (
    select 1 from rise_os.league_divisions
     where id = v_t2_division
       and league_id = v_league
       and division_code = 'T2'
  ) then
    raise exception 'W11 T2 division not found.';
  end if;

  -- The daily role sync wrote season 1 F1_26 seats for Recycled and The
  -- horizon because they hold their team's Discord role. Release those stale
  -- seats so each driver can take their season 2 T2 seat instead.
  update pitboss.franchise_rosters fr
     set released_at = now(),
         released_reason = 'Season 1 role-sync seat; replaced by season 2 T2 contract'
    from pitboss.drivers d
   where fr.driver_id = d.id
     and fr.league_id = v_league
     and fr.released_at is null
     and fr.season = '1'
     and d.discord_username in ('recyclablefart', 'thehorizon02');
  get diagnostics v_released = row_count;
  if v_released <> 2 then
    raise exception 'Expected to release 2 stale season 1 seats, released %.', v_released;
  end if;

  -- Topiiz is not on file yet. Match by username if present, else create.
  select id into v_topiiz
    from pitboss.drivers
   where lower(discord_username) = 'topiiz'
   order by created_at asc
   limit 1;
  if v_topiiz is null then
    insert into pitboss.drivers (discord_username, display_name)
    values ('topiiz', 'Topiiz | AMR T2')
    returning id into v_topiiz;
  end if;

  for rec in
    select *
      from (values
        ('recyclablefart',
         '3bb27668-5c86-46a2-9d14-69d21ec7b989'::uuid,
         '5e65cf7c-3110-4bd7-a24c-7ab74650e797'::uuid,
         'McLaren',
         1,
         E'1 season\nConditions:\n• Reserve and Tier 2 driver\n• Step up if needed and provide for the team\n• Do not fight your teammate too hard\n• Prioritise the driver in front — good points are all I ask'),
        ('thehorizon02',
         '99e287e2-c31d-41e5-9986-36d81b16d996'::uuid,
         '97d5e30d-7716-404b-b307-ad3473c8a1a0'::uuid,
         'Visa Cash App Racing Bulls Formula One Team',
         1,
         null::text),
        ('topiiz',
         v_topiiz,
         'ca7bd54a-be6f-4e07-bc56-5bc43706781c'::uuid,
         'Aston Martin Aramco F1 Team',
         2,
         E'2 seasons\nConditions:\n• AMR T2 driver\n• Finish top 6 in the Constructors\n• Do not fight with your teammate\n• Score at least 40 points'),
        ('jackterry1372',
         'a0e010f3-5088-4b05-8181-21c724c99024'::uuid,
         '10a65c6a-0ed2-486a-aae1-23d56ebdd683'::uuid,
         'Audi Revolut F1 Team',
         1,
         E'1 season\nConditions:\n• Audi T2 driver\n• Finish top 5 in the Constructors\n• Score at least 40 points\n• Do not fight with your teammate')
      ) as t(discord_username, driver_id, franchise_id, franchise_name, seasons, clause)
  loop
    v_driver := rec.driver_id;

    if not exists (
      select 1 from pitboss.drivers where id = v_driver
    ) then
      raise exception 'Driver % not found.', rec.discord_username;
    end if;

    if not exists (
      select 1 from rise_os.franchises
       where id = rec.franchise_id and league_id = v_league
    ) then
      raise exception 'Franchise % not found in W11.', rec.franchise_name;
    end if;

    if exists (
      select 1 from pitboss.driver_contracts
       where driver_id = v_driver
         and league_id = v_league
         and status = 'active'
    ) then
      raise exception '% already has an active W11 contract.', rec.discord_username;
    end if;

    if exists (
      select 1 from pitboss.franchise_rosters
       where driver_id = v_driver
         and league_id = v_league
         and released_at is null
    ) then
      raise exception '% already has an active W11 roster row.', rec.discord_username;
    end if;

    if exists (
      select 1 from pitboss.division_members
       where driver_id = v_driver
         and league_id = v_league
         and active
    ) then
      raise exception '% already has an active W11 division membership.', rec.discord_username;
    end if;

    if exists (
      select 1 from pitboss.driver_ddv
       where driver_id = v_driver and league_id = v_league
    ) then
      raise exception '% already has a W11 DDV row.', rec.discord_username;
    end if;

    insert into pitboss.driver_leagues (driver_id, league_id, is_driver)
    values (v_driver, v_league, true)
    on conflict (driver_id, league_id) do update set is_driver = true;

    v_dry := pitboss.create_driver_contract(
      p_driver             => v_driver,
      p_league             => v_league,
      p_franchise          => rec.franchise_id,
      p_division           => 'T2',
      p_season_start       => '2',
      p_seasons            => rec.seasons,
      p_value              => v_value,
      p_contract_class     => 'T2',
      p_tier               => 'T2',
      p_signing_bonus      => 0,
      p_special_conditions => rec.clause,
      p_actor              => v_actor,
      p_dry_run            => true
    );

    if not coalesce((v_dry->>'ok')::boolean, false) then
      raise exception 'Dry run refused % T2 contract: %', rec.discord_username, v_dry->'errors';
    end if;

    insert into pitboss.franchise_rosters
      (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
    values
      (v_driver, rec.franchise_id, v_league, 'T2', '2', 'T2',
       'manual:w11-s2-t2-contract', v_actor)
    returning id into v_roster_id;

    insert into pitboss.division_members
      (division_id, driver_id, league_id, active, assigned_by, assigned_at)
    values
      (v_t2_division, v_driver, v_league, true, v_actor, now());

    v_applied := pitboss.create_driver_contract(
      p_driver             => v_driver,
      p_league             => v_league,
      p_franchise          => rec.franchise_id,
      p_division           => 'T2',
      p_season_start       => '2',
      p_seasons            => rec.seasons,
      p_value              => v_value,
      p_contract_class     => 'T2',
      p_tier               => 'T2',
      p_signing_bonus      => 0,
      p_special_conditions => rec.clause,
      p_actor              => v_actor,
      p_dry_run            => false
    );

    if not coalesce((v_applied->>'ok')::boolean, false) then
      raise exception '% T2 contract refused: %', rec.discord_username, v_applied->'errors';
    end if;
    v_contract_id := (v_applied->>'contract_id')::uuid;

    if not exists (
      select 1 from pitboss.driver_contracts c
       where c.id = v_contract_id
         and c.driver_id = v_driver
         and c.league_id = v_league
         and c.franchise_id = rec.franchise_id
         and c.division = 'T2'
         and c.contract_class = 'T2'
         and c.tier = 'T2'
         and c.status = 'active'
         and c.season_start = '2'
         and c.season_end = (1 + rec.seasons)::text
         and c.contract_value = v_value
         and c.signing_bonus = 0
         and c.ddv_at_signing = 5000000
         and c.contract_floor = 5000000
         and c.contract_ceiling = 5500000
         and c.special_conditions is not distinct from rec.clause
         and c.performance_bonuses is null
         and c.base_salary_per_season = case
               when rec.seasons = 1 then jsonb_build_object('2', v_value)
               else jsonb_build_object('2', v_value, '3', v_value)
             end
    ) then
      raise exception '% T2 contract verification failed.', rec.discord_username;
    end if;

    if not exists (
      select 1 from pitboss.contract_events e
       where e.contract_id = v_contract_id
         and e.event_type = 'created'
         and e.actor = v_actor
    ) then
      raise exception '% contract create event missing.', rec.discord_username;
    end if;

    if not exists (
      select 1 from pitboss.franchise_rosters r
       where r.id = v_roster_id
         and r.driver_id = v_driver
         and r.franchise_id = rec.franchise_id
         and r.league_id = v_league
         and r.season = '2'
         and r.division = 'T2'
         and r.tier = 'T2'
         and r.released_at is null
    ) then
      raise exception '% active T2 roster row is missing.', rec.discord_username;
    end if;

    if not exists (
      select 1 from pitboss.division_members m
       where m.division_id = v_t2_division
         and m.driver_id = v_driver
         and m.league_id = v_league
         and m.active
         and m.assigned_by = v_actor
    ) then
      raise exception '% T2 division membership is missing.', rec.discord_username;
    end if;

    if not exists (
      select 1 from pitboss.driver_ddv dd
       where dd.driver_id = v_driver
         and dd.league_id = v_league
         and dd.current_ddv = 5000000
         and dd.tier_at_calc = 'T2'
    ) then
      raise exception '% W11 DDV row is missing.', rec.discord_username;
    end if;
  end loop;

  select count(*) into v_count
    from pitboss.driver_contracts
   where league_id = v_league
     and division = 'T2'
     and status = 'active';
  if v_count <> 5 then
    raise exception 'Expected 5 active W11 T2 contracts, found %.', v_count;
  end if;

  select count(*) into v_count
    from pitboss.division_members
   where league_id = v_league
     and division_id = v_t2_division
     and active;
  if v_count <> 8 then
    raise exception 'Expected 8 active W11 T2 members, found %.', v_count;
  end if;

  raise notice 'Added 4 W11 T2 contracts (Recycled, TheHorIzon02, Topiiz, Jack).';
end $$;

commit;

-- ============================================================================
-- 2026-12-18  W11 season 2: Harry signs for Aston Martin
-- ============================================================================
-- Harry (harrymanutd10) -> Aston Martin Aramco F1 Team (AMR)
--   - 1 season (season 2 only)
--   - optional 1 season extension, recorded in special_conditions
--   - standard W11 T1 contract at the T1 DDV floor on rolling_ddv(3)
--   - no signing bonus, "W11 T1 standard" bonus template
--
-- The active Ferrari season 2 roster row is released and replaced with an
-- active Aston Martin season 2 roster row.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_driver constant uuid := 'e1159dce-7417-425b-898e-aba1c8a764d3'; -- harrymanutd10
  v_amr constant uuid := 'ca7bd54a-be6f-4e07-bc56-5bc43706781c';
  v_clause constant text := 'Optional 1 season extension';
  cfg pitboss.league_financial_config;
  v_ddv numeric;
  v_salary numeric;
  v_dry jsonb;
  v_applied jsonb;
  v_roster_id uuid;
  v_contract_id uuid;
  v_released integer;
  v_active integer;
begin
  select * into cfg
    from pitboss.league_financial_config
   where league_id = v_league
     and division = 'T1'
   order by effective_date desc nulls last, created_at desc
   limit 1;

  if cfg.id is null then
    raise exception 'W11 T1 financial config is missing.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_amr and league_id = v_league
  ) then
    raise exception 'Aston Martin (AMR) not found in W11.';
  end if;

  if not exists (select 1 from pitboss.drivers where id = v_driver) then
    raise exception 'Driver harrymanutd10 not found.';
  end if;

  -- Refuse a second run: Harry would already hold an active W11 contract.
  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_driver
       and league_id = v_league
       and status = 'active'
  ) then
    raise exception 'harrymanutd10 already has an active W11 contract.';
  end if;

  -- Release the active Ferrari roster row before adding the Aston Martin row.
  update pitboss.franchise_rosters
     set released_at = now(),
         released_reason = 'Season 2 signing with Aston Martin Aramco F1 Team'
   where driver_id = v_driver
     and league_id = v_league
     and released_at is null
     and franchise_id <> v_amr;

  get diagnostics v_released = row_count;
  if v_released <> 1 then
    raise exception 'Expected 1 active Ferrari roster row for Harry, released %', v_released;
  end if;

  select id into v_roster_id
    from pitboss.franchise_rosters
   where driver_id = v_driver
     and league_id = v_league
     and released_at is null
     and season = '2'
     and franchise_id = v_amr;

  if v_roster_id is null then
    insert into pitboss.franchise_rosters
      (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
    values
      (v_driver, v_amr, v_league, 'T1', '2', 'Tier 1',
       'manual:w11-s2-signings', 'admin:w11-s2-signings')
    returning id into v_roster_id;
  else
    update pitboss.franchise_rosters
       set tier = coalesce(tier, 'Tier 1')
     where id = v_roster_id;
  end if;

  -- Price at the T1 DDV floor on the current 3-round DDV basis.
  select pitboss.rolling_ddv(v_driver, v_league, 3) into v_ddv;
  if v_ddv is null then
    v_ddv := cfg.ddv_starting;
  end if;
  v_salary := round(v_ddv * cfg.contract_floor_pct, 2);

  v_dry := pitboss.create_driver_contract(
    p_driver             => v_driver,
    p_league             => v_league,
    p_franchise          => v_amr,
    p_division           => 'T1',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_salary,
    p_contract_class     => 'T1',
    p_tier               => null,
    p_signing_bonus      => 0,
    p_special_conditions => v_clause,
    p_actor              => 'admin:w11-s2-signings',
    p_dry_run            => true,
    p_template           => 'W11 T1 standard'
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Harry at Aston Martin: %', v_dry->'errors';
  end if;

  v_applied := pitboss.create_driver_contract(
    p_driver             => v_driver,
    p_league             => v_league,
    p_franchise          => v_amr,
    p_division           => 'T1',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_salary,
    p_contract_class     => 'T1',
    p_tier               => null,
    p_signing_bonus      => 0,
    p_special_conditions => v_clause,
    p_actor              => 'admin:w11-s2-signings',
    p_dry_run            => false,
    p_template           => 'W11 T1 standard'
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Contract refused Harry at Aston Martin: %', v_applied->'errors';
  end if;
  v_contract_id := (v_applied->>'contract_id')::uuid;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_driver
       and league_id = v_league
       and released_at is null
       and franchise_id <> v_amr
  ) then
    raise exception 'Harry still has an active roster row outside Aston Martin.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters
     where id = v_roster_id
       and driver_id = v_driver
       and league_id = v_league
       and franchise_id = v_amr
       and season = '2'
       and released_at is null
  ) then
    raise exception 'Harry active Aston Martin roster row is missing.';
  end if;

  if not exists (
    select 1 from pitboss.driver_contracts
     where id = v_contract_id
       and driver_id = v_driver
       and league_id = v_league
       and franchise_id = v_amr
       and status = 'active'
       and season_start = '2'
       and season_end = '2'
       and contract_value = v_salary
       and special_conditions = v_clause
  ) then
    raise exception 'Harry Aston Martin contract verification failed.';
  end if;

  select count(*) into v_active
    from pitboss.driver_contracts
   where league_id = v_league
     and status = 'active';
  if v_active <> 9 then
    raise exception 'Expected 9 active W11 contracts after Harry signing, found %', v_active;
  end if;

  raise notice 'Signed harrymanutd10 to Aston Martin for 1 season at % with clause: %',
    v_salary, v_clause;
end $$;

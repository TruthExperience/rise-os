-- ============================================================================
-- 2026-12-19  W11 season 2: Cadillac and Audi signings
-- ============================================================================
-- Mortl (lummelreiter) -> Cadillac, 1 season
--   - value at the T1 DDV floor on ddv_starting (no W11 DDV row yet)
--   - no signing bonus
--   - pole-position bonus of 3,000,000
--   - agreed conditions recorded on the contract
--
-- Crazyhab (crazyhab23_95229) -> Cadillac, 1 season
--   - value at the T1 DDV floor on ddv_starting (no W11 DDV row yet)
--   - no signing bonus
--   - pole-position bonus of 2,500,000
--   - agreed conditions recorded on the contract
--
-- SV05 (cas080220) -> Audi, 1 season
--   - value at the T1 DDV floor on his 5,000,000 DDV
--   - no signing bonus
--   - W11 T1 standard bonus template
--   - agreed conditions recorded on the contract
--   - Mercedes season 2 contract marked expired and Mercedes roster row released
--
-- The Cadillac pole bonuses replace the standard bonus template. Both are
-- above the 25% bonus ceiling, which the contract function flags; payouts are
-- clipped to the ceiling when earned.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_cadillac constant uuid := '32a42f8d-b092-42ae-a24f-3e3de6efd44b';
  v_audi constant uuid := '10a65c6a-0ed2-486a-aae1-23d56ebdd683';
  v_mercedes constant uuid := '824e82c5-2103-4773-b0d0-8faae59a8b67';
  v_mortl constant uuid := '844f60db-a4f1-42e4-9a47-efe4ec45674e';      -- lummelreiter
  v_crazyhab constant uuid := 'bd8c8b71-86f8-49b1-a75b-d28e0b8e64e0';  -- crazyhab23_95229
  v_sv05 constant uuid := 'a6662475-e824-452c-a5c3-70f94a75acaf';      -- cas080220 (SV05)
  v_sv05_mercedes_contract constant uuid := '86f85ec8-de27-4461-9076-67be5c90f036';
  v_sv05_mercedes_roster constant uuid := '17d650d2-db4d-4007-a5a0-ba4537243a9e';
  v_mortl_clause constant text := E'1 season\nConditions:\n• Must complete 25% of races\n• Score points in at least 4 of the races\n• Q2 twice\n• Work with the team';
  v_crazyhab_clause constant text := E'1 season\nConditions:\n• Take part in 25% of races\n• Points in 4 races\n• 2 Q2 appearances\n• Work with team';
  v_sv05_clause constant text := E'1 season\nConditions:\n• Take part in 25% of races\n• Points in 30% of races\n• Finish higher than P12 in the championship\n• Work with the team\n• 2 top 10 starts';
  v_mortl_schedule constant jsonb := '[{"key": "pole", "amount": 3000000}]'::jsonb;
  v_crazyhab_schedule constant jsonb := '[{"key": "pole", "amount": 2500000}]'::jsonb;
  cfg pitboss.league_financial_config;
  rec record;
  v_ddv numeric;
  v_salary numeric;
  v_dry jsonb;
  v_applied jsonb;
  v_contract_id uuid;
  v_roster_id uuid;
  v_released integer;
  v_pay record;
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

  if not exists (select 1 from rise_os.franchises where id = v_cadillac and league_id = v_league) then
    raise exception 'Cadillac not found in W11.';
  end if;
  if not exists (select 1 from rise_os.franchises where id = v_audi and league_id = v_league) then
    raise exception 'Audi not found in W11.';
  end if;

  -- ---- Mortl and Crazyhab -> Cadillac --------------------------------------
  for rec in
    select * from (values
      ('lummelreiter', v_mortl, v_mortl_clause, v_mortl_schedule),
      ('crazyhab23_95229', v_crazyhab, v_crazyhab_clause, v_crazyhab_schedule)
    ) as t(username, driver_id, clause, schedule)
  loop
    if not exists (
      select 1 from pitboss.drivers
       where id = rec.driver_id and discord_username = rec.username
    ) then
      raise exception 'Driver % not found.', rec.username;
    end if;

    if exists (
      select 1 from pitboss.driver_contracts
       where driver_id = rec.driver_id
         and league_id = v_league
         and status = 'active'
    ) then
      raise exception '% already has an active W11 contract.', rec.username;
    end if;

    if exists (
      select 1 from pitboss.franchise_rosters
       where driver_id = rec.driver_id
         and league_id = v_league
         and released_at is null
    ) then
      raise exception '% already has an active W11 roster row.', rec.username;
    end if;

    select pitboss.rolling_ddv(rec.driver_id, v_league, 3) into v_ddv;
    if v_ddv is null then
      v_ddv := cfg.ddv_starting;
    end if;
    v_salary := round(v_ddv * cfg.contract_floor_pct, 2);

    v_dry := pitboss.create_driver_contract(
      p_driver             => rec.driver_id,
      p_league             => v_league,
      p_franchise          => v_cadillac,
      p_division           => 'T1',
      p_season_start       => '2',
      p_seasons            => 1,
      p_value              => v_salary,
      p_contract_class     => 'T1',
      p_tier               => null,
      p_signing_bonus      => 0,
      p_special_conditions => rec.clause,
      p_actor              => 'admin:w11-s2-signings',
      p_dry_run            => true,
      p_bonus_schedule     => rec.schedule
    );

    if not coalesce((v_dry->>'ok')::boolean, false) then
      raise exception 'Dry run refused % at Cadillac: %', rec.username, v_dry->'errors';
    end if;

    insert into pitboss.driver_leagues (driver_id, league_id, is_driver)
    values (rec.driver_id, v_league, true)
    on conflict (driver_id, league_id) do update set is_driver = true;

    insert into pitboss.franchise_rosters
      (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
    values
      (rec.driver_id, v_cadillac, v_league, 'T1', '2', 'Tier 1',
       'manual:w11-s2-signings', 'admin:w11-s2-signings')
    returning id into v_roster_id;

    v_applied := pitboss.create_driver_contract(
      p_driver             => rec.driver_id,
      p_league             => v_league,
      p_franchise          => v_cadillac,
      p_division           => 'T1',
      p_season_start       => '2',
      p_seasons            => 1,
      p_value              => v_salary,
      p_contract_class     => 'T1',
      p_tier               => null,
      p_signing_bonus      => 0,
      p_special_conditions => rec.clause,
      p_actor              => 'admin:w11-s2-signings',
      p_dry_run            => false,
      p_bonus_schedule     => rec.schedule
    );

    if not coalesce((v_applied->>'ok')::boolean, false) then
      raise exception 'Contract refused % at Cadillac: %', rec.username, v_applied->'errors';
    end if;
    v_contract_id := (v_applied->>'contract_id')::uuid;

    if not exists (
      select 1 from pitboss.driver_contracts c
       where c.id = v_contract_id
         and c.driver_id = rec.driver_id
         and c.league_id = v_league
         and c.franchise_id = v_cadillac
         and c.division = 'T1'
         and c.contract_class = 'T1'
         and c.status = 'active'
         and c.season_start = '2'
         and c.season_end = '2'
         and c.contract_value = v_salary
         and c.signing_bonus = 0
         and c.special_conditions = rec.clause
         and pitboss.contract_bonus_amount(c.performance_bonuses, 'pole')
             = (rec.schedule->0->>'amount')::numeric
    ) then
      raise exception '% Cadillac contract verification failed.', rec.username;
    end if;

    if not exists (
      select 1 from pitboss.contract_events e
       where e.contract_id = v_contract_id
         and e.event_type = 'created'
         and e.actor = 'admin:w11-s2-signings'
    ) then
      raise exception '% contract create event missing.', rec.username;
    end if;

    if not exists (
      select 1 from pitboss.franchise_rosters r
       where r.id = v_roster_id
         and r.driver_id = rec.driver_id
         and r.franchise_id = v_cadillac
         and r.league_id = v_league
         and r.season = '2'
         and r.division = 'T1'
         and r.tier = 'Tier 1'
         and r.released_at is null
    ) then
      raise exception '% active Cadillac roster row is missing.', rec.username;
    end if;
  end loop;

  -- ---- SV05 -> Audi (from Mercedes) ----------------------------------------
  if not exists (
    select 1 from pitboss.drivers
     where id = v_sv05 and discord_username = 'cas080220'
  ) then
    raise exception 'SV05 (cas080220) driver record not found.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_sv05
       and league_id = v_league
       and franchise_id = v_audi
       and status = 'active'
  ) then
    raise exception 'SV05 already has an active Audi contract.';
  end if;

  if not exists (
    select 1 from pitboss.driver_contracts
     where id = v_sv05_mercedes_contract
       and driver_id = v_sv05
       and league_id = v_league
       and franchise_id = v_mercedes
       and status = 'active'
       and season_start = '2'
       and season_end = '2'
       and contract_value = 5000000
  ) then
    raise exception 'SV05 active Mercedes contract not in expected state.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters
     where id = v_sv05_mercedes_roster
       and driver_id = v_sv05
       and league_id = v_league
       and franchise_id = v_mercedes
       and season = '2'
       and released_at is null
  ) then
    raise exception 'SV05 active Mercedes roster row not in expected state.';
  end if;

  -- End the Mercedes deal without dead cap, as for earlier season 2 moves.
  update pitboss.driver_contracts
     set status = 'expired',
         released_at = now(),
         released_reason = 'Season 2 signing with Audi Revolut F1 Team'
   where id = v_sv05_mercedes_contract;

  update pitboss.franchise_rosters
     set released_at = now(),
         released_reason = 'Season 2 signing with Audi Revolut F1 Team'
   where id = v_sv05_mercedes_roster;

  get diagnostics v_released = row_count;
  if v_released <> 1 then
    raise exception 'Expected 1 Mercedes roster row released for SV05, released %', v_released;
  end if;

  select pitboss.rolling_ddv(v_sv05, v_league, 3) into v_ddv;
  if v_ddv is null then
    v_ddv := cfg.ddv_starting;
  end if;
  v_salary := round(v_ddv * cfg.contract_floor_pct, 2);

  v_dry := pitboss.create_driver_contract(
    p_driver             => v_sv05,
    p_league             => v_league,
    p_franchise          => v_audi,
    p_division           => 'T1',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_salary,
    p_contract_class     => 'T1',
    p_tier               => null,
    p_signing_bonus      => 0,
    p_special_conditions => v_sv05_clause,
    p_actor              => 'admin:w11-s2-signings',
    p_dry_run            => true,
    p_template           => 'W11 T1 standard'
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused SV05 at Audi: %', v_dry->'errors';
  end if;

  insert into pitboss.franchise_rosters
    (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
  values
    (v_sv05, v_audi, v_league, 'T1', '2', 'Tier 1',
     'manual:w11-s2-signings', 'admin:w11-s2-signings')
  returning id into v_roster_id;

  v_applied := pitboss.create_driver_contract(
    p_driver             => v_sv05,
    p_league             => v_league,
    p_franchise          => v_audi,
    p_division           => 'T1',
    p_season_start       => '2',
    p_seasons            => 1,
    p_value              => v_salary,
    p_contract_class     => 'T1',
    p_tier               => null,
    p_signing_bonus      => 0,
    p_special_conditions => v_sv05_clause,
    p_actor              => 'admin:w11-s2-signings',
    p_dry_run            => false,
    p_template           => 'W11 T1 standard'
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Contract refused SV05 at Audi: %', v_applied->'errors';
  end if;
  v_contract_id := (v_applied->>'contract_id')::uuid;

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract_id
       and c.driver_id = v_sv05
       and c.league_id = v_league
       and c.franchise_id = v_audi
       and c.division = 'T1'
       and c.contract_class = 'T1'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = v_salary
       and c.signing_bonus = 0
       and c.special_conditions = v_sv05_clause
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'race_win') = 50000
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'pole') = 15000
  ) then
    raise exception 'SV05 Audi contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract_id
       and e.event_type = 'created'
       and e.actor = 'admin:w11-s2-signings'
  ) then
    raise exception 'SV05 contract create event missing.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster_id
       and r.driver_id = v_sv05
       and r.franchise_id = v_audi
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T1'
       and r.tier = 'Tier 1'
       and r.released_at is null
  ) then
    raise exception 'SV05 active Audi roster row is missing.';
  end if;

  if exists (
    select 1 from pitboss.driver_contracts
     where driver_id = v_sv05
       and league_id = v_league
       and status = 'active'
       and franchise_id <> v_audi
  ) then
    raise exception 'SV05 still has an active contract outside Audi.';
  end if;

  if exists (
    select 1 from pitboss.franchise_rosters
     where driver_id = v_sv05
       and league_id = v_league
       and released_at is null
       and franchise_id <> v_audi
  ) then
    raise exception 'SV05 still has an active roster row outside Audi.';
  end if;

  select * into v_pay
    from pitboss.franchise_cap_payroll(v_league, v_cadillac, 'T1', '2');
  if v_pay.active_total <> 10000000 then
    raise exception 'Expected Cadillac active payroll 10000000, found %', v_pay.active_total;
  end if;

  select * into v_pay
    from pitboss.franchise_cap_payroll(v_league, v_audi, 'T1', '2');
  if v_pay.active_total <> 5000000 then
    raise exception 'Expected Audi active payroll 5000000, found %', v_pay.active_total;
  end if;

  select * into v_pay
    from pitboss.franchise_cap_payroll(v_league, v_mercedes, 'T1', '2');
  if v_pay.active_total <> 0 then
    raise exception 'Expected Mercedes active payroll 0, found %', v_pay.active_total;
  end if;

  raise notice 'Signed Mortl and Crazyhab at Cadillac, and moved SV05 to Audi.';
end $$;

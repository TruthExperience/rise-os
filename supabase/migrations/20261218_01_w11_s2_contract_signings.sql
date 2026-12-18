-- ============================================================================
-- 2026-12-18  W11 season 2: confirmed contract signings
-- ============================================================================
-- Applies the six season 2 signings confirmed in the W11 contracts channel:
--
--   Julian Majer  -> Visa Cash App Racing Bulls (RBU)   (new)
--   Carsyn        -> Visa Cash App Racing Bulls (RBU)   (new)
--   Connor        -> Atlassian Williams (WIL)           (from Aston Martin)
--   Logiemond     -> Aston Martin Aramco (AMR)          (re-sign, same team)
--   Tom           -> McLaren (MCL)                      (from Cadillac)
--   SV05          -> Mercedes-AMG (MER)                 (from Red Bull)
--
-- Each deal is the standard W11 T1 contract: 1 season (season 2), priced at
-- the T1 DDV floor (contract_floor_pct = 1.00) on rolling_ddv(driver, 3), or
-- ddv_starting when the driver has no DDV row yet, with the
-- "W11 T1 standard" bonus template and no signing bonus.
--
-- The old season 2 rollover contracts are marked expired (not released), so
-- the former franchise carries no dead cap for a pre-season signing change.
-- The active roster row is moved to the new franchise, and a same-team
-- signing (Logiemond) keeps its roster row and replaces its contract.
--
-- Season 2 has not started (no season 2 rounds in the calendar). The script
-- refuses to run if any target deal already has an active season 2 contract
-- at the target franchise, so a failed/partial run cannot be applied twice.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  cfg pitboss.league_financial_config;
  rec record;
  v_ddv numeric;
  v_salary numeric;
  v_active_roster record;
  v_dry jsonb;
  v_applied jsonb;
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

  for rec in
    select *
      from (values
        ('Julian Majer', 'c650f66f-da67-4e3b-87f3-a1eb78d6ffc7'::uuid,
         '97d5e30d-7716-404b-b307-ad3473c8a1a0'::uuid,
         'Visa Cash App Racing Bulls Formula One Team', 'Tier 1'),
        ('Carsyn', '88f8fa39-a1c4-4a7d-8e9f-2d59243f00cc'::uuid,
         '97d5e30d-7716-404b-b307-ad3473c8a1a0'::uuid,
         'Visa Cash App Racing Bulls Formula One Team', 'Tier 1'),
        ('Connor', '635bda2a-5e0d-4315-b31c-cc2dd7077215'::uuid,
         'f5b94ea1-0fb4-4178-9623-9d759ed07245'::uuid,
         'Atlassian Williams F1 Team', 'Tier 1'),
        ('Logiemond', '9563fd52-b94b-4e7f-b3d1-313486c7fc1d'::uuid,
         'ca7bd54a-be6f-4e07-bc56-5bc43706781c'::uuid,
         'Aston Martin Aramco F1 Team', 'academy'),
        ('Tom', '80608053-f81c-415c-b11f-eae56cb1f946'::uuid,
         '5e65cf7c-3110-4bd7-a24c-7ab74650e797'::uuid,
         'McLaren', 'Tier 1'),
        ('SV05', 'a6662475-e824-452c-a5c3-70f94a75acaf'::uuid,
         '824e82c5-2103-4773-b0d0-8faae59a8b67'::uuid,
         'Mercedes-AMG F1 Team', 'Tier 1')
      ) as t(label, driver_id, franchise_id, franchise_name, tier)
  loop
    if not exists (
      select 1 from rise_os.franchises f
       where f.id = rec.franchise_id and f.league_id = v_league
    ) then
      raise exception 'Franchise % not found in W11.', rec.franchise_name;
    end if;

    if not exists (
      select 1 from pitboss.drivers d where d.id = rec.driver_id
    ) then
      raise exception 'Driver % not found.', rec.label;
    end if;

    -- Refuse a second run of this migration: its contract event exists.
    -- (A same-team re-signing like Logiemond at AMR already has an active
    -- season 2 contract, so that state alone is not a reason to refuse.)
    if exists (
      select 1 from pitboss.driver_contracts c
       where c.driver_id = rec.driver_id
         and c.league_id = v_league
         and c.franchise_id = rec.franchise_id
         and c.status = 'active'
         and c.season_start = '2'
         and exists (
           select 1 from pitboss.contract_events e
            where e.contract_id = c.id
              and e.actor = 'admin:w11-s2-signings'
         )
    ) then
      raise exception 'Season 2 contract already created by this migration for % at %.',
        rec.label, rec.franchise_name;
    end if;

    -- Release any active roster row at another franchise.
    update pitboss.franchise_rosters
       set released_at = now(),
           released_reason = format('Season 2 signing with %s', rec.franchise_name)
     where driver_id = rec.driver_id
       and league_id = v_league
       and released_at is null
       and franchise_id <> rec.franchise_id;

    -- Keep an existing target row (Logiemond at AMR); otherwise add one.
    select * into v_active_roster
      from pitboss.franchise_rosters
     where driver_id = rec.driver_id
       and league_id = v_league
       and released_at is null
       and season = '2'
       and franchise_id = rec.franchise_id;

    if v_active_roster.id is null then
      insert into pitboss.franchise_rosters
        (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
      values
        (rec.driver_id, rec.franchise_id, v_league, 'T1', '2', rec.tier,
         'manual:w11-s2-signings', 'admin:w11-s2-signings');
    else
      update pitboss.franchise_rosters
         set tier = coalesce(tier, rec.tier)
       where id = v_active_roster.id;
    end if;

    -- End the previous season 2 contract without dead cap.
    update pitboss.driver_contracts
       set status = 'expired',
           released_at = now(),
           released_reason = format('Season 2 signing with %s', rec.franchise_name)
     where driver_id = rec.driver_id
       and league_id = v_league
       and status = 'active';

    -- Price at the T1 DDV floor on the current 3-round DDV basis.
    select coalesce(
             (select pitboss.rolling_ddv(rec.driver_id, v_league, 3)
                from pitboss.driver_ddv dd
               where dd.driver_id = rec.driver_id
                 and dd.league_id = v_league),
             cfg.ddv_starting)
      into v_ddv;
    v_salary := round(v_ddv * cfg.contract_floor_pct, 2);

    v_dry := pitboss.create_driver_contract(
      p_driver         => rec.driver_id,
      p_league         => v_league,
      p_franchise      => rec.franchise_id,
      p_division       => 'T1',
      p_season_start   => '2',
      p_seasons        => 1,
      p_value          => v_salary,
      p_contract_class => 'T1',
      p_tier           => null,
      p_signing_bonus  => 0,
      p_actor          => 'admin:w11-s2-signings',
      p_dry_run        => true,
      p_template       => 'W11 T1 standard'
    );

    if not coalesce((v_dry->>'ok')::boolean, false) then
      raise exception 'Dry run refused % (%): %',
        rec.label, rec.franchise_name, v_dry->'errors';
    end if;

    v_applied := pitboss.create_driver_contract(
      p_driver         => rec.driver_id,
      p_league         => v_league,
      p_franchise      => rec.franchise_id,
      p_division       => 'T1',
      p_season_start   => '2',
      p_seasons        => 1,
      p_value          => v_salary,
      p_contract_class => 'T1',
      p_tier           => null,
      p_signing_bonus  => 0,
      p_actor          => 'admin:w11-s2-signings',
      p_dry_run        => false,
      p_template       => 'W11 T1 standard'
    );

    if not coalesce((v_applied->>'ok')::boolean, false) then
      raise exception 'Contract refused % (%): %',
        rec.label, rec.franchise_name, v_applied->'errors';
    end if;
  end loop;
end $$;

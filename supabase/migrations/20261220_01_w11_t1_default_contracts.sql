-- ============================================================================
-- 2026-12-20  W11 T1: default contracts for the 8 lineup drivers with none
-- ============================================================================
-- The published Season 2 full-time lineup has 8 drivers with no active W11
-- contract: Kobe (McLaren), Thomas (Audi), Sigurberg and Altin (Red Bull),
-- David and Ak47 (Mercedes), and Elli and Dvin (Alpine). No terms are
-- recorded for them in the database, so each gets the standard W11 T1 deal:
--
--   - 1 season (season 2 only)
--   - priced at the T1 DDV floor on rolling_ddv(driver, 3), or ddv_starting
--     when the driver has no DDV row yet
--   - 'W11 T1 standard' bonus template
--   - no signing bonus
--
-- The active roster rows and T1 division seats added by 20261219_15 stay in
-- place; this migration only creates and verifies the contracts.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  cfg pitboss.league_financial_config;
  rec record;
  v_ddv numeric;
  v_salary numeric;
  v_dry jsonb;
  v_applied jsonb;
  v_contract_id uuid;
  v_created integer := 0;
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
    select 1 from pitboss.contract_templates
     where league_id = v_league
       and division = 'T1'
       and name = 'W11 T1 standard'
  ) then
    raise exception 'W11 T1 standard bonus template is missing.';
  end if;

  for rec in
    select *
      from (values
        ('thfc_kobe18',     '3dee031d-1c8c-4c95-9581-63c3c844542d'::uuid, '5e65cf7c-3110-4bd7-a24c-7ab74650e797'::uuid, 'McLaren'),
        ('thomas062876',    'e1b51b23-5712-42fb-b927-2eb850df526b'::uuid, '10a65c6a-0ed2-486a-aae1-23d56ebdd683'::uuid, 'Audi Revolut F1 Team'),
        ('sigurberg32_84208','4df5640d-b3c3-4407-8dea-283c19a8fa1e'::uuid, 'e779dcfb-0914-4115-9003-0b7a3efc4adc'::uuid, 'Oracle Red Bull Racing'),
        ('altin_f1',        '630868f7-bbc5-4736-a8e6-7c63e4162df1'::uuid, 'e779dcfb-0914-4115-9003-0b7a3efc4adc'::uuid, 'Oracle Red Bull Racing'),
        ('mrfodboldcool',   'e78fcdb6-fed8-4321-b2ff-1f8bd2c049b4'::uuid, '824e82c5-2103-4773-b0d0-8faae59a8b67'::uuid, 'Mercedes-AMG F1 Team'),
        ('ak47_enjoyer67',  '047d0bcf-bcf4-44a6-b931-bb2d3b402bb9'::uuid, '824e82c5-2103-4773-b0d0-8faae59a8b67'::uuid, 'Mercedes-AMG F1 Team'),
        ('elli05760',       '41e38024-92f6-4ca6-ac21-49fa05751398'::uuid, '437781a8-feaf-4029-af81-551760e8eb38'::uuid, 'Alpine'),
        ('mydvine',         'c31cf30e-588e-4675-a768-0dfd01809fbd'::uuid, '437781a8-feaf-4029-af81-551760e8eb38'::uuid, 'Alpine')
      ) as t(discord_username, driver_id, franchise_id, franchise_name)
  loop
    if not exists (
      select 1 from pitboss.drivers
       where id = rec.driver_id and discord_username = rec.discord_username
    ) then
      raise exception 'Driver % not found.', rec.discord_username;
    end if;

    if exists (
      select 1 from pitboss.driver_contracts
       where driver_id = rec.driver_id
         and league_id = v_league
         and status = 'active'
    ) then
      raise exception '% already has an active W11 contract.', rec.discord_username;
    end if;

    if not exists (
      select 1 from pitboss.franchise_rosters
       where driver_id = rec.driver_id
         and league_id = v_league
         and franchise_id = rec.franchise_id
         and released_at is null
    ) then
      raise exception '% has no active roster row at %.', rec.discord_username, rec.franchise_name;
    end if;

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
      p_actor          => 'admin:w11-s2-default-contracts',
      p_dry_run        => true,
      p_template       => 'W11 T1 standard'
    );

    if not coalesce((v_dry->>'ok')::boolean, false) then
      raise exception 'Dry run refused % (%): %',
        rec.discord_username, rec.franchise_name, v_dry->'errors';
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
      p_actor          => 'admin:w11-s2-default-contracts',
      p_dry_run        => false,
      p_template       => 'W11 T1 standard'
    );

    if not coalesce((v_applied->>'ok')::boolean, false) then
      raise exception 'Contract refused % (%): %',
        rec.discord_username, rec.franchise_name, v_applied->'errors';
    end if;

    v_contract_id := (v_applied->>'contract_id')::uuid;
    if not exists (
      select 1 from pitboss.driver_contracts c
       where c.id = v_contract_id
         and c.driver_id = rec.driver_id
         and c.league_id = v_league
         and c.franchise_id = rec.franchise_id
         and c.status = 'active'
         and c.season_start = '2'
         and c.season_end = '2'
         and c.contract_value = v_salary
         and c.signing_bonus = 0
    ) then
      raise exception 'Created contract did not match the expected terms for %.', rec.discord_username;
    end if;

    v_created := v_created + 1;
  end loop;

  if v_created <> 8 then
    raise exception 'Expected 8 default contracts, created %.', v_created;
  end if;

  if (select count(*) from pitboss.driver_contracts
       where league_id = v_league and status = 'active') <> 23 then
    raise exception 'Expected 23 active W11 contracts (22 full-time + 1 reserve).';
  end if;

  raise notice 'Created % standard W11 T1 contracts.', v_created;
end $$;

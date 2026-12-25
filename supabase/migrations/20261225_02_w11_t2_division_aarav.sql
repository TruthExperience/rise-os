-- ============================================================================
-- 2026-12-25  W11 T2 = Division 2 (second F1 26 tier for Thursday Pitlane)
-- ============================================================================
-- W11 already has its T2 division in Discord: the role "Division 2"
-- (1585334135889854525), held by T2 drivers. The bot's division table only
-- had T1 and F2, so Aarav's T2 contract and roster row sat in T1.
--
-- This migration:
--   1. allows division 'T2' on contracts and wallets
--   2. adds the T2 ("Division 2") division row: F1 series label (F1 26
--      teams), roster scope 'T2', Discord role 1585334135889854525
--   3. adds a T2 finance config copied from T1 (same DDV and cap numbers),
--      dated before T1/F2 so league-wide config lookups still pick T1
--   4. merges the duplicate Aarav driver profile (the role sync created a
--      profile with his Discord ID after the contract migration), then moves
--      the contract and roster row to T2
--
-- No check-in channel or category is set for T2: link the Discord check-in
-- channel with /division link once its id is known.
-- ============================================================================

begin;

alter table pitboss.driver_contracts drop constraint if exists driver_contracts_division_check;
alter table pitboss.driver_contracts add constraint driver_contracts_division_check
  check (division = any (array['F1','F1_25','F1_26','F2_24','F2_25','F2_26','T1','T2']));

alter table pitboss.franchise_wallets drop constraint if exists franchise_wallets_division_check;
alter table pitboss.franchise_wallets add constraint franchise_wallets_division_check
  check (division = any (array['F1','F1_25','F1_26','F2_24','F2_25','F2_26','T1','T2']));

insert into rise_os.league_divisions
  (league_id, division_code, division_name, series_label, tier_order, roster_division, discord_checkin_role_id)
values
  ('a3758f45-0cc1-4110-9e5f-49b3cceb7307', 'T2', 'Division 2', 'F1', 2, 'T2', '1585334135889854525')
on conflict (league_id, division_code) do update
set division_name = excluded.division_name,
    series_label = excluded.series_label,
    tier_order = excluded.tier_order,
    roster_division = excluded.roster_division,
    discord_checkin_role_id = coalesce(rise_os.league_divisions.discord_checkin_role_id, excluded.discord_checkin_role_id);

insert into pitboss.league_financial_config
select (jsonb_populate_record(null::pitboss.league_financial_config,
  to_jsonb(t1) || jsonb_build_object(
    'id', gen_random_uuid(),
    'division', 'T2',
    'effective_date', to_jsonb(t1.effective_date - 2),
    'source_document', 'W11 T2 (Division 2) mirrors T1 until separate T2 finance rules exist',
    'created_at', now(),
    'updated_at', now()))).*
from pitboss.league_financial_config t1
where t1.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
  and t1.division = 'T1'
  and not exists (
    select 1 from pitboss.league_financial_config x
     where x.league_id = t1.league_id
       and x.division = 'T2'
  );

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_old_driver constant uuid := 'e7c7d62c-8843-4fcc-bab1-1aeb535220d1';
  v_driver constant uuid := '3b9d4fa0-75df-4879-929d-179861017cce';
  v_contract constant uuid := 'fb35bcc3-1bea-4936-9b3e-98d1a17d3a58';
  v_roster constant uuid := '6298b350-6c8b-4e02-984b-b268afb6801a';
  v_haas constant uuid := '0791f315-2f4f-44c3-a7bd-e59d47af4044';
  v_role constant text := '1585334135889854525';
  v_actor constant text := 'admin:w11-t2-division';
  v_t1_ddv numeric;
  v_t1_soft numeric;
  v_t1_apron numeric;
  v_t1_date date;
  v_balance numeric;
  v_tx integer;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_driver
       and discord_id = '1188376699684003850'
       and lower(discord_username) = 'aaravsinghchahal123'
  ) then
    raise exception 'Aarav synced driver profile not found.';
  end if;

  if not exists (
    select 1 from pitboss.drivers
     where id = v_old_driver
       and discord_id is null
       and lower(discord_username) = 'aaravsinghchahal123'
  ) then
    raise exception 'Aarav original (no Discord ID) profile not found.';
  end if;

  if not exists (
    select 1 from pitboss.driver_leagues
     where driver_id = v_driver
       and league_id = v_league
  ) then
    raise exception 'Aarav synced W11 membership row not found.';
  end if;

  select ddv_starting, soft_cap, hard_apron, effective_date
    into v_t1_ddv, v_t1_soft, v_t1_apron, v_t1_date
    from pitboss.league_financial_config
   where league_id = v_league and division = 'T1';

  select balance into v_balance
    from pitboss.franchise_wallets
   where franchise_id = v_haas and league_id = v_league and season = '2';

  -- Move everything the contract migration wrote onto the synced profile.
  update pitboss.franchise_rosters set driver_id = v_driver where driver_id = v_old_driver;
  update pitboss.driver_contracts set driver_id = v_driver where driver_id = v_old_driver;
  update pitboss.contract_events set driver_id = v_driver where driver_id = v_old_driver;
  update pitboss.driver_ddv set driver_id = v_driver where driver_id = v_old_driver;
  delete from pitboss.driver_leagues where driver_id = v_old_driver;
  delete from pitboss.drivers where id = v_old_driver;

  -- Put the T2 contract and roster row in division T2.
  update pitboss.driver_contracts
     set division = 'T2'
   where id = v_contract;

  update pitboss.franchise_rosters
     set division = 'T2'
   where id = v_roster;

  perform pitboss.log_contract_event(
    v_contract, v_league, v_driver, 'edited', v_actor,
    jsonb_build_object(
      'reason', 'Move T2 contract to W11 T2 division (Division 2)',
      'before', jsonb_build_object('division', 'T1'),
      'after', jsonb_build_object('division', 'T2')
    )
  );

  -- Verification.
  if not exists (
    select 1 from rise_os.league_divisions
     where league_id = v_league
       and division_code = 'T2'
       and division_name = 'Division 2'
       and series_label = 'F1'
       and roster_division = 'T2'
       and discord_checkin_role_id = v_role
  ) then
    raise exception 'W11 T2 division row verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.league_financial_config
     where league_id = v_league
       and division = 'T2'
       and ddv_starting = v_t1_ddv
       and soft_cap = v_t1_soft
       and hard_apron = v_t1_apron
       and effective_date < v_t1_date
  ) then
    raise exception 'W11 T2 finance config verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.drivers
     where id = v_driver
       and discord_id = '1188376699684003850'
  ) or (select count(*) from pitboss.drivers where lower(discord_username) = 'aaravsinghchahal123') <> 1 then
    raise exception 'Aarav driver profile merge verification failed.';
  end if;

  if exists (select 1 from pitboss.drivers where id = v_old_driver) then
    raise exception 'Aarav old duplicate driver row still exists.';
  end if;

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract
       and c.driver_id = v_driver
       and c.league_id = v_league
       and c.franchise_id = v_haas
       and c.division = 'T2'
       and c.contract_class = 'T2'
       and c.tier = 'T2'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = 5000000
       and c.signing_bonus = 0
       and c.ddv_at_signing = 5000000
       and c.contract_floor = 5000000
       and c.contract_ceiling = 5500000
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'race_top5') = 25000
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'wdc_top4') = 75000
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'wcc_top5') = 50000
       and jsonb_array_length(coalesce(c.performance_bonuses, '[]'::jsonb)) = 3
  ) then
    raise exception 'Aarav T2 contract verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract
       and e.driver_id = v_driver
       and e.event_type = 'created'
       and e.actor = 'admin:w11-haas-t2-contract'
  ) or not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract
       and e.driver_id = v_driver
       and e.event_type = 'edited'
       and e.actor = v_actor
  ) then
    raise exception 'Aarav contract events verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.franchise_rosters r
     where r.id = v_roster
       and r.driver_id = v_driver
       and r.franchise_id = v_haas
       and r.league_id = v_league
       and r.season = '2'
       and r.division = 'T2'
       and r.tier = 'T2'
       and r.released_at is null
  ) then
    raise exception 'Aarav Haas T2 roster row verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.driver_ddv
     where driver_id = v_driver
       and league_id = v_league
       and current_ddv = v_t1_ddv
       and tier_at_calc = 'T2'
  ) then
    raise exception 'Aarav W11 DDV row verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.driver_leagues
     where driver_id = v_driver
       and league_id = v_league
       and is_driver
       and discord_roles::text ilike '%1585334135889854525%'
  ) then
    raise exception 'Aarav W11 driver membership verification failed.';
  end if;

  if (select balance from pitboss.franchise_wallets
       where franchise_id = v_haas and league_id = v_league and season = '2')
     is distinct from v_balance then
    raise exception 'Haas wallet balance changed unexpectedly.';
  end if;

  select count(*) into v_tx
    from pitboss.wallet_transactions
   where related_id = v_contract
     and related_type = 'contract';
  if v_tx <> 0 then
    raise exception 'Expected no wallet transactions for Aarav, found %.', v_tx;
  end if;

  raise notice 'W11 T2 Division 2 ready; Aarav contract and roster moved to T2.';
end $$;

commit;

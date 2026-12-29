-- ============================================================================
-- 2026-12-29  W11 T2: Theo (fooliganpro) Aston Martin contract conditions
-- ============================================================================
-- Contract update posted in Discord (#t2-contract-signing):
--   Tier 2 driver: <@1249103875642757241> (fooliganpro / Theo)
--   Team: Aston Martin
--   Contract: 1 season
--   Conditions:
--     - Must be top 10 in the championship
--     - Must score points in half the races
--     - Must score 15 or more points
--
-- Theo already has an active W11 T2 contract with Aston Martin (1 season,
-- 5,000,000). This replaces its conditions with the confirmed update.
-- Salary, term, division and classification do not change. The edit is made
-- through pitboss.edit_driver_contract, which logs an 'edited' event with
-- the before and after clauses.
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_franchise constant uuid := 'ca7bd54a-be6f-4e07-bc56-5bc43706781c';
  v_driver constant uuid := '63a8fdfe-9097-40ad-8ca9-a1bb464075f8';
  v_contract constant uuid := 'f8f8c717-919a-47ee-ada0-c1f265eeedb1';
  v_actor constant text := 'admin:w11-theo-t2-aston-conditions';
  v_reason constant text := 'Record confirmed contract update: T2 Aston Martin, 1 season conditions';
  v_old_clause constant text := E'1 season\nConditions:\n• Must complete 2 races in the season\n• Must score points in 1 of the 2 races';
  v_new_clause constant text := E'Tier 2 driver: Aston Martin\n1 season\nConditions:\n• Must be top 10 in the championship\n• Must score points in half the races\n• Must score 15 or more points';
  v_row pitboss.driver_contracts;
  v_dry jsonb;
  v_applied jsonb;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_driver
       and discord_id = '1249103875642757241'
       and lower(discord_username) = 'fooliganpro'
  ) then
    raise exception 'fooliganpro driver row not found.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_franchise and league_id = v_league
       and name = 'Aston Martin Aramco F1 Team'
  ) then
    raise exception 'Aston Martin franchise not found in W11.';
  end if;

  select * into v_row
    from pitboss.driver_contracts
   where id = v_contract
     and driver_id = v_driver
     and league_id = v_league
     and franchise_id = v_franchise
     and status = 'active'
   for update;

  if v_row.id is null then
    raise exception 'Theo active Aston Martin contract not found.';
  end if;

  if v_row.division <> 'T2'
     or v_row.contract_class <> 'T2'
     or v_row.tier <> 'T2'
     or v_row.season_start <> '2'
     or v_row.season_end <> '2'
     or v_row.contract_value <> 5000000
     or v_row.signing_bonus <> 0
     or v_row.special_conditions is distinct from v_old_clause then
    raise exception 'Theo contract is not in the expected state; refusing to edit.';
  end if;

  v_dry := pitboss.edit_driver_contract(
    p_contract           => v_contract,
    p_actor              => v_actor,
    p_reason             => v_reason,
    p_special_conditions => v_new_clause,
    p_dry_run            => true
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Theo conditions edit: %', v_dry->'errors';
  end if;

  v_applied := pitboss.edit_driver_contract(
    p_contract           => v_contract,
    p_actor              => v_actor,
    p_reason             => v_reason,
    p_special_conditions => v_new_clause,
    p_dry_run            => false
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Theo conditions edit failed: %', v_applied->'errors';
  end if;

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract
       and c.driver_id = v_driver
       and c.league_id = v_league
       and c.franchise_id = v_franchise
       and c.division = 'T2'
       and c.contract_class = 'T2'
       and c.tier = 'T2'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '2'
       and c.contract_value = 5000000
       and c.base_salary_per_season = jsonb_build_object('2', 5000000)
       and c.signing_bonus = 0
       and c.special_conditions = v_new_clause
  ) then
    raise exception 'Theo contract conditions verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract
       and e.driver_id = v_driver
       and e.league_id = v_league
       and e.event_type = 'edited'
       and e.actor = v_actor
       and e.detail->>'reason' = v_reason
       and e.detail->'before'->>'conditions' = v_old_clause
       and e.detail->'after'->>'conditions' = v_new_clause
  ) then
    raise exception 'Theo contract edit event missing.';
  end if;

  raise notice 'Updated Theo (fooliganpro) T2 Aston Martin contract conditions.';
end $$;

commit;

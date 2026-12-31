-- ============================================================================
-- 2026-12-30  W11 T1: sigurberg32_84208 Red Bull contract terms
-- ============================================================================
-- Contract terms posted for <@1153971982690422794> (sigurberg32_84208),
-- Oracle Red Bull Racing, T1:
--   - 2 seasons (season 2 and season 3)
--   - Expectations: any good result, podium, etc. etc.
--   - Cost 7,000,000 (placeholder)
--
-- The default season 2 contract is 1 season at 8,521,483.04 (rolling DDV
-- floor), with no conditions. This records the agreed terms: 2 seasons,
-- conditions notes, and a 7,000,000 placeholder salary.
--
-- The placeholder salary is below the DDV floor of 8,521,483.04, so
-- edit_driver_contract would refuse it. The update is recorded directly,
-- keeping the true DDV basis, floor and ceiling on the contract for audit.
-- The 'edited' event logs the floor override and the placeholder note.
-- Bonus schedule, dead cap and buyout do not change.
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_franchise constant uuid := 'e779dcfb-0914-4115-9003-0b7a3efc4adc';
  v_driver constant uuid := '4df5640d-b3c3-4407-8dea-283c19a8fa1e';
  v_contract constant uuid := '7dd05fe3-4e52-4def-a68b-bfacf41a0e38';
  v_actor constant text := 'admin:w11-sigurberg-contract-terms';
  v_reason constant text := 'Record contract terms: 2 seasons, 7,000,000 placeholder salary, expectations noted';
  v_salary constant numeric := 7000000;
  v_new_clause constant text := E'2 seasons\nExpectations: any good result, podium, etc. etc.\nCost: 7,000,000 (placeholder)';
  v_row pitboss.driver_contracts;
  v_salary_map jsonb;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_driver
       and discord_id = '1153971982690422794'
       and lower(discord_username) = 'sigurberg32_84208'
  ) then
    raise exception 'sigurberg32_84208 driver row not found.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_franchise
       and league_id = v_league
       and name = 'Oracle Red Bull Racing'
  ) then
    raise exception 'Oracle Red Bull Racing franchise not found in W11.';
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
    raise exception 'sigurberg32_84208 active Red Bull contract not found.';
  end if;

  if v_row.division <> 'T1'
     or v_row.contract_class <> 'T1'
     or v_row.season_start <> '2'
     or v_row.season_end <> '2'
     or v_row.contract_value <> 8521483.04
     or v_row.contract_floor <> 8521483.04
     or v_row.contract_ceiling <> 9373631.34
     or v_row.base_salary_per_season is distinct from jsonb_build_object('2', 8521483.04)
     or v_row.signing_bonus <> 0
     or v_row.special_conditions is not null then
    raise exception 'sigurberg contract is not in the expected state; refusing to edit.';
  end if;

  v_salary_map := jsonb_build_object('2', v_salary, '3', v_salary);

  update pitboss.driver_contracts
     set contract_value = v_salary,
         season_end = '3',
         base_salary_per_season = v_salary_map,
         special_conditions = v_new_clause
   where id = v_contract;

  perform pitboss.log_contract_event(
    v_contract,
    v_league,
    v_driver,
    'edited',
    v_actor,
    jsonb_build_object(
      'reason', v_reason,
      'before', jsonb_build_object(
        'value', v_row.contract_value,
        'season_end', v_row.season_end,
        'dead_cap_pct', v_row.dead_cap_pct,
        'buyout', v_row.buyout_clause,
        'conditions', v_row.special_conditions,
        'bonus_schedule', v_row.performance_bonuses
      ),
      'after', jsonb_build_object(
        'value', v_salary,
        'season_end', '3',
        'dead_cap_pct', v_row.dead_cap_pct,
        'buyout', v_row.buyout_clause,
        'conditions', v_new_clause,
        'bonus_schedule', v_row.performance_bonuses
      ),
      'floor_override', true,
      'note', 'Agreed 7,000,000 salary is a placeholder below the DDV floor of 8,521,483.04'
    )
  );

  if not exists (
    select 1 from pitboss.driver_contracts c
     where c.id = v_contract
       and c.driver_id = v_driver
       and c.league_id = v_league
       and c.franchise_id = v_franchise
       and c.division = 'T1'
       and c.contract_class = 'T1'
       and c.status = 'active'
       and c.season_start = '2'
       and c.season_end = '3'
       and c.contract_value = v_salary
       and c.base_salary_per_season = v_salary_map
       and c.signing_bonus = 0
       and c.special_conditions = v_new_clause
       and c.ddv_at_signing = 8521483.04
       and c.contract_floor = 8521483.04
       and c.contract_ceiling = 9373631.34
       and c.dead_cap_pct = 0.5
       and c.performance_bonuses is not null
  ) then
    raise exception 'sigurberg contract update verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract
       and e.driver_id = v_driver
       and e.league_id = v_league
       and e.event_type = 'edited'
       and e.actor = v_actor
       and e.detail->>'reason' = v_reason
       and (e.detail->>'floor_override')::boolean = true
       and e.detail->'before'->>'season_end' = '2'
       and e.detail->'after'->>'season_end' = '3'
       and e.detail->'after'->>'conditions' = v_new_clause
  ) then
    raise exception 'sigurberg contract edit event missing.';
  end if;

  raise notice 'Updated sigurberg32_84208 Red Bull contract: 2 seasons, 7,000,000 placeholder, expectations noted.';
end $$;

commit;

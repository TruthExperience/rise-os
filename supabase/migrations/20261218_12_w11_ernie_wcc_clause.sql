-- ============================================================================
-- 2026-12-18  W11: add last clause to Ernie Hayward's Haas contract
-- ============================================================================
-- Adds the agreed clause: 50,000 for a top 5 WCC standings finish.
-- Uses the existing wcc_top5 bonus key (paid by post_season_bonuses for a
-- constructor finishing P1-P5 in its division) and records the clause text.
-- Ernie's other agreed clauses stay on the contract:
--   race_top5 = 25,000, wdc_top4 = 75,000.
-- ============================================================================

do $$
declare
  v_contract constant uuid := 'f5ed57c7-853d-4340-a9e3-790c3b5ccf5e'; -- Ernie at Haas
  v_schedule constant jsonb := '[
    {"key": "race_top5", "amount": 25000},
    {"key": "wdc_top4", "amount": 75000, "group": "wdc"},
    {"key": "wcc_top5", "amount": 50000, "group": "wcc"}
  ]'::jsonb;
  v_clauses constant text := 'Performance clauses: 25,000 for top 5 finishes; 75,000 for P4 or higher in the WDC; 50,000 for top 5 WCC standings';
  v_dry jsonb;
  v_applied jsonb;
  v_saved jsonb;
  v_saved_clauses text;
begin
  v_dry := pitboss.edit_driver_contract(
    p_contract => v_contract,
    p_actor => 'admin:w11-s2-signings',
    p_reason => 'Add WCC top-5 performance clause to Ernie Hayward contract',
    p_special_conditions => v_clauses,
    p_bonus_schedule => v_schedule,
    p_dry_run => true
  );
  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Ernie WCC clause: %', v_dry->'errors';
  end if;

  v_applied := pitboss.edit_driver_contract(
    p_contract => v_contract,
    p_actor => 'admin:w11-s2-signings',
    p_reason => 'Add WCC top-5 performance clause to Ernie Hayward contract',
    p_special_conditions => v_clauses,
    p_bonus_schedule => v_schedule,
    p_dry_run => false
  );
  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Ernie WCC clause edit failed: %', v_applied->'errors';
  end if;

  select performance_bonuses, special_conditions
    into v_saved, v_saved_clauses
    from pitboss.driver_contracts
   where id = v_contract;

  if pitboss.contract_bonus_amount(v_saved, 'race_top5') <> 25000
     or pitboss.contract_bonus_amount(v_saved, 'wdc_top4') <> 75000
     or pitboss.contract_bonus_amount(v_saved, 'wcc_top5') <> 50000 then
    raise exception 'Ernie saved bonus schedule is wrong: %', v_saved;
  end if;

  if v_saved_clauses <> v_clauses then
    raise exception 'Ernie saved clause text is wrong: %', v_saved_clauses;
  end if;
end $$;

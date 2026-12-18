-- ============================================================================
-- 2026-12-18  W11: clarify Ernie Hayward's repeatable top-5 clause
-- ============================================================================
-- Clarifies that the 25,000 race_top5 bonus is paid per top-5 race finish
-- throughout the season. The post_round_earnings function already pays it
-- every round (unique only on contract_id + round_id + kind), so this edit
-- only updates the written clause and keeps the saved bonus schedule.
-- ============================================================================

do $$
declare
  v_contract constant uuid := 'f5ed57c7-853d-4340-a9e3-790c3b5ccf5e'; -- Ernie at Haas
  v_clauses constant text := 'Performance clauses: 25,000 per top 5 finish (repeatable each round); 75,000 for P4 or higher in the WDC; 50,000 for top 5 WCC standings';
  v_dry jsonb;
  v_applied jsonb;
  v_saved text;
begin
  v_dry := pitboss.edit_driver_contract(
    p_contract => v_contract,
    p_actor => 'admin:w11-s2-signings',
    p_reason => 'Clarify top-5 finish bonus is paid per finish during the season',
    p_special_conditions => v_clauses,
    p_dry_run => true
  );
  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Ernie clause clarification: %', v_dry->'errors';
  end if;

  v_applied := pitboss.edit_driver_contract(
    p_contract => v_contract,
    p_actor => 'admin:w11-s2-signings',
    p_reason => 'Clarify top-5 finish bonus is paid per finish during the season',
    p_special_conditions => v_clauses,
    p_dry_run => false
  );
  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Ernie clause clarification failed: %', v_applied->'errors';
  end if;

  select special_conditions into v_saved
    from pitboss.driver_contracts
   where id = v_contract;
  if v_saved <> v_clauses then
    raise exception 'Ernie saved clause text is wrong: %', v_saved;
  end if;
end $$;

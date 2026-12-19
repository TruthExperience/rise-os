-- ============================================================================
-- 2026-12-19  W11 season 2: Cadillac pole bonus values corrected
-- ============================================================================
-- The agreed pole bonuses are 3,500 for Mortl and 2,500 for Crazyhab.
-- Migration 04 set both to the 25% bonus ceiling (1,250,000) as a stopgap.
-- This migration records the agreed values. Salaries, terms and signings do
-- not change.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_cadillac constant uuid := '32a42f8d-b092-42ae-a24f-3e3de6efd44b';
  v_reason constant text := 'Pole bonus corrected to the agreed value';
  rec record;
  c record;
  v_schedule jsonb;
  v_dry jsonb;
  v_applied jsonb;
  v_pay record;
begin
  for rec in
    select * from (values
      ('lummelreiter', '844f60db-a4f1-42e4-9a47-efe4ec45674e'::uuid, 3500::numeric),
      ('crazyhab23_95229', 'bd8c8b71-86f8-49b1-a75b-d28e0b8e64e0'::uuid, 2500::numeric)
    ) as t(username, driver_id, pole_bonus)
  loop
    select * into c
      from pitboss.driver_contracts
     where driver_id = rec.driver_id
       and league_id = v_league
       and franchise_id = v_cadillac
       and division = 'T1'
       and contract_class = 'T1'
       and status = 'active'
       and season_start = '2'
       and season_end = '2';
    if c.id is null then
      raise exception '% active Cadillac contract not found.', rec.username;
    end if;

    if c.contract_value <> 5000000
       or c.signing_bonus <> 0
       or pitboss.contract_bonus_amount(c.performance_bonuses, 'pole') <> 1250000 then
      raise exception '% Cadillac contract is not in the expected state.', rec.username;
    end if;

    v_schedule := jsonb_build_array(
      jsonb_build_object('key', 'pole', 'amount', rec.pole_bonus)
    );

    v_dry := pitboss.edit_driver_contract(
      p_contract       => c.id,
      p_actor          => 'admin:w11-s2-signings',
      p_reason         => v_reason,
      p_dry_run        => true,
      p_bonus_schedule => v_schedule
    );
    if not coalesce((v_dry->>'ok')::boolean, false) then
      raise exception 'Dry run failed for %: %', rec.username, v_dry->'errors';
    end if;
    if (v_dry->'flags') ? 'bonus_schedule_exceeds_25pct_ceiling' then
      raise exception 'Dry run flags % above the bonus ceiling.', rec.username;
    end if;

    v_applied := pitboss.edit_driver_contract(
      p_contract       => c.id,
      p_actor          => 'admin:w11-s2-signings',
      p_reason         => v_reason,
      p_dry_run        => false,
      p_bonus_schedule => v_schedule
    );
    if not coalesce((v_applied->>'ok')::boolean, false) then
      raise exception 'Edit failed for %: %', rec.username, v_applied->'errors';
    end if;

    if not exists (
      select 1 from pitboss.driver_contracts dc
       where dc.id = c.id
         and dc.status = 'active'
         and dc.franchise_id = v_cadillac
         and dc.contract_value = 5000000
         and dc.signing_bonus = 0
         and pitboss.contract_bonus_amount(dc.performance_bonuses, 'pole') = rec.pole_bonus
         and (select coalesce(sum(a.amount), 0)
                from pitboss.contract_bonus_schedule(dc.performance_bonuses) a)
             = rec.pole_bonus
    ) then
      raise exception '% Cadillac contract bonus verification failed.', rec.username;
    end if;

    if not exists (
      select 1 from pitboss.contract_events e
       where e.contract_id = c.id
         and e.event_type = 'edited'
         and e.actor = 'admin:w11-s2-signings'
         and e.detail->>'reason' = v_reason
         and e.detail->'after'->'bonus_schedule'->0->>'key' = 'pole'
         and (e.detail->'after'->'bonus_schedule'->0->>'amount')::numeric = rec.pole_bonus
    ) then
      raise exception '% contract edit event missing.', rec.username;
    end if;
  end loop;

  select * into v_pay
    from pitboss.franchise_cap_payroll(v_league, v_cadillac, 'T1', '2');
  if v_pay.active_total <> 10000000 then
    raise exception 'Expected Cadillac active payroll 10000000, found %', v_pay.active_total;
  end if;

  raise notice 'Cadillac pole bonuses set to 3,500 (Mortl) and 2,500 (Crazyhab).';
end $$;

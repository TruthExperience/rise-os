-- ============================================================================
-- 2026-12-19  W11 season 2: Cadillac pole bonuses set to the bonus ceiling
-- ============================================================================
-- Mortl and Crazyhab signed with Cadillac with pole bonuses of 3,000,000 and
-- 2,500,000. Both are above the 25% bonus ceiling for a 5,000,000 base
-- (1,250,000 per season, pitboss.contract_bonus_ceiling).
--
-- This migration sets each pole bonus to the ceiling, so the contract record
-- matches the maximum the bonus rule can pay. Salaries and conditions do not
-- change.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_cadillac constant uuid := '32a42f8d-b092-42ae-a24f-3e3de6efd44b';
  v_reason constant text := 'Pole bonus set to the 25% bonus ceiling (1,250,000)';
  rec record;
  c record;
  v_ceiling numeric;
  v_schedule jsonb;
  v_dry jsonb;
  v_applied jsonb;
  v_pay record;
begin
  for rec in
    select * from (values
      ('lummelreiter', '844f60db-a4f1-42e4-9a47-efe4ec45674e'::uuid),
      ('crazyhab23_95229', 'bd8c8b71-86f8-49b1-a75b-d28e0b8e64e0'::uuid)
    ) as t(username, driver_id)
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

    if c.contract_value <> 5000000 or c.signing_bonus <> 0 then
      raise exception '% Cadillac contract is not in the expected state.', rec.username;
    end if;

    v_ceiling := pitboss.contract_bonus_ceiling(c.id, '2');
    if v_ceiling is null or v_ceiling <= 0 then
      raise exception '% bonus ceiling is missing.', rec.username;
    end if;

    v_schedule := jsonb_build_array(
      jsonb_build_object('key', 'pole', 'amount', v_ceiling)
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
      raise exception 'Dry run still flags % above the bonus ceiling.', rec.username;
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
         and pitboss.contract_bonus_amount(dc.performance_bonuses, 'pole') = v_ceiling
         and (select coalesce(sum(a.amount), 0)
                from pitboss.contract_bonus_schedule(dc.performance_bonuses) a)
             = v_ceiling
         and (select coalesce(sum(a.amount), 0)
                from pitboss.contract_bonus_schedule(dc.performance_bonuses) a)
             <= pitboss.contract_bonus_ceiling(dc.id, '2')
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
         and (e.detail->'after'->'bonus_schedule'->0->>'amount')::numeric = v_ceiling
    ) then
      raise exception '% contract edit event missing.', rec.username;
    end if;
  end loop;

  select * into v_pay
    from pitboss.franchise_cap_payroll(v_league, v_cadillac, 'T1', '2');
  if v_pay.active_total <> 10000000 then
    raise exception 'Expected Cadillac active payroll 10000000, found %', v_pay.active_total;
  end if;

  raise notice 'Cadillac pole bonuses set to the 25 percent bonus ceiling.';
end $$;

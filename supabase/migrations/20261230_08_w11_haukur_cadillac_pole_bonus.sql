-- ============================================================================
-- 2026-12-30  W11 T1: Haukur (haukur4389) Cadillac pole bonus
-- ============================================================================
-- Signing post: <@1184481218255917098> (haukur4389) signs with Cadillac for
-- one season.
--   Conditions: take part in 25% of races, points in 4 races,
--   2 Q2 appearances, work with team
--   Bonus: 2,500,000
--   Pole: 2,500
--
-- The active contract (acb764bc-9e81-44da-801f-75886b5d8e9a) already has the
-- agreed 1-season term, 5,000,000 salary, 2,500,000 signing bonus (debited
-- once from the Cadillac wallet) and the conditions. The 2,500 pole bonus is
-- missing, and the conditions text is filed without the standard layout.
--
-- This adds the 2,500 pole bonus and sets the standard conditions text
-- through pitboss.edit_driver_contract. Salary, term, signing bonus and the
-- wallet do not change.
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_franchise constant uuid := '32a42f8d-b092-42ae-a24f-3e3de6efd44b';
  v_driver constant uuid := 'e0993ff6-2da2-4c5b-ad08-89688881d3f6';
  v_contract constant uuid := 'acb764bc-9e81-44da-801f-75886b5d8e9a';
  v_actor constant text := 'admin:w11-haukur-cadillac-pole-bonus';
  v_reason constant text := 'Add agreed 2,500 pole bonus and standard conditions text';
  v_value constant numeric := 5000000;
  v_bonus constant numeric := 2500000;
  v_pole constant numeric := 2500;
  v_old_clause constant text := 'take part in 25% of races, points in 4 races,2 Q2 appearances, works with team';
  v_new_clause constant text := E'1 season\nConditions:\n• Take part in 25% of races\n• Points in 4 races\n• 2 Q2 appearances\n• Work with team';
  v_schedule constant jsonb := '[{"key": "pole", "amount": 2500}]'::jsonb;
  v_row pitboss.driver_contracts;
  v_wallet_id uuid;
  v_wallet_balance numeric;
  v_dry jsonb;
  v_applied jsonb;
  v_count integer;
  v_pay record;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_driver
       and discord_id = '1184481218255917098'
       and lower(discord_username) = 'haukur4389'
  ) then
    raise exception 'haukur4389 driver row not found.';
  end if;

  if not exists (
    select 1 from rise_os.franchises
     where id = v_franchise
       and league_id = v_league
       and name = 'Cadillac Formula 1 Team'
  ) then
    raise exception 'Cadillac Formula 1 Team franchise not found in W11.';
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
    raise exception 'Haukur active Cadillac contract not found.';
  end if;

  if v_row.division <> 'T1'
     or v_row.contract_class <> 'T1'
     or v_row.season_start <> '2'
     or v_row.season_end <> '2'
     or v_row.contract_value <> v_value
     or v_row.signing_bonus <> v_bonus
     or v_row.ddv_at_signing <> 4566007.70
     or v_row.contract_floor <> 4566007.70
     or v_row.contract_ceiling <> 5022608.47
     or v_row.base_salary_per_season is distinct from jsonb_build_object('2', v_value)
     or v_row.special_conditions is distinct from v_old_clause
     or v_row.performance_bonuses is not null then
    raise exception 'Haukur contract is not in the expected state; refusing to edit.';
  end if;

  if (
    select count(*)
      from pitboss.wallet_transactions
     where related_id = v_contract
       and related_type = 'contract'
       and transaction_type = 'contract_signing'
       and amount = -v_bonus
  ) <> 1 then
    raise exception 'Expected 1 signing bonus transaction for Haukur.';
  end if;

  select id, balance into v_wallet_id, v_wallet_balance
    from pitboss.franchise_wallets
   where franchise_id = v_franchise
     and league_id = v_league
     and division = 'T1'
     and season = '2'
   for update;

  if v_wallet_id is null then
    raise exception 'Cadillac T1 season 2 wallet not found.';
  end if;

  v_dry := pitboss.edit_driver_contract(
    p_contract           => v_contract,
    p_actor              => v_actor,
    p_reason             => v_reason,
    p_special_conditions => v_new_clause,
    p_bonus_schedule     => v_schedule,
    p_dry_run            => true
  );

  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Haukur pole bonus edit: %', v_dry->'errors';
  end if;
  if (v_dry->'flags') ? 'bonus_schedule_exceeds_25pct_ceiling' then
    raise exception 'Dry run flags the pole bonus above the 25 percent ceiling.';
  end if;

  v_applied := pitboss.edit_driver_contract(
    p_contract           => v_contract,
    p_actor              => v_actor,
    p_reason             => v_reason,
    p_special_conditions => v_new_clause,
    p_bonus_schedule     => v_schedule,
    p_dry_run            => false
  );

  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Haukur pole bonus edit failed: %', v_applied->'errors';
  end if;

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
       and c.season_end = '2'
       and c.contract_value = v_value
       and c.signing_bonus = v_bonus
       and c.base_salary_per_season = jsonb_build_object('2', v_value)
       and c.special_conditions = v_new_clause
       and c.performance_bonuses = v_schedule
       and pitboss.contract_bonus_amount(c.performance_bonuses, 'pole') = v_pole
       and (select coalesce(sum(a.amount), 0)
              from pitboss.contract_bonus_schedule(c.performance_bonuses) a)
           = v_pole
       and (select coalesce(sum(a.amount), 0)
              from pitboss.contract_bonus_schedule(c.performance_bonuses) a)
           <= pitboss.contract_bonus_ceiling(c.id, '2')
  ) then
    raise exception 'Haukur contract update verification failed.';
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
       and e.detail->'before'->>'bonus_schedule' is null
       and e.detail->'after'->>'conditions' = v_new_clause
       and e.detail->'after'->'bonus_schedule'->0->>'key' = 'pole'
       and (e.detail->'after'->'bonus_schedule'->0->>'amount')::numeric = v_pole
  ) then
    raise exception 'Haukur contract edit event missing.';
  end if;

  if (select balance from pitboss.franchise_wallets where id = v_wallet_id)
     is distinct from v_wallet_balance then
    raise exception 'Cadillac wallet balance changed unexpectedly.';
  end if;

  select count(*) into v_count
    from pitboss.wallet_transactions
   where related_id = v_contract
     and related_type = 'contract'
     and transaction_type = 'contract_signing';
  if v_count <> 1 then
    raise exception 'Expected 1 signing bonus transaction for Haukur, found %.', v_count;
  end if;

  select * into v_pay
    from pitboss.franchise_cap_payroll(v_league, v_franchise, 'T1', '2');
  if v_pay.active_total <> 20000000 then
    raise exception 'Expected Cadillac active payroll 20000000, found %', v_pay.active_total;
  end if;

  raise notice 'Added Haukur Cadillac pole bonus 2,500 and standard conditions; wallet stays %.', v_wallet_balance;
end $$;

commit;

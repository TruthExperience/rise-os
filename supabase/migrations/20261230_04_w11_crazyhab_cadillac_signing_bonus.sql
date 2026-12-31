-- ============================================================================
-- 2026-12-30  W11 T1: Crazyhab Cadillac signing bonus
-- ============================================================================
-- Signing post: Crazyhab (crazyhab23_95229) signs with Cadillac for one season.
--   Conditions: take part in 25% of races, points in 4 races, 2 Q2 appearances,
--   work with team
--   Bonus: 2,500,000
--   Pole: 2,500
--
-- The active contract (774fa44a-961f-495e-8212-56d81e4074d4) already has the
-- agreed 1-season term, 5,000,000 salary, conditions and 2,500 pole bonus.
-- The 2,500,000 bonus was never recorded: the first edit put the 2.5M amount
-- on the pole line, and the later pole correction removed it.
--
-- This records the 2,500,000 as the signing bonus. Because the contract is
-- already active, the signing-bonus trigger does not debit the wallet on an
-- update, so the debit and wallet transaction are written here in the same
-- transaction. Salary, term, conditions and pole bonus do not change.
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_franchise constant uuid := '32a42f8d-b092-42ae-a24f-3e3de6efd44b';
  v_division constant text := 'T1';
  v_season constant text := '2';
  v_driver constant uuid := 'bd8c8b71-86f8-49b1-a75b-d28e0b8e64e0';
  v_contract constant uuid := '774fa44a-961f-495e-8212-56d81e4074d4';
  v_actor constant text := 'admin:w11-crazyhab-signing-bonus';
  v_reason constant text := 'Record the agreed 2,500,000 signing bonus';
  v_bonus constant numeric := 2500000;
  v_value constant numeric := 5000000;
  v_clause constant text := E'1 season\nConditions:\n• Take part in 25% of races\n• Points in 4 races\n• 2 Q2 appearances\n• Work with team';
  v_schedule constant jsonb := '[{"key": "pole", "amount": 2500}]'::jsonb;
  v_row pitboss.driver_contracts;
  v_wallet pitboss.franchise_wallets;
  v_wallet_before numeric;
  v_wallet_after numeric;
  v_tx_count integer;
  v_pay record;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_driver
       and discord_id = '1300158318714683515'
       and discord_username = 'crazyhab23_95229'
  ) then
    raise exception 'Crazyhab driver row not found.';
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
    raise exception 'Crazyhab active Cadillac contract not found.';
  end if;

  if v_row.division <> 'T1'
     or v_row.contract_class <> 'T1'
     or v_row.season_start <> '2'
     or v_row.season_end <> '2'
     or v_row.contract_value <> v_value
     or v_row.signing_bonus <> 0
     or v_row.base_salary_per_season is distinct from jsonb_build_object('2', v_value)
     or v_row.special_conditions is distinct from v_clause
     or v_row.performance_bonuses is distinct from v_schedule then
    raise exception 'Crazyhab contract is not in the expected state; refusing to edit.';
  end if;

  if exists (
    select 1 from pitboss.wallet_transactions
     where related_id = v_contract
       and related_type = 'contract'
       and transaction_type = 'contract_signing'
  ) then
    raise exception 'Crazyhab signing bonus is already in the wallet ledger.';
  end if;

  select * into v_wallet
    from pitboss.franchise_wallets
   where franchise_id = v_franchise
     and league_id = v_league
     and division = v_division
     and season = v_season
   for update;

  if v_wallet.id is null then
    raise exception 'Cadillac T1 season 2 wallet not found.';
  end if;

  v_wallet_before := v_wallet.balance;
  if v_wallet_before is null or v_wallet_before < v_bonus then
    raise exception 'Cadillac wallet cannot cover the 2,500,000 signing bonus (balance %).', v_wallet_before;
  end if;

  update pitboss.driver_contracts
     set signing_bonus = v_bonus
   where id = v_contract;

  v_wallet_after := v_wallet_before - v_bonus;

  update pitboss.franchise_wallets
     set balance = v_wallet_after,
         updated_at = now()
   where id = v_wallet.id;

  insert into pitboss.wallet_transactions
    (wallet_id, franchise_id, league_id, season, transaction_type, amount,
     balance_after, related_id, related_type, description)
  values
    (v_wallet.id, v_franchise, v_league, v_season, 'contract_signing', -v_bonus,
     v_wallet_after, v_contract, 'contract',
     'Signing bonus, T1-season deal (Crazyhab, Cadillac)');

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
        'signing_bonus', v_row.signing_bonus,
        'bonus_schedule', v_row.performance_bonuses
      ),
      'after', jsonb_build_object(
        'value', v_value,
        'season_end', v_row.season_end,
        'dead_cap_pct', v_row.dead_cap_pct,
        'buyout', v_row.buyout_clause,
        'conditions', v_row.special_conditions,
        'signing_bonus', v_bonus,
        'bonus_schedule', v_row.performance_bonuses
      ),
      'note', 'Added the agreed 2,500,000 signing bonus; pole bonus 2,500 kept'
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
       and c.season_end = '2'
       and c.contract_value = v_value
       and c.signing_bonus = v_bonus
       and c.base_salary_per_season = jsonb_build_object('2', v_value)
       and c.special_conditions = v_clause
       and c.performance_bonuses = v_schedule
  ) then
    raise exception 'Crazyhab contract update verification failed.';
  end if;

  if not exists (
    select 1 from pitboss.contract_events e
     where e.contract_id = v_contract
       and e.driver_id = v_driver
       and e.league_id = v_league
       and e.event_type = 'edited'
       and e.actor = v_actor
       and e.detail->>'reason' = v_reason
       and (e.detail->'before'->>'signing_bonus')::numeric = 0
       and (e.detail->'after'->>'signing_bonus')::numeric = v_bonus
  ) then
    raise exception 'Crazyhab contract edit event missing.';
  end if;

  select count(*) into v_tx_count
    from pitboss.wallet_transactions wt
   where wt.related_id = v_contract
     and wt.related_type = 'contract'
     and wt.transaction_type = 'contract_signing'
     and wt.amount = -v_bonus
     and wt.balance_after = v_wallet_after;

  if v_tx_count <> 1 then
    raise exception 'Expected 1 signing bonus transaction for Crazyhab, found %.', v_tx_count;
  end if;

  if (select balance from pitboss.franchise_wallets where id = v_wallet.id)
     is distinct from v_wallet_after then
    raise exception 'Cadillac wallet balance verification failed.';
  end if;

  select * into v_pay
    from pitboss.franchise_cap_payroll(v_league, v_franchise, v_division, v_season);
  if v_pay.active_total <> 12500000 then
    raise exception 'Expected Cadillac active payroll 12500000, found %', v_pay.active_total;
  end if;

  raise notice 'Added Crazyhab Cadillac signing bonus 2,500,000; wallet % -> %.',
    v_wallet_before, v_wallet_after;
end $$;

commit;

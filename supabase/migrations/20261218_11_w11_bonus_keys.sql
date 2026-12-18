-- ============================================================================
-- 2026-12-18  W11 automatic bonus system: top-5 finish and WDC top-4 keys
-- ============================================================================
-- Adds two contract bonus keys used by agreed W11 deals:
--   race_top5  - paid for a non-DNF top-5 race finish (includes P1-P5)
--   wdc_top4   - season-end award for finishing P1-P4 in the WDC
--
-- Updates the validator, the round earnings function, the season-end awards
-- function, and the contract_earnings kind constraint. WDC keys already match
-- the constraint regex, but race_top5 must be added to its explicit list.
--
-- Then writes Ernie Hayward's agreed performance schedule onto his active
-- Haas contract:
--   race_top5 = 25,000
--   wdc_top4  = 75,000 (group wdc)
-- ============================================================================

create or replace function pitboss.validate_bonus_schedule(p_schedule jsonb)
returns text[]
language plpgsql
immutable
as $function$
declare
  v_errs text[] := '{}';
  v_known text[] := array[
    'race_win','podium','race_top5','fastest_lap','pole',
    'sprint_win','sprint_podium','sprint_pole',
    'wdc_p1','wdc_p2','wdc_p3','wdc_top4','wdc_top5','wcc_p1','wcc_top5'
  ];
  e record;
begin
  if p_schedule is null then
    return v_errs;
  end if;
  if jsonb_typeof(p_schedule) <> 'array' then
    return array['Bonus schedule must be a JSON array of {key, amount, group}.'];
  end if;
  for e in select * from pitboss.contract_bonus_schedule(p_schedule) loop
    if not (e.bonus_key = any (v_known)) then
      v_errs := array_append(v_errs, format('Unknown bonus key: %s', e.bonus_key));
    end if;
    if e.amount < 0 then
      v_errs := array_append(v_errs, format('Bonus %s cannot be negative.', e.bonus_key));
    end if;
  end loop;
  return v_errs;
end;
$function$;

create or replace function pitboss.post_round_earnings(p_round_id uuid)
returns integer
language plpgsql
security definer
set search_path to pitboss, rise_os, public, pg_temp
as $function$
declare
  r record;
  c pitboss.driver_contracts;
  cfg pitboss.league_financial_config;
  w pitboss.franchise_wallets;
  k record;
  v_ins uuid;
  v_tx uuid;
  v_n integer := 0;

  v_win boolean; v_podium boolean; v_top5 boolean; v_fl boolean; v_pole boolean;
  v_swin boolean; v_spodium boolean; v_spole boolean;

  v_ceiling numeric; v_paid numeric; v_room numeric;
  v_payout numeric; v_clipped numeric;

  v_charge numeric;
  v_crash boolean;
  v_caused_by_other boolean;
begin
  for r in select * from pitboss.results where round_id = p_round_id loop

    select * into c from pitboss.driver_contracts
     where driver_id = r.driver_id and league_id = r.league_id and status = 'active'
       and contract_value is not null
       and pitboss.season_num(season_start) <= pitboss.season_num(r.season)
       and pitboss.season_num(coalesce(season_end, season_start)) >= pitboss.season_num(r.season)
     order by created_at desc limit 1;
    continue when c.id is null;

    select * into cfg from pitboss.league_financial_config
     where league_id = c.league_id and division = c.division
     order by effective_date desc nulls last, created_at desc limit 1;
    continue when cfg.id is null;

    select * into w from pitboss.franchise_wallets
     where franchise_id = c.franchise_id and league_id = c.league_id and division = c.division
       and pitboss.season_num(season) = pitboss.season_num(r.season);
    if w.id is null then
      raise warning 'post_round_earnings: no wallet for franchise % division % season %',
        c.franchise_id, c.division, r.season;
      continue;
    end if;

    -- what this result earned (race + sprint)
    v_win        := not coalesce(r.dnf, false) and r.finish_position = 1;
    v_podium     := not coalesce(r.dnf, false) and r.finish_position in (2, 3);
    v_top5       := not coalesce(r.dnf, false) and r.finish_position between 1 and 5;
    v_fl         := coalesce(r.fastest_lap, false);
    v_pole       := r.qualifying_position = 1;
    v_swin       := not coalesce(r.sprint_dnf, false) and r.sprint_finish_position = 1;
    v_spodium    := not coalesce(r.sprint_dnf, false) and r.sprint_finish_position in (2, 3);
    v_spole      := r.sprint_qualifying_position = 1;

    -- Earned entries, collapsed so that only the highest amount in a shared
    -- group pays. Race-result bonuses share the race_finish group so a top-5
    -- bonus does not stack on top of a win/podium bonus.
    for k in
      with earned(bonus_key, hit) as (values
        ('race_win',    v_win),
        ('podium',      v_podium),
        ('race_top5',   v_top5),
        ('fastest_lap', v_fl),
        ('pole',        v_pole),
        ('sprint_win',  v_swin),
        ('sprint_podium', v_spodium),
        ('sprint_pole', v_spole)
      ),
      avail as (
        select s.bonus_key, s.amount,
               coalesce(s.grp,
                        case when s.bonus_key in ('race_win', 'podium', 'race_top5')
                             then 'race_finish'
                             else s.bonus_key end) as grp
        from pitboss.contract_bonus_schedule(c.performance_bonuses) s
        join earned e on e.bonus_key = s.bonus_key and e.hit
      ),
      ranked as (
        select av.*, row_number() over (partition by grp order by amount desc, bonus_key) as rn
        from avail av
      )
      select bonus_key, amount from ranked where rn = 1 and amount > 0
      order by amount desc, bonus_key
    loop
      v_ceiling := pitboss.contract_bonus_ceiling(c.id, r.season);
      v_paid    := pitboss.contract_bonus_paid(c.id, r.season);
      v_room    := greatest(coalesce(v_ceiling, 0) - coalesce(v_paid, 0), 0);
      v_payout  := least(k.amount, v_room);
      v_clipped := k.amount - v_payout;

      insert into pitboss.contract_earnings
        (contract_id, league_id, franchise_id, season, round_id, kind, amount, clipped_amount)
      values
        (c.id, c.league_id, c.franchise_id, r.season, p_round_id, k.bonus_key, k.amount, v_clipped)
      on conflict (contract_id, round_id, kind) where round_id is not null do nothing
      returning id into v_ins;
      continue when v_ins is null;

      v_n := v_n + 1;
      continue when v_payout <= 0;   -- fully clipped: recorded, no money moves

      update pitboss.franchise_wallets
         set balance = balance - v_payout, updated_at = now()
       where id = w.id
      returning * into w;

      insert into pitboss.wallet_transactions
        (wallet_id, franchise_id, league_id, season, transaction_type, amount,
         balance_after, related_id, related_type, description)
      values
        (w.id, w.franchise_id, w.league_id, w.season, 'performance_bonus', -v_payout,
         w.balance, c.id, 'contract',
         format('%s R%s: earned %s, paid %s, clipped %s',
                k.bonus_key, r.round, k.amount, v_payout, v_clipped))
      returning id into v_tx;

      update pitboss.contract_earnings set wallet_transaction_id = v_tx where id = v_ins;
    end loop;

    -- A DNF costs the team unless another driver caused it. Parts have to be
    -- replaced either way — mechanical failures are not free.
    --
    -- "Another driver caused it" is only accepted when a steward has actually
    -- ruled that way: a resolved guilty incident on this round, against a
    -- different driver, of a contact type, where either the DNF'd driver is
    -- the one who reported it or the reason itself describes contact.
    -- A guilty verdict against this driver never exempts them; a blank or
    -- unrecognised reason with nobody else found guilty still charges.
    v_crash := coalesce(r.dnf_reason, '')
               ~* '(collision|collided|contact|crash|crashed|spun|spin|wall|punt|rammed|taken out|dive.?bomb)';

    v_caused_by_other := exists (
      select 1 from pitboss.incidents i
       where i.round_id = p_round_id
         and i.status = 'resolved'
         and i.verdict = 'guilty'
         and i.accused_driver_id <> r.driver_id
         and coalesce(i.incident_type, '') ~* '(collis|contact|crash|spun|push|dive|rear|side|punt|ram)'
         and (i.reported_by = r.driver_id or v_crash));

    if coalesce(r.dnf, false) and not v_caused_by_other then
      -- 2% of this season's salary, not of the whole deal: a three-season
      -- 12M contract pays the same per DNF as a one-season 4M one.
      v_charge := round(
        pitboss.contract_season_base(
          c.base_salary_per_season, c.contract_value,
          c.season_start, c.season_end, r.season)
        * coalesce(cfg.dnf_parts_pct, 0), 2);

      if v_charge > 0 then
        insert into pitboss.contract_earnings
          (contract_id, league_id, franchise_id, season, round_id, kind, amount, clipped_amount)
        values
          (c.id, c.league_id, c.franchise_id, r.season, p_round_id, 'dnf_parts', v_charge, 0)
        on conflict (contract_id, round_id, kind) where round_id is not null do nothing
        returning id into v_ins;

        if v_ins is not null then
          v_n := v_n + 1;

          update pitboss.franchise_wallets
             set balance = balance - v_charge, updated_at = now()
           where id = w.id
          returning * into w;

          insert into pitboss.wallet_transactions
            (wallet_id, franchise_id, league_id, season, transaction_type, amount,
             balance_after, related_id, related_type, description)
          values
            (w.id, w.franchise_id, w.league_id, w.season, 'dnf_parts', -v_charge,
             w.balance, c.id, 'contract',
             format('At-fault DNF R%s (%s): parts %s',
                    r.round, coalesce(r.dnf_reason, 'no reason given'), v_charge))
          returning id into v_tx;

          update pitboss.contract_earnings set wallet_transaction_id = v_tx where id = v_ins;
        end if;
      end if;
    end if;
  end loop;

  return v_n;
end;
$function$;

create or replace function pitboss.post_season_bonuses(
  p_league uuid,
  p_season text,
  p_dry_run boolean default true,
  p_allow_incomplete boolean default false
)
returns jsonb
language plpgsql
security definer
set search_path to pitboss, rise_os, public, pg_temp
as $function$
declare
  c record;
  cfg pitboss.league_financial_config;
  w pitboss.franchise_wallets;
  k record;
  v_wdc integer;
  v_wcc integer;
  v_ins uuid;
  v_tx uuid;
  v_ceiling numeric;
  v_paid numeric;
  v_room numeric;
  v_payout numeric;
  v_clipped numeric;
  v_rows jsonb := '[]'::jsonb;
  v_posted integer := 0;
  v_unfinished integer;
begin
  -- Season awards pay once, so paying them before the season is actually over
  -- would lock in a half-finished table for good. Preview anyway; refuse to
  -- post until every round is final or cancelled.
  select count(*) into v_unfinished
    from rise_os.calendar_rounds
   where league_id = p_league
     and season_number = pitboss.season_num(p_season)
     and coalesce(status, 'scheduled') not in ('final', 'cancelled');

  -- Not every league marks its rounds final (as of 2026-11-25 only W11 has
  -- any 'final' rounds; TRL, VRC and WSC have none), so the guard must be
  -- escapable by a commissioner rather than a hard wall. Dry runs always
  -- preview; a real run needs p_allow_incomplete => true in those leagues.
  if v_unfinished > 0 and not p_dry_run and not p_allow_incomplete then
    return jsonb_build_object(
      'ok', false,
      'dry_run', p_dry_run,
      'season', p_season,
      'posted', 0,
      'season_incomplete', true,
      'unfinished_rounds', v_unfinished,
      'forced', false,
      'errors', jsonb_build_array(format(
        'Season %s has %s round(s) not marked final or cancelled. Season awards pay once, so they cannot be posted early. Re-run with p_allow_incomplete => true if this league does not mark rounds final.',
        p_season, v_unfinished)));
  end if;

  -- Standings are league-wide (no division column), but a league can run
  -- several divisions -- TRL runs F1 and F2 in one league. Ranking league-wide
  -- would crown one F1 driver the F2 champion, so rank inside each division,
  -- taking the division from the contract that covers the season.
  for c in
    with season_contracts as (
      select dc.*
        from pitboss.driver_contracts dc
       where dc.league_id = p_league
         and dc.status = 'active'
         and dc.contract_value is not null
         and pitboss.season_num(dc.season_start) <= pitboss.season_num(p_season)
         and pitboss.season_num(coalesce(dc.season_end, dc.season_start)) >= pitboss.season_num(p_season)
    ),
    driver_division as (
      select distinct on (driver_id) driver_id, division
        from season_contracts
       order by driver_id, created_at desc
    ),
    constructor_division as (
      select distinct on (franchise_id, division) franchise_id, division
        from season_contracts
       order by franchise_id, division, created_at desc
    ),
    wdc as (
      select ds.driver_id, dd.division,
             row_number() over (partition by dd.division
                                order by ds.points desc, ds.wins desc, ds.driver_id) as pos
        from pitboss.driver_standings ds
        join driver_division dd on dd.driver_id = ds.driver_id
       where ds.league_id = p_league
         and pitboss.season_num(ds.season) = pitboss.season_num(p_season)
    ),
    wcc as (
      select cs.franchise_id, cd.division,
             row_number() over (partition by cd.division
                                order by cs.points desc, cs.wins desc, cs.franchise_id) as pos
        from pitboss.constructor_standings cs
        join constructor_division cd on cd.franchise_id = cs.franchise_id
       where cs.league_id = p_league
         and pitboss.season_num(cs.season) = pitboss.season_num(p_season)
    )
    select sc.*, wdc.pos as wdc_pos, wcc.pos as wcc_pos
      from season_contracts sc
      left join wdc on wdc.driver_id = sc.driver_id and wdc.division = sc.division
      left join wcc on wcc.franchise_id = sc.franchise_id and wcc.division = sc.division
  loop
    v_wdc := c.wdc_pos;
    v_wcc := c.wcc_pos;

    select * into cfg from pitboss.league_financial_config
     where league_id = c.league_id and division = c.division
     order by effective_date desc nulls last, created_at desc limit 1;
    continue when cfg.id is null;

    for k in
      with earned(bonus_key, hit) as (values
        ('wdc_p1',   v_wdc = 1),
        ('wdc_p2',   v_wdc = 2),
        ('wdc_p3',   v_wdc = 3),
        ('wdc_top4', v_wdc between 1 and 4),
        ('wdc_top5', v_wdc between 1 and 5),
        ('wcc_p1',   v_wcc = 1),
        ('wcc_top5', v_wcc between 1 and 5)
      ),
      avail as (
        select s.bonus_key, s.amount, coalesce(s.grp, s.bonus_key) as grp
        from pitboss.contract_bonus_schedule(c.performance_bonuses) s
        join earned e on e.bonus_key = s.bonus_key and e.hit
      ),
      ranked as (
        select av.*, row_number() over (partition by grp order by amount desc, bonus_key) as rn
        from avail av
      )
      select bonus_key, amount from ranked where rn = 1 and amount > 0
      order by amount desc, bonus_key
    loop
      v_ceiling := pitboss.contract_bonus_ceiling(c.id, p_season);
      v_paid    := pitboss.contract_bonus_paid(c.id, p_season);
      v_room    := greatest(coalesce(v_ceiling, 0) - coalesce(v_paid, 0), 0);
      v_payout  := least(k.amount, v_room);
      v_clipped := k.amount - v_payout;

      v_rows := v_rows || jsonb_build_object(
        'contract_id', c.id, 'driver_id', c.driver_id, 'franchise_id', c.franchise_id,
        'division', c.division, 'key', k.bonus_key,
        'earned', k.amount, 'paid', v_payout, 'clipped', v_clipped);

      continue when p_dry_run;

      select * into w from pitboss.franchise_wallets
       where franchise_id = c.franchise_id and league_id = c.league_id and division = c.division
         and pitboss.season_num(season) = pitboss.season_num(p_season);
      if w.id is null then
        raise warning 'post_season_bonuses: no wallet for franchise % division % season %',
          c.franchise_id, c.division, p_season;
        continue;
      end if;

      insert into pitboss.contract_earnings
        (contract_id, league_id, franchise_id, season, round_id, kind, amount, clipped_amount)
      values
        (c.id, c.league_id, c.franchise_id, p_season, null, k.bonus_key, k.amount, v_clipped)
      on conflict (contract_id, season, kind) where round_id is null do nothing
      returning id into v_ins;
      continue when v_ins is null;
      continue when v_payout <= 0;   -- fully clipped: recorded, no money moves

      update pitboss.franchise_wallets
         set balance = balance - v_payout, updated_at = now()
       where id = w.id
      returning * into w;

      insert into pitboss.wallet_transactions
        (wallet_id, franchise_id, league_id, season, transaction_type, amount,
         balance_after, related_id, related_type, description)
      values
        (w.id, w.franchise_id, w.league_id, w.season, 'performance_bonus', -v_payout,
         w.balance, c.id, 'contract',
         format('%s season %s: earned %s, paid %s, clipped %s',
                k.bonus_key, p_season, k.amount, v_payout, v_clipped))
      returning id into v_tx;

      update pitboss.contract_earnings set wallet_transaction_id = v_tx where id = v_ins;
      v_posted := v_posted + 1;
    end loop;
  end loop;

  return jsonb_build_object(
    'ok', true, 'dry_run', p_dry_run, 'season', p_season,
    'season_incomplete', v_unfinished > 0,
    'unfinished_rounds', v_unfinished,
    'forced', (v_unfinished > 0 and p_allow_incomplete),
    'warning', case when v_unfinished > 0
      then format('%s round(s) are still not marked final; awards were computed from current standings.', v_unfinished)
      else null end,
    'posted', v_posted, 'rows', v_rows);
end;
$function$;

alter table pitboss.contract_earnings drop constraint if exists contract_earnings_kind_check;
alter table pitboss.contract_earnings add constraint contract_earnings_kind_check check (
  kind = any (array[
    'race_win','podium','race_top5','fastest_lap','pole',
    'sprint_win','sprint_podium','sprint_pole','dnf_parts'
  ])
  or kind ~ '^(wdc|wcc)_[a-z0-9_]+$'
);

do $$
declare
  v_contract constant uuid := 'f5ed57c7-853d-4340-a9e3-790c3b5ccf5e'; -- Ernie at Haas
  v_schedule constant jsonb := '[
    {"key": "race_top5", "amount": 25000},
    {"key": "wdc_top4", "amount": 75000, "group": "wdc"}
  ]'::jsonb;
  v_dry jsonb;
  v_applied jsonb;
  v_saved jsonb;
begin
  -- Local SQL tests run this migration on a fresh fixture database without
  -- the live W11 contract, so skip the data edit when the contract is absent.
  if not exists (select 1 from pitboss.driver_contracts where id = v_contract) then
    raise notice 'Skipping Ernie contract bonus schedule: contract not present in this database.';
    return;
  end if;

  v_dry := pitboss.edit_driver_contract(
    p_contract => v_contract,
    p_actor => 'admin:w11-s2-signings',
    p_reason => 'Record Ernie Hayward performance bonus clauses',
    p_bonus_schedule => v_schedule,
    p_dry_run => true
  );
  if not coalesce((v_dry->>'ok')::boolean, false) then
    raise exception 'Dry run refused Ernie bonus schedule: %', v_dry->'errors';
  end if;

  v_applied := pitboss.edit_driver_contract(
    p_contract => v_contract,
    p_actor => 'admin:w11-s2-signings',
    p_reason => 'Record Ernie Hayward performance bonus clauses',
    p_bonus_schedule => v_schedule,
    p_dry_run => false
  );
  if not coalesce((v_applied->>'ok')::boolean, false) then
    raise exception 'Ernie bonus schedule edit failed: %', v_applied->'errors';
  end if;

  select performance_bonuses into v_saved
    from pitboss.driver_contracts
   where id = v_contract;

  if pitboss.contract_bonus_amount(v_saved, 'race_top5') <> 25000
     or pitboss.contract_bonus_amount(v_saved, 'wdc_top4') <> 75000 then
    raise exception 'Ernie saved bonus schedule is wrong: %', v_saved;
  end if;
end $$;

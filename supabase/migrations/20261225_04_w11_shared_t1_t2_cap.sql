-- ============================================================================
-- 2026-12-25  W11: T1 and T2 share one team cap
-- ============================================================================
-- T2 is a second F1 tier on the same teams, so T1 and T2 contracts count
-- against one cap, soft cap and hard apron. Add cap_group to the finance
-- config: rows with the same cap_group share payroll. W11 T2 joins T1's group.
--
-- franchise_cap_payroll now sums every division in that group. Existing
-- leagues with no cap_group keep the old per-division behaviour.
-- ============================================================================

begin;

alter table pitboss.league_financial_config
  add column if not exists cap_group text;

comment on column pitboss.league_financial_config.cap_group is
  'Config rows in one league with the same cap_group share one team cap and payroll total. Null means the division is its own group.';

update pitboss.league_financial_config
   set cap_group = 'T1',
       source_document = case
         when division = 'T2' then 'W11 T2 (Division 2) shares the T1 cap; DDV and contract limits copy T1'
         else source_document
       end
 where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and division in ('T1', 'T2');

create or replace function pitboss.franchise_cap_payroll(
  p_league uuid, p_franchise uuid, p_division text, p_season text
)
returns table(
  active_total numeric,
  dead_total numeric,
  soft_payroll numeric,
  apron_payroll numeric,
  parts_total numeric,
  bonus_total numeric
)
language plpgsql
stable
set search_path to 'pitboss', 'rise_os', 'public'
as $function$
#variable_conflict use_column
declare
  cfg pitboss.league_financial_config;
  v_divisions text[];
  v_active numeric;
  v_signing numeric;
  v_bonus numeric;
  v_parts numeric;
  v_dead numeric;
begin
  select * into cfg from pitboss.league_financial_config
   where league_id = p_league and division = p_division
   order by effective_date desc nulls last, created_at desc limit 1;

  -- Every division in the same cap group (W11: T1 and T2) shares one cap.
  if cfg.id is null then
    v_divisions := array[p_division];
  else
    select coalesce(array_agg(c.division order by c.division), array[p_division])
      into v_divisions
      from pitboss.league_financial_config c
     where c.league_id = p_league
       and coalesce(c.cap_group, c.division) = coalesce(cfg.cap_group, cfg.division);
  end if;

  select coalesce(sum(case when c.grace_period_sessions_remaining > 0 then 0
                           else pitboss.contract_season_base(
                                  c.base_salary_per_season, c.contract_value,
                                  c.season_start, c.season_end, p_season) end), 0)
    into v_active
    from pitboss.driver_contracts c
   where c.league_id = p_league and c.franchise_id = p_franchise
     and c.division = any (v_divisions)
     and c.status = 'active'
     and pitboss.season_num(c.season_start) <= pitboss.season_num(p_season)
     and pitboss.season_num(coalesce(c.season_end, c.season_start)) >= pitboss.season_num(p_season);

  -- Signing bonus is cash handed over when the deal was signed. Releasing the
  -- driver later must not refund it, so this deliberately ignores status.
  select coalesce(sum(coalesce(c.signing_bonus, 0)), 0) into v_signing
    from pitboss.driver_contracts c
   where c.league_id = p_league and c.franchise_id = p_franchise
     and c.division = any (v_divisions)
     and pitboss.season_num(c.season_start) = pitboss.season_num(p_season);

  select coalesce(sum(e.amount - coalesce(e.clipped_amount, 0)), 0) into v_bonus
    from pitboss.contract_earnings e
    join pitboss.driver_contracts c on c.id = e.contract_id
   where e.league_id = p_league and e.franchise_id = p_franchise
     and c.division = any (v_divisions)
     and pitboss.season_num(e.season) = pitboss.season_num(p_season)
     and e.kind <> 'dnf_parts';

  select coalesce(sum(e.amount), 0) into v_parts
    from pitboss.contract_earnings e
    join pitboss.driver_contracts c on c.id = e.contract_id
   where e.league_id = p_league and e.franchise_id = p_franchise
     and c.division = any (v_divisions)
     and pitboss.season_num(e.season) = pitboss.season_num(p_season)
     and e.kind = 'dnf_parts';

  select coalesce(sum(coalesce(c.contract_value, 0) * c.dead_cap_pct), 0) into v_dead
    from pitboss.driver_contracts c
   where c.league_id = p_league and c.franchise_id = p_franchise
     and c.division = any (v_divisions)
     and pitboss.season_num(c.season_start) = pitboss.season_num(p_season)
     and c.status in ('released', 'bought_out');

  active_total  := v_active + v_signing + v_bonus;
  dead_total    := v_dead;
  parts_total   := v_parts;
  bonus_total   := v_bonus;
  -- The cost cap covers parts charges; the apron is payroll only, so damage
  -- cannot by itself push a team past the signing gate.
  soft_payroll  := active_total + parts_total
                   + case when coalesce(cfg.dead_cap_counts_soft, true) then v_dead else 0 end;
  apron_payroll := active_total
                   + case when coalesce(cfg.dead_cap_counts_apron, true) then v_dead else 0 end;
  return next;
end;
$function$;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_haas constant uuid := '0791f315-2f4f-44c3-a7bd-e59d47af4044';
  v_t1 record;
  v_t2 record;
  v_active numeric;
  v_signing numeric;
  v_bonus numeric;
  v_parts numeric;
  v_dead numeric;
  v_soft numeric;
  v_apron numeric;
  v_dead_soft boolean;
  v_dead_apron boolean;
begin
  if not exists (
    select 1 from pitboss.league_financial_config
     where league_id = v_league and division = 'T1' and cap_group = 'T1'
  ) or not exists (
    select 1 from pitboss.league_financial_config
     where league_id = v_league and division = 'T2' and cap_group = 'T1'
  ) then
    raise exception 'W11 T1/T2 cap_group setup failed.';
  end if;

  select dead_cap_counts_soft, dead_cap_counts_apron
    into v_dead_soft, v_dead_apron
    from pitboss.league_financial_config
   where league_id = v_league and division = 'T1';

  select * into v_t1 from pitboss.franchise_cap_payroll(v_league, v_haas, 'T1', '2');
  select * into v_t2 from pitboss.franchise_cap_payroll(v_league, v_haas, 'T2', '2');

  if v_t1.active_total is distinct from v_t2.active_total
     or v_t1.dead_total is distinct from v_t2.dead_total
     or v_t1.parts_total is distinct from v_t2.parts_total
     or v_t1.bonus_total is distinct from v_t2.bonus_total
     or v_t1.soft_payroll is distinct from v_t2.soft_payroll
     or v_t1.apron_payroll is distinct from v_t2.apron_payroll then
    raise exception 'T1 and T2 payroll differ for Haas.';
  end if;

  select coalesce(sum(case when c.grace_period_sessions_remaining > 0 then 0
                           else pitboss.contract_season_base(
                                  c.base_salary_per_season, c.contract_value,
                                  c.season_start, c.season_end, '2') end), 0)
    into v_active
    from pitboss.driver_contracts c
   where c.league_id = v_league and c.franchise_id = v_haas
     and c.division in ('T1', 'T2') and c.status = 'active'
     and pitboss.season_num(c.season_start) <= pitboss.season_num('2')
     and pitboss.season_num(coalesce(c.season_end, c.season_start)) >= pitboss.season_num('2');

  select coalesce(sum(coalesce(signing_bonus, 0)), 0) into v_signing
    from pitboss.driver_contracts
   where league_id = v_league and franchise_id = v_haas
     and division in ('T1', 'T2')
     and pitboss.season_num(season_start) = pitboss.season_num('2');

  select coalesce(sum(e.amount - coalesce(e.clipped_amount, 0)), 0) into v_bonus
    from pitboss.contract_earnings e
    join pitboss.driver_contracts c on c.id = e.contract_id
   where e.league_id = v_league and e.franchise_id = v_haas
     and c.division in ('T1', 'T2')
     and pitboss.season_num(e.season) = pitboss.season_num('2')
     and e.kind <> 'dnf_parts';

  select coalesce(sum(e.amount), 0) into v_parts
    from pitboss.contract_earnings e
    join pitboss.driver_contracts c on c.id = e.contract_id
   where e.league_id = v_league and e.franchise_id = v_haas
     and c.division in ('T1', 'T2')
     and pitboss.season_num(e.season) = pitboss.season_num('2')
     and e.kind = 'dnf_parts';

  select coalesce(sum(coalesce(contract_value, 0) * dead_cap_pct), 0) into v_dead
    from pitboss.driver_contracts
   where league_id = v_league and franchise_id = v_haas
     and division in ('T1', 'T2')
     and pitboss.season_num(season_start) = pitboss.season_num('2')
     and status in ('released', 'bought_out');

  v_soft := v_active + v_signing + v_bonus + v_parts
            + case when coalesce(v_dead_soft, true) then v_dead else 0 end;
  v_apron := v_active + v_signing + v_bonus
             + case when coalesce(v_dead_apron, true) then v_dead else 0 end;

  if v_t1.active_total is distinct from v_active + v_signing + v_bonus
     or v_t1.bonus_total is distinct from v_bonus
     or v_t1.parts_total is distinct from v_parts
     or v_t1.dead_total is distinct from v_dead
     or v_t1.soft_payroll is distinct from v_soft
     or v_t1.apron_payroll is distinct from v_apron then
    raise exception 'Combined T1+T2 payroll verification failed.';
  end if;

  raise notice 'W11 T1+T2 shared cap ready: Haas apron %',
    to_char(v_t1.apron_payroll, 'FM999,999,999,990');
end $$;

commit;

-- ============================================================================
-- W11 season 2 rollover — release every season 1 roster row, re-sign the same
-- drivers for season 2, and write one contract per driver from the
-- "W11 T1 standard" bonus template.
--
-- RUNNING THIS FILE AS-IS CHANGES NOTHING: section 3 ends in ROLLBACK. Change
-- that final statement to COMMIT to apply it.
--
--   section 1  preflight   read-only state check
--   section 2  plan        read-only; the exact rows section 3 would write,
--                          because it calls pitboss.create_driver_contract in
--                          p_dry_run mode (same function /sign-driver uses)
--   section 3  apply       one transaction, ends ROLLBACK
--
-- Prerequisites, checked and refused by section 3:
--   - a season 2 wallet for every franchise in this division
--     (POST /api/admin/wallets/initialize with
--      {leagueId, division:"T1", season:"2", franchiseIds:[...]} before this runs)
--   - the "W11 T1 standard" template for division T1
--   - a wallet for every franchise listed in section 1's preflight
--
-- Contracts are priced at the league's DDV floor (contract_floor_pct, 100% for
-- T1) on the same basis /sign-driver uses: rolling_ddv(driver, league, 3), or
-- ddv_starting for a driver with no DDV row (that driver's DDV is seeded by
-- create_driver_contract as part of the same write).
--
-- Reusable for another league by changing the three literals at the top of each
-- statement (league id, division, template name).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. PREFLIGHT — read-only
-- ---------------------------------------------------------------------------
select
  (select count(*) from rise_os.franchises
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307')                as franchises,
  (select count(*) from pitboss.franchise_rosters
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
      and season = '1' and released_at is null)                              as s1_open_rosters,
  (select count(*) from pitboss.franchise_rosters
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
      and season = '2')                                                      as s2_rosters,
  (select count(*) from pitboss.driver_contracts
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
      and status = 'active')                                                 as active_contracts,
  (select count(*) from pitboss.franchise_wallets
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
      and season = '2' and division = 'T1')                                  as s2_wallets,
  (select count(*) from pitboss.contract_templates
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
      and division = 'T1' and name = 'W11 T1 standard')                       as template_present,
  (select starting_wallet from pitboss.league_financial_config
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307' and division = 'T1'
    order by effective_date desc nulls last, created_at desc limit 1)         as season_cap;

-- ---------------------------------------------------------------------------
-- 2. PLAN — read-only. Every row section 3 would create, validated by the
--    production contract function. ok = false rows are refused by the same
--    checks /sign-driver applies, with the reason in errors.
-- ---------------------------------------------------------------------------
with cfg as (
  select *
    from pitboss.league_financial_config
   where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and division = 'T1'
   order by effective_date desc nulls last, created_at desc
   limit 1
),
roster as (
  select r.id                as roster_id,
         r.driver_id,
         r.franchise_id,
         f.name              as franchise,
         coalesce(nullif(d.display_name, ''), d.discord_username,
                  '(driver ' || left(r.driver_id::text, 8) || ')') as driver,
         case when dd.driver_id is null then cfg.ddv_starting
              else pitboss.rolling_ddv(r.driver_id, r.league_id, 3) end as ddv_basis,
         (dd.driver_id is null) as ddv_seeded,
         round(case when dd.driver_id is null then cfg.ddv_starting
                    else pitboss.rolling_ddv(r.driver_id, r.league_id, 3) end
               * cfg.contract_floor_pct, 2) as salary
    from pitboss.franchise_rosters r
    join rise_os.franchises f on f.id = r.franchise_id
    join pitboss.drivers d on d.id = r.driver_id
    cross join cfg
    left join pitboss.driver_ddv dd
           on dd.driver_id = r.driver_id and dd.league_id = r.league_id
   where r.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and r.season = '1'
     and r.released_at is null
)
select ro.franchise,
       ro.driver,
       ro.salary,
       ro.ddv_seeded,
       (x.res->>'ok')::boolean as ok,
       x.res->'errors'         as errors,
       x.res->'flags'          as flags,
       x.res->>'contract_id'   as contract_id
  from roster ro
  cross join lateral (
    select pitboss.create_driver_contract(
      p_driver         => ro.driver_id,
      p_league         => 'a3758f45-0cc1-4110-9e5f-49b3cceb7307',
      p_franchise      => ro.franchise_id,
      p_division       => 'T1',
      p_season_start   => '2',
      p_seasons        => 1,
      p_value          => ro.salary,
      p_contract_class => 'T1',
      p_tier           => null,
      p_signing_bonus  => 0,
      p_actor          => 'rollover:w11-s2',
      p_dry_run        => true,
      p_template       => 'W11 T1 standard'
    ) as res
  ) x
 order by ro.franchise, ro.driver;

-- 2b. Per-franchise payroll against the season cap, from the same plan.
with cfg as (
  select *
    from pitboss.league_financial_config
   where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and division = 'T1'
   order by effective_date desc nulls last, created_at desc
   limit 1
),
roster as (
  select f.name as franchise,
         round(case when dd.driver_id is null then cfg.ddv_starting
                    else pitboss.rolling_ddv(r.driver_id, r.league_id, 3) end
               * cfg.contract_floor_pct, 2) as salary
    from pitboss.franchise_rosters r
    join rise_os.franchises f on f.id = r.franchise_id
    cross join cfg
    left join pitboss.driver_ddv dd
           on dd.driver_id = r.driver_id and dd.league_id = r.league_id
   where r.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and r.season = '1'
     and r.released_at is null
)
select franchise,
       count(*)          as drivers,
       sum(salary)       as payroll,
       (select starting_wallet from cfg) as season_cap,
       (select starting_wallet from cfg) - sum(salary) as cap_room
  from roster
 group by franchise
 order by franchise;

-- ---------------------------------------------------------------------------
-- 3. APPLY — one transaction. The last statement is ROLLBACK: replace it with
--    COMMIT at season start, when wallets and the season row exist.
-- ---------------------------------------------------------------------------
begin;

-- 3a. Refuse to run without season 2 wallets: contracts would still be
--     written, but every bonus payout and parts charge would be skipped for
--     the season, which is silent and expensive to unwind.
do $$
declare
  v_wallets  integer;
  v_franches integer;
begin
  select count(*) into v_franches
    from rise_os.franchises
   where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';

  select count(*) into v_wallets
    from pitboss.franchise_wallets
   where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and season = '2' and division = 'T1';

  if v_wallets < v_franches then
    raise exception
      'Season 2 wallets are missing: % of % franchises have one. Initialize season 2 wallets for division T1 before rolling over.',
      v_wallets, v_franches;
  end if;
end $$;

-- 3b. Release the season 1 roster rows.
update pitboss.franchise_rosters
   set released_at     = now(),
       released_reason = 'Season 2 rollover'
 where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and season = '1'
   and released_at is null;

-- 3c. Re-sign the same drivers for season 2 (one row per released season 1
--     row, same franchise and tier). Scoped by the release reason above so a
--     re-run cannot duplicate season 2 rows.
insert into pitboss.franchise_rosters
  (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
select r.driver_id,
       r.franchise_id,
       r.league_id,
       'T1',
       '2',
       r.tier,
       'rollover:w11-s2',
       'rollover:w11-s2'
  from pitboss.franchise_rosters r
 where r.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and r.season = '1'
   and r.released_reason = 'Season 2 rollover'
   and not exists (
     select 1
       from pitboss.franchise_rosters s
      where s.driver_id = r.driver_id
        and s.league_id = r.league_id
        and s.season = '2'
        and s.released_at is null
   );

-- 3d. One contract per season 2 roster row, priced at the DDV floor, with the
--     W11 T1 standard bonus schedule. create_driver_contract does the DDV band
--     check, the apron check, the per-season base map and the contract event
--     log, so a refusal rolls back this whole transaction.
do $$
declare
  rec    record;
  res    jsonb;
  created integer := 0;
  refused integer := 0;
begin
  for rec in
    select r.driver_id,
           r.franchise_id,
           round(case when dd.driver_id is null then cfg.ddv_starting
                      else pitboss.rolling_ddv(r.driver_id, r.league_id, 3) end
                 * cfg.contract_floor_pct, 2) as salary
      from pitboss.franchise_rosters r
      cross join lateral (
        select *
          from pitboss.league_financial_config c
         where c.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
           and c.division = 'T1'
         order by c.effective_date desc nulls last, c.created_at desc
         limit 1
      ) cfg
      left join pitboss.driver_ddv dd
             on dd.driver_id = r.driver_id and dd.league_id = r.league_id
     where r.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
       and r.season = '2'
       and r.released_at is null
       and not exists (
         select 1
           from pitboss.driver_contracts c
          where c.driver_id = r.driver_id
            and c.league_id = r.league_id
            and c.status = 'active'
            and c.contract_value is not null
       )
     order by r.franchise_id, r.driver_id
  loop
    res := pitboss.create_driver_contract(
      p_driver         => rec.driver_id,
      p_league         => 'a3758f45-0cc1-4110-9e5f-49b3cceb7307',
      p_franchise      => rec.franchise_id,
      p_division       => 'T1',
      p_season_start   => '2',
      p_seasons        => 1,
      p_value          => rec.salary,
      p_contract_class => 'T1',
      p_tier           => null,
      p_signing_bonus  => 0,
      p_actor          => 'rollover:w11-s2',
      p_dry_run        => false,
      p_template       => 'W11 T1 standard'
    );

    if coalesce((res->>'ok')::boolean, false) then
      created := created + 1;
    else
      refused := refused + 1;
      raise exception 'Rollover refused a contract for driver %: %',
        rec.driver_id, res->'errors';
    end if;
  end loop;

  raise notice 'Rollover: % contracts created, % refused.', created, refused;
end $$;

-- 3e. Verification, inside the same transaction.
select
  (select count(*) from pitboss.franchise_rosters
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
      and season = '2' and released_at is null)                              as s2_rosters,
  (select count(*) from pitboss.franchise_rosters
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
      and season = '1' and released_at is null)                              as s1_still_open,
  (select count(*) from pitboss.driver_contracts
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
      and status = 'active' and season_start = '2')                          as s2_contracts,
  (select count(*) from pitboss.driver_contracts
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
      and status = 'active'
      and (performance_bonuses is null
           or jsonb_array_length(performance_bonuses) = 0))                  as contracts_without_bonuses;

rollback;
-- commit;   <-- use this at season start, with 3a's guard satisfied

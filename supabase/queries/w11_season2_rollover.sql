-- ============================================================================
-- W11 season 2 rollover — end every season 1 deal, re-sign the same drivers
-- for season 2, and write one contract per driver from the
-- "W11 T1 standard" bonus template.
--
-- RUNNING THIS FILE AS-IS CHANGES NOTHING: section 3 ends in ROLLBACK. Change
-- that final statement to COMMIT to apply it.
--
--   section 1  preflight   read-only state check
--   section 2  plan        read-only; every contract section 3 would write,
--                          priced and validated by pitboss.create_driver_contract
--                          in p_dry_run mode (the function /sign-driver uses)
--   section 3  apply       one transaction, ends ROLLBACK
--
-- Prerequisites:
--   - a season 2 wallet for every franchise in this division; section 3a
--     refuses without them. Create them with
--       POST /api/admin/wallets/initialize
--       {leagueId, division:"T1", season:"2", franchiseIds:[...11 ids...]}
--     while signed in as a W11 commissioner or owner.
--   - the "W11 T1 standard" template for division T1 (a missing template is
--     reported by the plan, section 2, as an error on every row).
--
-- Contracts are priced at the league's DDV floor (contract_floor_pct, 100% for
-- T1) on the same basis /sign-driver uses: rolling_ddv(driver, league, 3), or
-- ddv_starting for a driver with no DDV row (create_driver_contract seeds that
-- driver's DDV at ddv_starting as part of the same write).
--
-- Reusable for another league by changing the literals repeated in each
-- statement (league id, division, template name, season numbers).
-- ============================================================================

-- ---------------------------------------------------------------------------
-- 1. PREFLIGHT — read-only. s2_wallets must reach franchises; s2_rosters must
--    be 0 on a first run.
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
  (select count(*) from pitboss.franchise_wallets
    where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
      and season = '2' and division = 'T1')                                  as s2_wallets;

-- ---------------------------------------------------------------------------
-- 2. PLAN — read-only. One row per season 1 roster row: the contract section 3
--    would create, priced the way it will be priced, validated by the
--    production function. ok = false carries the same refusals /sign-driver
--    applies, in errors.
--
--    franchise_payroll is this roster's salaries for one franchise; it is
--    measured against soft_cap, not the wallet balance — salaries are charged
--    against the cap, and only bonuses, parts and the opening grant move cash.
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
  select r.driver_id,
         r.franchise_id,
         f.name as franchise,
         coalesce(nullif(d.display_name, ''), d.discord_username,
                  '(driver ' || left(r.driver_id::text, 8) || ')') as driver,
         round(case when dd.driver_id is null then cfg.ddv_starting
                    else pitboss.rolling_ddv(r.driver_id, r.league_id, 3) end
               * cfg.contract_floor_pct, 2) as salary,
         (dd.driver_id is null) as ddv_seeded,
         cfg.soft_cap
    from pitboss.franchise_rosters r
    join rise_os.franchises f on f.id = r.franchise_id
    join pitboss.drivers d on d.id = r.driver_id
    cross join cfg
    left join pitboss.driver_ddv dd
           on dd.driver_id = r.driver_id and dd.league_id = r.league_id
   where r.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and r.season = '1'
     and r.released_at is null
),
plan as (
  select ro.*,
         (x.res->>'ok')::boolean as ok,
         x.res->'errors'         as errors,
         x.res->'flags'          as flags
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
)
select franchise,
       driver,
       salary,
       ddv_seeded,
       sum(salary) over (partition by franchise_id)                    as franchise_payroll,
       soft_cap - sum(salary) over (partition by franchise_id)         as room_to_soft_cap,
       ok,
       errors,
       flags
  from plan
 order by franchise, driver;

-- ---------------------------------------------------------------------------
-- 3. APPLY — one transaction. The last statement is ROLLBACK: replace it with
--    COMMIT at season start, when the season 2 wallets exist.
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

-- 3b. Hand every open season 1 roster row to season 2 in one statement:
--     release the old row, re-sign the same driver at the same franchise and
--     tier. Only rows released by this statement are re-signed, so a re-run
--     cannot duplicate season 2 rows. A driver already placed in season 2
--     (a deal agreed before the rollover) keeps that row: the season 1 row is
--     still released, but no second season 2 row is written.
with released as (
  update pitboss.franchise_rosters
     set released_at     = now(),
         released_reason = 'Season 2 rollover'
   where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and season = '1'
     and released_at is null
  returning driver_id, franchise_id, league_id, tier
)
insert into pitboss.franchise_rosters
  (driver_id, franchise_id, league_id, division, season, tier, source, created_by)
select driver_id, franchise_id, league_id, 'T1', '2', tier,
       'rollover:w11-s2', 'rollover:w11-s2'
  from released
 where not exists (
   select 1
     from pitboss.franchise_rosters r2
    where r2.driver_id = released.driver_id
      and r2.league_id = released.league_id
      and r2.season = '2'
 );


-- 3c. Season 1 deals end here: a natural expiry, not a release, so they carry
--     no dead cap (franchise_cap_payroll only charges 'released' and
--     'bought_out'). This also clears the "Driver already has an active
--     contract" refusal create_driver_contract applies in 3d — it looks at
--     status, not at season_end.
update pitboss.driver_contracts
   set status          = 'expired',
       released_at     = now(),
       released_reason = 'Season 2 rollover'
 where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and status = 'active'
   and pitboss.season_num(coalesce(season_end, season_start)) < 2;

-- 3d. One contract per season 2 roster row, with the W11 T1 standard bonus
--     schedule. create_driver_contract does the DDV band check, the apron
--     check and the contract event log, so a refusal rolls back this whole
--     transaction instead of leaving half a roster signed.
do $$
declare
  cfg     pitboss.league_financial_config;
  rec     record;
  res     jsonb;
  created integer := 0;
begin
  select * into cfg
    from pitboss.league_financial_config
   where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and division = 'T1'
   order by effective_date desc nulls last, created_at desc
   limit 1;

  for rec in
    select r.driver_id,
           r.franchise_id,
           round(case when dd.driver_id is null then cfg.ddv_starting
                      else pitboss.rolling_ddv(r.driver_id, r.league_id, 3) end
                 * cfg.contract_floor_pct, 2) as salary
      from pitboss.franchise_rosters r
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
            and pitboss.season_num(c.season_start) = 2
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

    if not coalesce((res->>'ok')::boolean, false) then
      raise exception 'Rollover refused a contract for driver %: %',
        rec.driver_id, res->'errors';
    end if;

    created := created + 1;
  end loop;

  raise notice 'Rollover: % season 2 contracts created.', created;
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
      and status = 'active'
      and pitboss.season_num(coalesce(season_end, season_start)) < 2)        as s1_contracts_still_active,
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

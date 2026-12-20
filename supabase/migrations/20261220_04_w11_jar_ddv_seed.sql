-- ============================================================================
-- 2026-12-20  W11: seed jar_3d's DDV at the starting value
-- ============================================================================
-- jar_3d signed as a Williams reserve with no DDV row. His contract bypassed
-- create_driver_contract (to record the agreed 3,000,000 salary under the
-- floor override), so the normal DDV seed did not run. Drivers without a DDV
-- default to the starting DDV of 5,000,000; add that row for jar_3d so his
-- DDV is explicit and his floor stays 5,000,000.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_driver constant uuid := 'cd814f69-8bee-4393-bf52-f0bc72422120'; -- jar_3d
  v_start numeric;
  v_id uuid;
begin
  if not exists (
    select 1 from pitboss.drivers
     where id = v_driver and discord_username = 'jar_3d.'
  ) then
    raise exception 'Driver jar_3d not found.';
  end if;

  select ddv_starting into v_start
    from pitboss.league_financial_config
   where league_id = v_league and division = 'T1'
   order by effective_date desc nulls last, created_at desc
   limit 1;

  if v_start is null then
    raise exception 'W11 T1 financial config is missing.';
  end if;

  if exists (
    select 1 from pitboss.driver_ddv
     where driver_id = v_driver and league_id = v_league
  ) then
    raise exception 'jar_3d already has a W11 DDV row.';
  end if;

  insert into pitboss.driver_ddv
    (driver_id, league_id, current_ddv, career_peak_ddv, tier_at_calc)
  values
    (v_driver, v_league, v_start, v_start, 'T1')
  returning id into v_id;

  if not exists (
    select 1 from pitboss.driver_ddv
     where id = v_id
       and driver_id = v_driver
       and league_id = v_league
       and current_ddv = v_start
       and career_peak_ddv = v_start
       and tier_at_calc = 'T1'
  ) then
    raise exception 'jar_3d DDV seed verification failed.';
  end if;

  raise notice 'Seeded jar_3d DDV at starting value %.', v_start;
end $$;

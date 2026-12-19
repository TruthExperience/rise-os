-- W11: give every active T1 contract driver a T1 division seat.
--
-- Colapinto (_colapintolover) hit the "not assigned to Division T1" check-in
-- refusal. He, Crazyhab and Remi hold active T1 contracts and active Tier 1
-- roster rows, but had no pitboss.division_members row because they do not
-- hold the Saturday pitlane drivers role the earlier bulk assignment read.
--
-- This adds them to T1 the same way /division assign would. Idempotent:
-- anyone already active in T1 (or any W11 division) is left alone, and active
-- reserves keep their reserve path without a main seat.

insert into pitboss.division_members
  (division_id, driver_id, league_id, active, assigned_by, assigned_at)
select distinct
  '4cabbd6d-b65b-42a2-af3d-0a2054cceefa'::uuid,
  dc.driver_id,
  dc.league_id,
  true,
  'admin:w11-t1-contract-assignment',
  now()
from pitboss.driver_contracts dc
join pitboss.franchise_rosters fr
  on fr.driver_id = dc.driver_id
 and fr.league_id = dc.league_id
 and fr.franchise_id = dc.franchise_id
where dc.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
  and dc.status = 'active'
  and dc.division = 'T1'
  and fr.released_at is null
  and fr.division = 'T1'
  and fr.tier = 'Tier 1'
  and not exists (
    select 1
      from pitboss.division_members dm
     where dm.driver_id = dc.driver_id
       and dm.league_id = dc.league_id
       and dm.active = true
  )
  and not exists (
    select 1
      from pitboss.division_reserves dr
     where dr.driver_id = dc.driver_id
       and dr.league_id = dc.league_id
       and dr.division_id = '4cabbd6d-b65b-42a2-af3d-0a2054cceefa'
       and dr.active = true
  );

-- W11: remove T1 assignments for people who are no longer league members.
--
-- /division sync tried to grant the T1 role and the Saturday pitlane drivers
-- role to the T1 division list and got 404 Unknown Member for members the
-- server no longer has. Those drivers have no W11 row in
-- pitboss.driver_leagues any more (the role sync removed them as leavers), so
-- their T1 rows are stale and only make every sync fail again:
--
--   @M?! (marc_reiter), @Jokulleli (jokull0992), arctag_, mrcattt,
--   trickshot0954
--
-- Deactivate them the same way /division remove does, then make sure every
-- current T1 seat and every holder of the Saturday role still has an active
-- T1 row.

update pitboss.division_members dm
   set active = false
  from pitboss.drivers d
 where dm.driver_id = d.id
   and dm.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and dm.division_id = '4cabbd6d-b65b-42a2-af3d-0a2054cceefa'
   and dm.active = true
   and not exists (
     select 1
       from pitboss.driver_leagues dl
      where dl.driver_id = dm.driver_id
        and dl.league_id = dm.league_id
   );

update pitboss.division_reserves dr
   set active = false
  from pitboss.drivers d
 where dr.driver_id = d.id
   and dr.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and dr.division_id = '4cabbd6d-b65b-42a2-af3d-0a2054cceefa'
   and dr.active = true
   and not exists (
     select 1
       from pitboss.driver_leagues dl
      where dl.driver_id = dr.driver_id
        and dl.league_id = dr.league_id
   );

-- Current T1 contract drivers (main seat only; reserves keep their reserve
-- path) must have an active T1 row.
insert into pitboss.division_members
  (division_id, driver_id, league_id, active, assigned_by, assigned_at)
select distinct
  '4cabbd6d-b65b-42a2-af3d-0a2054cceefa'::uuid,
  dc.driver_id,
  dc.league_id,
  true,
  'admin:w11-t1-cleanup',
  now()
from pitboss.driver_contracts dc
join pitboss.franchise_rosters fr
  on fr.driver_id = dc.driver_id
 and fr.league_id = dc.league_id
 and fr.franchise_id = dc.franchise_id
where dc.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
  and dc.status = 'active'
  and dc.division = 'T1'
  and coalesce(dc.tier, '') <> 'Reserve'
  and fr.released_at is null
  and fr.division = 'T1'
  and fr.tier = 'Tier 1'
  and not exists (
    select 1
      from pitboss.division_members dm
     where dm.driver_id = dc.driver_id
       and dm.league_id = dc.league_id
       and dm.active = true
  );

-- Every holder of the Saturday pitlane drivers role must have an active T1
-- row too.
insert into pitboss.division_members
  (division_id, driver_id, league_id, active, assigned_by, assigned_at)
select
  '4cabbd6d-b65b-42a2-af3d-0a2054cceefa'::uuid,
  dl.driver_id,
  dl.league_id,
  true,
  'discord-role:Saturday pitlane drivers',
  now()
from pitboss.driver_leagues dl
where dl.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
  and exists (
    select 1
      from jsonb_array_elements(coalesce(dl.discord_roles, '[]'::jsonb)) r
     where r->>'id' = '1556051247067430954'
  )
  and not exists (
    select 1
      from pitboss.division_members dm
     where dm.driver_id = dl.driver_id
       and dm.league_id = dl.league_id
       and dm.division_id = '4cabbd6d-b65b-42a2-af3d-0a2054cceefa'
       and dm.active = true
  );

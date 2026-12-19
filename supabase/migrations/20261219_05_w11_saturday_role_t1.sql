-- W11: put every holder of the "Saturday pitlane drivers" Discord role in T1.
--
-- The role (1556051247067430954) is W11's league driver role and the one the
-- T1 check-in channel admits. Earlier bulk assignments used the same source,
-- but three holders had no active T1 row (carsyn_19, julijanmajer,
-- lummelreiter), so /division and check-in treated them as unassigned.
--
-- The role list comes from pitboss.driver_leagues.discord_roles, last synced
-- by /roles sync. Idempotent: holders already active in T1 are left alone, and
-- any holder active in another W11 division is moved to T1 first.

update pitboss.division_members dm
   set active = false
  from pitboss.driver_leagues dl, pitboss.drivers d
 where dm.driver_id = dl.driver_id
   and dm.league_id = dl.league_id
   and d.id = dl.driver_id
   and dm.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and dm.active = true
   and dm.division_id <> '4cabbd6d-b65b-42a2-af3d-0a2054cceefa'
   and exists (
     select 1
       from jsonb_array_elements(coalesce(dl.discord_roles, '[]'::jsonb)) r
      where r->>'id' = '1556051247067430954'
   );

insert into pitboss.division_members
  (division_id, driver_id, league_id, active, assigned_by, assigned_at)
select
  '4cabbd6d-b65b-42a2-af3d-0a2054cceefa',
  dl.driver_id,
  dl.league_id,
  true,
  'discord-role:Saturday pitlane drivers',
  now()
from pitboss.driver_leagues dl
join pitboss.drivers d on d.id = dl.driver_id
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

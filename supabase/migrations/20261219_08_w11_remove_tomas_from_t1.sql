-- W11: remove Tomas tomatur from T1.
--
-- /division sync reported 404 Unknown Member for @Tomas tomatur
-- (tommi_tomatur123, discord id 1233489508167585935) when granting the T1
-- and Saturday pitlane drivers roles. He is no longer in the Discord server,
-- so his active T1 row only makes the sync fail. Deactivate it the same way
-- /division remove does.

update pitboss.division_members dm
   set active = false
  from pitboss.drivers d
 where dm.driver_id = d.id
   and dm.league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and dm.division_id = '4cabbd6d-b65b-42a2-af3d-0a2054cceefa'
   and dm.active = true
   and d.discord_id = '1233489508167585935'
   and d.discord_username = 'tommi_tomatur123';

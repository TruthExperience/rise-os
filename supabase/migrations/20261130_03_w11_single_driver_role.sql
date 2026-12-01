-- W11: one driver role, not five.
--
-- pitboss.league_role_map decided `is_driver` from five different roles, so a
-- driver's flag depended on which one they happened to hold, and /roles sync
-- apply called people drivers for holding any of them. "Saturday pitlane
-- drivers" is the role W11 actually races and checks in under (10 of the 12
-- drivers who checked in for the next round hold it), so it is the only one
-- left marked as the driver role.
--
-- The other four ids also lose their is_driver flag here:
--   1556051246987612256, 1556051247029821584, 1556051247067430953
--   ("Thursday pitlane drivers"), 1576676121108549873
-- Their holders stop being flagged as drivers until they are moved onto the
-- Saturday role — /roles sync apply recomputes `driver_leagues.is_driver` from
-- the live roles after that.
delete from pitboss.league_role_map
 where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and flag = 'is_driver'
   and discord_role_id <> '1556051247067430954';

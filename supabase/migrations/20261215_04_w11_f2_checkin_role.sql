-- W11 F2: wire the "Friday Pitlane Driver" Discord role into the F2 division.
--
-- The F2 division row was added with no check-in role and "Channel only" as
-- its ping, so F2 check-ins would not tag anyone: /checkin-create would save
-- "Channel only" for new posts, the T-5m race flag would fall back to naming
-- drivers one by one, and /division assign would not grant the F2 role.
--
-- 1576676121108549873 is the Friday Pitlane Driver role, created for F2 right
-- after its check-in channel.
update rise_os.league_divisions
   set discord_checkin_role_id = '1576676121108549873',
       default_ping_delivery = '<@&1576676121108549873>'
 where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and division_code = 'F2';

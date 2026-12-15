-- W11 F2 division (tier 2).
--
-- The Discord channels exist, so the row only records them for the bot:
--   check-in channel 1576663004442001608
-- Series label "F2" makes the card read "W11 Racing Series F2".
--
-- Autopost stays off until F2 has its own rounds and teams: without them the
-- card would list the F1 field.
insert into rise_os.league_divisions (
  league_id,
  division_code,
  division_name,
  series_label,
  tier_order,
  discord_checkin_channel_id,
  race_timezone,
  default_race_time,
  default_ping_delivery,
  checkin_autopost_enabled
)
select
  'a3758f45-0cc1-4110-9e5f-49b3cceb7307',
  'F2',
  'tier 2 26',
  'F2',
  2,
  '1576663004442001608',
  'Europe/London',
  '19:45',
  'Channel only',
  false
where not exists (
  select 1
    from rise_os.league_divisions
   where league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
     and division_code = 'F2'
);

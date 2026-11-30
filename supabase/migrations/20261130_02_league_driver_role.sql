-- A division's own Discord role only covers its division channels. What lets a
-- driver see check-in in some leagues (W11) is the league's driver role — one
-- role every racing driver holds, independent of division.
--
-- Until now nothing granted it: /division assign granted the division role and
-- stopped there, and a division_members row created any other way got neither,
-- so a driver could be in the database and still be unable to check in.
--
-- Nullable, so a league that has no such role (or hasn't chosen one) is
-- unchanged. When unset, the commands fall back to the single role a league
-- maps to is_driver; a league mapping several (W11 maps five) must name one.
alter table rise_os.leagues
  add column if not exists discord_driver_role_id text;

comment on column rise_os.leagues.discord_driver_role_id is
  'Discord role every driver in this league holds (W11: Saturday pitlane drivers). Granted by /division assign and /division sync.';

-- W11: "Saturday pitlane drivers", the role its check-in channel admits.
update rise_os.leagues
   set discord_driver_role_id = '1556051247067430954'
 where id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
   and discord_driver_role_id is null;

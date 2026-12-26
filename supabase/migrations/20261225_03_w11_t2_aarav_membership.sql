-- ============================================================================
-- 2026-12-25  W11 T2: seat Aarav in the Division 2 (T2) division
-- ============================================================================
-- The T2 division row and Aarav's T2 contract exist, but he has no active
-- pitboss.division_members row. Check-in membership reads that table first,
-- so without a T2 row the bot can treat him as unassigned or place him in
-- T1. This adds his T2 seat the same way /division assign does.
--
-- Check-in channel: still unset on the T2 division row (Discord channel id
-- not available in the database). Link it with /division link or a follow-up
-- migration once the id is known.
-- ============================================================================

begin;

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_driver constant uuid := '3b9d4fa0-75df-4879-929d-179861017cce';
  v_division constant uuid := '56349cde-a53b-4f8d-940c-591277e4844c';
  v_actor constant text := 'admin:w11-t2-division';
begin
  if not exists (
    select 1
      from rise_os.league_divisions
     where id = v_division
       and league_id = v_league
       and division_code = 'T2'
       and division_name = 'Division 2'
  ) then
    raise exception 'W11 T2 division row not found.';
  end if;

  if not exists (
    select 1
      from pitboss.drivers
     where id = v_driver
       and discord_id = '1188376699684003850'
  ) then
    raise exception 'Aarav driver profile not found.';
  end if;

  if exists (
    select 1
      from pitboss.division_members
     where driver_id = v_driver
       and league_id = v_league
       and active
  ) then
    raise exception 'Aarav already has an active W11 division membership.';
  end if;

  insert into pitboss.division_members
    (division_id, driver_id, league_id, active, assigned_by, assigned_at)
  values
    (v_division, v_driver, v_league, true, v_actor, now());

  if not exists (
    select 1
      from pitboss.division_members
     where division_id = v_division
       and driver_id = v_driver
       and league_id = v_league
       and active
       and assigned_by = v_actor
  ) then
    raise exception 'Aarav T2 division membership verification failed.';
  end if;

  if (
    select count(*)
      from pitboss.division_members
     where driver_id = v_driver
       and league_id = v_league
       and active
  ) <> 1 then
    raise exception 'Aarav should have exactly one active W11 division membership.';
  end if;

  raise notice 'Aarav added to W11 T2 (Division 2).';
end $$;

commit;

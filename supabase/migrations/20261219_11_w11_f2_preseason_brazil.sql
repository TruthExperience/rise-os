-- ============================================================================
-- 2026-12-19  W11 season 2: F2 preseason race at Brazil
-- ============================================================================
-- Adds the F2 (Friday Pitlane Drivers) preseason round for Friday 1 January
-- 2027, race start 19:00 UK time (GMT). The check-in row carries the exact
-- race time; the calendar row carries the date and circuit.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_f2 constant uuid := '8fd3b61d-aca8-40c1-b8c4-c6fa0f4d9e79';
  v_channel constant text := '1576663004442001608';
  v_role constant text := '<@&1576676121108549873>';
  v_round_id uuid;
  v_post_id uuid;
begin
  if not exists (
    select 1 from rise_os.league_divisions
     where id = v_f2
       and league_id = v_league
       and division_code = 'F2'
       and discord_checkin_channel_id = v_channel
  ) then
    raise exception 'W11 F2 division is not in the expected state.';
  end if;

  if exists (
    select 1 from rise_os.calendar_rounds
     where league_id = v_league
       and division_id = v_f2
       and season_number = 2
  ) then
    raise exception 'W11 F2 already has a season 2 calendar round.';
  end if;

  insert into rise_os.calendar_rounds (
    league_id,
    season_number,
    round_number,
    type,
    name,
    circuit,
    country,
    flag_emoji,
    race_date,
    is_sprint,
    status,
    division_id
  ) values (
    v_league,
    2,
    0,
    'race',
    'Brazil (Preseason)',
    'Autódromo José Carlos Pace',
    'Brazil',
    '🇧🇷',
    '2027-01-01',
    false,
    'scheduled',
    v_f2
  )
  returning id into v_round_id;

  if not exists (
    select 1 from rise_os.calendar_rounds
     where id = v_round_id
       and league_id = v_league
       and season_number = 2
       and round_number = 0
       and type = 'race'
       and name = 'Brazil (Preseason)'
       and circuit = 'Autódromo José Carlos Pace'
       and country = 'Brazil'
       and flag_emoji = '🇧🇷'
       and race_date = '2027-01-01'
       and is_sprint = false
       and status = 'scheduled'
       and division_id = v_f2
  ) then
    raise exception 'F2 preseason Brazil round verification failed.';
  end if;

  insert into pitboss.round_checkin_posts (
    round_id,
    division_id,
    discord_channel_id,
    weather_text,
    ping_delivery,
    race_time,
    autoposted
  ) values (
    v_round_id,
    v_f2,
    v_channel,
    'Dynamic',
    v_role,
    '2027-01-01 19:00:00+00',
    true
  )
  returning id into v_post_id;

  if not exists (
    select 1 from pitboss.round_checkin_posts
     where id = v_post_id
       and round_id = v_round_id
       and division_id = v_f2
       and discord_channel_id = v_channel
       and race_time = '2027-01-01 19:00:00+00'::timestamptz
       and (race_time at time zone 'Europe/London') = '2027-01-01 19:00:00'::timestamp
       and autoposted = true
  ) then
    raise exception 'F2 preseason Brazil check-in post verification failed.';
  end if;

  raise notice 'Added F2 preseason Brazil round (%) for 2027-01-01 at 19:00 UK time.', v_round_id;
end $$;

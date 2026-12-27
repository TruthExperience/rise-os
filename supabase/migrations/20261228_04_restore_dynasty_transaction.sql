-- ============================================================================
-- 2026-12-27  Atomic dynasty restore (/database-recovery restore)
-- ============================================================================
--
-- What this adds
-- --------------
-- rise_os.restore_dynasty_backup(p_dynasty_id, p_snapshot)
--   Applies one saved backup snapshot to a dynasty in a single transaction:
--   the dynasty row (name, game title, season state, timezone, team limit,
--   settings), its teams, coaches and ready marks. If any step fails, the
--   function raises and PostgreSQL rolls the whole call back, so a failure can
--   never leave the dynasty half-restored.
--
--   The caller saves a safety copy (rise_os.dynasty_backups) before calling
--   this function, so the state before the restore can still be restored.
--
--   Teams and coaches are upserted by id (existing ids survive, so links from
--   other tables stay), rows not in the snapshot are removed, and ready marks
--   are replaced. Before the coach upsert, team links of this dynasty's
--   coaches are cleared so swapped team claims cannot trip the one-active-
--   holder index mid-statement.
--
-- RLS: the function is security invoker and runs in the rise_os schema.
-- Callers still go through the service-role client, which bypasses RLS;
-- execute is granted to service_role only.
--
-- Idempotent: create or replace function, revoke/grant are idempotent.
--
-- Rollback:
--   drop function if exists rise_os.restore_dynasty_backup(uuid, jsonb);
-- ============================================================================

create or replace function rise_os.restore_dynasty_backup(
  p_dynasty_id uuid,
  p_snapshot jsonb
)
returns void
language plpgsql
security invoker
set search_path = rise_os, pg_temp
as $fn$
declare
  v_dyn jsonb;
  v_teams jsonb;
  v_coaches jsonb;
  v_ready jsonb;
  v_league_id uuid;
  v_patch jsonb;
begin
  if p_snapshot is null or jsonb_typeof(p_snapshot) <> 'object' then
    raise exception 'Snapshot is not a readable object';
  end if;
  if coalesce((p_snapshot->>'version')::int, 0) <> 1 then
    raise exception 'Snapshot version is not supported';
  end if;

  v_dyn := p_snapshot->'dynasty';
  if v_dyn is null
     or jsonb_typeof(v_dyn) <> 'object'
     or (v_dyn->>'id') is distinct from p_dynasty_id::text then
    raise exception 'Snapshot belongs to a different dynasty';
  end if;
  if jsonb_typeof(p_snapshot->'teams') <> 'array'
     or jsonb_typeof(p_snapshot->'coaches') <> 'array'
     or jsonb_typeof(p_snapshot->'ready') <> 'array' then
    raise exception 'Snapshot is missing its teams, coaches or ready list';
  end if;

  select d.league_id into v_league_id
    from rise_os.dynasties d
   where d.id = p_dynasty_id
   for update;
  if not found then
    raise exception 'Dynasty % does not exist', p_dynasty_id;
  end if;

  v_teams := p_snapshot->'teams';
  v_coaches := p_snapshot->'coaches';
  v_ready := p_snapshot->'ready';

  -- 1. Dynasty row: only the columns a backup restores.
  select coalesce(jsonb_object_agg(key, value), '{}'::jsonb)
    into v_patch
    from jsonb_each(v_dyn)
   where key in (
     'name', 'game_title', 'season_number', 'week', 'phase',
     'timezone', 'max_teams', 'settings'
   );

  update rise_os.dynasties d
     set name = case when v_patch ? 'name' then v_patch->>'name' else d.name end,
         game_title = case when v_patch ? 'game_title' then v_patch->>'game_title' else d.game_title end,
         season_number = case when v_patch ? 'season_number' then (v_patch->>'season_number')::int else d.season_number end,
         week = case when v_patch ? 'week' then (v_patch->>'week')::int else d.week end,
         phase = case when v_patch ? 'phase' then v_patch->>'phase' else d.phase end,
         timezone = case when v_patch ? 'timezone' then v_patch->>'timezone' else d.timezone end,
         max_teams = case when v_patch ? 'max_teams' then (v_patch->>'max_teams')::int else d.max_teams end,
         settings = case
           when v_patch ? 'settings' and jsonb_typeof(v_patch->'settings') <> 'null'
             then v_patch->'settings'
           else d.settings
         end
   where d.id = p_dynasty_id;

  -- 2. Remove coaches and teams that are not in the snapshot, so old names
  --    cannot collide with restored ones.
  delete from rise_os.dynasty_coaches c
   where c.dynasty_id = p_dynasty_id
     and not exists (
       select 1
         from jsonb_array_elements(v_coaches) x
        where (x->>'id') = c.id::text
     );

  delete from rise_os.dynasty_teams t
   where t.dynasty_id = p_dynasty_id
     and not exists (
       select 1
         from jsonb_array_elements(v_teams) x
        where (x->>'id') = t.id::text
     );

  -- 3. Teams: upsert by id so existing ids (and links to them) survive.
  insert into rise_os.dynasty_teams (
    id, dynasty_id, name, abbreviation, conference, division, emoji, color,
    is_user_controlled, sort_order, created_at, updated_at
  )
  select (x->>'id')::uuid,
         p_dynasty_id,
         x->>'name',
         x->>'abbreviation',
         x->>'conference',
         x->>'division',
         x->>'emoji',
         x->>'color',
         coalesce((x->>'is_user_controlled')::boolean, false),
         coalesce((x->>'sort_order')::int, 0),
         coalesce((x->>'created_at')::timestamptz, now()),
         coalesce((x->>'updated_at')::timestamptz, now())
    from jsonb_array_elements(v_teams) x
  on conflict (id) do update set
    dynasty_id = excluded.dynasty_id,
    name = excluded.name,
    abbreviation = excluded.abbreviation,
    conference = excluded.conference,
    division = excluded.division,
    emoji = excluded.emoji,
    color = excluded.color,
    is_user_controlled = excluded.is_user_controlled,
    sort_order = excluded.sort_order,
    created_at = excluded.created_at,
    updated_at = excluded.updated_at;

  -- 4. Clear current team links first: a swap of two coaches' teams would
  --    otherwise trip dynasty_coaches_one_active_per_team mid-upsert.
  update rise_os.dynasty_coaches c
     set team_id = null
   where c.dynasty_id = p_dynasty_id
     and c.team_id is not null;

  -- 5. Coaches: upsert by id.
  insert into rise_os.dynasty_coaches (
    id, dynasty_id, discord_id, display_name, team_id, role, status, timezone,
    joined_at, created_at, updated_at
  )
  select (x->>'id')::uuid,
         p_dynasty_id,
         x->>'discord_id',
         x->>'display_name',
         (x->>'team_id')::uuid,
         coalesce(x->>'role', 'coach'),
         coalesce(x->>'status', 'active'),
         x->>'timezone',
         coalesce((x->>'joined_at')::timestamptz, now()),
         coalesce((x->>'created_at')::timestamptz, now()),
         coalesce((x->>'updated_at')::timestamptz, now())
    from jsonb_array_elements(v_coaches) x
  on conflict (id) do update set
    dynasty_id = excluded.dynasty_id,
    discord_id = excluded.discord_id,
    display_name = excluded.display_name,
    team_id = excluded.team_id,
    role = excluded.role,
    status = excluded.status,
    timezone = excluded.timezone,
    joined_at = excluded.joined_at,
    created_at = excluded.created_at,
    updated_at = excluded.updated_at;

  -- 6. Ready marks: replaced wholesale.
  delete from rise_os.dynasty_ready r
   where r.dynasty_id = p_dynasty_id;

  insert into rise_os.dynasty_ready (
    id, dynasty_id, league_id, discord_id, display_name,
    season_number, week, phase, ready, note, updated_at, created_at
  )
  select coalesce((x->>'id')::uuid, gen_random_uuid()),
         p_dynasty_id,
         v_league_id,
         x->>'discord_id',
         x->>'display_name',
         (x->>'season_number')::int,
         (x->>'week')::int,
         x->>'phase',
         coalesce((x->>'ready')::boolean, true),
         x->>'note',
         coalesce((x->>'updated_at')::timestamptz, now()),
         coalesce((x->>'created_at')::timestamptz, now())
    from jsonb_array_elements(v_ready) x;
end;
$fn$;

revoke all on function rise_os.restore_dynasty_backup(uuid, jsonb) from public;
revoke all on function rise_os.restore_dynasty_backup(uuid, jsonb) from anon, authenticated;
grant execute on function rise_os.restore_dynasty_backup(uuid, jsonb) to service_role;

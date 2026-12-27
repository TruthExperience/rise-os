-- Link Topiiz's T2 records to his Discord account.
-- His contract was first recorded on a username-only profile (discord_id null).
-- The bot then created a driver row for his Discord account
-- (topipasila_89249 / 1329909101752221791) when he checked in for T2.
-- Move every record to that driver row and remove the empty profile.
begin;

do $$
declare
  old_id uuid := '2da17094-6ac2-40fb-a1c5-1a43d4f56b3a';
  new_id uuid := '0077f744-0443-4b14-b749-773897e085d3';
begin
  if not exists (select 1 from pitboss.drivers where id = old_id) then
    raise exception 'Topiiz username-only driver row % not found', old_id;
  end if;
  if not exists (select 1 from pitboss.drivers where id = new_id and discord_id = '1329909101752221791') then
    raise exception 'Topiiz Discord driver row % not found', new_id;
  end if;

  update pitboss.driver_contracts set driver_id = new_id where driver_id = old_id;
  update pitboss.contract_events set driver_id = new_id where driver_id = old_id;
  update pitboss.franchise_rosters set driver_id = new_id where driver_id = old_id;
  update pitboss.division_members set driver_id = new_id where driver_id = old_id;
  update pitboss.driver_ddv set driver_id = new_id where driver_id = old_id;
  update pitboss.driver_leagues set driver_id = new_id where driver_id = old_id;

  update pitboss.drivers
  set display_name = coalesce(display_name, 'Topiiz | AMR T2'),
      updated_at = now()
  where id = new_id;

  delete from pitboss.drivers where id = old_id;
end $$;

commit;

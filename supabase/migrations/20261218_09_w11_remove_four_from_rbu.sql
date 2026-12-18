-- ============================================================================
-- 2026-12-18  W11 season 2: remove four rollover drivers from RBU roster
-- ============================================================================
-- Removes lano_leclerc, ernie__hayward, menutzz (domss), and
-- kira__231_89818 from the Racing Bulls (RBU) season 2 roster.
-- These drivers have no active W11 contracts, so RBU's cap is unchanged.
-- Julian Majer and Carsyn stay on the RBU roster.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_rbu constant uuid := '97d5e30d-7716-404b-b307-ad3473c8a1a0';
  v_removed integer;
begin
  if exists (
    select 1 from pitboss.driver_contracts
     where league_id = v_league
       and franchise_id = v_rbu
       and status = 'active'
       and driver_id in (
         'f1d45481-21f9-4db8-812a-1f30cd66a8f6',
         '6eb8b592-8870-4ae1-b503-842036c49eff',
         'f3c8f9e8-55fa-4cca-afa7-b01427bec969',
         '410bf0b7-65e7-4d85-a60c-dada26a59b54'
       )
  ) then
    raise exception 'One of the four RBU drivers has an active contract. Resolve the contract first.';
  end if;

  update pitboss.franchise_rosters
     set released_at = now(),
         released_reason = 'Removed from RBU roster'
   where league_id = v_league
     and franchise_id = v_rbu
     and released_at is null
     and driver_id in (
       'f1d45481-21f9-4db8-812a-1f30cd66a8f6',
       '6eb8b592-8870-4ae1-b503-842036c49eff',
       'f3c8f9e8-55fa-4cca-afa7-b01427bec969',
       '410bf0b7-65e7-4d85-a60c-dada26a59b54'
     );

  get diagnostics v_removed = row_count;
  if v_removed <> 4 then
    raise exception 'Expected to remove 4 RBU roster rows, removed %', v_removed;
  end if;

  if (select count(*) from pitboss.franchise_rosters
       where league_id = v_league and franchise_id = v_rbu and released_at is null) <> 2 then
    raise exception 'Expected 2 active RBU roster rows after removal.';
  end if;

  raise notice 'Removed four drivers from the RBU roster.';
end $$;

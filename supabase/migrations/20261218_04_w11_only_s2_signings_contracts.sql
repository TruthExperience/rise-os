-- ============================================================================
-- 2026-12-18  W11 season 2: keep only confirmed signings + Arees active
-- ============================================================================
-- The rollover job created 36 season 2 contracts from season 1 rosters. Only
-- the confirmed season 2 signings and Arees' contract should count for the
-- season 2 cap:
--
--   Julian Majer  -> RBU   (signing)
--   Carsyn        -> RBU   (signing)
--   Connor        -> WIL   (signing)
--   Logiemond     -> AMR   (re-sign)
--   Tom           -> MCL   (signing)
--   SV05          -> MER   (signing)
--   arees2761     -> FER   (pre-existing contract, keep)
--
-- Expire the other 31 rollover contracts without dead cap (status 'expired',
-- not 'released'). Season 2 roster placements stay unchanged.
-- ============================================================================

do $$
declare
  v_league constant uuid := 'a3758f45-0cc1-4110-9e5f-49b3cceb7307';
  v_keep constant uuid[] := array[
    'c650f66f-da67-4e3b-87f3-a1eb78d6ffc7'::uuid, -- Julian Majer
    '88f8fa39-a1c4-4a7d-8e9f-2d59243f00cc'::uuid, -- Carsyn
    '635bda2a-5e0d-4315-b31c-cc2dd7077215'::uuid, -- Connor
    '9563fd52-b94b-4e7f-b3d1-313486c7fc1d'::uuid, -- Logiemond
    '80608053-f81c-415c-b11f-eae56cb1f946'::uuid, -- Tom
    'a6662475-e824-452c-a5c3-70f94a75acaf'::uuid, -- SV05
    '01658be4-0f30-4a06-8ba3-14766b29703e'::uuid  -- arees2761
  ];
  v_expired integer;
  v_active integer;
begin
  update pitboss.driver_contracts c
     set status = 'expired',
         released_at = now(),
         released_reason = 'Season 2 rollover ended; only confirmed season 2 signings count'
   where c.league_id = v_league
     and c.status = 'active'
     and not (c.driver_id = any (v_keep))
     and exists (
       select 1
         from pitboss.contract_events e
        where e.contract_id = c.id
          and e.actor = 'rollover:w11-s2'
     );

  get diagnostics v_expired = row_count;
  if v_expired <> 31 then
    raise exception 'Expected 31 W11 rollover contracts to expire, expired %', v_expired;
  end if;

  select count(*) into v_active
    from pitboss.driver_contracts c
   where c.league_id = v_league
     and c.status = 'active';

  if v_active <> 7 then
    raise exception 'Expected 7 active W11 contracts after cleanup, found %', v_active;
  end if;

  if exists (
    select 1
      from pitboss.driver_contracts c
     where c.league_id = v_league
       and c.status = 'active'
       and not (c.driver_id = any (v_keep))
  ) then
    raise exception 'An active W11 contract outside the keep list remains.';
  end if;

  raise notice 'Expired % W11 rollover contracts; % active contracts remain.', v_expired, v_active;
end $$;

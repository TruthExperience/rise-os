-- Remove seven W11 members from the DDV table:
-- Pierre Gasly, ArcTag, Trickshot, mrcattt (Mr cat), M?!, Tomas tómatur, Concon.
-- Current DDV rows are deleted so they stop showing in DDV lists and totals.
-- Existing DDV history rows stay for audit.
DO $$
DECLARE
  v_removed integer;
  v_driver_ids uuid[] := ARRAY[
    '410bf0b7-65e7-4d85-a60c-dada26a59b54'::uuid, -- Pierre Gasly | Racing Bulls Tp
    '630b2b35-9fbf-4ea0-83ba-c2db8b084018'::uuid, -- ArcTag
    '2171571c-2219-4a6a-902c-d9b56677ef92'::uuid, -- Trickshot
    'fac278ef-1267-4bc7-92ad-982514f65438'::uuid, -- mrcattt (Mr cat)
    '3e3c34a0-b97b-44db-8296-8d9b801bafba'::uuid, -- M?!
    '5d1f80b5-e312-459e-892c-95203317bf77'::uuid, -- Tomas tómatur
    'c7631321-bcd6-4ca0-bcaa-d1545dfcbdb0'::uuid  -- Concon | Co Owner + Redbull | 78
  ];
BEGIN
  DELETE FROM pitboss.driver_ddv
  WHERE league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
    AND driver_id = ANY (v_driver_ids);

  GET DIAGNOSTICS v_removed = ROW_COUNT;
  IF v_removed <> 7 THEN
    RAISE EXCEPTION 'Expected 7 W11 DDV rows to remove, removed %', v_removed;
  END IF;

  RAISE NOTICE 'Removed % W11 DDV rows', v_removed;
END $$;

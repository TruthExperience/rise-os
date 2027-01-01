-- Allow up to 10 affiliate driver slots in the FM setup generator.
-- Slots 1-2 stay the two main race drivers; slots 3-12 are affiliates.
-- Each slot keeps its own saved session for (driver, circuit, conditions).
ALTER TABLE pitboss.fm_setup_sessions
  DROP CONSTRAINT IF EXISTS fm_setup_sessions_slot_check;

ALTER TABLE pitboss.fm_setup_sessions
  ADD CONSTRAINT fm_setup_sessions_slot_check
  CHECK (driver_slot >= 1 AND driver_slot <= 12);

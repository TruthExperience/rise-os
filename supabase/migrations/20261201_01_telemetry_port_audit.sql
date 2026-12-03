-- Audit trail for steward-issued telemetry ports: who handed the port out.
--
-- pitboss.telemetry_tokens deliberately has no foreign keys (see
-- src/lib/pitboss/telemetryPorts.ts), so the steward's driver id is stored
-- bare and their name is resolved at read time — a driver leaving the league
-- must not cascade-delete the assignment history.
--
-- Existing rows keep NULL: those ports were issued before this column existed,
-- and inventing an issuer would be worse than an honest blank.
ALTER TABLE pitboss.telemetry_tokens
  ADD COLUMN IF NOT EXISTS assigned_by uuid;

COMMENT ON COLUMN pitboss.telemetry_tokens.assigned_by IS
  'Driver id of the steward who issued this port; NULL for pre-audit assignments.';

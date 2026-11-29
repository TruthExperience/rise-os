-- Tracks when a piece of incident evidence was announced in its Discord
-- ticket, so the five-minute ticket sweep can post anything that missed the
-- ticket (evidence added before that path existed, or a post that hit a
-- Discord hiccup) exactly once.
ALTER TABLE pitboss.incident_evidence
  ADD COLUMN IF NOT EXISTS ticket_posted_at timestamptz;

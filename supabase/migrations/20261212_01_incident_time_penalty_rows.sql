-- Time penalties assessed in Pitboss must reach the results.
--
-- The trigger used to copy penalty_points and time_penalty_seconds onto one
-- row with no penalty_type, so nothing could claim the seconds: applyTimePenalty
-- looks for a row with penalty_type = 'time', finds none, and the ruling never
-- lands on the result. Tickets filed before the round was linked also had no
-- season, and the ledger needs applies_season/applies_round before the seconds
-- can be served or reverted.
--
-- This version keeps one pp row and one time row per incident, always typed,
-- with the season taken from the incident or, if that is empty, from the
-- round's results. Served time rows are never rewritten, so a repeat ruling
-- only adds the difference.

CREATE OR REPLACE FUNCTION pitboss.fn_sync_incident_to_penalty_ledger()
RETURNS trigger
LANGUAGE plpgsql
SET search_path TO 'pitboss, rise_os, public, pg_temp'
AS $function$
DECLARE
  v_season_text text;
  v_season      int;
  v_pp_id       uuid;
  v_time_id     uuid;
  v_served_time numeric;
  v_time_to_add numeric;
BEGIN
  -- Guard: a resolved incident with a penalty but no accused driver is a
  -- data-entry bug. Fail loudly instead of silently skipping the ledger write.
  IF NEW.status = 'resolved'
     AND NEW.accused_driver_id IS NULL
     AND (COALESCE(NEW.penalty_points, 0) <> 0 OR COALESCE(NEW.time_penalty_seconds, 0) <> 0) THEN
    RAISE EXCEPTION
      'Cannot resolve incident %: penalty_points or time_penalty_seconds is set but accused_driver_id is null',
      NEW.id;
  END IF;

  -- Season: the ticket may be filed before the round is linked to a season.
  v_season_text := NULLIF(btrim(COALESCE(NEW.season, '')), '');
  IF v_season_text IS NULL AND NEW.round IS NOT NULL THEN
    SELECT r.season INTO v_season_text
    FROM pitboss.results r
    WHERE r.league_id = NEW.league_id
      AND r.round = NEW.round
      AND r.season IS NOT NULL
    LIMIT 1;
  END IF;
  v_season := CASE WHEN v_season_text ~ '^[0-9]{1,4}$' THEN v_season_text::int ELSE NULL END;

  IF NEW.status = 'resolved' AND NEW.accused_driver_id IS NOT NULL THEN

    -- ── penalty points ────────────────────────────────────────────────────
    SELECT id INTO v_pp_id
    FROM pitboss.penalty_ledger
    WHERE incident_id = NEW.id AND penalty_type = 'pp'
    ORDER BY issued_at
    LIMIT 1;

    IF COALESCE(NEW.penalty_points, 0) <> 0 THEN
      IF v_pp_id IS NULL THEN
        INSERT INTO pitboss.penalty_ledger
          (driver_id, league_id, incident_id, round_id, points, penalty_type,
           applies_season, applies_round, reason, issued_at)
        VALUES
          (NEW.accused_driver_id, NEW.league_id, NEW.id, NEW.round_id,
           NEW.penalty_points, 'pp', v_season, NEW.round,
           COALESCE(NEW.verdict, NEW.incident_type),
           COALESCE(NEW.resolved_at, now()));
      ELSE
        UPDATE pitboss.penalty_ledger
        SET points          = NEW.penalty_points,
            driver_id       = NEW.accused_driver_id,
            league_id       = NEW.league_id,
            round_id        = NEW.round_id,
            applies_season  = COALESCE(applies_season, v_season),
            applies_round   = COALESCE(applies_round, NEW.round),
            reason          = COALESCE(NEW.verdict, NEW.incident_type)
        WHERE id = v_pp_id;
      END IF;
    ELSIF v_pp_id IS NOT NULL THEN
      DELETE FROM pitboss.penalty_ledger WHERE id = v_pp_id;
    END IF;

    -- ── time penalty ─────────────────────────────────────────────────────
    -- Seconds already on the result are never rewritten; only what is missing
    -- gets an unserved row for the serving step to claim.
    SELECT COALESCE(SUM(time_penalty_seconds), 0) INTO v_served_time
    FROM pitboss.penalty_ledger
    WHERE incident_id = NEW.id
      AND penalty_type = 'time'
      AND served_at IS NOT NULL
      AND removed_at IS NULL;

    v_time_to_add := COALESCE(NEW.time_penalty_seconds, 0) - v_served_time;

    SELECT id INTO v_time_id
    FROM pitboss.penalty_ledger
    WHERE incident_id = NEW.id
      AND penalty_type = 'time'
      AND served_at IS NULL
      AND removed_at IS NULL
    ORDER BY issued_at
    LIMIT 1;

    IF v_time_to_add > 0 THEN
      IF v_time_id IS NULL THEN
        INSERT INTO pitboss.penalty_ledger
          (driver_id, league_id, incident_id, round_id, points, penalty_type,
           time_penalty_seconds, time_label, applies_season, applies_round,
           reason, issued_at)
        VALUES
          (NEW.accused_driver_id, NEW.league_id, NEW.id, NEW.round_id, 0, 'time',
           v_time_to_add, '+' || v_time_to_add || 's', v_season, NEW.round,
           COALESCE(NEW.verdict, NEW.incident_type),
           COALESCE(NEW.resolved_at, now()));
      ELSE
        UPDATE pitboss.penalty_ledger
        SET time_penalty_seconds = v_time_to_add,
            time_label           = '+' || v_time_to_add || 's',
            points               = 0,
            driver_id            = NEW.accused_driver_id,
            league_id            = NEW.league_id,
            round_id             = NEW.round_id,
            applies_season       = COALESCE(applies_season, v_season),
            applies_round        = COALESCE(applies_round, NEW.round),
            reason               = COALESCE(NEW.verdict, NEW.incident_type)
        WHERE id = v_time_id;
      END IF;
    ELSIF v_time_id IS NOT NULL THEN
      DELETE FROM pitboss.penalty_ledger WHERE id = v_time_id;
    END IF;

  ELSE
    -- Not a standing guilty ruling: drop what nobody has served yet. Served
    -- rows stay so the appeal revert can take their seconds back out.
    DELETE FROM pitboss.penalty_ledger
    WHERE incident_id = NEW.id
      AND removed_at IS NULL
      AND served_at IS NULL;
  END IF;

  RETURN NEW;
END;
$function$;

-- Round 9 tickets 50 and 51: the old trigger carried the seconds on the pp
-- rows. Their time rows were written by hand when the 15 s was added, so drop
-- the copy on the pp row to keep one home for it.
UPDATE pitboss.penalty_ledger
SET time_penalty_seconds = 0,
    time_label = NULL
WHERE incident_id IN (
  SELECT id FROM pitboss.incidents
  WHERE league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307' AND round = 9
)
AND penalty_type IN ('pp', 'grid')
AND time_penalty_seconds > 0;

-- Lapped finishers.
--
-- A lapped driver has no gap to the winner in seconds, so gap_seconds stays
-- empty and the results table, the card and the Discord post printed nothing
-- for that row. Record the status instead of guessing a time.
--
-- Round 9: TheTruthExperience (P11) was lapped at Singapore.

ALTER TABLE pitboss.results
  ADD COLUMN IF NOT EXISTS lapped boolean NOT NULL DEFAULT false;

CREATE OR REPLACE VIEW pitboss.results_with_team AS
 SELECT id,
    league_id,
    driver_id,
    season,
    round,
    track,
    qualifying_position,
    finish_position,
    dnf,
    dnf_reason,
    fastest_lap,
    points_earned,
    penalty_points_added,
    created_at,
    round_id,
    race_time_seconds,
    penalty_time_seconds,
    franchise_id,
    sprint_qualifying_position,
    sprint_finish_position,
    sprint_dnf,
    sprint_fastest_lap,
    sprint_points_earned,
    COALESCE(franchise_id, ( SELECT fr.franchise_id
           FROM pitboss.franchise_rosters fr
          WHERE fr.driver_id = r.driver_id AND fr.league_id = r.league_id AND fr.released_at IS NULL
          ORDER BY fr.signed_at DESC NULLS LAST
         LIMIT 1), ( SELECT dc.franchise_id
           FROM pitboss.driver_contracts dc
          WHERE dc.driver_id = r.driver_id AND dc.league_id = r.league_id AND dc.status = 'active'::text
          ORDER BY dc.created_at DESC
         LIMIT 1)) AS team_id,
    quali_time_seconds,
    best_lap_seconds,
    gap_seconds,
    estimated_race_seconds,
    lapped
   FROM pitboss.results r;

UPDATE pitboss.results
SET lapped = true
WHERE league_id = 'a3758f45-0cc1-4110-9e5f-49b3cceb7307'
  AND season = '1'
  AND round = 9
  AND finish_position = 11;

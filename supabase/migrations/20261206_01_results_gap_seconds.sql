-- Gap to the leader for a race that has no total times (abandoned or suspended
-- before the finish). The results card falls back to this when
-- race_time_seconds is NULL, so the card still carries the gaps the timing
-- tower showed instead of leaving the gap slot empty.
alter table pitboss.results add column if not exists gap_seconds numeric;

-- Appended at the end: CREATE OR REPLACE VIEW cannot reorder existing columns.
create or replace view pitboss.results_with_team as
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
    gap_seconds
   FROM pitboss.results r;

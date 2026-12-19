// FILE: src/lib/pitboss/incidentPenaltyRows.ts
//
// Builds the extra penalty_ledger rows for an incident ruling. Only the grid
// row is written here.
//
// The pp and time rows belong to pitboss.fn_sync_incident_to_penalty_ledger()
// (trigger trg_incidents_sync_penalty_ledger). Every ruling path updates the
// incident first, so the trigger has already written a typed pp row and a
// typed time row by the time this runs. Writing them here as well put two of
// each in the ledger, and the serving step then added the seconds twice.
// The grid row has no trigger behind it, so it is still built here.

export interface IncidentPenaltyInput {
  driverId: string
  leagueId: string
  incidentId: string
  issuedBy: string | null
  issuedAt: string
  reason: string
  // pitboss.incidents.season is TEXT; the ledger column is an integer.
  season: string | number | null
  round: number | null
  points: number
  timeSeconds: number
  gridPlaces: number
  gridBack: boolean
}

function toIntOrNull(v: unknown): number | null {
  if (v == null || String(v).trim() === '') return null
  const n = Number(v)
  return Number.isInteger(n) ? n : null
}

export function buildIncidentLedgerRows(p: IncidentPenaltyInput): Record<string, unknown>[] {
  const base = {
    driver_id:   p.driverId,
    league_id:   p.leagueId,
    incident_id: p.incidentId,
    issued_at:   p.issuedAt,
    issued_by:   p.issuedBy,
    source:      'incident',
    reason:      p.reason,
  }
  const appliesSeason = toIntOrNull(p.season)
  const rows: Record<string, unknown>[] = []

  if (p.gridPlaces > 0 || p.gridBack) {
    rows.push({
      ...base,
      penalty_type:   'grid',
      points:         0,
      grid_places:    p.gridPlaces > 0 ? p.gridPlaces : null,
      grid_back:      p.gridBack,
      applies_season: appliesSeason,
      applies_round:  p.round ?? null,
    })
  }
  return rows
}

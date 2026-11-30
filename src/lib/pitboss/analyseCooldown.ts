/**
 * Cooldown shared by every path that starts an AI steward analysis.
 *
 * A run costs a worker round trip (image pass + video pass + verdict), and
 * `pitboss.incidents.ai_analysed_at` only advances when the run succeeds. A run
 * that fails to parse therefore left the incident looking un-analysed, so each
 * repeat tap — or `/steward analyse` retry — paid for the calls again.
 *
 * The window is tracked per process, like the limiter in /api/pitboss/llm: it
 * stops a double tap or a retry storm on one instance, not a global lock. The
 * database timestamp is still honoured, so a recent successful run blocks a
 * repeat even after a cold start.
 */
export const ANALYSE_COOLDOWN_MS = 30_000

const attempts = new Map<string, number>()
const MAX_TRACKED = 5000

/**
 * Returns true when the caller may start an analysis now (recording the
 * attempt either way), false while the incident is inside the cooldown.
 */
export function claimAnalyseRun(
  incidentId: string,
  lastSavedIso?: string | null,
): boolean {
  const now = Date.now()
  const saved = lastSavedIso ? new Date(lastSavedIso).getTime() : 0
  const last = Math.max(attempts.get(incidentId) ?? 0, Number.isFinite(saved) ? saved : 0)

  if (now - last < ANALYSE_COOLDOWN_MS) return false

  attempts.set(incidentId, now)

  if (attempts.size > MAX_TRACKED) {
    for (const [id, at] of attempts) {
      if (now - at >= ANALYSE_COOLDOWN_MS) attempts.delete(id)
    }
  }

  return true
}

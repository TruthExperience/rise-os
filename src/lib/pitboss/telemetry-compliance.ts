/**
 * PitBoss — Phase 6 telemetry compliance scoring, dropout detection and export.
 *
 * One compliance record is produced per expected driver (confirmed check-in)
 * for a round's race session. Rules:
 *
 *   compliant (100)          Session in the round window, game data recorded,
 *                            and no early stop.
 *   suspicious_dropout (40)  Early stop within 60 seconds of an incident
 *                            report for the same driver.
 *   mid_session_dropout (60) Early stop (session ended before the session time
 *                            or lap count was done), or a live feed that went
 *                            stale while the session was still active.
 *   no_game_data (30)        Session connected, but no lap data was recorded.
 *   never_connected (0)      No telemetry session in the round window.
 *
 * The module is pure (no database access) so the rules can be tested.
 */

export type ComplianceStatus =
  | 'compliant'
  | 'suspicious_dropout'
  | 'mid_session_dropout'
  | 'no_game_data'
  | 'never_connected'

export interface ComplianceSnapshot {
  sessionTimeLeftS: number | null
  sessionDurationS: number | null
  totalLaps: number | null
  currentLap: number | null
  resultStatus: number | null
}

export interface ComplianceSessionInput {
  id: string
  driverId: string | null
  sessionUid: string
  sessionType: string
  track: string | null
  status: string
  startedAt: string
  endedAt: string | null
  lapCount: number
  liveUpdatedAt: string | null
  snapshot: ComplianceSnapshot | null
}

export interface ComplianceIncidentInput {
  id: string
  driverId: string | null
  createdAt: string
  incidentType: string | null
  lap: number | null
}

export interface ComplianceDriverInput {
  driverId: string
  name: string | null
}

export interface NearbyIncident {
  id: string
  incidentType: string | null
  createdAt: string
  secondsFromDropout: number
  lap: number | null
}

export interface ComplianceRecord {
  driverId: string
  driverName: string
  status: ComplianceStatus
  score: number
  sessionId: string | null
  sessionUid: string | null
  sessionType: string | null
  track: string | null
  startedAt: string | null
  endedAt: string | null
  lapCount: number
  dropoutAt: string | null
  dropoutReason: 'stale_live' | 'ended_early' | null
  remainingSeconds: number | null
  completedLaps: number | null
  totalLaps: number | null
  incidentNearby: NearbyIncident | null
  reasons: string[]
}

export interface ComplianceReport {
  leagueId: string
  leagueName: string
  roundId: string
  roundName: string
  roundNumber: number | null
  raceTime: string
  generatedAt: string
  windowStart: string
  windowEnd: string
  counts: Record<ComplianceStatus, number>
  averageScore: number
  incidentsConsidered: number
  records: ComplianceRecord[]
}

export const COMPLIANCE_WINDOW_BEFORE_MS = 2 * 60 * 60 * 1000
export const COMPLIANCE_WINDOW_AFTER_MS = 4 * 60 * 60 * 1000
/** A live feed with no new snapshot for this long is treated as dropped. */
export const LIVE_STALE_MS = 30_000
/** A dropout within this many milliseconds of an incident report is suspicious. */
export const SUSPICIOUS_DROPOUT_WINDOW_MS = 60_000
/** Minimum time left on the clock for a completed session to count as early. */
export const MIN_REMAINING_FOR_DROPOUT_S = 60

export const COMPLIANCE_STATUS_LABELS: Record<ComplianceStatus, string> = {
  compliant: 'Compliant',
  suspicious_dropout: 'Suspicious dropout',
  mid_session_dropout: 'Mid-session dropout',
  no_game_data: 'No game data',
  never_connected: 'Never connected',
}

export const COMPLIANCE_SCORES: Record<ComplianceStatus, number> = {
  compliant: 100,
  suspicious_dropout: 40,
  mid_session_dropout: 60,
  no_game_data: 30,
  never_connected: 0,
}

export function scoreForStatus(status: ComplianceStatus): number {
  return COMPLIANCE_SCORES[status]
}

export function complianceWindow(raceTime: string): { start: Date; end: Date } {
  const raceMs = Date.parse(raceTime)
  return {
    start: new Date(raceMs - COMPLIANCE_WINDOW_BEFORE_MS),
    end: new Date(raceMs + COMPLIANCE_WINDOW_AFTER_MS),
  }
}

const SESSION_TYPE_RANK: Record<string, number> = {
  race: 4,
  qualifying: 3,
  practice: 2,
  time_trial: 1,
}

function rankSessionType(type: string): number {
  return SESSION_TYPE_RANK[type] ?? 0
}

function pickSession(
  sessions: ComplianceSessionInput[],
  raceMs: number
): ComplianceSessionInput | null {
  if (sessions.length === 0) return null
  return [...sessions].sort((a, b) => {
    const byType = rankSessionType(b.sessionType) - rankSessionType(a.sessionType)
    if (byType !== 0) return byType
    if (b.lapCount !== a.lapCount) return b.lapCount - a.lapCount
    const da = Math.abs(Date.parse(a.startedAt) - raceMs)
    const db = Math.abs(Date.parse(b.startedAt) - raceMs)
    return da - db
  })[0]
}

interface DropoutDetection {
  reason: 'stale_live' | 'ended_early'
  dropoutAt: string
  remainingSeconds: number | null
  completedLaps: number | null
  totalLaps: number | null
}

function detectDropout(
  session: ComplianceSessionInput,
  nowMs: number
): DropoutDetection | null {
  const startedMs = Date.parse(session.startedAt)
  const endedMs = session.endedAt ? Date.parse(session.endedAt) : null
  const liveMs = session.liveUpdatedAt ? Date.parse(session.liveUpdatedAt) : null
  const lastDataMs = liveMs ?? endedMs ?? startedMs
  const snap = session.snapshot
  const remaining = snap?.sessionTimeLeftS ?? null
  const duration = snap?.sessionDurationS ?? null
  const totalLaps = snap?.totalLaps ?? null
  const currentLap = snap?.currentLap ?? null
  const resultStatus = snap?.resultStatus ?? null

  const active = session.status === 'active' && endedMs === null
  if (active) {
    if (
      nowMs - lastDataMs > LIVE_STALE_MS &&
      nowMs - startedMs > LIVE_STALE_MS
    ) {
      return {
        reason: 'stale_live',
        dropoutAt: new Date(lastDataMs).toISOString(),
        remainingSeconds: remaining,
        completedLaps: currentLap,
        totalLaps,
      }
    }
    return null
  }

  if (!snap) return null

  let endedEarly = false
  if (session.sessionType === 'race') {
    if (
      totalLaps !== null &&
      totalLaps > 0 &&
      currentLap !== null &&
      currentLap > 0 &&
      currentLap < totalLaps &&
      resultStatus !== 3
    ) {
      endedEarly = true
    } else if (
      (totalLaps === null || totalLaps <= 0) &&
      duration !== null &&
      duration > 0 &&
      remaining !== null &&
      remaining > MIN_REMAINING_FOR_DROPOUT_S
    ) {
      endedEarly = true
    }
  } else if (
    duration !== null &&
    duration > 0 &&
    remaining !== null &&
    remaining > MIN_REMAINING_FOR_DROPOUT_S
  ) {
    endedEarly = true
  }

  if (!endedEarly) return null
  return {
    reason: 'ended_early',
    dropoutAt: new Date(lastDataMs).toISOString(),
    remainingSeconds: remaining,
    completedLaps: currentLap,
    totalLaps,
  }
}

function findNearbyIncident(
  incidents: ComplianceIncidentInput[],
  driverId: string,
  dropoutAt: string
): NearbyIncident | null {
  const dropoutMs = Date.parse(dropoutAt)
  let best: NearbyIncident | null = null
  for (const incident of incidents) {
    if (incident.driverId !== driverId) continue
    const incidentMs = Date.parse(incident.createdAt)
    if (!Number.isFinite(incidentMs)) continue
    const diff = incidentMs - dropoutMs
    if (Math.abs(diff) > SUSPICIOUS_DROPOUT_WINDOW_MS) continue
    if (!best || Math.abs(diff) < Math.abs(best.secondsFromDropout * 1000)) {
      best = {
        id: incident.id,
        incidentType: incident.incidentType,
        createdAt: incident.createdAt,
        secondsFromDropout: Math.round(diff / 1000),
        lap: incident.lap,
      }
    }
  }
  return best
}

export function evaluateRoundCompliance(input: {
  leagueId: string
  leagueName: string
  roundId: string
  roundName: string
  roundNumber: number | null
  raceTime: string
  expectedDrivers: ComplianceDriverInput[]
  sessions: ComplianceSessionInput[]
  incidents: ComplianceIncidentInput[]
  now?: string
}): ComplianceReport {
  const nowMs = input.now ? Date.parse(input.now) : Date.now()
  const raceMs = Date.parse(input.raceTime)
  const { start, end } = complianceWindow(input.raceTime)

  const sessionsInWindow = input.sessions.filter((s) => {
    const t = Date.parse(s.startedAt)
    return Number.isFinite(t) && t >= start.getTime() && t <= end.getTime()
  })

  const seen = new Set<string>()
  const records: ComplianceRecord[] = []

  for (const driver of input.expectedDrivers) {
    if (seen.has(driver.driverId)) continue
    seen.add(driver.driverId)
    const driverName = driver.name?.trim() || 'Unknown driver'
    const session = pickSession(
      sessionsInWindow.filter((s) => s.driverId === driver.driverId),
      raceMs
    )

    if (!session) {
      records.push({
        driverId: driver.driverId,
        driverName,
        status: 'never_connected',
        score: COMPLIANCE_SCORES.never_connected,
        sessionId: null,
        sessionUid: null,
        sessionType: null,
        track: null,
        startedAt: null,
        endedAt: null,
        lapCount: 0,
        dropoutAt: null,
        dropoutReason: null,
        remainingSeconds: null,
        completedLaps: null,
        totalLaps: null,
        incidentNearby: null,
        reasons: ['No telemetry session in the session window.'],
      })
      continue
    }

    const snap = session.snapshot
    const hasGameData =
      session.lapCount > 0 ||
      (snap?.currentLap !== null && snap?.currentLap !== undefined && snap.currentLap > 0)

    if (!hasGameData) {
      records.push({
        driverId: driver.driverId,
        driverName,
        status: 'no_game_data',
        score: COMPLIANCE_SCORES.no_game_data,
        sessionId: session.id,
        sessionUid: session.sessionUid,
        sessionType: session.sessionType,
        track: session.track,
        startedAt: session.startedAt,
        endedAt: session.endedAt,
        lapCount: session.lapCount,
        dropoutAt: null,
        dropoutReason: null,
        remainingSeconds: snap?.sessionTimeLeftS ?? null,
        completedLaps: snap?.currentLap ?? null,
        totalLaps: snap?.totalLaps ?? null,
        incidentNearby: null,
        reasons: ['Connected, but no lap data was recorded.'],
      })
      continue
    }

    const dropout = detectDropout(session, nowMs)
    if (dropout) {
      const incident = findNearbyIncident(input.incidents, driver.driverId, dropout.dropoutAt)
      const suspicious = !!incident
      const status: ComplianceStatus = suspicious
        ? 'suspicious_dropout'
        : 'mid_session_dropout'
      const reasons: string[] = []
      if (dropout.reason === 'stale_live') {
        reasons.push('Live telemetry feed stopped while the session was active.')
      } else {
        reasons.push('Telemetry stopped before the session ended.')
      }
      if (dropout.remainingSeconds !== null && dropout.remainingSeconds > 0) {
        reasons.push(`${Math.round(dropout.remainingSeconds)}s left on the session clock.`)
      }
      if (incident) {
        reasons.push(
          `Incident report ${Math.abs(incident.secondsFromDropout)}s ${
            incident.secondsFromDropout >= 0 ? 'after' : 'before'
          } the dropout.`
        )
      }
      records.push({
        driverId: driver.driverId,
        driverName,
        status,
        score: COMPLIANCE_SCORES[status],
        sessionId: session.id,
        sessionUid: session.sessionUid,
        sessionType: session.sessionType,
        track: session.track,
        startedAt: session.startedAt,
        endedAt: session.endedAt,
        lapCount: session.lapCount,
        dropoutAt: dropout.dropoutAt,
        dropoutReason: dropout.reason,
        remainingSeconds: dropout.remainingSeconds,
        completedLaps: dropout.completedLaps,
        totalLaps: dropout.totalLaps,
        incidentNearby: incident,
        reasons,
      })
      continue
    }

    const reasons = [
      session.sessionType === 'race'
        ? 'Race session telemetry complete.'
        : `Matched ${session.sessionType} session; no early stop detected.`,
    ]
    records.push({
      driverId: driver.driverId,
      driverName,
      status: 'compliant',
      score: COMPLIANCE_SCORES.compliant,
      sessionId: session.id,
      sessionUid: session.sessionUid,
      sessionType: session.sessionType,
      track: session.track,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      lapCount: session.lapCount,
      dropoutAt: null,
      dropoutReason: null,
      remainingSeconds: snap?.sessionTimeLeftS ?? null,
      completedLaps: snap?.currentLap ?? null,
      totalLaps: snap?.totalLaps ?? null,
      incidentNearby: null,
      reasons,
    })
  }

  records.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score
    return a.driverName.localeCompare(b.driverName)
  })

  const counts: Record<ComplianceStatus, number> = {
    compliant: 0,
    suspicious_dropout: 0,
    mid_session_dropout: 0,
    no_game_data: 0,
    never_connected: 0,
  }
  for (const r of records) counts[r.status] += 1
  const averageScore =
    records.length > 0
      ? Math.round(records.reduce((sum, r) => sum + r.score, 0) / records.length)
      : 0

  return {
    leagueId: input.leagueId,
    leagueName: input.leagueName,
    roundId: input.roundId,
    roundName: input.roundName,
    roundNumber: input.roundNumber,
    raceTime: input.raceTime,
    generatedAt: new Date(nowMs).toISOString(),
    windowStart: start.toISOString(),
    windowEnd: end.toISOString(),
    counts,
    averageScore,
    incidentsConsidered: input.incidents.length,
    records,
  }
}

// ─── Exports ────────────────────────────────────────────────────────────────

function csvCell(value: unknown): string {
  if (value === null || value === undefined) return ''
  const text = String(value)
  if (/[",\r\n]/.test(text)) return `"${text.replace(/"/g, '""')}"`
  return text
}

export function complianceCsv(report: ComplianceReport): string {
  const header = [
    'League',
    'Round',
    'Race Start',
    'Driver',
    'Driver ID',
    'Status',
    'Score',
    'Session Type',
    'Track',
    'Session Started',
    'Session Ended',
    'Laps',
    'Dropout At',
    'Remaining Time (s)',
    'Completed Laps',
    'Total Laps',
    'Nearby Incident',
    'Incident Seconds From Dropout',
    'Reasons',
  ]
  const rows = report.records.map((r) => [
    report.leagueName,
    report.roundName,
    report.raceTime,
    r.driverName,
    r.driverId,
    COMPLIANCE_STATUS_LABELS[r.status],
    r.score,
    r.sessionType ?? '',
    r.track ?? '',
    r.startedAt ?? '',
    r.endedAt ?? '',
    r.lapCount,
    r.dropoutAt ?? '',
    r.remainingSeconds ?? '',
    r.completedLaps ?? '',
    r.totalLaps ?? '',
    r.incidentNearby ? r.incidentNearby.incidentType ?? 'Incident' : '',
    r.incidentNearby ? r.incidentNearby.secondsFromDropout : '',
    r.reasons.join(' '),
  ])
  return [header, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n')
}

export function complianceJson(report: ComplianceReport): string {
  return JSON.stringify(report, null, 2)
}

// Minimal dependency-free PDF writer (Helvetica / Courier base fonts).
interface PdfLine {
  text: string
  font?: 'regular' | 'bold' | 'mono'
  size?: number
}

function pdfText(value: string): string {
  const ascii = value
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[\u2013\u2014]/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/\t/g, ' ')
    .replace(/[^\x20-\x7e]/g, '?')
  return ascii.replace(/\\/g, '\\\\').replace(/\(/g, '\\(').replace(/\)/g, '\\)')
}

function padRight(value: string, width: number): string {
  if (value.length >= width) return value.slice(0, width - 1) + ' '
  return value.padEnd(width, ' ')
}

function buildPdf(lines: PdfLine[]): Buffer {
  const pageWidth = 595
  const pageHeight = 842
  const margin = 40
  const top = pageHeight - margin
  const bottom = margin
  const pageLines: Array<{ line: PdfLine; y: number }[]> = []
  let current: { line: PdfLine; y: number }[] = []
  let y = top
  for (const line of lines) {
    const size = line.size ?? 9
    const leading = line.font === 'mono' ? 10 : Math.max(11, size + 4)
    if (y - leading < bottom) {
      pageLines.push(current)
      current = []
      y = top
    }
    current.push({ line, y })
    y -= leading
  }
  pageLines.push(current)

  const fontRef = (font: 'regular' | 'bold' | 'mono') =>
    font === 'bold' ? '/F2' : font === 'mono' ? '/F3' : '/F1'

  const contentStreams = pageLines.map((items) => {
    const parts: string[] = ['BT']
    let currentFont = ''
    let currentSize = -1
    let currentY = 0
    for (const item of items) {
      const font = item.line.font ?? 'regular'
      const size = item.line.size ?? 9
      const ref = fontRef(font)
      if (ref !== currentFont || size !== currentSize) {
        parts.push(`${ref} ${size} Tf`)
        currentFont = ref
        currentSize = size
      }
      if (item.y !== currentY) {
        parts.push(`1 0 0 1 ${margin} ${item.y.toFixed(1)} Tm`)
        currentY = item.y
      }
      parts.push(`(${pdfText(item.line.text)}) Tj`)
    }
    parts.push('ET')
    return parts.join('\n')
  })

  const objects: string[] = []
  const pageCount = contentStreams.length
  // Object numbering: 1 catalog, 2 pages, 3 regular, 4 bold, 5 mono,
  // then a page object and a content stream for each page.
  const firstPageObj = 6
  const kids = Array.from(
    { length: pageCount },
    (_, i) => `${firstPageObj + i * 2} 0 R`
  ).join(' ')
  objects[1] = '<< /Type /Catalog /Pages 2 0 R >>'
  objects[2] = `<< /Type /Pages /Kids [${kids}] /Count ${pageCount} >>`
  objects[3] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>'
  objects[4] = '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold >>'
  objects[5] = '<< /Type /Font /Subtype /Type1 /BaseFont /Courier >>'
  contentStreams.forEach((stream, i) => {
    const pageObj = firstPageObj + i * 2
    const contentObj = pageObj + 1
    objects[pageObj] =
      `<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${pageWidth} ${pageHeight}] ` +
      `/Resources << /Font << /F1 3 0 R /F2 4 0 R /F3 5 0 R >> >> ` +
      `/Contents ${contentObj} 0 R >>`
    objects[contentObj] = `<< /Length ${Buffer.byteLength(stream, 'latin1')} >>\nstream\n${stream}\nendstream`
  })

  const chunks: Buffer[] = []
  let offset = 0
  const push = (text: string) => {
    const buf = Buffer.from(text, 'latin1')
    chunks.push(buf)
    offset += buf.length
  }
  push('%PDF-1.4\n%\xE2\xE3\xCF\xD3\n')
  const offsets: number[] = []
  for (let i = 1; i < objects.length; i++) {
    offsets[i] = offset
    push(`${i} 0 obj\n${objects[i]}\nendobj\n`)
  }
  const xrefOffset = offset
  push(`xref\n0 ${objects.length}\n`)
  push('0000000000 65535 f \n')
  for (let i = 1; i < objects.length; i++) {
    push(`${String(offsets[i]).padStart(10, '0')} 00000 n \n`)
  }
  push(
    `trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${xrefOffset}\n%%EOF\n`
  )
  return Buffer.concat(chunks)
}

export function compliancePdf(report: ComplianceReport): Buffer {
  const lines: PdfLine[] = []
  lines.push({ text: 'PitBoss Telemetry Compliance Report', font: 'bold', size: 16 })
  lines.push({ text: `${report.leagueName} — ${report.roundName}`, font: 'bold', size: 11 })
  lines.push({
    text: `Race start: ${report.raceTime}   Generated: ${report.generatedAt}`,
    font: 'regular',
    size: 9,
  })
  lines.push({
    text: `Session window: ${report.windowStart} to ${report.windowEnd}`,
    font: 'regular',
    size: 9,
  })
  lines.push({ text: '', size: 6 })
  lines.push({
    text:
      `Summary: ${report.records.length} drivers, average score ${report.averageScore}% — ` +
      `compliant ${report.counts.compliant}, suspicious dropout ${report.counts.suspicious_dropout}, ` +
      `mid-session dropout ${report.counts.mid_session_dropout}, no game data ${report.counts.no_game_data}, ` +
      `never connected ${report.counts.never_connected}`,
    font: 'regular',
    size: 9,
  })
  lines.push({ text: '', size: 6 })

  const header =
    padRight('Driver', 23) +
    padRight('Score', 6) +
    padRight('Status', 22) +
    padRight('Laps', 5) +
    padRight('Dropout (UTC)', 21) +
    'Notes'
  lines.push({ text: header, font: 'mono', size: 8 })
  lines.push({ text: '-'.repeat(100), font: 'mono', size: 8 })

  for (const r of report.records) {
    const notes = r.reasons.join(' ')
    const row =
      padRight(r.driverName, 23) +
      padRight(String(r.score), 6) +
      padRight(COMPLIANCE_STATUS_LABELS[r.status], 22) +
      padRight(String(r.lapCount), 5) +
      padRight(r.dropoutAt ? r.dropoutAt.replace('T', ' ').slice(0, 19) : '-', 21) +
      notes
    lines.push({ text: row.slice(0, 108), font: 'mono', size: 8 })
  }
  if (report.records.length === 0) {
    lines.push({ text: 'No confirmed drivers for this round.', font: 'regular', size: 9 })
  }
  lines.push({ text: '', size: 6 })
  lines.push({
    text: 'Scoring: compliant 100, mid-session dropout 60, suspicious dropout 40, no game data 30, never connected 0.',
    font: 'regular',
    size: 8,
  })
  lines.push({
    text: 'Suspicious dropout: a dropout within 60 seconds of an incident report for the same driver.',
    font: 'regular',
    size: 8,
  })
  return buildPdf(lines)
}

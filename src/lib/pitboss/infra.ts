// PitBoss — Phase 1 infrastructure mesh and QA gate helpers (pure, testable).

export const MESH_EXPECTED_NODES = 4
export const NODE_HEARTBEAT_STALE_MS = 90_000
export const NODE_OFFLINE_MS = 5 * 60_000
export const NODE_QUORUM = 3

export const NODE_ROLES = ['core', 'edge', 'standby'] as const
export type NodeRole = (typeof NODE_ROLES)[number]

export const NODE_ROLE_LABELS: Record<NodeRole, string> = {
  core: 'Core',
  edge: 'Edge',
  standby: 'Standby',
}

export interface InfraNodeRow {
  id: string
  name: string
  role: NodeRole
  region: string | null
  publicIp: string | null
  version: string | null
  status: 'online' | 'degraded'
  startedAt: string | null
  lastHeartbeatAt: string
  metadata: Record<string, unknown>
}

export type NodeHealth = 'online' | 'stale' | 'offline'

export interface MeshNodeSummary extends InfraNodeRow {
  health: NodeHealth
  heartbeatAgeSeconds: number
}

export interface MeshSummary {
  expected: number
  registered: number
  live: number
  stale: number
  offline: number
  healthy: boolean
  quorum: boolean
  activeCore: string | null
  failover: boolean
  nodes: MeshNodeSummary[]
  checkedAt: string
}

export function nodeHealth(lastHeartbeatAt: string, nowMs: number): NodeHealth {
  const t = Date.parse(lastHeartbeatAt)
  if (!Number.isFinite(t)) return 'offline'
  const age = Math.max(0, nowMs - t)
  if (age <= NODE_HEARTBEAT_STALE_MS) return 'online'
  if (age <= NODE_OFFLINE_MS) return 'stale'
  return 'offline'
}

export function summarizeMesh(
  nodes: InfraNodeRow[],
  nowMs: number = Date.now(),
  expected: number = MESH_EXPECTED_NODES
): MeshSummary {
  const summaries: MeshNodeSummary[] = nodes
    .map((node) => {
      const t = Date.parse(node.lastHeartbeatAt)
      return {
        ...node,
        health: nodeHealth(node.lastHeartbeatAt, nowMs),
        heartbeatAgeSeconds: Number.isFinite(t)
          ? Math.max(0, Math.round((nowMs - t) / 1000))
          : 0,
      }
    })
    .sort((a, b) => {
      const roleOrder = NODE_ROLES.indexOf(a.role) - NODE_ROLES.indexOf(b.role)
      if (roleOrder !== 0) return roleOrder
      return a.id.localeCompare(b.id)
    })

  const live = summaries.filter((n) => n.health === 'online')
  const byLatest = (list: MeshNodeSummary[]) =>
    [...list].sort(
      (a, b) => Date.parse(b.lastHeartbeatAt) - Date.parse(a.lastHeartbeatAt)
    )[0] ?? null
  const liveCore = byLatest(live.filter((n) => n.role === 'core'))
  const liveStandby = byLatest(live.filter((n) => n.role === 'standby'))
  const activeCore = liveCore ?? liveStandby
  const failover = !liveCore && !!liveStandby

  return {
    expected,
    registered: summaries.length,
    live: live.length,
    stale: summaries.filter((n) => n.health === 'stale').length,
    offline: summaries.filter((n) => n.health === 'offline').length,
    healthy: live.length >= expected,
    quorum: live.length >= NODE_QUORUM,
    activeCore: activeCore?.id ?? null,
    failover,
    nodes: summaries,
    checkedAt: new Date(nowMs).toISOString(),
  }
}

// ─── QA gates and phased build plan ─────────────────────────────────────────

export const QA_GATE_IDS = [
  'functional',
  'secure',
  'synced',
  'performant',
  'commissioner',
  'mobile',
] as const

export type QaGateId = (typeof QA_GATE_IDS)[number]
export type QaGateStatus = 'pending' | 'pass' | 'fail'

export const QA_GATES: Array<{ id: QaGateId; label: string }> = [
  { id: 'functional', label: 'Functional' },
  { id: 'secure', label: 'Secure' },
  { id: 'synced', label: 'Synced' },
  { id: 'performant', label: 'Performant' },
  { id: 'commissioner', label: 'Commissioner-verified' },
  { id: 'mobile', label: 'Mobile' },
]

export interface QaGateEntry {
  status: QaGateStatus
  notes: string
}

export type QaGates = Record<QaGateId, QaGateEntry>

export interface PhaseDefinition {
  phase: number
  name: string
  build: string
  qaGate: string
}

export const PHASES: PhaseDefinition[] = [
  {
    phase: 1,
    name: 'Infrastructure',
    build: 'Oracle 4-node VPS mesh + Supabase schema',
    qaGate: '4 nodes live, DB responding',
  },
  {
    phase: 2,
    name: 'Authentication',
    build: 'Email + Discord OAuth + bidirectional role sync',
    qaGate: 'Login works, Discord role assigned',
  },
  {
    phase: 3,
    name: 'League system',
    build: 'Multi-league, onboarding wizard, application flow',
    qaGate: 'TRL + WSC created, sovereign',
  },
  {
    phase: 4,
    name: 'Certification',
    build: 'Exams, AI questions, lockout, tokens, practical scenario',
    qaGate: 'Full exam flow end to end',
  },
  {
    phase: 5,
    name: 'Discord Bot',
    build: 'All commands, role sync, DMs, event attendance',
    qaGate: 'Bot live, roles sync, DMs firing',
  },
  {
    phase: 6,
    name: 'Telemetry',
    build: 'UDP client + server + compliance detection + export/import',
    qaGate: 'Live data flowing to Supabase',
  },
  {
    phase: 7,
    name: 'Live Race Director Dashboard',
    build: 'Minimap, all car data, flags',
    qaGate: 'Real-time race data visible',
  },
  {
    phase: 8,
    name: 'Incidents + Penalties',
    build: 'Full stewards workflow, AI pre-analysis',
    qaGate: 'Incident filed to ruling complete',
  },
  {
    phase: 9,
    name: 'Governance',
    build: 'BSAC, CRRB, Council, SLB, judicial framework',
    qaGate: 'Full judicial flow working',
  },
  {
    phase: 10,
    name: 'Financials',
    build: 'Wallets, cap, luxury tax, contracts, transfers',
    qaGate: 'Financial system balanced',
  },
  {
    phase: 11,
    name: 'Race Operations',
    build: 'Auto results, standings, calendar, formats',
    qaGate: 'Auto results populating',
  },
  {
    phase: 12,
    name: 'AI Layer',
    build: 'Coach, analytics, anti-cheat, narrative, PDR',
    qaGate: 'All AI features returning data',
  },
  {
    phase: 13,
    name: 'Broadcast + Media + Community + Content tools',
    build: 'VOD, stream links, race reports, graphics, community tools',
    qaGate: 'Full media layer live',
  },
  {
    phase: 14,
    name: 'Advanced',
    build: 'White label, public API, plugins, payments, marketplace',
    qaGate: 'Platform ready for new leagues',
  },
  {
    phase: 15,
    name: 'Master Specification PDF',
    build: 'Final document + platform launch',
    qaGate: 'Complete, signed off, published',
  },
]

export function emptyGates(): QaGates {
  return Object.fromEntries(
    QA_GATE_IDS.map((id) => [id, { status: 'pending', notes: '' }])
  ) as QaGates
}

export function normalizeGates(raw: unknown): QaGates {
  const gates = emptyGates()
  if (!raw || typeof raw !== 'object') return gates
  for (const id of QA_GATE_IDS) {
    const entry = (raw as any)[id]
    if (!entry || typeof entry !== 'object') continue
    const status: QaGateStatus =
      entry.status === 'pass' || entry.status === 'fail' ? entry.status : 'pending'
    gates[id] = {
      status,
      notes: typeof entry.notes === 'string' ? entry.notes.slice(0, 2000) : '',
    }
  }
  return gates
}

export interface PhaseReadiness {
  allGatesPassed: boolean
  infrastructureReady: boolean
  canSignOff: boolean
  blockers: string[]
}

export function evaluatePhaseReadiness(input: {
  phase: number
  gates: QaGates
  mesh?: { live: number; expected: number; healthy: boolean } | null
  dbOk?: boolean | null
  leagueSystem?: { trl: boolean; wsc: boolean; unisolated: string[] } | null
  examFlow?: {
    roleRequirements: number
    activeQuestions: number
    passedCerts: number
    activeLicences: number
    practicalRoles: number
    practicalPassed: number
  } | null
  discordBot?: {
    tokenSet: boolean
    applicationIdSet: boolean
    roleSyncOk: number
    checkinPosts: number
    checkinResponses: number
    dmOk: number
    dmFailed: number
  } | null
}): PhaseReadiness {
  const blockers: string[] = []
  for (const gate of QA_GATES) {
    if (input.gates[gate.id]?.status !== 'pass') {
      blockers.push(`${gate.label} gate is not passed`)
    }
  }
  const allGatesPassed = blockers.length === 0
  let infrastructureReady = true
  if (input.phase === 1) {
    const mesh = input.mesh
    if (!mesh) {
      infrastructureReady = false
      blockers.push('Mesh status is not available')
    } else {
      if (!mesh.healthy || mesh.live < mesh.expected) {
        infrastructureReady = false
        blockers.push(`4 nodes live required: ${mesh.live} of ${mesh.expected} live`)
      }
    }
    if (input.dbOk !== true) {
      infrastructureReady = false
      blockers.push('Database health check is not passing')
    }
  }
  if (input.phase === 3) {
    const ls = input.leagueSystem
    if (!ls) {
      blockers.push('League system status is not available')
    } else {
      if (!ls.trl) blockers.push('TRL league is missing')
      if (!ls.wsc) blockers.push('WSC league is missing')
      if (ls.unisolated.length > 0) {
        blockers.push(`Leagues not isolated: ${ls.unisolated.join(', ')}`)
      }
    }
  }
  if (input.phase === 4) {
    const flow = input.examFlow
    if (!flow) {
      blockers.push('Exam flow status is not available')
    } else {
      if (flow.roleRequirements < 1) blockers.push('No role requirements configured')
      if (flow.activeQuestions < 1) blockers.push('No active exam questions')
      if (flow.passedCerts < 1) blockers.push('No passed certification yet')
      if (flow.activeLicences < 1) blockers.push('No active licence issued')
      if (flow.practicalRoles < 1) blockers.push('No practical scenario roles configured')
      if (flow.practicalPassed < 1) blockers.push('No practical scenario passed yet')
    }
  }
  if (input.phase === 5) {
    const bot = input.discordBot
    if (!bot) {
      blockers.push('Discord bot status is not available')
    } else {
      if (!bot.tokenSet) blockers.push('Discord bot token is not configured')
      if (!bot.applicationIdSet) blockers.push('Discord bot application ID is not set')
      if (bot.roleSyncOk < 1) blockers.push('No successful role sync run yet')
      if (bot.checkinPosts < 1) blockers.push('No event attendance post yet')
      if (bot.checkinResponses < 1) blockers.push('No event attendance response yet')
      if (bot.dmOk < 1) blockers.push('No successful DM sent yet')
    }
  }
  return {
    allGatesPassed,
    infrastructureReady,
    canSignOff: allGatesPassed && infrastructureReady && blockers.length === 0,
    blockers,
  }
}

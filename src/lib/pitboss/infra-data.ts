// PitBoss — Phase 1 infrastructure registry, health checks and QA sign-offs.
// Server-only.
import { createAdminClient } from '@/lib/supabase/server'
import {
  MESH_EXPECTED_NODES,
  NODE_ROLES,
  PHASES,
  emptyGates,
  evaluatePhaseReadiness,
  normalizeGates,
  summarizeMesh,
  type InfraNodeRow,
  type MeshSummary,
  type NodeRole,
  type QaGates,
  type PhaseReadiness,
} from '@/lib/pitboss/infra'
import { getDiscordBotReadiness } from '@/lib/pitboss/discord-bot-data'

const NODE_ID_RE = /^[a-z0-9][a-z0-9_-]{1,47}$/
const IP_RE = /^[0-9a-fA-F:.]{2,45}$/

function toNodeRow(row: any): InfraNodeRow {
  return {
    id: String(row.id),
    name: String(row.name ?? row.id),
    role: (NODE_ROLES as readonly string[]).includes(row.role)
      ? (row.role as NodeRole)
      : 'edge',
    region: row.region ?? null,
    publicIp: row.public_ip ?? null,
    version: row.version ?? null,
    status: row.status === 'degraded' ? 'degraded' : 'online',
    startedAt: row.started_at ? new Date(row.started_at).toISOString() : null,
    lastHeartbeatAt: new Date(row.last_heartbeat_at).toISOString(),
    metadata:
      row.metadata && typeof row.metadata === 'object' && !Array.isArray(row.metadata)
        ? row.metadata
        : {},
  }
}

export async function getInfraNodes(): Promise<InfraNodeRow[]> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('infra_nodes')
    .select('*')
    .order('id', { ascending: true })
  if (error) throw error
  return ((data ?? []) as any[]).map(toNodeRow)
}

export interface DbHealth {
  ok: boolean
  latencyMs: number
  error: string | null
}

export async function checkDatabaseHealth(): Promise<DbHealth> {
  const admin = createAdminClient()
  const started = Date.now()
  const { error } = await admin
    .schema('pitboss')
    .from('infra_nodes')
    .select('id')
    .limit(1)
  return {
    ok: !error,
    latencyMs: Date.now() - started,
    error: error?.message ?? null,
  }
}

export interface HeartbeatInput {
  id?: unknown
  name?: unknown
  role?: unknown
  region?: unknown
  publicIp?: unknown
  version?: unknown
  status?: unknown
  startedAt?: unknown
  metadata?: unknown
}

function limitedString(value: unknown, max: number): string | null {
  if (typeof value !== 'string') return null
  const trimmed = value.trim()
  return trimmed ? trimmed.slice(0, max) : null
}

export async function recordHeartbeat(input: HeartbeatInput): Promise<InfraNodeRow> {
  const id = typeof input.id === 'string' ? input.id.trim().toLowerCase() : ''
  if (!NODE_ID_RE.test(id)) {
    throw new Error('id must be 2-48 characters: lowercase letters, numbers, - or _')
  }
  const role = typeof input.role === 'string' ? input.role.trim().toLowerCase() : ''
  if (!(NODE_ROLES as readonly string[]).includes(role)) {
    throw new Error('role must be core, edge or standby')
  }
  const name = limitedString(input.name, 80) ?? id
  const region = limitedString(input.region, 60)
  const version = limitedString(input.version, 40)
  const rawIp = limitedString(input.publicIp, 45)
  const publicIp = rawIp && IP_RE.test(rawIp) ? rawIp : null
  const status = input.status === 'degraded' ? 'degraded' : 'online'

  let startedAt: string | null = null
  if (typeof input.startedAt === 'string') {
    const t = Date.parse(input.startedAt)
    if (Number.isFinite(t)) startedAt = new Date(t).toISOString()
  }

  let metadata: Record<string, unknown> = {}
  if (input.metadata && typeof input.metadata === 'object' && !Array.isArray(input.metadata)) {
    const json = JSON.stringify(input.metadata)
    if (json.length <= 4000) metadata = input.metadata as Record<string, unknown>
  }

  const now = new Date().toISOString()
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('infra_nodes')
    .upsert(
      {
        id,
        name,
        role,
        region,
        public_ip: publicIp,
        version,
        status,
        started_at: startedAt,
        last_heartbeat_at: now,
        metadata,
        updated_at: now,
      },
      { onConflict: 'id' }
    )
    .select('*')
    .single()
  if (error) throw error
  return toNodeRow(data)
}

export interface PublicNode {
  id: string
  name: string
  role: NodeRole
  region: string | null
  health: MeshSummary['nodes'][number]['health']
  heartbeatAgeSeconds: number
  version: string | null
}

export interface PublicMesh extends Omit<MeshSummary, 'nodes'> {
  nodes: PublicNode[]
}

export function publicMesh(mesh: MeshSummary): PublicMesh {
  return {
    ...mesh,
    nodes: mesh.nodes.map((n) => ({
      id: n.id,
      name: n.name,
      role: n.role,
      region: n.region,
      health: n.health,
      heartbeatAgeSeconds: n.heartbeatAgeSeconds,
      version: n.version,
    })),
  }
}

export async function getPublicHealth() {
  const admin = createAdminClient()
  const started = Date.now()
  const { data, error } = await admin
    .schema('pitboss')
    .from('infra_nodes')
    .select('*')
    .order('id', { ascending: true })
  if (error) console.error('[infra/health] database check failed:', error.message)
  const db = {
    ok: !error,
    latencyMs: Date.now() - started,
    error: error ? 'Database check failed' : null,
  }
  const nodes = !error ? ((data ?? []) as any[]).map(toNodeRow) : []
  const mesh = summarizeMesh(nodes, Date.now(), MESH_EXPECTED_NODES)
  return { ok: db.ok, db, mesh: publicMesh(mesh), serverTime: new Date().toISOString() }
}

// Platform owner access for QA, infrastructure and platform auth tools.
// If PITBOSS_ADMIN_DISCORD_IDS is set, only those Discord ids get access.
// Otherwise only league owners (is_owner = true) get access.
// Co-owners, commissioners and other league staff do not get access.
export async function isPlatformAdmin(driver: {
  id: string
  discordId: string | null
}): Promise<boolean> {
  const envIds = (process.env.PITBOSS_ADMIN_DISCORD_IDS ?? '')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean)
  if (envIds.length > 0) {
    return Boolean(driver.discordId && envIds.includes(driver.discordId))
  }

  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('pitboss')
    .from('driver_leagues')
    .select('league_id')
    .eq('driver_id', driver.id)
    .eq('is_owner', true)
    .limit(1)
  if (error) return false
  return (data ?? []).length > 0
}

async function getLeagueSystemReadiness(): Promise<{
  trl: boolean
  wsc: boolean
  unisolated: string[]
} | null> {
  const admin = createAdminClient()
  const { data, error } = await admin
    .schema('rise_os')
    .from('leagues')
    .select('id, name, slug, isolated')
  if (error) return null
  const rows = ((data ?? []) as any[]).map((l) => ({
    id: l.id,
    name: l.name,
    slug: l.slug,
    isolated: l.isolated,
  }))
  const trl = rows.some((l) => String(l.slug ?? '').toLowerCase() === 'trl')
  const wsc = rows.some((l) => String(l.slug ?? '').toLowerCase() === 'wsc')
  const unisolated = rows
    .filter((l) => l.isolated !== true)
    .map((l) => String(l.slug || l.name || l.id))
  return { trl, wsc, unisolated }
}

async function getExamFlowReadiness(): Promise<{
  roleRequirements: number
  activeQuestions: number
  passedCerts: number
  activeLicences: number
  practicalRoles: number
  practicalPassed: number
} | null> {
  const admin = createAdminClient()
  const count = async (query: PromiseLike<{ count: number | null; error: any }>) => {
    const { count: n, error } = await query
    return error ? null : n ?? 0
  }
  const [requirements, questions, passed, licences, practicalRoles, practicalPassed] =
    await Promise.all([
      count(admin.schema('pitboss').from('role_requirements').select('id', { count: 'exact', head: true })),
      count(admin.schema('pitboss').from('questions').select('id', { count: 'exact', head: true }).eq('active', true)),
      count(admin.schema('pitboss').from('certifications').select('id', { count: 'exact', head: true }).eq('status', 'passed')),
      count(admin.schema('pitboss').from('licences').select('id', { count: 'exact', head: true }).eq('status', 'active')),
      count(admin.schema('pitboss').from('role_requirements').select('id', { count: 'exact', head: true }).eq('practical_required', true)),
      count(admin.schema('pitboss').from('certifications').select('id', { count: 'exact', head: true }).eq('practical_status', 'passed')),
    ])
  if (
    requirements === null ||
    questions === null ||
    passed === null ||
    licences === null ||
    practicalRoles === null ||
    practicalPassed === null
  ) {
    return null
  }
  return {
    roleRequirements: requirements,
    activeQuestions: questions,
    passedCerts: passed,
    activeLicences: licences,
    practicalRoles,
    practicalPassed,
  }
}

// ─── QA sign-offs ───────────────────────────────────────────────────────────

export interface QaPhaseState {
  phase: number
  name: string
  build: string
  qaGate: string
  gates: QaGates
  status: 'in_progress' | 'signed_off'
  notes: string | null
  signedOffAt: string | null
  signedOffBy: string | null
  readiness: PhaseReadiness
}

export async function getQaOverview() {
  const admin = createAdminClient()
  const [nodesRes, signoffsRes, db] = await Promise.all([
    admin.schema('pitboss').from('infra_nodes').select('*').order('id', { ascending: true }),
    admin.schema('pitboss').from('qa_signoffs').select('*'),
    checkDatabaseHealth(),
  ])
  if (nodesRes.error) throw nodesRes.error
  if (signoffsRes.error) throw signoffsRes.error

  const nodes = ((nodesRes.data ?? []) as any[]).map(toNodeRow)
  const mesh = summarizeMesh(nodes, Date.now(), MESH_EXPECTED_NODES)
  const [leagueSystem, examFlow, discordBot] = await Promise.all([
    getLeagueSystemReadiness(),
    getExamFlowReadiness(),
    getDiscordBotReadiness(),
  ])
  const signoffs = new Map<string, any>(
    ((signoffsRes.data ?? []) as any[]).map((row) => [String(row.phase), row])
  )

  const phases: QaPhaseState[] = PHASES.map((def) => {
    const row = signoffs.get(String(def.phase))
    const gates = row ? normalizeGates(row.gates) : emptyGates()
    const readiness = evaluatePhaseReadiness({
      phase: def.phase,
      gates,
      mesh: def.phase === 1 ? { live: mesh.live, expected: mesh.expected, healthy: mesh.healthy } : null,
      dbOk: def.phase === 1 ? db.ok : null,
      leagueSystem: def.phase === 3 ? leagueSystem : null,
      examFlow: def.phase === 4 ? examFlow : null,
      discordBot: def.phase === 5 ? discordBot : null,
    })
    return {
      phase: def.phase,
      name: def.name,
      build: def.build,
      qaGate: def.qaGate,
      gates,
      status: row?.status === 'signed_off' ? 'signed_off' : 'in_progress',
      notes: row?.notes ?? null,
      signedOffAt: row?.signed_off_at ? new Date(row.signed_off_at).toISOString() : null,
      signedOffBy: row?.signed_off_by ?? null,
      readiness,
    }
  })

  return {
    phases,
    mesh: publicMesh(mesh),
    db: { ok: db.ok, latencyMs: db.latencyMs, error: db.error },
    serverTime: new Date().toISOString(),
  }
}

export class QaBlockedError extends Error {
  blockers: string[]
  constructor(blockers: string[]) {
    super('Phase cannot be signed off yet')
    this.blockers = blockers
  }
}

export async function saveQa(input: {
  phase: number
  gates: unknown
  notes?: unknown
  signOff?: boolean
  driverId: string
}): Promise<QaPhaseState> {
  const def = PHASES.find((p) => p.phase === input.phase)
  if (!def) throw new Error('phase must be between 1 and 15')
  const gates = normalizeGates(input.gates)
  const notes = typeof input.notes === 'string' ? input.notes.slice(0, 4000) : null

  const admin = createAdminClient()
  if (input.signOff) {
    const [nodesRes, db] = await Promise.all([
      admin.schema('pitboss').from('infra_nodes').select('*').order('id', { ascending: true }),
      checkDatabaseHealth(),
    ])
    if (nodesRes.error) throw nodesRes.error
    const mesh = summarizeMesh(
      ((nodesRes.data ?? []) as any[]).map(toNodeRow),
      Date.now(),
      MESH_EXPECTED_NODES
    )
    const leagueSystem = def.phase === 3 ? await getLeagueSystemReadiness() : null
    const examFlow = def.phase === 4 ? await getExamFlowReadiness() : null
    const discordBot = def.phase === 5 ? await getDiscordBotReadiness() : null
    const readiness = evaluatePhaseReadiness({
      phase: def.phase,
      gates,
      mesh:
        def.phase === 1
          ? { live: mesh.live, expected: mesh.expected, healthy: mesh.healthy }
          : null,
      dbOk: def.phase === 1 ? db.ok : null,
      leagueSystem,
      examFlow,
      discordBot,
    })
    if (!readiness.canSignOff) throw new QaBlockedError(readiness.blockers)
  }

  const now = new Date().toISOString()
  const { data, error } = await admin
    .schema('pitboss')
    .from('qa_signoffs')
    .upsert(
      {
        phase: def.phase,
        phase_name: def.name,
        gates,
        status: input.signOff ? 'signed_off' : 'in_progress',
        notes,
        signed_off_by: input.signOff ? input.driverId : null,
        signed_off_at: input.signOff ? now : null,
        updated_at: now,
      },
      { onConflict: 'phase' }
    )
    .select('*')
    .single()
  if (error) throw error
  if (!data) throw new Error('Failed to save QA record')

  const overview = await getQaOverview()
  const phase = overview.phases.find((p) => p.phase === def.phase)
  if (!phase) throw new Error('Failed to load QA phase')
  return phase
}

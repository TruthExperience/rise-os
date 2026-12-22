// src/app/api/pitboss/infra/heartbeat/route.ts
//
// Receives heartbeats from the Oracle mesh nodes. Authenticated with the shared
// INFRA_HEARTBEAT_SECRET (Bearer token).
import { NextRequest, NextResponse } from 'next/server'
import { timingSafeEqual } from 'node:crypto'
import { recordHeartbeat, getInfraNodes, publicMesh } from '@/lib/pitboss/infra-data'
import { summarizeMesh, MESH_EXPECTED_NODES } from '@/lib/pitboss/infra'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

function authorised(req: NextRequest): boolean {
  const want = process.env.INFRA_HEARTBEAT_SECRET
  const got = (req.headers.get('authorization') ?? '').replace(/^Bearer\s+/i, '')
  if (!want || !got) return false
  const a = Buffer.from(got)
  const b = Buffer.from(want)
  return a.length === b.length && timingSafeEqual(a, b)
}

export async function POST(req: NextRequest) {
  if (!authorised(req)) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: noStore })
  }
  const body = await req.json().catch(() => null)
  if (!body || typeof body !== 'object') {
    return NextResponse.json({ error: 'Invalid JSON body' }, { status: 400, headers: noStore })
  }
  try {
    const node = await recordHeartbeat(body)
    const nodes = await getInfraNodes()
    const mesh = summarizeMesh(nodes, Date.now(), MESH_EXPECTED_NODES)
    return NextResponse.json(
      {
        ok: true,
        node: {
          id: node.id,
          name: node.name,
          role: node.role,
          status: node.status,
          lastHeartbeatAt: node.lastHeartbeatAt,
        },
        mesh: publicMesh(mesh),
      },
      { headers: noStore }
    )
  } catch (error: any) {
    const message = String(error?.message ?? 'Heartbeat failed')
    const badInput = /must be|Invalid/.test(message)
    return NextResponse.json(
      { error: message },
      { status: badInput ? 400 : 500, headers: noStore }
    )
  }
}

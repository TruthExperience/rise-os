// src/app/api/pitboss/infra/status/route.ts
//
// Admin view of the Oracle VPS mesh: every registered node, health summary and
// database latency. Platform admins only.
import { NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import {
  checkDatabaseHealth,
  getInfraNodes,
  isPlatformAdmin,
} from '@/lib/pitboss/infra-data'
import { MESH_EXPECTED_NODES, summarizeMesh } from '@/lib/pitboss/infra'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

export async function GET() {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!(await isPlatformAdmin(driver))) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
  }
  try {
    const [nodes, db] = await Promise.all([getInfraNodes(), checkDatabaseHealth()])
    const mesh = summarizeMesh(nodes, Date.now(), MESH_EXPECTED_NODES)
    return NextResponse.json(
      { nodes: mesh.nodes, mesh, db, expectedNodes: MESH_EXPECTED_NODES, serverTime: new Date().toISOString() },
      { headers: noStore }
    )
  } catch (error: any) {
    console.error('[infra/status] GET failed:', error?.message)
    return NextResponse.json({ error: 'Lookup failed' }, { status: 500, headers: noStore })
  }
}

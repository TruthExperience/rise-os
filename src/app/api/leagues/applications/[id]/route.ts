// Commissioner approval gate for league applications.
//
// PATCH /api/leagues/applications/<id>  { action: "approve" | "deny", note? }
// League admins (owner, co-owner, commissioner) or platform admins only.
// Approving joins the applicant through rise_os.join_league().
import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/supabase/server'
import { getSupabaseUserId } from '@/lib/getSupabaseUserId'
import { isPlatformAdmin } from '@/lib/pitboss/infra-data'
import { isPitbossLeagueAdmin } from '@/lib/pitboss/leagueAdminAccess'
import { getApplicationById, reviewApplication } from '@/lib/pitboss/league-system-data'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const UUID_RE = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const driver = await getAuthedDriver()
  const userId = await getSupabaseUserId()
  if (!driver || !userId) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }
  if (!UUID_RE.test(params.id)) {
    return NextResponse.json({ error: 'Invalid application id' }, { status: 400, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  const action = body?.action
  if (action !== 'approve' && action !== 'deny') {
    return NextResponse.json(
      { error: 'action must be approve or deny' },
      { status: 400, headers: noStore }
    )
  }

  try {
    const application = await getApplicationById(params.id)
    if (!application) {
      return NextResponse.json({ error: 'Application not found' }, { status: 404, headers: noStore })
    }
    const allowed =
      (await isPlatformAdmin(driver)) ||
      (await isPitbossLeagueAdmin(driver.id, application.league_id))
    if (!allowed) {
      return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
    }
    const result = await reviewApplication({
      application,
      action,
      note: body?.note,
      reviewerUserId: userId,
    })
    if (!result.ok) {
      return NextResponse.json({ error: result.error }, { status: result.status, headers: noStore })
    }
    return NextResponse.json({ application: result.application }, { headers: noStore })
  } catch (error: any) {
    console.error('[leagues/applications/:id] failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not review application' },
      { status: 500, headers: noStore }
    )
  }
}

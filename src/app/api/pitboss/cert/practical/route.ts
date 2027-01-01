// Phase 4 — practical incident scenario step for steward and BSAC exams.
//
// GET  /api/pitboss/cert/practical?certification_id=<id> -> own practical state
// POST /api/pitboss/cert/practical { certification_id, answer }
//   Grades the answer server-side. On pass, issues the certification token
//   and licence. On fail, applies the same 24-hour lockout as the written exam.
import { NextRequest, NextResponse } from 'next/server'
import { getAuthedDriver } from '@/lib/getSupabaseUserId'
import { createAdminClient } from '@/lib/supabase/server'
import { grantLicenceOnPass } from '@/lib/pitboss/cert-completion'
import {
  PRACTICAL_MIN_ANSWER_LENGTH,
  criteriaForRole,
  scorePracticalAnswer,
} from '@/lib/pitboss/practical-scenario'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }
const LOCKOUT_HOURS = 24
const MAX_ANSWER_LENGTH = 5000

export async function GET(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: noStore })
  }
  const certificationId = req.nextUrl.searchParams.get('certification_id')
  if (!certificationId) {
    return NextResponse.json({ error: 'certification_id is required' }, { status: 400, headers: noStore })
  }

  const supabase = createAdminClient()
  const { data: cert, error } = await supabase
    .schema('pitboss')
    .from('certifications')
    .select(
      'id, driver_id, league_id, role_code, status, score, pass_mark, attempt_number, practical_status, practical_prompt, practical_score, practical_feedback, locked_until, token, completed_at'
    )
    .eq('id', certificationId)
    .maybeSingle()
  if (error) {
    console.error('[cert/practical] GET lookup', error)
    return NextResponse.json({ error: error.message }, { status: 500, headers: noStore })
  }
  if (!cert || cert.driver_id !== driver.id) {
    return NextResponse.json({ error: 'Certification not found' }, { status: 404, headers: noStore })
  }

  return NextResponse.json(
    {
      certification_id: cert.id,
      role_code: cert.role_code,
      status: cert.status,
      score: cert.score,
      pass_mark: cert.pass_mark,
      attempt_number: cert.attempt_number,
      practical_status: cert.practical_status ?? 'not_required',
      practical_prompt: cert.practical_prompt,
      practical_score: cert.practical_score,
      practical_feedback: cert.practical_feedback,
      locked_until: cert.locked_until,
      token: cert.status === 'passed' ? cert.token : null,
      completed_at: cert.completed_at,
    },
    { headers: noStore }
  )
}

export async function POST(req: NextRequest) {
  const driver = await getAuthedDriver()
  if (!driver) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401, headers: noStore })
  }

  const body = await req.json().catch(() => null)
  const certificationId = typeof body?.certification_id === 'string' ? body.certification_id : ''
  const answer = typeof body?.answer === 'string' ? body.answer.trim() : ''
  if (!certificationId) {
    return NextResponse.json({ error: 'certification_id is required' }, { status: 400, headers: noStore })
  }
  if (answer.length < PRACTICAL_MIN_ANSWER_LENGTH) {
    return NextResponse.json(
      { error: `Answer must be at least ${PRACTICAL_MIN_ANSWER_LENGTH} characters` },
      { status: 400, headers: noStore }
    )
  }
  if (answer.length > MAX_ANSWER_LENGTH) {
    return NextResponse.json(
      { error: `Answer must be ${MAX_ANSWER_LENGTH} characters or less` },
      { status: 400, headers: noStore }
    )
  }

  const supabase = createAdminClient()
  const { data: cert, error } = await supabase
    .schema('pitboss')
    .from('certifications')
    .select(
      'id, driver_id, league_id, role_code, status, score, pass_mark, attempt_number, practical_prompt, locked_until'
    )
    .eq('id', certificationId)
    .maybeSingle()
  if (error) {
    console.error('[cert/practical] POST lookup', error)
    return NextResponse.json({ error: error.message }, { status: 500, headers: noStore })
  }
  if (!cert) {
    return NextResponse.json({ error: 'Certification not found' }, { status: 404, headers: noStore })
  }
  if (cert.driver_id !== driver.id) {
    return NextResponse.json({ error: 'Forbidden' }, { status: 403, headers: noStore })
  }
  if (cert.status !== 'practical_pending') {
    return NextResponse.json(
      { error: `Certification is ${cert.status}, not awaiting practical` },
      { status: 409, headers: noStore }
    )
  }

  const now = new Date()
  if (cert.locked_until && new Date(cert.locked_until) > now) {
    return NextResponse.json(
      {
        error: 'Practical locked out after a failed attempt',
        locked_until: cert.locked_until,
      },
      { status: 423, headers: noStore }
    )
  }

  const criteria = criteriaForRole(cert.role_code)
  const result = scorePracticalAnswer(answer, criteria)
  const nowIso = now.toISOString()

  if (result.passed) {
    const token = crypto.randomUUID()
    const { data: claim, error: claimError } = await supabase
      .schema('pitboss')
      .from('certifications')
      .update({
        status: 'passed',
        token,
        completed_at: nowIso,
        practical_status: 'passed',
        practical_answer: answer,
        practical_score: result.score,
        practical_feedback: result.feedback,
        practical_submitted_at: nowIso,
      })
      .eq('id', cert.id)
      .eq('status', 'practical_pending')
      .select('id')
    if (claimError) {
      console.error('[cert/practical] pass claim', claimError)
      return NextResponse.json({ error: 'Failed to record result' }, { status: 500, headers: noStore })
    }
    if (!claim?.length) {
      return NextResponse.json({ error: 'Certification was already submitted' }, { status: 409, headers: noStore })
    }

    const discordUsername =
      (driver as any).discord_username ?? (driver as any).display_name ?? driver.id
    const { licenceNumber, licenceId } = await grantLicenceOnPass({
      supabase,
      driverId: cert.driver_id,
      leagueId: cert.league_id,
      roleCode: cert.role_code,
      discordUsername,
      score: Number(cert.score ?? 0),
      passMark: Number(cert.pass_mark),
      nowIso,
      certificationId: cert.id,
    })

    return NextResponse.json(
      {
        passed: true,
        practical_status: 'passed',
        practical_score: result.score,
        practical_feedback: result.feedback,
        met: result.met,
        missed: result.missed,
        certification_id: cert.id,
        token,
        licence_number: licenceNumber,
        licence_id: licenceId,
      },
      { headers: noStore }
    )
  }

  // Keep the written pass. The certification stays practical_pending so the
  // driver retries only the practical after the lockout, not the full exam.
  const lockedUntil = new Date(now.getTime() + LOCKOUT_HOURS * 60 * 60 * 1000).toISOString()
  const { data: failClaim, error: failError } = await supabase
    .schema('pitboss')
    .from('certifications')
    .update({
      practical_status: 'failed',
      practical_answer: answer,
      practical_score: result.score,
      practical_feedback: result.feedback,
      practical_submitted_at: nowIso,
      locked_until: lockedUntil,
    })
    .eq('id', cert.id)
    .eq('status', 'practical_pending')
    .select('id')
  if (failError) {
    console.error('[cert/practical] fail claim', failError)
    return NextResponse.json({ error: 'Failed to record result' }, { status: 500, headers: noStore })
  }
  if (!failClaim?.length) {
    return NextResponse.json({ error: 'Certification was already submitted' }, { status: 409, headers: noStore })
  }

  return NextResponse.json(
    {
      passed: false,
      status: 'practical_pending',
      practical_status: 'failed',
      practical_score: result.score,
      practical_feedback: result.feedback,
      met: result.met,
      missed: result.missed,
      locked_until: lockedUntil,
      certification_id: cert.id,
      retry: 'practical',
    },
    { headers: noStore }
  )
}

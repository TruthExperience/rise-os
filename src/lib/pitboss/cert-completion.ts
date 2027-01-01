// Server-only helpers to complete a certification pass after the practical
// scenario also passes. Mirrors the licence and sheet logic in cert/submit.
import { syncCertScoreToSheet } from '@/lib/pitboss/sheets-sync'
import { buildRoleCertificationUpdate } from '@/lib/pitboss/cert-role'
import { queueCertificationPassDm } from '@/lib/pitboss/discord-dm'

export async function grantLicenceOnPass(input: {
  supabase: any
  driverId: string
  leagueId: string
  roleCode: string
  discordUsername: string
  score: number
  passMark: number
  nowIso: string
  certificationId?: string | null
}): Promise<{ licenceNumber: string | null; licenceId: string | null }> {
  const {
    supabase,
    driverId,
    leagueId,
    roleCode,
    discordUsername,
    score,
    passMark,
    nowIso,
    certificationId,
  } = input

  const { data: membership } = await supabase
    .schema('pitboss')
    .from('driver_leagues')
    .select('certified_roles')
    .eq('driver_id', driverId)
    .eq('league_id', leagueId)
    .maybeSingle()
  const certificationUpdate = buildRoleCertificationUpdate(
    roleCode,
    membership?.certified_roles,
    nowIso
  )
  await supabase
    .schema('pitboss')
    .from('driver_leagues')
    .update(certificationUpdate)
    .eq('driver_id', driverId)
    .eq('league_id', leagueId)

  syncCertScoreToSheet({
    leagueId,
    roleCode,
    discordUsername,
    score,
    passMark,
    passed: true,
    completedAt: nowIso,
  }).catch((err) => console.error('[cert-completion] sheets sync failed', err))

  const { data: existingLicence } = await supabase
    .schema('pitboss')
    .from('licences')
    .select('id, licence_number')
    .eq('driver_id', driverId)
    .eq('league_id', leagueId)
    .eq('role_code', roleCode)
    .eq('status', 'active')
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle()

  if (existingLicence) {
    queueCertificationPassDm({
      supabase,
      leagueId,
      driverId,
      roleCode,
      licenceNumber: existingLicence.licence_number ?? null,
      score,
      certificationId,
    })
    return {
      licenceNumber: existingLicence.licence_number ?? null,
      licenceId: existingLicence.id ?? null,
    }
  }

  const { data: league } = await supabase
    .schema('rise_os')
    .from('leagues')
    .select('name')
    .eq('id', leagueId)
    .maybeSingle()

  const { data: roleReq } = await supabase
    .schema('pitboss')
    .from('role_requirements')
    .select('role_name')
    .eq('league_id', leagueId)
    .eq('role_code', roleCode)
    .maybeSingle()

  const { data: seqRow } = await supabase
    .schema('pitboss')
    .from('licence_sequences')
    .select('id, last_number')
    .eq('league_id', leagueId)
    .eq('role_code', roleCode)
    .maybeSingle()

  let nextNumber: number
  if (!seqRow) {
    nextNumber = 1
    await supabase
      .schema('pitboss')
      .from('licence_sequences')
      .insert({ league_id: leagueId, role_code: roleCode, last_number: 1 })
  } else {
    nextNumber = seqRow.last_number + 1
    await supabase
      .schema('pitboss')
      .from('licence_sequences')
      .update({ last_number: nextNumber })
      .eq('id', seqRow.id)
  }

  const newLicenceNumber = `${roleCode}-${String(nextNumber).padStart(5, '0')}`
  const { data: newLicence } = await supabase
    .schema('pitboss')
    .from('licences')
    .insert({
      driver_id: driverId,
      league_id: leagueId,
      licence_number: newLicenceNumber,
      role_code: roleCode,
      title: `${league?.name ?? 'League'} ${roleReq?.role_name ?? roleCode}`,
      status: 'active',
    })
    .select('id, licence_number')
    .single()

  const issuedNumber = newLicence?.licence_number ?? newLicenceNumber
  queueCertificationPassDm({
    supabase,
    leagueId,
    driverId,
    roleCode,
    licenceNumber: issuedNumber,
    score,
    certificationId,
  })

  return {
    licenceNumber: issuedNumber,
    licenceId: newLicence?.id ?? null,
  }
}

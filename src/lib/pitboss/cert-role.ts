// Role-specific certification update helper (pure, testable).
// `driver_leagues.certified` gates driver/reserve licences, so only a DRV
// pass should set it. Every pass records its role code in certified_roles.

export function buildRoleCertificationUpdate(
  roleCode: string | null | undefined,
  existingRoles: unknown,
  nowIso: string
): { certified_roles: string[]; certified?: boolean; certified_at?: string } {
  const code = String(roleCode ?? '').trim().toUpperCase()
  const current: string[] = Array.isArray(existingRoles)
    ? existingRoles.filter((r): r is string => typeof r === 'string' && r.trim().length > 0)
    : []
  const next = code && !current.includes(code) ? [...current, code] : current
  const update: { certified_roles: string[]; certified?: boolean; certified_at?: string } = {
    certified_roles: next,
  }
  if (code === 'DRV') {
    update.certified = true
    update.certified_at = nowIso
  }
  return update
}

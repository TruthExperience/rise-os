// Phase 5 — Discord bot helpers (pure, safe to import in tests).

export interface DiscordBotReadinessInput {
  tokenSet: boolean
  applicationIdSet: boolean
  roleSyncOk: number
  checkinPosts: number
  checkinResponses: number
  dmOk: number
  dmFailed: number
}

export interface BotCheck {
  id: string
  label: string
  ok: boolean
  detail: string
}

export function evaluateBotReadiness(input: DiscordBotReadinessInput): {
  checks: BotCheck[]
  ready: boolean
} {
  const checks: BotCheck[] = [
    {
      id: 'bot_live',
      label: 'Bot live',
      ok: input.tokenSet && input.applicationIdSet,
      detail: !input.tokenSet
        ? 'PITBOSS_DISCORD_BOT_TOKEN is not set'
        : !input.applicationIdSet
          ? 'Bot application ID is not set'
          : 'Bot token and application ID are set',
    },
    {
      id: 'role_sync',
      label: 'Roles sync',
      ok: input.roleSyncOk > 0,
      detail:
        input.roleSyncOk > 0
          ? `${input.roleSyncOk} successful role sync run(s)`
          : 'No successful role sync run yet',
    },
    {
      id: 'event_attendance',
      label: 'Event attendance',
      ok: input.checkinPosts > 0 && input.checkinResponses > 0,
      detail: `${input.checkinPosts} check-in post(s), ${input.checkinResponses} response(s)`,
    },
    {
      id: 'dms_firing',
      label: 'DMs firing',
      ok: input.dmOk > 0,
      detail: `${input.dmOk} DM(s) sent, ${input.dmFailed} failed`,
    },
  ]
  return { checks, ready: checks.every((c) => c.ok) }
}

/**
 * Dedupe key for one DM: one message per event and recipient. Discord reuses
 * the interaction id on retries, and a certification id is unique per exam
 * attempt, so the same event never sends or logs the same DM twice.
 */
export function buildDmDedupeKey(
  kind: string,
  eventId: string | null | undefined,
  discordUserId: string
): string | null {
  const id = typeof eventId === 'string' ? eventId.trim() : ''
  if (!id) return null
  return `${kind}:${id}:${discordUserId}`
}

export function formatCheckinStatusLabel(status: string): string {
  switch (status) {
    case 'confirmed':
      return 'Confirmed (racing)'
    case 'declined':
      return 'Declined'
    case 'reserve':
      return 'Reserve'
    case 'cleared':
      return 'Cleared'
    default:
      return status
  }
}

export function formatCertPassDm(input: {
  leagueName: string
  driverName: string
  roleCode: string
  roleName: string
  score: number
  licenceNumber: string | null
}): string {
  const lines = [
    `**${input.leagueName} — pass result**`,
    `**${input.driverName}** passed the **${input.roleCode}** (${input.roleName}) certification.`,
    `Score: ${Math.round(input.score * 100) / 100}%`,
  ]
  if (input.licenceNumber) lines.push(`Licence: ${input.licenceNumber}`)
  return lines.join('\n')
}

export function formatCheckinChangeDm(input: {
  leagueName: string
  roundName: string
  driverName: string
  status: string
}): string {
  return `**${input.leagueName} — event attendance**\n**${input.driverName}** changed attendance for **${input.roundName}** to **${formatCheckinStatusLabel(input.status)}**.`
}

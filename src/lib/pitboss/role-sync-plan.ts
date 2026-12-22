// Pure planning for PitBoss -> Discord role sync.
//
// Discord -> PitBoss sync (syncMemberRoles / syncLeagueRoles) already exists.
// This module plans the reverse direction: given the league's role mappings
// (pitboss.league_role_map), each member's PitBoss permission flags and their
// current Discord roles, it returns the Discord role grants and removals.
//
// Safety rules:
//  - Only flags with a mapping are managed. Unmapped flags are never touched.
//  - is_owner is never managed and never changed.
//  - League owners (is_owner) and the Discord server owner never lose mapped
//    roles in a push. Missing roles can still be granted to them.
//  - A flag mapped to more than one Discord role is ambiguous for a push and
//    is skipped, except is_driver when the league has an explicit
//    discord_driver_role_id.
//  - A mapped role is never removed while another true flag still wants it.
//  - @everyone (the guild id) is never granted or removed.

export const ROLE_SYNC_FLAGS = [
  'is_co_owner',
  'is_commissioner',
  'is_head_steward',
  'is_bsac_chief',
  'is_team_principal',
  'is_steward',
  'is_driver',
] as const

export type RoleSyncFlag = (typeof ROLE_SYNC_FLAGS)[number]

export interface RoleMapping {
  discord_role_id: string
  flag: string
}

export interface RoleSyncMember {
  id?: string
  name: string
  discordId: string | null
  /** pitboss.driver_leagues.is_owner. Protected from role removals. */
  isOwner?: boolean
  flags: Partial<Record<RoleSyncFlag, boolean>>
  currentRoles: string[]
}

export interface RoleSyncAction {
  discordId: string
  name: string
  grant: string[]
  remove: string[]
}

export interface AmbiguousFlag {
  flag: RoleSyncFlag
  roleIds: string[]
}

export interface SkippedMember {
  name: string
  reason: string
}

export interface RoleSyncPlan {
  actions: RoleSyncAction[]
  grantCount: number
  removeCount: number
  managedFlags: RoleSyncFlag[]
  skippedFlags: AmbiguousFlag[]
  skippedMembers: SkippedMember[]
  membersChecked: number
  protectedMembers: number
}

export interface RoleSyncPlanInput {
  mappings: RoleMapping[]
  members: RoleSyncMember[]
  /** rise_os.leagues.discord_driver_role_id, if set. */
  driverRoleId?: string | null
  /** The guild id doubles as @everyone's role id. */
  everyoneRoleId?: string | null
  /** Discord ids that must never lose mapped roles (the server owner). */
  protectedDiscordIds?: string[]
}

function isRoleSyncFlag(value: string): value is RoleSyncFlag {
  return (ROLE_SYNC_FLAGS as readonly string[]).includes(value)
}

export function planDiscordRoleSync(input: RoleSyncPlanInput): RoleSyncPlan {
  const everyone = input.everyoneRoleId ?? null

  // Valid, deduplicated role ids per managed flag.
  const rolesByFlag = new Map<RoleSyncFlag, string[]>()
  for (const mapping of input.mappings) {
    const roleId = String(mapping.discord_role_id ?? '').trim()
    if (!roleId || roleId === everyone) continue
    if (!isRoleSyncFlag(mapping.flag)) continue
    const list = rolesByFlag.get(mapping.flag) ?? []
    if (!list.includes(roleId)) list.push(roleId)
    rolesByFlag.set(mapping.flag, list)
  }

  // Pick at most one canonical Discord role per flag.
  const canonical = new Map<RoleSyncFlag, string>()
  const skippedFlags: AmbiguousFlag[] = []
  for (const flag of ROLE_SYNC_FLAGS) {
    const mapped = rolesByFlag.get(flag) ?? []
    if (flag === 'is_driver' && input.driverRoleId) {
      canonical.set(flag, input.driverRoleId)
      continue
    }
    if (mapped.length === 1) {
      canonical.set(flag, mapped[0])
    } else if (mapped.length > 1) {
      skippedFlags.push({ flag, roleIds: mapped })
    }
  }

  const managedFlags = ROLE_SYNC_FLAGS.filter((flag) => canonical.has(flag))
  const canonicalRoles = Array.from(new Set(Array.from(canonical.values())))
  const protectedIds = new Set(
    (input.protectedDiscordIds ?? []).map((id) => String(id ?? '').trim()).filter(Boolean)
  )
  const actions: RoleSyncAction[] = []
  const skippedMembers: SkippedMember[] = []
  let grantCount = 0
  let removeCount = 0
  let membersChecked = 0
  let protectedMembers = 0

  for (const member of input.members) {
    if (!member.discordId) {
      skippedMembers.push({ name: member.name, reason: 'No Discord account linked' })
      continue
    }
    membersChecked += 1

    const isProtected = member.isOwner === true || protectedIds.has(member.discordId)
    if (isProtected) protectedMembers += 1

    const current = new Set(member.currentRoles)
    const desired = new Set<string>()
    for (const flag of managedFlags) {
      if (member.flags[flag] === true) desired.add(canonical.get(flag) as string)
    }

    const grant = canonicalRoles.filter((roleId) => desired.has(roleId) && !current.has(roleId))
    // Never strip roles from a league owner or the Discord server owner:
    // losing their mapped staff roles could lock them out of the server.
    const remove = isProtected
      ? []
      : canonicalRoles.filter((roleId) => !desired.has(roleId) && current.has(roleId))

    if (grant.length === 0 && remove.length === 0) continue
    actions.push({
      discordId: member.discordId,
      name: member.name,
      grant: grant.sort(),
      remove: remove.sort(),
    })
    grantCount += grant.length
    removeCount += remove.length
  }

  return {
    actions,
    grantCount,
    removeCount,
    managedFlags,
    skippedFlags,
    skippedMembers,
    membersChecked,
    protectedMembers,
  }
}

// src/lib/pitboss/autoProvisionGuild.ts
//
// Auto-setup for a Discord server, so admins don't have to run /roles map and
// /roles sync by hand. Called when the bot joins a server (via the guardian's
// GUILD_CREATE hook -> /api/pitboss/guild-joined) and from the "Auto-detect
// from Discord" button on the setup dashboard.
//
// What it does for the league that owns the server:
//   1. Finds the league (by discord_server_id; or, for a server with no link
//      yet, the one unlinked league whose commissioner owns that server).
//   2. Reads roles and maps obvious ones to PitBoss flags (steward, head
//      steward, BSAC chief, team principal, driver, commissioner, co-owner).
//      Additive: roles that already have a mapping are left alone, new roles
//      get picked up on every run.
//   3. Reads channels and fills the ticket category, steward role, incident,
//      transcript and appeals fields -- ONLY the ones that are still empty.
//      Also fills each division's empty channels and category (check-in,
//      report tickets, archives, verdicts, category) from the server's
//      channels and categories.
//   4. Runs the full member sync (adds every member, applies mapped flags).
//
// Idempotent. Without `force`, a league that already has mappings and drivers
// is skipped, so gateway reconnects stay cheap.
//
// Server-only.

import { createAdminClient } from '@/lib/supabase/server'
import { syncLeagueRoles } from '@/lib/discord/commands/roles'
import { syncGuildBotNickname } from '@/lib/discord/bot-identity'
import { leagueBotName } from '@/lib/discord/white-label'

const DISCORD_API = 'https://discord.com/api/v10'

export interface GuildSnapshot {
  id: string
  name?: string
  owner_id?: string
  roles?: { id: string; name: string; managed?: boolean }[]
  channels?: { id: string; name: string; type: number; parent_id?: string | null; position?: number }[]
}

type Flag = 'is_co_owner' | 'is_commissioner' | 'is_head_steward' | 'is_bsac_chief' | 'is_team_principal' | 'is_steward' | 'is_driver'

const ROLE_RULES: { flag: Flag; match: RegExp; exclude?: RegExp }[] = [
  { flag: 'is_co_owner', match: /co[-\s]?owner/i },
  // "Owner", "Directors" and league admins map to co-owner (full admin):
  // is_owner itself is never mappable.
  { flag: 'is_co_owner', match: /^\W*(league\s*|server\s*)?(owner|founder)s?\W*$/i },
  { flag: 'is_co_owner', match: /\bdirectors?\b/i },
  { flag: 'is_co_owner', match: /\badmins?\b/i },
  { flag: 'is_commissioner', match: /commissioner|league\s*(manager|director)/i, exclude: /co[-\s]?commissioner/i },
  { flag: 'is_head_steward', match: /(head|chief|lead)\s*steward/i },
  { flag: 'is_bsac_chief', match: /bsac.*(chief|justice|head)|chief.*bsac/i },
  // Team principals are often named "<Team> TP"; "TP Manager" is staff, not a TP.
  { flag: 'is_team_principal', match: /team\s*principal|\btp\b/i, exclude: /manager/i },
  { flag: 'is_steward', match: /steward|marshal|moderator/i, exclude: /(head|chief|lead)\s*steward|bsac/i },
  // Full-time seats ("OCE Div 1 FT", "NA & EU Div 1 Full Time"), reserve seats
  // ("OCE Div 1 Reserve", "F2 (R)", "Reserve Programme") are drivers too.
  { flag: 'is_driver', match: /\b(driver|racer)s?\b|\bfull[\s-]?time\b|\bft\b|\breserves?\b|\(\s*r\s*\)/i, exclude: /trial|applicant|aspiring|prospect/i },
]

export interface ProvisionResult {
  ok: boolean
  skipped?: string
  error?: string
  leagueId?: string
  leagueName?: string
  linked?: boolean
  mappedRoles?: { role: string; flag: string }[]
  channelsSet?: string[]
  botIdentity?: { ok: boolean; nickname: string; error?: string }
  divisionChannelsSet?: string[]
  teamRolesSet?: string[]
  members?: { added: number; flagChanges: number } | { error: string }
}

// Car classes whose teams a Discord team role can link to: F1 2026 and F2 2026.
const TEAM_ROLE_CAR_CLASS_IDS = [
  '3cbbd45c-7a2e-4501-8f51-a6b5f6b33326', // F1_2026
  '613a8103-c9e6-450d-936c-38b77305767c', // F2_2026
]

const normTeamRoleName = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

// A role name that is clearly staff, not a team: skip it even if it happens to
// start with a team name.
const NOT_TEAM_ROLE = /\b(tp|principal|steward|owner|director|admin|manager|moderator|commentator|commentary|social|media|maintenance|wife|champion|champions|racer|driver|reserves?|programme|program|member|f126|f1|f2|ft)\b/

export interface TeamRoleLink {
  car_class_team_id: string
  discord_role_id: string
  role: string
  team: string
}

// Links Discord team roles ("Red Bull", "ART", "Prema") to car-class teams.
// A role matches a team when its name equals the team name or short name, or
// is the first word(s) of the team name ("Red Bull" -> "Red Bull Racing").
// Shortest role name wins when two roles fit one team; existing links are kept.
// Pure: reads nothing, writes nothing.
export function planTeamRoleLinks(
  roles: { id: string; name: string; managed?: boolean }[],
  teams: { id: string; team_name: string; short_name?: string | null }[],
  existing: { car_class_team_id: string; discord_role_id: string }[] = []
): TeamRoleLink[] {
  const takenTeam = new Set(existing.map((e) => e.car_class_team_id))
  const takenRole = new Set(existing.map((e) => e.discord_role_id))
  const ordered = roles
    .filter((r) => !r.managed && !takenRole.has(r.id))
    .sort((a, b) => a.name.length - b.name.length)
  const links: TeamRoleLink[] = []
  for (const role of ordered) {
    const n = normTeamRoleName(role.name)
    if (!n || NOT_TEAM_ROLE.test(n)) continue
    const matches = teams.filter((t) => {
      if (takenTeam.has(t.id)) return false
      const full = normTeamRoleName(t.team_name)
      const short = normTeamRoleName(t.short_name ?? '')
      return n === full || (short !== '' && n === short) || full.startsWith(`${n} `)
    })
    if (matches.length !== 1) continue
    const team = matches[0]
    takenTeam.add(team.id)
    takenRole.add(role.id)
    links.push({
      car_class_team_id: team.id,
      discord_role_id: role.id,
      role: role.name,
      team: team.team_name,
    })
  }
  return links
}

// Words that do not identify a division: they appear in channel names such
// as "div-1-check-in" or in division names such as "Oce Division 2".
const DIVISION_STOP_WORDS = new Set([
  'division', 'divisions', 'div', 'tier', 'hub', 'the', 'and', 'of', 'for',
  'league', 'series', 'racing', 'season', 'channel', 'channels', 'category',
  'checkin', 'check', 'in', 'report', 'reports', 'ticket', 'tickets',
  'archive', 'archives', 'transcript', 'transcripts', 'verdict', 'verdicts',
  'general', 'text', 'race', 'races', 'official',
])

function tokensOf(value: string): string[] {
  return value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim().split(' ').filter(Boolean)
}

// Numbers a channel or category name carries: "1", "div-2", "D3", "T1".
function numbersIn(tokens: string[]): Set<string> {
  const found = new Set<string>()
  for (const token of tokens) {
    const m = token.match(/^(?:d|div|division|t|tier)?(\d+)$/)
    if (m) found.add(String(Number(m[1])))
  }
  return found
}

interface DivisionIdentity {
  id: string
  words: string[]
  number: string | null
}

function divisionIdentity(d: { id: string; division_code?: string | null; division_name?: string | null }): DivisionIdentity {
  const tokens = tokensOf(`${d.division_name ?? ''} ${d.division_code ?? ''}`)
  const words = Array.from(new Set(tokens.filter((t) => !DIVISION_STOP_WORDS.has(t) && !/^\d+$/.test(t))))
  const numbers = tokens.filter((t) => /^\d+$/.test(t))
  const number = numbers.length > 0 ? String(Number(numbers[numbers.length - 1])) : null
  return { id: d.id, words, number }
}

// A channel or category belongs to a division when its name (plus the name of
// the category it sits in) names the division: at least one distinctive word
// must match ("na eu", "oce", "f1"), and when the name carries a number it
// must be the division's number ("1" in "div-1-checkin"). A name with no
// number can still match on words alone ("tickets" in "NA/EU Hub"). Returns
// every division that fits, so the caller can skip anything that fits more
// than one.
function divisionsMatching(identities: DivisionIdentity[], context: string): DivisionIdentity[] {
  const tokens = tokensOf(context)
  const compact = tokens.join('')
  const numbers = numbersIn(tokens)
  return identities.filter((div) => {
    if (div.words.length === 0 && !div.number) return false
    const wordHit = div.words.some(
      (w) => tokens.includes(w) || (w.length >= 3 && (tokens.some((t) => t.startsWith(w)) || compact.includes(w)))
    )
    if (div.words.length > 0 && !wordHit) return false
    if (div.number && numbers.size > 0 && !numbers.has(div.number)) return false
    return true
  })
}

// Which division field a channel fills, by its name. Archives and verdicts
// are checked before reports, since "report-archives" holds both words.
function divisionChannelKind(name: string): 'checkin' | 'incident' | 'transcript' | 'verdict' | 'news' | null {
  const n = name.toLowerCase()
  if (/news|newspaper|announcement/.test(n)) return 'news'
  if (/verdict|ruling/.test(n)) return 'verdict'
  if (/archive|transcript/.test(n)) return 'transcript'
  if (/check[\s_-]?in/.test(n)) return 'checkin'
  if (/report|incident|ticket/.test(n)) return 'incident'
  return null
}

const DIVISION_CHANNEL_FIELDS = {
  checkin: { column: 'discord_checkin_channel_id', label: 'check-in' },
  incident: { column: 'discord_incident_channel_id', label: 'reports' },
  transcript: { column: 'discord_transcript_channel_id', label: 'archives' },
  verdict: { column: 'discord_verdict_channel_id', label: 'verdicts' },
  news: { column: 'discord_news_channel_id', label: 'news' },
} as const

const DIVISION_CHANNEL_COLUMNS = [
  'discord_category_id',
  'discord_checkin_channel_id',
  'discord_incident_channel_id',
  'discord_transcript_channel_id',
  'discord_verdict_channel_id',
  'discord_news_channel_id',
] as const

export interface DivisionChannelFill {
  id: string
  divisionCode: string
  patch: Record<string, string>
  labels: string[]
}

// Works out which empty division channel fields the server's channels and
// categories fill. Pure: reads nothing, writes nothing. Only empty fields are
// filled, so values from /division link stay.
//
// Order for a text channel, first fit wins:
//   1. The channel name plus its category name names one division
//      ("div-2-checkin" in "Oce Hub" -> Oce Division 2).
//   2. The category itself names one division: every channel of a known kind
//      in it belongs to that division, whatever its own name ("tickets" in
//      "NA/EU Division 1").
//   3. The league has only one division: a known kind channel with no other
//      owner belongs to it.
// Anything unclear is skipped rather than guessed.
export function planDivisionChannelFills(
  divisions: ({ id: string; division_code?: string | null; division_name?: string | null } & Record<string, any>)[],
  channels: NonNullable<GuildSnapshot['channels']>
): DivisionChannelFill[] {
  if (divisions.length === 0) return []
  const identities = divisions.map(divisionIdentity)
  const divisionById = new Map(divisions.map((d) => [d.id, d] as const))
  const position = (c: { position?: number }) => c.position ?? 0
  const categories = channels.filter((c) => c.type === 4).sort((a, b) => position(a) - position(b))
  const categoryName = new Map(categories.map((c) => [c.id, c.name] as const))
  const orderedText = channels.filter((c) => c.type === 0).sort((a, b) => position(a) - position(b))
  const fills = new Map<string, DivisionChannelFill>()
  const setField = (div: Record<string, any>, column: string, value: string | null | undefined, label: string) => {
    if (!value || div[column]) return
    const fill: DivisionChannelFill = fills.get(div.id) ?? {
      id: div.id,
      divisionCode: String(div.division_code ?? div.id),
      patch: {},
      labels: [],
    }
    if (fill.patch[column]) return
    fill.patch[column] = value
    fill.labels.push(label)
    fills.set(div.id, fill)
  }

  // Categories first: a category named after one division is that division's
  // category, and every recognised channel inside it belongs to that division.
  const categoryDivision = new Map<string, string>()
  const claimed = new Set<string>()
  for (const category of categories) {
    const matches = divisionsMatching(identities, category.name)
    if (matches.length !== 1) continue
    const div = divisionById.get(matches[0].id)
    if (!div) continue
    categoryDivision.set(category.id, div.id)
    claimed.add(div.id)
    setField(div, 'discord_category_id', category.id, 'category')
  }

  // Categories that carry only a division number and no region word, such as
  // "{ Division 1 info }". A division can only claim one of these when no
  // region-named category already claimed it, and only one unclaimed division
  // has that number ("NA/EU Division 1" is claimed above, so "Division 1"
  // belongs to "Oce Division 1").
  for (const category of categories) {
    if (categoryDivision.has(category.id)) continue
    if (!/\b(division|div|tier)\b/i.test(category.name)) continue
    const numbers = numbersIn(tokensOf(category.name))
    if (numbers.size !== 1) continue
    const [number] = [...numbers]
    const candidates = identities.filter((d) => d.number === number && !claimed.has(d.id))
    if (candidates.length !== 1) continue
    const div = divisionById.get(candidates[0].id)
    if (!div) continue
    categoryDivision.set(category.id, div.id)
    claimed.add(div.id)
    setField(div, 'discord_category_id', category.id, 'category')
  }

  // Text channels: check-in, report tickets, archives and verdicts.
  for (const channel of orderedText) {
    const kind = divisionChannelKind(channel.name)
    if (!kind) continue
    const parentName = channel.parent_id ? categoryName.get(channel.parent_id) ?? '' : ''
    const matches = divisionsMatching(identities, `${channel.name} ${parentName}`)
    let divId: string | null = null
    if (matches.length === 1) divId = matches[0].id
    else if (channel.parent_id && categoryDivision.has(channel.parent_id)) divId = categoryDivision.get(channel.parent_id)!
    else if (matches.length === 0 && divisions.length === 1) divId = divisions[0].id
    if (!divId) continue
    const div = divisionById.get(divId)
    if (!div) continue
    const field = DIVISION_CHANNEL_FIELDS[kind]
    setField(div, field.column, channel.id, field.label)
    if (channel.parent_id && categoryName.has(channel.parent_id)) {
      setField(div, 'discord_category_id', channel.parent_id, 'category')
    }
  }

  return [...fills.values()]
}

export type DivisionChannelRow = {
  id: string
  division_code?: string | null
  division_name?: string | null
  discord_category_id?: string | null
  discord_checkin_channel_id?: string | null
  discord_incident_channel_id?: string | null
  discord_transcript_channel_id?: string | null
  discord_verdict_channel_id?: string | null
  discord_news_channel_id?: string | null
}

// Which division does a Discord channel belong to? Used to route a ticket
// opened in a division's general chat or report channel to that division.
// Looks at saved channel links first, then the channel's category and name.
// Returns null when the channel cannot be tied to exactly one division.
export function divisionForDiscordChannel(
  divisions: DivisionChannelRow[],
  channels: NonNullable<GuildSnapshot['channels']>,
  channelId: string | null | undefined
): string | null {
  if (!channelId || divisions.length === 0) return null

  // 1. A saved division channel ID.
  const direct = divisions.find(
    (d) =>
      d.discord_incident_channel_id === channelId ||
      d.discord_transcript_channel_id === channelId ||
      d.discord_verdict_channel_id === channelId ||
      d.discord_news_channel_id === channelId ||
      d.discord_checkin_channel_id === channelId
  )
  if (direct) return direct.id

  const channel = channels.find((c) => c.id === channelId)
  if (!channel) return null

  const categories = channels.filter((c) => c.type === 4)
  const categoryName = new Map(categories.map((c) => [c.id, c.name] as const))
  const parentName = channel.parent_id ? categoryName.get(channel.parent_id) ?? '' : ''
  const identities = divisions.map(divisionIdentity)
  const divisionById = new Map(divisions.map((d) => [d.id, d] as const))

  // 2. A saved category that belongs to only one division.
  if (channel.parent_id) {
    const byCategory = divisions.filter((d) => d.discord_category_id === channel.parent_id)
    if (byCategory.length === 1) return byCategory[0].id
  }

  // 3. The channel name plus its category names one division
  // ("div-2-general" or "general" in "Oce Division 2").
  const matches = divisionsMatching(identities, `${channel.name} ${parentName}`)
  if (matches.length === 1 && divisionById.has(matches[0].id)) return matches[0].id

  // 4. The category names one division, including number-only categories
  // such as "{ Division 1 info }" (same rule as planDivisionChannelFills).
  const categoryDivision = new Map<string, string>()
  const claimed = new Set<string>()
  for (const category of categories) {
    const m = divisionsMatching(identities, category.name)
    if (m.length !== 1 || !divisionById.has(m[0].id)) continue
    categoryDivision.set(category.id, m[0].id)
    claimed.add(m[0].id)
  }
  for (const category of categories) {
    if (categoryDivision.has(category.id)) continue
    if (!/\b(division|div|tier)\b/i.test(category.name)) continue
    const numbers = numbersIn(tokensOf(category.name))
    if (numbers.size !== 1) continue
    const [number] = [...numbers]
    const candidates = identities.filter((d) => d.number === number && !claimed.has(d.id))
    if (candidates.length !== 1 || !divisionById.has(candidates[0].id)) continue
    categoryDivision.set(category.id, candidates[0].id)
    claimed.add(candidates[0].id)
  }
  if (channel.parent_id && categoryDivision.has(channel.parent_id)) {
    return categoryDivision.get(channel.parent_id)!
  }

  return null
}

// Name patterns for the league's own (not per-division) channels.
const LEAGUE_NAME_PATTERNS = {
  ticketCategory: /ticket|support|steward|incident|fia/i,
  incident: /incident|report/i,
  transcript: /transcript|archive/i,
  appeals: /appeal/i,
  signup: /sign[-\s]?ups?|registration|register/i,
  news: /news|announcement|updates?/i,
} as const
const NOT_INCIDENT = /transcript|archive|appeal|verdict|ruling|check[\s_-]?in/i
const NOT_TRANSCRIPT = /appeal|verdict|ruling|check[\s_-]?in/i
const NOT_NEWS = /incident|report|transcript|archive|appeal|verdict|ruling|check[\s_-]?in|sign[-\s]?ups?/i

export interface LeagueChannelPlan {
  /** Fields to write on rise_os.leagues. */
  patch: Record<string, string>
  /** Channel to write on pitboss.leagues.signup_channel_id. */
  signupChannelId: string | null
  labels: string[]
}

// Works out which league-level channel fields the server fills: ticket
// category, reports, transcripts (transcript or archive), appeals and the
// driver sign-up channel. A saved value is replaced only when its channel no
// longer exists in the server. Channels owned by a division are ignored.
// Pure: reads nothing, writes nothing.
export function planLeagueChannelFills(
  league: Record<string, any>,
  channels: NonNullable<GuildSnapshot['channels']> | undefined,
  opts: { divisionOwned?: Set<string>; signupChannelId?: string | null } = {}
): LeagueChannelPlan {
  const plan: LeagueChannelPlan = { patch: {}, signupChannelId: null, labels: [] }
  const list = channels ?? []
  if (list.length === 0) return plan
  const owned = opts.divisionOwned ?? new Set<string>()
  const exists = new Set(list.map((c) => c.id))
  const isOwned = (c: NonNullable<GuildSnapshot['channels']>[number]) =>
    owned.has(c.id) || !!(c.parent_id && owned.has(c.parent_id))
  const position = (c: { position?: number }) => c.position ?? 0
  const categories = list.filter((c) => c.type === 4 && !isOwned(c)).sort((a, b) => position(a) - position(b))
  const text = list.filter((c) => c.type === 0 && !isOwned(c)).sort((a, b) => position(a) - position(b))

  // A saved ID that still exists stays. Only an empty field or a channel that
  // was deleted from the server is filled again.
  const kept = (field: string) => {
    const v = league[field]
    return typeof v === 'string' && exists.has(v) ? v : null
  }
  const fill = (field: string, label: string, value: string | null | undefined) => {
    if (!value || kept(field)) return
    plan.patch[field] = value
    plan.labels.push(label)
  }

  const incident = text.find((c) => LEAGUE_NAME_PATTERNS.incident.test(c.name) && !NOT_INCIDENT.test(c.name))
  const transcript = text.find((c) => LEAGUE_NAME_PATTERNS.transcript.test(c.name) && !NOT_TRANSCRIPT.test(c.name))
  const appeals = text.find((c) => LEAGUE_NAME_PATTERNS.appeals.test(c.name))
  const signup = text.find((c) => LEAGUE_NAME_PATTERNS.signup.test(c.name))
  const news = text.find(
    (c) => LEAGUE_NAME_PATTERNS.news.test(c.name) && !NOT_NEWS.test(c.name)
  )
  const ticketCategory =
    categories.find((c) => LEAGUE_NAME_PATTERNS.ticketCategory.test(c.name)) ??
    (incident?.parent_id ? categories.find((c) => c.id === incident.parent_id) : undefined)

  fill('discord_incident_channel_id', 'reports', incident?.id)
  fill('discord_transcript_channel_id', 'transcripts', transcript?.id)
  fill('discord_appeals_channel_id', 'appeals', appeals?.id)
  fill('discord_ticket_category_id', 'ticket category', ticketCategory?.id)
  fill('discord_news_channel_id', 'news', news?.id)

  const keptSignup = opts.signupChannelId && exists.has(opts.signupChannelId) ? opts.signupChannelId : null
  if (!keptSignup && signup) {
    plan.signupChannelId = signup.id
    plan.labels.push('sign-up')
  }
  return plan
}

function botToken(): string | null {
  return process.env.PITBOSS_DISCORD_BOT_TOKEN ?? process.env.DISCORD_BOT_TOKEN ?? null
}

function botHeaders(token: string) {
  return { Authorization: `Bot ${token}` }
}

/** Reads the server's channels (categories + text). Null when the lookup fails. */
export async function fetchGuildChannels(
  guildId: string
): Promise<NonNullable<GuildSnapshot['channels']> | null> {
  const token = botToken()
  if (!token) return null
  try {
    const res = await fetch(`${DISCORD_API}/guilds/${guildId}/channels`, {
      headers: botHeaders(token),
      signal: AbortSignal.timeout(5000),
    })
    if (!res.ok) return null
    return (await res.json()) as NonNullable<GuildSnapshot['channels']>
  } catch {
    return null
  }
}

async function fetchSnapshot(guildId: string): Promise<GuildSnapshot | { error: string }> {
  const token = botToken()
  if (!token) {
    return { error: 'The Discord bot token is not set on the server. Add PITBOSS_DISCORD_BOT_TOKEN in Vercel.' }
  }
  try {
    const [rolesRes, chanRes] = await Promise.all([
      fetch(`${DISCORD_API}/guilds/${guildId}/roles`, { headers: botHeaders(token), signal: AbortSignal.timeout(10000) }),
      fetch(`${DISCORD_API}/guilds/${guildId}/channels`, { headers: botHeaders(token), signal: AbortSignal.timeout(10000) }),
    ])
    if (!rolesRes.ok || !chanRes.ok) {
      return {
        error: `Discord returned HTTP ${!rolesRes.ok ? rolesRes.status : chanRes.status}. Make sure the league bot is in the server.`,
      }
    }
    return { id: guildId, roles: await rolesRes.json(), channels: await chanRes.json() }
  } catch {
    return { error: 'Discord lookup timed out. Try Auto-detect again.' }
  }
}

export async function autoProvisionGuild(opts: {
  guildId: string
  /** Use this league instead of resolving one from the server. */
  leagueId?: string
  /** Re-run even if the league already looks set up. */
  force?: boolean
  /** Roles/channels already in hand (guardian GUILD_CREATE); fetched via REST if omitted. */
  snapshot?: GuildSnapshot
}): Promise<ProvisionResult> {
  const { guildId, force = false } = opts
  const root = createAdminClient() as any
  const rise = () => root.schema('rise_os')
  const pb = () => root.schema('pitboss')

  // ── 1. Resolve the league ────────────────────────────────────────────
  let league: any = null
  let linked = false

  if (opts.leagueId) {
    const { data } = await rise().from('leagues').select('*').eq('id', opts.leagueId).maybeSingle()
    league = data
  } else {
    const { data } = await rise().from('leagues').select('*').eq('discord_server_id', guildId).maybeSingle()
    league = data
  }

  if (!league && opts.snapshot?.owner_id) {
    const { data: owner } = await root
      .from('users')
      .select('id')
      .eq('discord_id', opts.snapshot.owner_id)
      .maybeSingle()
    if (owner) {
      const { data: candidates } = await rise()
        .from('leagues')
        .select('*')
        .eq('commissioner_id', owner.id)
        .is('discord_server_id', null)
      if (candidates?.length === 1) league = candidates[0]
    }
  }

  if (!league) return { ok: true, skipped: 'no league is linked to this server yet' }

  if (!league.discord_server_id) {
    const { error } = await rise()
      .from('leagues')
      .update({ discord_server_id: guildId, updated_at: new Date().toISOString() })
      .eq('id', league.id)
    if (error) return { ok: false, error: error.message, leagueId: league.id }
    league.discord_server_id = guildId
    linked = true
  } else if (league.discord_server_id !== guildId) {
    return { ok: false, error: 'League is linked to a different Discord server', leagueId: league.id }
  }

  // White-label: show the league name as the bot's nickname in this server.
  // Runs before the cheap skip so existing linked leagues get renamed too.
  const botIdentity = await syncGuildBotNickname(guildId, leagueBotName(league), { force: linked || force })

  // ── cheap skip for reconnect storms ──────────────────────────────────
  const { count: mapCount } = await pb()
    .from('league_role_map')
    .select('id', { count: 'exact', head: true })
    .eq('league_id', league.id)
  if (!force && !linked && (mapCount ?? 0) > 0) {
    const { count: driverCount } = await pb()
      .from('driver_leagues')
      .select('id', { count: 'exact', head: true })
      .eq('league_id', league.id)
      .eq('is_driver', true)
    if ((driverCount ?? 0) > 0) {
      return { ok: true, skipped: 'already provisioned', leagueId: league.id, leagueName: league.name, botIdentity }
    }
  }

  // ── 2. Read the server ───────────────────────────────────────────────
  let snap: GuildSnapshot
  if (opts.snapshot?.roles && opts.snapshot?.channels) {
    snap = opts.snapshot
  } else {
    const fetched = await fetchSnapshot(guildId)
    if ('error' in fetched) return { ok: false, error: fetched.error, leagueId: league.id, linked }
    snap = fetched
  }
  const roles = (snap.roles ?? []).filter((r) => r.id !== guildId && !r.managed)
  const channels = snap.channels ?? []

  // ── 3. Map roles (only if nothing is mapped yet) ─────────────────────
  const mappedRoles: { role: string; flag: string }[] = []
  {
    const { data: existing } = await pb().from('league_role_map').select('discord_role_id').eq('league_id', league.id)
    const already = new Set(((existing ?? []) as { discord_role_id: string }[]).map((r) => r.discord_role_id))
    const rows: { league_id: string; discord_role_id: string; flag: Flag }[] = []
    for (const role of roles) {
      if (already.has(role.id)) continue
      const rule = ROLE_RULES.find((r) => r.match.test(role.name) && !(r.exclude && r.exclude.test(role.name)))
      if (rule) {
        rows.push({ league_id: league.id, discord_role_id: role.id, flag: rule.flag })
        mappedRoles.push({ role: role.name, flag: rule.flag })
      }
    }
    if (rows.length > 0) {
      const { error } = await pb()
        .from('league_role_map')
        .upsert(rows, { onConflict: 'league_id,discord_role_id,flag', ignoreDuplicates: true })
      if (error) {
        console.error('[autoProvision] role map failed:', error)
        mappedRoles.length = 0
      }
    }
  }

  // ── 3b. Link Discord team roles to car-class teams ──────────────────
  const teamRolesSet: string[] = []
  {
    const { data: teams } = await pb()
      .from('car_class_teams')
      .select('id, team_name, short_name, car_class_id')
      .in('car_class_id', TEAM_ROLE_CAR_CLASS_IDS)
    const { data: existingLinks } = await pb()
      .from('league_team_roles')
      .select('car_class_team_id, discord_role_id')
      .eq('league_id', league.id)
    const links = planTeamRoleLinks(
      roles,
      (teams ?? []) as any[],
      (existingLinks ?? []) as any[]
    )
    if (links.length > 0) {
      const { error } = await pb()
        .from('league_team_roles')
        .insert(
          links.map((l) => ({
            league_id: league.id,
            car_class_team_id: l.car_class_team_id,
            discord_role_id: l.discord_role_id,
          }))
        )
      if (error) {
        console.error('[autoProvision] team role link failed:', error)
      } else {
        for (const l of links) teamRolesSet.push(`${l.team}: ${l.role}`)
      }
    }
  }

  // ── 4. Fill division channels / categories, then league channels ─────
  // Divisions live in rise_os.league_divisions and can hold their own
  // category, check-in, report tickets, archive and verdicts channels.
  // Only empty fields are filled, so values from /division link stay.
  const divisionChannelsSet: string[] = []
  const divisionOwned = new Set<string>()
  {
    const { data: divisionRows } = await rise()
      .from('league_divisions')
      .select('id, division_code, division_name, discord_category_id, discord_checkin_channel_id, discord_incident_channel_id, discord_transcript_channel_id, discord_verdict_channel_id, discord_news_channel_id')
      .eq('league_id', league.id)
    for (const d of (divisionRows ?? []) as Record<string, any>[]) {
      for (const col of DIVISION_CHANNEL_COLUMNS) if (d[col]) divisionOwned.add(d[col])
    }
    const fills = planDivisionChannelFills((divisionRows ?? []) as any[], channels)
    const channelById = new Map(channels.map((c) => [c.id, c] as const))
    for (const fill of fills) {
      const { error } = await rise().from('league_divisions').update(fill.patch).eq('id', fill.id)
      if (error) {
        console.error('[autoProvision] division channel update failed:', error)
        continue
      }
      for (const value of Object.values(fill.patch)) {
        divisionOwned.add(value)
        // A division's channel makes its category division-owned too, so the
        // league-level fill cannot take that category.
        const parent = channelById.get(value)?.parent_id
        if (parent) divisionOwned.add(parent)
      }
      for (const label of fill.labels) {
        divisionChannelsSet.push(`${fill.divisionCode}: ${label}`)
      }
    }
  }

  // League-wide channels (ticket category, reports, transcripts, appeals,
  // sign-up) and steward role. Saved channels that still exist are kept.
  const channelsSet: string[] = []
  {
    const { data: pbLeague } = await pb()
      .from('leagues')
      .select('signup_channel_id')
      .eq('id', league.id)
      .maybeSingle()
    const plan = planLeagueChannelFills(league, channels, {
      divisionOwned,
      signupChannelId: (pbLeague as any)?.signup_channel_id ?? null,
    })

    const stewardRole =
      roles.find((r) => /steward/i.test(r.name) && !/(head|chief|lead)\s*steward/i.test(r.name)) ??
      roles.find((r) => /steward/i.test(r.name))
    if (stewardRole && !league.discord_steward_role_id) {
      plan.patch.discord_steward_role_id = stewardRole.id
      plan.labels.push('steward role')
    }

    const labels = [...plan.labels]
    if (Object.keys(plan.patch).length > 0) {
      const { error } = await rise()
        .from('leagues')
        .update({ ...plan.patch, updated_at: new Date().toISOString() })
        .eq('id', league.id)
      if (error) {
        console.error('[autoProvision] channel update failed:', error)
        labels.length = 0
      }
    }
    channelsSet.push(...labels)

    if (plan.signupChannelId) {
      const { error } = await pb()
        .from('leagues')
        .update({ signup_channel_id: plan.signupChannelId })
        .eq('id', league.id)
      if (error) console.error('[autoProvision] signup channel update failed:', error)
      else channelsSet.push('sign-up')
    }
  }

  // ── 5. Member sync ───────────────────────────────────────────────────
  let members: ProvisionResult['members']
  try {
    const sync = await syncLeagueRoles(league.id, guildId, true)
    members = sync.ok
      ? { added: sync.additions.length, flagChanges: sync.changes.length }
      : { error: sync.error }
  } catch (e: any) {
    members = { error: e?.message ?? 'Member sync failed' }
  }

  return {
    ok: true,
    leagueId: league.id,
    leagueName: league.name,
    linked,
    mappedRoles,
    channelsSet,
    divisionChannelsSet,
    teamRolesSet,
    botIdentity,
    members,
  }
}

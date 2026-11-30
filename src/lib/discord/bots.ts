// src/lib/discord/bots.ts
//
// The Discord applications Rise OS talks to, and where their credentials come
// from.
//
// PitBoss (sim racing) and Rise Dynasty (team-sport dynasties) are separate
// Discord applications with separate tokens. Command registration targets one
// at a time: /api/discord/register-commands?bot=<id>.
//
// Credentials are read by name only — no module here ever logs a token, and
// /api/discord/register-commands?bot=list reports which names are present as
// booleans so a missing variable can be spotted without exposing values.
//
// A bot token is the only credential that can register commands: the REST API
// authenticates as `Authorization: Bot <token>`. DISCORD_CLIENT_SECRET is an
// OAuth2 secret and cannot be exchanged for one — Discord has no
// client-credentials grant for bots — so it is deliberately not read here.
// DISCORD_CLIENT_ID *is* read, as the Rise Dynasty application id, because it
// is the same value as the application id Discord shows for that app.

export type BotId = 'pitboss' | 'rise-dynasty'

export interface BotDefinition {
  id: BotId
  label: string
  /** Which leagues this bot serves, for diagnostics. */
  serves: string
  /** Env names checked in order for the bot token. */
  tokenEnv: string[]
  /**
   * Env names checked in order for the application id. When none is set the id
   * is derived from the token (GET /users/@me). Either way the token is checked
   * against the id, so a token for a different application is refused instead
   * of writing that application's commands.
   */
  appIdEnv: string[]
}

export const BOTS: Record<BotId, BotDefinition> = {
  pitboss: {
    id: 'pitboss',
    label: 'PitBoss',
    serves: 'Sim racing leagues',
    tokenEnv: ['PITBOSS_DISCORD_BOT_TOKEN'],
    appIdEnv: ['PITBOSS_DISCORD_APPLICATION_ID', 'DISCORD_APPLICATION_ID'],
  },
  'rise-dynasty': {
    id: 'rise-dynasty',
    label: 'Rise Dynasty',
    serves: 'College football, Madden and other team-sport leagues',
    tokenEnv: [
      'RISE_DYNASTY_DISCORD_BOT_TOKEN',
      'RISE_DYNASTY_BOT_TOKEN',
      'DISCORD_BOT_TOKEN',
    ],
    appIdEnv: [
      'RISE_DYNASTY_DISCORD_APPLICATION_ID',
      'RISE_DYNASTY_APP_ID',
      // The dynasty application's own client id, stored under the generic name.
      'DISCORD_CLIENT_ID',
    ],
  },
}

export const BOT_IDS = Object.keys(BOTS) as BotId[]

export function isBotId(value: string | null | undefined): value is BotId {
  return typeof value === 'string' && value in BOTS
}

function envValue(name: string): string | null {
  const raw = process.env[name]
  if (typeof raw !== 'string') return null
  const trimmed = raw.trim()
  return trimmed === '' ? null : trimmed
}

function firstPresent(names: string[]): string | null {
  for (const name of names) {
    if (envValue(name)) return name
  }
  return null
}

/** Reads the application id straight off the bot token (`/users/@me`). */
async function deriveApplicationId(token: string): Promise<string | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), 8000)
  try {
    const res = await fetch('https://discord.com/api/v10/users/@me', {
      method: 'GET',
      headers: { Authorization: `Bot ${token}` },
      signal: controller.signal,
      cache: 'no-store',
    })
    if (!res.ok) {
      // 401 means the token is wrong/revoked; say so without echoing it.
      console.error('[discord/bots] token check failed:', res.status)
      return null
    }
    const json: unknown = await res.json().catch(() => null)
    const id = (json as { id?: unknown } | null)?.id
    return typeof id === 'string' && id.length > 0 ? id : null
  } catch (err) {
    console.error('[discord/bots] token check threw:', err)
    return null
  } finally {
    clearTimeout(timer)
  }
}

export interface ResolvedBotCredentials {
  token: string | null
  applicationId: string | null
  /** Env name the token came from, null when unset. */
  tokenVar: string | null
  /** Env name the app id came from, null when derived or unset. */
  applicationIdVar: string | null
  applicationIdDerived: boolean
  /** True when Discord confirmed the token belongs to `applicationId`. */
  tokenVerified: boolean
  /**
   * Present when a configured application id and the token disagree. Ids are
   * public, so both are reported; the token itself never is.
   */
  mismatch: { configured: string; token: string } | null
  /** Env names to set, so a 500 response is actionable. */
  missing: string[]
  /** True when a token was read but cannot be used for this application. */
  tokenRejected: boolean
}

export async function resolveBotCredentials(
  botId: BotId,
): Promise<ResolvedBotCredentials> {
  const bot = BOTS[botId]

  const tokenVar = firstPresent(bot.tokenEnv)
  const token = tokenVar ? envValue(tokenVar) : null

  const appVar = firstPresent(bot.appIdEnv)
  let applicationId = appVar ? envValue(appVar) : null
  let applicationIdDerived = false

  // Ask Discord which application the token belongs to. Two jobs: supply the id
  // when none is configured (the normal path for a second bot), and confirm a
  // configured id and the token are the same application.
  // A 401 or a network failure returns null and is not a mismatch — that keeps
  // a working configuration registering through a Discord blip.
  const tokenApplicationId = token ? await deriveApplicationId(token) : null

  if (!applicationId && tokenApplicationId) {
    applicationId = tokenApplicationId
    applicationIdDerived = true
  }

  // Both known and different: the token belongs to another application, and
  // POSTing with it would rewrite THAT application's commands instead of this
  // bot's. Refusing is the only safe answer — the two bots hold different
  // command sets, so registering the wrong one is destructive.
  const mismatch =
    applicationId && tokenApplicationId && applicationId !== tokenApplicationId
      ? { configured: applicationId, token: tokenApplicationId }
      : null

  // `missing` lists only what actually blocks registration. The application id
  // is derivable from the token, so it is only reported when a token was found
  // but could not be read (revoked, invalid, or Discord unreachable).
  const missing: string[] = []
  if (!token) {
    missing.push(...bot.tokenEnv)
  } else if (mismatch) {
    // The configured id is the one to keep; the token is what has to change.
    missing.push(...bot.tokenEnv)
  } else if (!applicationId) {
    missing.push(...bot.appIdEnv)
  }

  return {
    token,
    applicationId,
    tokenVar,
    applicationIdVar: appVar,
    applicationIdDerived,
    tokenVerified: !!tokenApplicationId && tokenApplicationId === applicationId,
    mismatch,
    missing,
    tokenRejected: !!token && (!applicationId || !!mismatch),
  }
}

export interface BotCredentialState {
  name: string
  present: boolean
}

export interface BotReport {
  id: BotId
  label: string
  serves: string
  ready: boolean
  token: BotCredentialState[]
  applicationId: BotCredentialState[]
  applicationIdDerivable: boolean
}

/**
 * Which credential names are set, as booleans. Never returns a value.
 * `ready` only means a token exists — the app id can be derived from it.
 */
export function credentialReport(): { bots: BotReport[] } {
  return {
    bots: BOT_IDS.map((id) => {
      const bot = BOTS[id]
      const token = bot.tokenEnv.map((name) => ({ name, present: !!envValue(name) }))
      return {
        id,
        label: bot.label,
        serves: bot.serves,
        ready: token.some((t) => t.present),
        token,
        applicationId: bot.appIdEnv.map((name) => ({
          name,
          present: !!envValue(name),
        })),
        applicationIdDerivable: true,
      }
    }),
  }
}

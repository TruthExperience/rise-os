// src/lib/discord/bots.ts
//
// The Discord applications Rise OS talks to, and where their credentials come
// from.
//
// PitBoss (sim racing) and Rise Dynasty (team-sport dynasties) are separate
// Discord applications with separate credentials. Command registration targets
// one at a time: /api/discord/register-commands?bot=<id>.
//
// Credentials are read by name only — no module here ever logs a secret, and
// /api/discord/register-commands?bot=list reports which names are present as
// booleans so a missing variable can be spotted without exposing values.
//
// Two kinds of credential can write an application's commands:
//
//   1. A bot token (Authorization: Bot <token>) — the Bot tab's token. It reads
//      the bot's own identity from GET /users/@me, so the app id can be derived
//      from it and a token belonging to another application is caught.
//
//   2. The application's OAuth2 client id + client secret, exchanged for a
//      short-lived bearer token with Discord's client-credentials grant and the
//      `applications.commands.update` scope. Discord documents that grant as
//      the way an app writes its own commands with `Authorization: Bearer`, and
//      it is what an app whose Bot tab token was never copied can register
//      with. The exchange also names the application (GET /oauth2/@me), which
//      is how a client id that belongs to the OTHER app is caught.
//
// A bot token wins when both are present: it does not expire, and it is the
// credential every other Discord call in this codebase already assumes.
//
// Neither credential verifies incoming interactions. That is a separate Ed25519
// public key (PITBOSS_DISCORD_PUBLIC_KEY / RISE_DYNASTY_DISCORD_PUBLIC_KEY),
// read in verify.ts, and no amount of client id or secret replaces it.

export type BotId = 'pitboss' | 'rise-dynasty'

export type AuthScheme = 'Bot' | 'Bearer'

export type CredentialKind = 'bot-token' | 'client-credentials'

export interface BotDefinition {
  id: BotId
  label: string
  /** Which leagues this bot serves, for diagnostics. */
  serves: string
  /** Env names checked in order for the bot token. */
  tokenEnv: string[]
  /**
   * Env names checked in order for the application id. When none is set the id
   * is derived from the token (GET /users/@me) or taken from the client id.
   * Either way the credential is checked against the id, so a credential for a
   * different application is refused instead of writing that application's
   * commands.
   */
  appIdEnv: string[]
  /** Env names checked in order for an OAuth2 client id. */
  clientIdEnv: string[]
  /** Env names checked in order for an OAuth2 client secret. */
  clientSecretEnv: string[]
}

export const BOTS: Record<BotId, BotDefinition> = {
  pitboss: {
    id: 'pitboss',
    label: 'PitBoss',
    serves: 'Sim racing leagues',
    tokenEnv: ['PITBOSS_DISCORD_BOT_TOKEN'],
    appIdEnv: ['PITBOSS_DISCORD_APPLICATION_ID', 'DISCORD_APPLICATION_ID'],
    // Deliberately NOT the generic DISCORD_CLIENT_ID / DISCORD_CLIENT_SECRET:
    // those belong to the Rise Dynasty application, and using them here would
    // overwrite the dynasty command set with the racing one.
    clientIdEnv: [],
    clientSecretEnv: [],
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
    clientIdEnv: ['RISE_DYNASTY_DISCORD_CLIENT_ID', 'DISCORD_CLIENT_ID'],
    clientSecretEnv: ['RISE_DYNASTY_DISCORD_CLIENT_SECRET', 'DISCORD_CLIENT_SECRET'],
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

const API_BASE = 'https://discord.com/api/v10'
const TOKEN_URL = `${API_BASE}/oauth2/token`
const REQUEST_TIMEOUT_MS = 8000

/** fetch with a timeout, so one stalled Discord call cannot hang a request. */
async function timedFetch(
  url: string,
  init: RequestInit,
  timeoutMs = REQUEST_TIMEOUT_MS
): Promise<Response | null> {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), timeoutMs)
  try {
    return await fetch(url, { ...init, signal: controller.signal, cache: 'no-store' })
  } catch (err) {
    console.error('[discord/bots] request threw:', err)
    return null
  } finally {
    clearTimeout(timer)
  }
}

/** Reads the application id straight off the bot token (`/users/@me`). */
async function deriveApplicationId(token: string): Promise<string | null> {
  const res = await timedFetch(`${API_BASE}/users/@me`, {
    method: 'GET',
    headers: { Authorization: `Bot ${token}` },
  })
  if (!res) return null
  if (!res.ok) {
    // 401 means the token is wrong/revoked; say so without echoing it.
    console.error('[discord/bots] token check failed:', res.status)
    return null
  }
  const json: unknown = await res.json().catch(() => null)
  const id = (json as { id?: unknown } | null)?.id
  return typeof id === 'string' && id.length > 0 ? id : null
}

/** Which application a bearer token belongs to. */
async function fetchApplicationInfo(
  bearer: string
): Promise<{ id: string; name: string | null } | null> {
  const res = await timedFetch(`${API_BASE}/oauth2/@me`, {
    method: 'GET',
    headers: { Authorization: `Bearer ${bearer}` },
  })
  if (!res) return null
  if (!res.ok) {
    console.error('[discord/bots] application lookup failed:', res.status)
    return null
  }
  const json = (await res.json().catch(() => null)) as
    | { application?: { id?: unknown; name?: unknown } }
    | null
  const id = json?.application?.id
  if (typeof id !== 'string' || id.length === 0) return null
  const name =
    typeof json?.application?.name === 'string' ? json.application.name : null
  return { id, name }
}

type ClientCredentialsResult =
  | {
      ok: true
      accessToken: string
      applicationId: string
      applicationName: string | null
    }
  | { ok: false; status: number }

/**
 * Exchanges the app's client id + secret for a bearer token that may write its
 * commands.
 *
 * `applications.commands.update` is the only scope that grants command writes
 * to a bearer token, and Discord documents it for the client-credentials grant
 * only. The token endpoint accepts form-encoded bodies only, with the pair sent
 * as HTTP Basic (client id = username, client secret = password).
 */
async function exchangeClientCredentials(
  clientId: string,
  clientSecret: string
): Promise<ClientCredentialsResult> {
  const body = new URLSearchParams({
    grant_type: 'client_credentials',
    scope: 'applications.commands.update',
  })
  const basic = Buffer.from(`${clientId}:${clientSecret}`, 'utf8').toString('base64')

  const res = await timedFetch(TOKEN_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
      Authorization: `Basic ${basic}`,
    },
    body,
  })
  if (!res) return { ok: false, status: 0 }
  if (!res.ok) {
    // 400 / 401 / invalid_client: the id and secret are not a valid pair.
    console.error('[discord/bots] client credentials rejected:', res.status)
    return { ok: false, status: res.status }
  }

  const json = (await res.json().catch(() => null)) as
    | { access_token?: unknown }
    | null
  const accessToken =
    typeof json?.access_token === 'string' ? json.access_token : null
  if (!accessToken) return { ok: false, status: res.status }

  // The token response carries no application id, so ask Discord which app the
  // token belongs to. That is what makes the wrong-app refusal possible.
  const info = await fetchApplicationInfo(accessToken)
  if (!info) return { ok: false, status: res.status }

  return {
    ok: true,
    accessToken,
    applicationId: info.id,
    applicationName: info.name,
  }
}

export interface ResolvedBotCredentials {
  /**
   * Full Authorization header value (`Bot <token>` or `Bearer <token>`).
   * Internal only — never put this in a response or a log.
   */
  authorization: string | null
  scheme: AuthScheme | null
  credentialKind: CredentialKind | null
  /** The bot token, when that is the credential in use. Internal only. */
  token: string | null
  applicationId: string | null
  /** Env name the bot token came from, null when unset. */
  tokenVar: string | null
  /** Env name the app id came from, null when derived or unset. */
  applicationIdVar: string | null
  applicationIdDerived: boolean
  /** True when Discord confirmed the credential belongs to `applicationId`. */
  tokenVerified: boolean
  /**
   * Present when a configured application id and the credential disagree. Ids
   * are public, so both are reported; the credential itself never is.
   */
  mismatch: { configured: string; token: string } | null
  /** Env names to set, so a 500 response is actionable. */
  missing: string[]
  /** True when a credential was read but cannot be used for this application. */
  tokenRejected: boolean
  /** Where the credential came from, in words (env names only). */
  credentialSource: string | null
  /** The application Discord reported for a client-credentials token. */
  clientApplication: { id: string; name: string | null } | null
  /**
   * Set when the credential turns out to belong to the other bot's
   * application — registering this bot's command set there would add its
   * commands to that app.
   */
  foreignApplication: {
    id: string
    name: string | null
    expected: string
  } | null
}

export async function resolveBotCredentials(
  botId: BotId
): Promise<ResolvedBotCredentials> {
  const bot = BOTS[botId]

  const tokenVar = firstPresent(bot.tokenEnv)
  const token = tokenVar ? envValue(tokenVar) : null

  const clientIdVar = firstPresent(bot.clientIdEnv)
  const clientId = clientIdVar ? envValue(clientIdVar) : null
  const clientSecretVar = firstPresent(bot.clientSecretEnv)
  const clientSecret = clientSecretVar ? envValue(clientSecretVar) : null

  const appVar = firstPresent(bot.appIdEnv)
  const configuredAppId = appVar ? envValue(appVar) : null

  let authorization: string | null = null
  let scheme: AuthScheme | null = null
  let credentialKind: CredentialKind | null = null
  let credentialSource: string | null = null
  let applicationId: string | null = null
  let applicationIdDerived = false
  let tokenVerified = false
  let mismatch: { configured: string; token: string } | null = null
  let tokenRejected = false
  let clientApplication: { id: string; name: string | null } | null = null
  let foreignApplication: ResolvedBotCredentials['foreignApplication'] = null
  const missing: string[] = []

  if (token && tokenVar) {
    // Ask Discord which application the token belongs to. Two jobs: supply the
    // id when none is configured, and confirm a configured id and the token are
    // the same application.
    // A 401 or a network failure returns null and is not a mismatch — that
    // keeps a working configuration registering through a Discord blip.
    const tokenApplicationId = await deriveApplicationId(token)

    applicationId = configuredAppId ?? tokenApplicationId
    applicationIdDerived = !configuredAppId && !!applicationId

    // Both known and different: the token belongs to another application, and
    // POSTing with it would write THAT application's commands instead of this
    // bot's. Refusing is the only safe answer — the two bots hold different
    // command sets, so registering the wrong one is destructive.
    mismatch =
      configuredAppId && tokenApplicationId && configuredAppId !== tokenApplicationId
        ? { configured: configuredAppId, token: tokenApplicationId }
        : null

    tokenVerified = !!tokenApplicationId && tokenApplicationId === applicationId

    if (applicationId && !mismatch) {
      authorization = `Bot ${token}`
      scheme = 'Bot'
      credentialKind = 'bot-token'
      credentialSource = `bot token in ${tokenVar}`
    } else if (mismatch) {
      // The configured id is the one to keep; the token is what has to change.
      tokenRejected = true
      missing.push(...bot.tokenEnv)
    } else {
      // A token was read but Discord would not name its application.
      tokenRejected = true
      missing.push(...bot.appIdEnv)
    }
  } else if (clientId && clientSecret && clientIdVar && clientSecretVar) {
    const result = await exchangeClientCredentials(clientId, clientSecret)

    if (result.ok) {
      clientApplication = {
        id: result.applicationId,
        name: result.applicationName,
      }
      applicationId = configuredAppId ?? result.applicationId
      applicationIdDerived = !configuredAppId
      tokenVerified = result.applicationId === applicationId
      mismatch =
        configuredAppId && configuredAppId !== result.applicationId
          ? { configured: configuredAppId, token: result.applicationId }
          : null

      // The racing bot's own application, or something naming itself PitBoss:
      // writing /game, /packet, /dynasty and /teams there would put the dynasty
      // command set on the racing bot. Never do that on a guess.
      // An id comparison when the racing app's id is configured; the name is
      // only a fallback signal for a deployment that has not set that id.
      const pitbossAppId = envValue('PITBOSS_DISCORD_APPLICATION_ID')
      const looksLikePitBoss = pitbossAppId
        ? pitbossAppId === result.applicationId
        : !!result.applicationName && /pitboss/i.test(result.applicationName)

      if (mismatch) {
        tokenRejected = true
        missing.push(...bot.clientIdEnv)
      } else if (botId !== 'pitboss' && looksLikePitBoss) {
        foreignApplication = {
          id: result.applicationId,
          name: result.applicationName,
          expected: 'the Rise Dynasty application',
        }
        tokenRejected = true
        missing.push(...bot.clientIdEnv, ...bot.clientSecretEnv)
      } else {
        authorization = `Bearer ${result.accessToken}`
        scheme = 'Bearer'
        credentialKind = 'client-credentials'
        credentialSource = `client credentials in ${clientIdVar} + ${clientSecretVar}`
      }
    } else {
      tokenRejected = true
      missing.push(...bot.clientSecretEnv)
    }
  } else if (clientIdVar || clientSecretVar) {
    // Half a client-credentials pair: name the missing half.
    if (!clientId) missing.push(...bot.clientIdEnv)
    if (!clientSecret) missing.push(...bot.clientSecretEnv)
    applicationId = configuredAppId
    applicationIdDerived = false
  } else {
    // Nothing configured at all: the bot token is the shortest path.
    applicationId = configuredAppId
    missing.push(...bot.tokenEnv)
  }

  return {
    authorization,
    scheme,
    credentialKind,
    token,
    applicationId,
    tokenVar,
    applicationIdVar: appVar,
    applicationIdDerived,
    tokenVerified,
    mismatch,
    missing,
    tokenRejected,
    credentialSource,
    clientApplication,
    foreignApplication,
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
  clientId: BotCredentialState[]
  clientSecret: BotCredentialState[]
  applicationIdDerivable: boolean
}

/**
 * Which credential names are set, as booleans. Never returns a value.
 * `ready` means a bot token exists, or a complete client id + secret pair does
 * (which registration exchanges for a bearer token).
 */
export function credentialReport(): { bots: BotReport[] } {
  const present = (name: string) => ({ name, present: !!envValue(name) })

  return {
    bots: BOT_IDS.map((id) => {
      const bot = BOTS[id]
      const token = bot.tokenEnv.map(present)
      const clientId = bot.clientIdEnv.map(present)
      const clientSecret = bot.clientSecretEnv.map(present)
      const hasClientPair =
        clientId.some((c) => c.present) && clientSecret.some((c) => c.present)
      return {
        id,
        label: bot.label,
        serves: bot.serves,
        ready: token.some((t) => t.present) || hasClientPair,
        token,
        applicationId: bot.appIdEnv.map(present),
        clientId,
        clientSecret,
        applicationIdDerivable: true,
      }
    }),
  }
}

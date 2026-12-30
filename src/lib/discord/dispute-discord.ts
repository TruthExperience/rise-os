// src/lib/discord/dispute-discord.ts
//
// Small Discord REST helpers for the Rise Dynasty bot's dispute commands:
// post, edit, check and delete channel messages, and send a direct message.
//
// These calls run outside an interaction response, so they need the bot token
// itself (the client-credentials token only writes commands). The token comes
// from the same env names src/lib/discord/bots.ts lists for the Rise Dynasty
// bot. The token is never logged or returned.

import { BOTS } from './bots'

const API_BASE = 'https://discord.com/api/v10'
const TIMEOUT_MS = 8000

function botToken(): string | null {
  for (const name of BOTS['rise-dynasty'].tokenEnv) {
    const raw = process.env[name]
    if (typeof raw === 'string' && raw.trim() !== '') return raw.trim()
  }
  return null
}

async function call(path: string, init: RequestInit): Promise<Response | null> {
  const token = botToken()
  if (!token) {
    console.error('[dispute-discord] Rise Dynasty bot token is not set')
    return null
  }
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    return await fetch(`${API_BASE}${path}`, {
      ...init,
      headers: {
        Authorization: `Bot ${token}`,
        ...(init.body ? { 'Content-Type': 'application/json' } : {}),
        ...(init.headers ?? {}),
      },
      signal: controller.signal,
      cache: 'no-store',
    })
  } catch (err) {
    console.error('[dispute-discord] request threw:', err)
    return null
  } finally {
    clearTimeout(timer)
  }
}

export async function postDynastyMessage(
  channelId: string,
  content: string
): Promise<{ ok: true; messageId: string } | { ok: false; error: string }> {
  const res = await call(`/channels/${channelId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  })
  if (!res) return { ok: false, error: 'Could not reach Discord.' }
  if (!res.ok) return { ok: false, error: `Discord returned ${res.status}.` }
  const json = (await res.json().catch(() => null)) as { id?: unknown } | null
  const messageId = typeof json?.id === 'string' ? json.id : null
  if (!messageId) return { ok: false, error: 'Discord did not return the message id.' }
  return { ok: true, messageId }
}

export async function editDynastyMessage(
  channelId: string,
  messageId: string,
  content: string
): Promise<{ ok: true } | { ok: false; status: number; error: string }> {
  const res = await call(`/channels/${channelId}/messages/${messageId}`, {
    method: 'PATCH',
    body: JSON.stringify({ content }),
  })
  if (!res) return { ok: false, status: 0, error: 'Could not reach Discord.' }
  if (!res.ok) return { ok: false, status: res.status, error: `Discord returned ${res.status}.` }
  return { ok: true }
}

export async function deleteDynastyMessage(channelId: string, messageId: string): Promise<boolean> {
  const res = await call(`/channels/${channelId}/messages/${messageId}`, { method: 'DELETE' })
  return !!res && res.ok
}

/** Posts a message with one embed (no plain content). Used by the test embed. */
export async function postDynastyEmbed(
  channelId: string,
  embed: Record<string, unknown>
): Promise<{ ok: true; messageId: string } | { ok: false; error: string }> {
  const res = await call(`/channels/${channelId}/messages`, {
    method: 'POST',
    body: JSON.stringify({ embeds: [embed] }),
  })
  if (!res) return { ok: false, error: 'Could not reach Discord.' }
  if (!res.ok) return { ok: false, error: `Discord returned ${res.status}.` }
  const json = (await res.json().catch(() => null)) as { id?: unknown } | null
  const messageId = typeof json?.id === 'string' ? json.id : null
  if (!messageId) return { ok: false, error: 'Discord did not return the message id.' }
  return { ok: true, messageId }
}

/** One channel the bot can see: name, type and server, or the Discord error. */
export interface DynastyChannelInfo {
  id: string
  name: string | null
  type: number
  guild_id: string | null
}

export async function getDynastyChannel(
  channelId: string
): Promise<{ ok: true; channel: DynastyChannelInfo } | { ok: false; status: number; error: string }> {
  const res = await call(`/channels/${channelId}`, { method: 'GET' })
  if (!res) return { ok: false, status: 0, error: 'Could not reach Discord.' }
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      error:
        res.status === 404
          ? 'Channel not found.'
          : res.status === 403
            ? 'The bot cannot view this channel.'
            : `Discord returned ${res.status}.`,
    }
  }
  const json = (await res.json().catch(() => null)) as {
    id?: unknown
    name?: unknown
    type?: unknown
    guild_id?: unknown
  } | null
  if (!json || typeof json.id !== 'string') {
    return { ok: false, status: 0, error: 'Discord did not return the channel.' }
  }
  return {
    ok: true,
    channel: {
      id: json.id,
      name: typeof json.name === 'string' ? json.name : null,
      type: typeof json.type === 'number' ? json.type : -1,
      guild_id: typeof json.guild_id === 'string' ? json.guild_id : null,
    },
  }
}

/** The server's custom emojis, for /teams emoji-sync. */
export async function listDynastyGuildEmojis(guildId: string): Promise<
  | { ok: true; emojis: { id: string; name: string; animated: boolean }[] }
  | { ok: false; status: number; error: string }
> {
  const res = await call(`/guilds/${guildId}/emojis`, { method: 'GET' })
  if (!res) return { ok: false, status: 0, error: 'Could not reach Discord.' }
  if (!res.ok) {
    return {
      ok: false,
      status: res.status,
      error:
        res.status === 403
          ? 'The bot cannot read this server\'s emojis.'
          : `Discord returned ${res.status}.`,
    }
  }
  const json = (await res.json().catch(() => null)) as unknown
  if (!Array.isArray(json)) {
    return { ok: false, status: 0, error: 'Discord did not return the emoji list.' }
  }
  const emojis = (json as { id?: unknown; name?: unknown; animated?: unknown }[])
    .filter((item) => typeof item?.id === 'string' && typeof item?.name === 'string')
    .map((item) => ({
      id: item.id as string,
      name: item.name as string,
      animated: item.animated === true,
    }))
  return { ok: true, emojis }
}

/** True when the message still exists in that channel. */
export async function dynastyMessageExists(channelId: string, messageId: string): Promise<boolean> {
  const res = await call(`/channels/${channelId}/messages/${messageId}`, { method: 'GET' })
  return !!res && res.ok
}

/** Adds one of the bot's own reactions to a message (used for poll voting). */
export async function addDynastyReaction(
  channelId: string,
  messageId: string,
  emoji: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const res = await call(
    `/channels/${channelId}/messages/${messageId}/reactions/${encodeURIComponent(emoji)}/@me`,
    { method: 'PUT' }
  )
  if (!res) return { ok: false, error: 'Could not reach Discord.' }
  if (!res.ok) return { ok: false, error: `Discord returned ${res.status}.` }
  return { ok: true }
}

export async function sendDynastyDm(
  userId: string,
  content: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const channelRes = await call('/users/@me/channels', {
    method: 'POST',
    body: JSON.stringify({ recipient_id: userId }),
  })
  if (!channelRes) return { ok: false, error: 'Could not reach Discord.' }
  if (!channelRes.ok) {
    return { ok: false, error: `Discord returned ${channelRes.status} opening the DM.` }
  }
  const channel = (await channelRes.json().catch(() => null)) as { id?: unknown } | null
  if (typeof channel?.id !== 'string') {
    return { ok: false, error: 'Discord did not return the DM channel.' }
  }

  const res = await call(`/channels/${channel.id}/messages`, {
    method: 'POST',
    body: JSON.stringify({ content }),
  })
  if (!res) return { ok: false, error: 'Could not reach Discord.' }
  if (!res.ok) {
    return {
      ok: false,
      error:
        res.status === 403
          ? 'They have direct messages closed.'
          : `Discord returned ${res.status} sending the DM.`,
    }
  }
  return { ok: true }
}

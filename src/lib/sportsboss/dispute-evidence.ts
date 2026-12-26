// src/lib/sportsboss/dispute-evidence.ts
//
// Saves a dispute screenshot out of Discord and into the private
// `incident-evidence` storage bucket, the same bucket the steward appeal flow
// uses. Discord CDN links stop working after about a day, so a ruling that
// points at a raw link would lose its evidence. The bucket is private; readers
// get a short-lived signed URL from resolveDisputeEvidenceUrl().
//
// Server only.

import { randomUUID } from 'node:crypto'
import { createAdminClient } from '@/lib/supabase/server'
import { isDiscordCdnUrl } from '@/lib/discord/evidence-storage'

const BUCKET = 'incident-evidence'
const MAX_BYTES = 10 * 1024 * 1024
const SIGNED_URL_TTL_SECONDS = 60 * 60 * 24 * 7

function safeFileName(name: string | undefined): string {
  const base = (name ?? 'screenshot').split(/[\\/]/).pop() ?? 'screenshot'
  const cleaned = base.replace(/[^A-Za-z0-9._-]+/g, '_').replace(/^\.+/, '')
  return (cleaned || 'screenshot').slice(-80)
}

export async function copyDisputeEvidence(params: {
  leagueId: string
  url: string
  filename?: string
  contentType?: string | null
}): Promise<{ ok: true; path: string; filename: string } | { ok: false; error: string }> {
  if (!isDiscordCdnUrl(params.url)) {
    return { ok: false, error: 'Upload the screenshot directly with the command.' }
  }

  let res: Response
  try {
    res = await fetch(params.url)
  } catch (err) {
    console.error('[dispute-evidence] download failed:', err)
    return { ok: false, error: "Couldn't download the screenshot from Discord." }
  }
  if (!res.ok) {
    console.error('[dispute-evidence] download status:', res.status)
    return { ok: false, error: `Discord returned ${res.status} for that screenshot.` }
  }

  const declaredLength = Number(res.headers.get('content-length') ?? 0)
  if (declaredLength > MAX_BYTES) {
    return { ok: false, error: 'That screenshot is over 10 MB. Try a smaller image.' }
  }

  const bytes = new Uint8Array(await res.arrayBuffer())
  if (bytes.byteLength > MAX_BYTES) {
    return { ok: false, error: 'That screenshot is over 10 MB. Try a smaller image.' }
  }

  const filename = safeFileName(params.filename)
  const path = `sportsboss-disputes/${params.leagueId}/${randomUUID()}-${filename}`
  const contentType =
    params.contentType ?? res.headers.get('content-type') ?? 'application/octet-stream'

  const supabase = createAdminClient()
  const { error } = await supabase.storage
    .from(BUCKET)
    .upload(path, bytes, { contentType, upsert: false })

  if (error) {
    console.error('[dispute-evidence] upload failed:', error)
    return { ok: false, error: "Couldn't save the screenshot to evidence storage." }
  }

  return { ok: true, path, filename }
}

/** A signed link for a saved screenshot, or null when it can't be signed. */
export async function resolveDisputeEvidenceUrl(path: string): Promise<string | null> {
  if (!path) return null
  const supabase = createAdminClient()
  const { data, error } = await supabase.storage
    .from(BUCKET)
    .createSignedUrl(path, SIGNED_URL_TTL_SECONDS)
  if (error || !data?.signedUrl) {
    console.error('[dispute-evidence] signed URL failed:', error)
    return null
  }
  return data.signedUrl
}

// src/lib/discord/commands/draft.ts
//
// SportsBoss draft on the Rise Dynasty bot:
//
//   /draft list   [draft:…]
//   /draft board  [draft:…]
//   /draft create name:… [rounds:…]
//   /draft pick   player:… [position:…] [draft:…]
//   /draft undo   [draft:…]
//   /draft reset  [draft:…]
//   /draft delete [draft:…]
//
// Thin wrapper over src/lib/sportsboss/draft-data.ts, the same module the
// app's /sportsboss/draft page uses. A pick made here shows in the app, and a
// pick made in the app shows here, because both write the same tables.

import { registerCommand, type CommandContext } from './registry'
import { sportsBossActorFor } from './sportsboss-actor'
import {
  createDraft,
  deleteDraft,
  getLeagueDrafts,
  recordPick,
  resetDraft,
  undoLastPick,
  type DraftView,
  type LeagueDrafts,
} from '@/lib/sportsboss/draft-data'
import { pickLabel } from '@/lib/sportsboss/draft'

const DISCORD_MAX = 2000

function say(content: string) {
  return {
    content: content.length > DISCORD_MAX ? `${content.slice(0, DISCORD_MAX - 1)}…` : content,
    ephemeral: true,
  }
}

function stringOption(ctx: CommandContext, name: string): string {
  const raw = ctx.options[name]
  return typeof raw === 'string' ? raw.trim() : ''
}

function resolveDraft(
  data: LeagueDrafts,
  query: string
): { ok: true; draft: DraftView } | { ok: false; error: string } {
  if (data.drafts.length === 0) {
    return { ok: false, error: 'This league has no drafts yet. A governor can make one with `/draft create`.' }
  }
  if (query) {
    const wanted = query.toLowerCase()
    const match = data.drafts.find(
      (d) => d.id === query || d.name.toLowerCase() === wanted || d.name.toLowerCase().includes(wanted)
    )
    if (!match) {
      return {
        ok: false,
        error: `No draft called "${query}". Drafts: ${data.drafts.map((d) => d.name).join(', ')}.`,
      }
    }
    return { ok: true, draft: match }
  }
  const open = data.drafts.find((d) => d.status === 'open')
  return { ok: true, draft: open ?? data.drafts[0] }
}

async function loadDrafts(ctx: CommandContext): Promise<
  { ok: true; actor: Awaited<ReturnType<typeof sportsBossActorFor>>; data: LeagueDrafts } | { ok: false; error: string }
> {
  if (!ctx.leagueId) return { ok: false, error: "Run this inside the league's Discord server." }
  const actor = await sportsBossActorFor(ctx)
  const result = await getLeagueDrafts(ctx.leagueId, actor)
  if (!result.ok) return { ok: false, error: result.error }
  return { ok: true, actor, data: result.value }
}

function draftSummary(draft: DraftView): string {
  const clock =
    draft.status === 'open' && draft.on_clock && draft.next_pick_number
      ? `On the clock: **${draft.on_clock.name}** (pick ${draft.next_pick_number} of ${draft.total_picks})`
      : draft.status === 'complete'
        ? `Complete — ${draft.picks.length} of ${draft.total_picks} picks`
        : `${draft.picks.length} of ${draft.total_picks} picks`
  return `**${draft.name}** — Season ${draft.season_number} · ${draft.rounds} round${draft.rounds === 1 ? '' : 's'} · ${clock}`
}

function boardText(draft: DraftView): string {
  if (draft.picks.length === 0) {
    return `${draftSummary(draft)}\n\nNo picks yet.`
  }
  const lines = [draftSummary(draft), '']
  for (const pick of draft.picks.slice(0, 25)) {
    lines.push(
      `\`${pickLabel(pick.round, pick.pick_in_round)}\` **${pick.team_name}** — ${pick.player_name}` +
        (pick.position ? ` (${pick.position})` : '')
    )
  }
  if (draft.picks.length > 25) lines.push(`…and ${draft.picks.length - 25} more.`)
  return lines.join('\n')
}

// ─── /draft list ────────────────────────────────────────────────────────

registerCommand('draft_list', async (ctx) => {
  const loaded = await loadDrafts(ctx)
  if (!loaded.ok) return say(loaded.error)
  const { data } = loaded

  if (data.drafts.length === 0) {
    return say(
      'This league has no drafts yet. A governor can create one with `/draft create name:…`.'
    )
  }
  const lines = [`**SportsBoss drafts** — ${data.drafts.length} draft${data.drafts.length === 1 ? '' : 's'}`, '']
  for (const draft of data.drafts.slice(0, 8)) lines.push(draftSummary(draft))
  lines.push('', 'See picks with `/draft board`, or open `/sportsboss/draft` in the Rise OS app.')
  return say(lines.join('\n'))
})

// ─── /draft board ───────────────────────────────────────────────────────

registerCommand('draft_board', async (ctx) => {
  const loaded = await loadDrafts(ctx)
  if (!loaded.ok) return say(loaded.error)
  const resolved = resolveDraft(loaded.data, stringOption(ctx, 'draft'))
  if (!resolved.ok) return say(resolved.error)
  return say(boardText(resolved.draft))
})

// ─── /draft create ──────────────────────────────────────────────────────

registerCommand('draft_create', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")
  const actor = await sportsBossActorFor(ctx)
  const created = await createDraft(ctx.leagueId, actor, {
    name: ctx.options.name,
    rounds: ctx.options.rounds,
  })
  if (!created.ok) return say(created.error)

  return say(`**${created.value.name} created.**\n${draftSummary(created.value)}`)
})

// ─── /draft pick ────────────────────────────────────────────────────────

registerCommand('draft_pick', async (ctx) => {
  const loaded = await loadDrafts(ctx)
  if (!loaded.ok) return say(loaded.error)
  const resolved = resolveDraft(loaded.data, stringOption(ctx, 'draft'))
  if (!resolved.ok) return say(resolved.error)

  const result = await recordPick(resolved.draft.id, loaded.actor, {
    player_name: ctx.options.player,
    position: ctx.options.position,
  })
  if (!result.ok) return say(result.error)

  const draft = result.value
  const made = draft.picks[draft.picks.length - 1]
  const lines = [
    `**Pick recorded:** ${made ? `${made.player_name}${made.position ? ` (${made.position})` : ''} — ${made.team_name}` : ''}`,
  ]
  if (draft.status === 'complete') {
    lines.push('The draft is complete.')
  } else if (draft.on_clock && draft.next_pick_number) {
    lines.push(`On the clock: **${draft.on_clock.name}** (pick ${draft.next_pick_number} of ${draft.total_picks})`)
  }
  return say(lines.join('\n'))
})

// ─── /draft undo ────────────────────────────────────────────────────────

registerCommand('draft_undo', async (ctx) => {
  const loaded = await loadDrafts(ctx)
  if (!loaded.ok) return say(loaded.error)
  const resolved = resolveDraft(loaded.data, stringOption(ctx, 'draft'))
  if (!resolved.ok) return say(resolved.error)

  const result = await undoLastPick(resolved.draft.id, loaded.actor)
  if (!result.ok) return say(result.error)
  return say(`Last pick undone.\n${draftSummary(result.value)}`)
})

// ─── /draft reset ───────────────────────────────────────────────────────

registerCommand('draft_reset', async (ctx) => {
  const loaded = await loadDrafts(ctx)
  if (!loaded.ok) return say(loaded.error)
  const resolved = resolveDraft(loaded.data, stringOption(ctx, 'draft'))
  if (!resolved.ok) return say(resolved.error)

  const result = await resetDraft(resolved.draft.id, loaded.actor)
  if (!result.ok) return say(result.error)
  return say(`**${result.value.name} reset.** All picks cleared and the draft is open again.`)
})

// ─── /draft delete ──────────────────────────────────────────────────────

registerCommand('draft_delete', async (ctx) => {
  const loaded = await loadDrafts(ctx)
  if (!loaded.ok) return say(loaded.error)
  const resolved = resolveDraft(loaded.data, stringOption(ctx, 'draft'))
  if (!resolved.ok) return say(resolved.error)

  const result = await deleteDraft(resolved.draft.id, loaded.actor)
  if (!result.ok) return say(result.error)
  return say(`**${resolved.draft.name} deleted**, with all its picks.`)
})

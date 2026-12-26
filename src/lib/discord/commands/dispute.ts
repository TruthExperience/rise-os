// src/lib/discord/commands/dispute.ts
//
// SportsBoss league disputes on the Rise Dynasty bot:
//
//   /dispute open    title:… body:… [category:…]
//   /dispute list    [status:…] [limit:…]
//   /dispute cases   [status:…] [search:…] [limit:…]   (staff)
//   /dispute assign  dispute:… [staff:@user]             (staff)
//   /dispute decide  dispute:… decision:… [outcome:…]    (staff)
//   /dispute history [limit:…]
//
// Thin wrapper over src/lib/sportsboss/dispute-data.ts, which owns every
// write and the permission checks. Definitions live in
// src/lib/discord/dynasty-commands.ts and only the Rise Dynasty bot registers
// them.

import { registerCommand, type CommandContext } from './registry'
import { sportsBossActorFor } from './sportsboss-actor'
import {
  DISPUTE_CATEGORY_LABELS,
  DISPUTE_STATUS_LABELS,
  disputeNumberLabel,
  parseDisputeNumber,
  type DisputeStatus,
} from '@/lib/sportsboss/disputes'
import {
  assignDispute,
  decideDispute,
  getLeagueDisputes,
  openDispute,
  type DisputeRow,
  type LeagueDisputes,
} from '@/lib/sportsboss/dispute-data'
import type { GovernanceActor } from '@/lib/sportsboss/data'

const DISCORD_MAX = 2000
const DEFAULT_LIMIT = 10
const MAX_LIMIT = 25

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

function intOption(ctx: CommandContext, name: string): number | null {
  const raw = ctx.options[name]
  const parsed = typeof raw === 'number' ? raw : Number(raw)
  return Number.isInteger(parsed) && parsed > 0 ? parsed : null
}

function limitFor(ctx: CommandContext, fallback: number): number {
  const requested = intOption(ctx, 'limit')
  return requested ? Math.min(requested, MAX_LIMIT) : fallback
}

function person(discordId: string | null, name: string | null): string {
  if (discordId) return `<@${discordId}>`
  return name ?? 'unknown'
}

function countLine(counts: Record<DisputeStatus, number>): string {
  return (
    `${counts.open} open · ${counts.assigned} assigned · ` +
    `${counts.resolved} resolved · ${counts.dismissed} dismissed`
  )
}

function caseLine(dispute: DisputeRow): string[] {
  const lines = [
    `**${disputeNumberLabel(dispute.dispute_number)}** · _${DISPUTE_STATUS_LABELS[dispute.status]}_ · **${
      dispute.title
    }**`,
    `  ${DISPUTE_CATEGORY_LABELS[dispute.category]} · filed by ${person(
      dispute.filed_by_discord_id,
      dispute.filed_by_name
    )}` +
      (dispute.assigned_to_discord_id || dispute.assigned_to_name
        ? ` · assigned to ${person(dispute.assigned_to_discord_id, dispute.assigned_to_name)}`
        : ''),
  ]
  return lines
}

function findDispute(data: LeagueDisputes, query: string): DisputeRow | null {
  const trimmed = query.trim()
  if (!trimmed) return null
  const byId = data.disputes.find((d) => d.id === trimmed)
  if (byId) return byId
  const number = parseDisputeNumber(trimmed)
  if (number == null) return null
  return data.disputes.find((d) => d.dispute_number === number) ?? null
}

async function loadForCommand(
  ctx: CommandContext,
  actor: GovernanceActor
): Promise<{ ok: true; data: LeagueDisputes } | { ok: false; content: string }> {
  const result = await getLeagueDisputes(ctx.leagueId as string, actor)
  if (!result.ok) return { ok: false, content: result.error }
  return { ok: true, data: result.value }
}

const NO_LEAGUE = "Run this inside the league's Discord server."
const STAFF_ONLY = 'Only a commissioner, admin or league owner can do that.'

// ─── /dispute open ──────────────────────────────────────────────────────

registerCommand('dispute_open', async (ctx) => {
  if (!ctx.leagueId) return say(NO_LEAGUE)

  const actor = await sportsBossActorFor(ctx)
  const created = await openDispute(ctx.leagueId, actor, {
    title: ctx.options.title,
    body: ctx.options.body,
    category: ctx.options.category,
  })
  if (!created.ok) return say(created.error)

  const dispute = created.value
  const body =
    dispute.body.length > 600 ? `${dispute.body.slice(0, 600)}…` : dispute.body
  return say(
    [
      `**${disputeNumberLabel(dispute.dispute_number)} opened** — ${DISPUTE_CATEGORY_LABELS[dispute.category]}`,
      `**${dispute.title}**`,
      body,
      '',
      'A commissioner or admin will review it. Staff use `/dispute cases`, `/dispute assign` and `/dispute decide`.',
    ].join('\n')
  )
})

// ─── /dispute list ──────────────────────────────────────────────────────

registerCommand('dispute_list', async (ctx) => {
  if (!ctx.leagueId) return say(NO_LEAGUE)

  const actor = await sportsBossActorFor(ctx)
  const loaded = await loadForCommand(ctx, actor)
  if (!loaded.ok) return say(loaded.content)

  const data = loaded.data
  const statusFilter = stringOption(ctx, 'status').toLowerCase()
  const limit = limitFor(ctx, DEFAULT_LIMIT)
  const matching = data.disputes.filter(
    (d) => !statusFilter || d.status === statusFilter
  )
  const shown = matching.slice(0, limit)

  const header = [
    `**${data.league.name} — disputes**`,
    countLine(data.counts),
  ]

  if (shown.length === 0) {
    return say(
      [
        ...header,
        '',
        `No disputes${statusFilter ? ` with status ${statusFilter}` : ''} yet. Open one with \`/dispute open\`.`,
      ].join('\n')
    )
  }

  const lines = [...header, '']
  for (const dispute of shown) {
    lines.push(...caseLine(dispute))
  }
  if (matching.length > limit) {
    lines.push(`…and ${matching.length - limit} more.`)
  }
  lines.push(
    '',
    'Open a case with `/dispute open`. Staff work the queue with `/dispute cases`.'
  )

  return say(lines.join('\n'))
})

// ─── /dispute cases (staff) ─────────────────────────────────────────────

registerCommand('dispute_cases', async (ctx) => {
  if (!ctx.leagueId) return say(NO_LEAGUE)

  const actor = await sportsBossActorFor(ctx)
  const loaded = await loadForCommand(ctx, actor)
  if (!loaded.ok) return say(loaded.content)

  const data = loaded.data
  if (!data.viewer.canManage) return say(STAFF_ONLY)

  const requested = stringOption(ctx, 'status').toLowerCase() || 'active'
  const search = stringOption(ctx, 'search').toLowerCase()
  const limit = limitFor(ctx, DEFAULT_LIMIT)

  let list = data.disputes
  if (requested === 'active') {
    list = list.filter((d) => d.status === 'open' || d.status === 'assigned')
  } else if (requested !== 'all') {
    list = list.filter((d) => d.status === requested)
  }
  if (search) {
    list = list.filter((d) =>
      [
        disputeNumberLabel(d.dispute_number),
        d.title,
        d.body,
        d.filed_by_name ?? '',
        d.assigned_to_name ?? '',
        d.filed_by_discord_id ?? '',
        d.assigned_to_discord_id ?? '',
      ].some((value) => value.toLowerCase().includes(search))
    )
  }

  const header = [
    `**${data.league.name} — staff case queue**`,
    countLine(data.counts),
    search ? `Filter: "${search}"` : '',
  ].filter(Boolean)

  if (list.length === 0) {
    return say(
      [
        ...header,
        '',
        'No disputes match that filter. Try `status:all` or a different search.',
      ].join('\n')
    )
  }

  const lines = [...header, '']
  for (const dispute of list.slice(0, limit)) {
    lines.push(...caseLine(dispute))
    const created = Math.floor(new Date(dispute.created_at).getTime() / 1000)
    const preview = dispute.body.replace(/\s+/g, ' ')
    lines.push(
      `  opened <t:${created}:R> — ${preview.length > 160 ? `${preview.slice(0, 160)}…` : preview}`
    )
  }
  if (list.length > limit) {
    lines.push(`…and ${list.length - limit} more.`)
  }
  lines.push(
    '',
    '`/dispute assign dispute:D-001 staff:@…` · `/dispute decide dispute:D-001 decision:…`'
  )

  return say(lines.join('\n'))
})

// ─── /dispute assign (staff) ────────────────────────────────────────────

registerCommand('dispute_assign', async (ctx) => {
  if (!ctx.leagueId) return say(NO_LEAGUE)

  const actor = await sportsBossActorFor(ctx)
  const loaded = await loadForCommand(ctx, actor)
  if (!loaded.ok) return say(loaded.content)

  const data = loaded.data
  if (!data.viewer.canManage) return say(STAFF_ONLY)

  const query = stringOption(ctx, 'dispute')
  if (!query) return say('Give the dispute number, e.g. `D-001` (see `/dispute cases`).')

  const target = findDispute(data, query)
  if (!target) {
    return say(`No dispute called "${query}" in this league. Run \`/dispute cases\`.`)
  }

  const staffId = stringOption(ctx, 'staff') || ctx.discordUserId
  const staffName =
    staffId === ctx.discordUserId
      ? actor.name
      : ctx.resolvedUsers[staffId]?.username ?? null

  const assigned = await assignDispute(target.id, actor, {
    assigneeDiscordId: staffId,
    assigneeName: staffName,
  })
  if (!assigned.ok) return say(assigned.error)

  const dispute = assigned.value
  return say(
    [
      `**${disputeNumberLabel(dispute.dispute_number)}** assigned to ${
        staffName ? `**${staffName}**` : `<@${staffId}>`
      }.`,
      `**${dispute.title}** — _${DISPUTE_STATUS_LABELS[dispute.status]}_`,
    ].join('\n')
  )
})

// ─── /dispute decide (staff) ────────────────────────────────────────────

registerCommand('dispute_decide', async (ctx) => {
  if (!ctx.leagueId) return say(NO_LEAGUE)

  const actor = await sportsBossActorFor(ctx)
  const loaded = await loadForCommand(ctx, actor)
  if (!loaded.ok) return say(loaded.content)

  const data = loaded.data
  if (!data.viewer.canManage) return say(STAFF_ONLY)

  const query = stringOption(ctx, 'dispute')
  if (!query) return say('Give the dispute number, e.g. `D-001` (see `/dispute cases`).')

  const target = findDispute(data, query)
  if (!target) {
    return say(`No dispute called "${query}" in this league. Run \`/dispute cases\`.`)
  }

  const decided = await decideDispute(target.id, actor, {
    decision: ctx.options.decision,
    outcome: ctx.options.outcome,
  })
  if (!decided.ok) return say(decided.error)

  const dispute = decided.value
  return say(
    [
      `**${disputeNumberLabel(dispute.dispute_number)} — ${DISPUTE_STATUS_LABELS[dispute.status]}.**`,
      `**${dispute.title}**`,
      dispute.decision ?? '',
    ].join('\n')
  )
})

// ─── /dispute history ───────────────────────────────────────────────────

registerCommand('dispute_history', async (ctx) => {
  if (!ctx.leagueId) return say(NO_LEAGUE)

  const actor = await sportsBossActorFor(ctx)
  const loaded = await loadForCommand(ctx, actor)
  if (!loaded.ok) return say(loaded.content)

  const data = loaded.data
  const limit = limitFor(ctx, DEFAULT_LIMIT)
  const decided = data.disputes
    .filter((d) => d.status === 'resolved' || d.status === 'dismissed')
    .sort((a, b) => (b.decided_at ?? '').localeCompare(a.decided_at ?? ''))

  if (decided.length === 0) {
    return say(`No dispute decisions yet in **${data.league.name}**.`)
  }

  const lines = [`**${data.league.name} — recent dispute decisions**`, '']
  for (const dispute of decided.slice(0, limit)) {
    const when = dispute.decided_at
      ? `<t:${Math.floor(new Date(dispute.decided_at).getTime() / 1000)}:R>`
      : ''
    const by = person(dispute.decided_by_discord_id, dispute.decided_by_name)
    lines.push(
      `**${disputeNumberLabel(dispute.dispute_number)}** · _${DISPUTE_STATUS_LABELS[dispute.status]}_ · **${
        dispute.title
      }**`,
      `  ${dispute.decision ?? '—'} — ${by}${when ? ` · ${when}` : ''}`
    )
  }
  if (decided.length > limit) {
    lines.push(`…and ${decided.length - limit} more.`)
  }

  return say(lines.join('\n'))
})

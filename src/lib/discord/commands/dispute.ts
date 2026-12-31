// src/lib/discord/commands/dispute.ts
//
// SportsBoss league disputes on the Rise Dynasty bot:
//
//   /dispute open    title:… body:… [category:…]
//   /dispute submit  title:… body:… [category:…] [screenshot:file]
//   /dispute list    [status:…] [limit:…]
//   /dispute cases   [status:…] [search:…] [limit:…]   (staff)
//   /dispute assign  dispute:… [staff:@user]             (staff)
//   /dispute decide  dispute:… decision:… [outcome:…]    (staff)
//   /dispute history [limit:…]
//   /dispute panel   post or refresh the support panel    (staff)
//   /dispute reconcile             restore ruling posts   (staff)
//   /dispute retry-notifications   retry failed DMs       (staff)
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
  disputePanelText,
  disputeRulingDm,
  disputeRulingText,
  needsNotifyRetry,
  parseDisputeNumber,
  type DisputeStatus,
} from '@/lib/sportsboss/disputes'
import {
  assignDispute,
  decideDispute,
  getDisputePanel,
  getLeagueDisputes,
  openDispute,
  recordDisputeNotification,
  recordDisputeRuling,
  saveDisputePanel,
  type DisputeRow,
  type LeagueDisputes,
} from '@/lib/sportsboss/dispute-data'
import { copyDisputeEvidence } from '@/lib/sportsboss/dispute-evidence'
import {
  deleteDynastyMessage,
  dynastyMessageExists,
  editDynastyMessage,
  postDynastyMessage,
  sendDynastyDm,
} from '../dispute-discord'
import type { GovernanceActor } from '@/lib/sportsboss/data'
import { getDynasty } from '@/lib/dynasty/store'
import { readRulesText } from '@/lib/dynasty/team-tools'
import { logNotification } from '@/lib/dynasty/notification-log'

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

// ─── /dispute open and /dispute submit ──────────────────────────────────

function attachmentOption(ctx: CommandContext, name: string) {
  const id = typeof ctx.options[name] === 'string' ? (ctx.options[name] as string) : ''
  return id ? ctx.resolvedAttachments[id] : undefined
}

/** Shared by open and submit: open a case, with an optional saved screenshot. */
async function createDisputeFromCommand(
  ctx: CommandContext,
  options: { withEvidence: boolean }
): Promise<string> {
  const leagueId = ctx.leagueId as string
  const actor = await sportsBossActorFor(ctx)

  let evidencePath: string | null = null
  let evidenceFilename: string | null = null
  if (options.withEvidence) {
    const attachment = attachmentOption(ctx, 'screenshot')
    if (attachment?.url) {
      const copied = await copyDisputeEvidence({
        leagueId,
        url: attachment.url,
        filename: attachment.filename,
        contentType: attachment.contentType ?? null,
      })
      if (!copied.ok) return copied.error
      evidencePath = copied.path
      evidenceFilename = copied.filename
    }
  }

  const created = await openDispute(leagueId, actor, {
    title: ctx.options.title,
    body: ctx.options.body,
    category: ctx.options.category,
    evidencePath,
    evidenceFilename,
  })
  if (!created.ok) return created.error

  const dispute = created.value
  const body =
    dispute.body.length > 600 ? `${dispute.body.slice(0, 600)}…` : dispute.body
  return [
    `**${disputeNumberLabel(dispute.dispute_number)} opened** — ${DISPUTE_CATEGORY_LABELS[dispute.category]}`,
    `**${dispute.title}**`,
    body,
    ...(dispute.evidence_path
      ? [`Screenshot saved: ${dispute.evidence_filename ?? 'evidence'}`]
      : []),
    '',
    'A commissioner or admin will review it. Staff use `/dispute cases`, `/dispute assign` and `/dispute decide`.',
  ].join('\n')
}

registerCommand('dispute_open', async (ctx) => {
  if (!ctx.leagueId) return say(NO_LEAGUE)
  return say(await createDisputeFromCommand(ctx, { withEvidence: false }))
})

registerCommand('dispute_submit', async (ctx) => {
  if (!ctx.leagueId) return say(NO_LEAGUE)
  // Copying the screenshot can outlast Discord's 3s ACK window, so defer.
  return {
    defer: true,
    ephemeral: true,
    background: async () => ({
      content: await createDisputeFromCommand(ctx, { withEvidence: true }),
    }),
  }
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

  // The decision also posts the public ruling and DMs the filer, so defer.
  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const actor = await sportsBossActorFor(ctx)
      const loaded = await loadForCommand(ctx, actor)
      if (!loaded.ok) return { content: loaded.content }

      const data = loaded.data
      if (!data.viewer.canManage) return { content: STAFF_ONLY }

      const query = stringOption(ctx, 'dispute')
      if (!query) {
        return { content: 'Give the dispute number, e.g. `D-001` (see `/dispute cases`).' }
      }

      const target = findDispute(data, query)
      if (!target) {
        return {
          content: `No dispute called "${query}" in this league. Run \`/dispute cases\`.`,
        }
      }

      const decided = await decideDispute(target.id, actor, {
        decision: ctx.options.decision,
        outcome: ctx.options.outcome,
      })
      if (!decided.ok) return { content: decided.error }

      const dispute = decided.value
      const lines = [
        `**${disputeNumberLabel(dispute.dispute_number)} — ${DISPUTE_STATUS_LABELS[dispute.status]}.**`,
        `**${dispute.title}**`,
        dispute.decision ?? '',
      ]

      // Public ruling in the channel the decision was made in, so the league
      // sees it and /dispute reconcile can restore it.
      if (ctx.channelId) {
        const posted = await postDynastyMessage(
          ctx.channelId,
          disputeRulingText({
            leagueName: data.league.name,
            disputeNumber: dispute.dispute_number,
            title: dispute.title,
            status: dispute.status,
            decision: dispute.decision,
            decidedByName: dispute.decided_by_name,
            decidedByDiscordId: dispute.decided_by_discord_id,
            decidedAt: dispute.decided_at,
          })
        )
        if (posted.ok) {
          await recordDisputeRuling(dispute.id, actor, {
            channelId: ctx.channelId,
            messageId: posted.messageId,
          })
          lines.push('', 'Ruling posted in this channel.')
        } else {
          lines.push(
            '',
            `Could not post the ruling (${posted.error}) — run \`/dispute reconcile\` to post it later.`
          )
        }
      }

      // DM the coach who filed it; a failure is stored for retry.
      if (dispute.filed_by_discord_id) {
        const dm = await sendDynastyDm(
          dispute.filed_by_discord_id,
          disputeRulingDm({
            leagueName: data.league.name,
            disputeNumber: dispute.dispute_number,
            title: dispute.title,
            status: dispute.status,
            decision: dispute.decision,
          })
        )
        await recordDisputeNotification(
          dispute.id,
          actor,
          dm.ok ? { status: 'sent' } : { status: 'failed', error: dm.error }
        )
        if (ctx.leagueId) {
          await logNotification({
            leagueId: ctx.leagueId,
            kind: 'dm',
            category: 'dispute_dm',
            target: dispute.filed_by_discord_id,
            status: dm.ok ? 'sent' : 'failed',
            error: dm.ok ? null : dm.error,
            summary: `${disputeNumberLabel(dispute.dispute_number)} ruling DM for ${dispute.title}`,
            relatedKind: 'dispute',
            relatedId: String(dispute.dispute_number),
            createdByDiscordId: ctx.discordUserId,
          })
        }
        lines.push(
          dm.ok
            ? `DM sent to <@${dispute.filed_by_discord_id}>.`
            : `Could not DM <@${dispute.filed_by_discord_id}> (${dm.error}). Staff can retry with \`/dispute retry-notifications\`.`
        )
      } else {
        await recordDisputeNotification(dispute.id, actor, { status: 'skipped' })
        lines.push('No Discord account on file for the filer — no DM sent.')
      }

      return { content: lines.join('\n') }
    },
  }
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

// ─── /dispute panel (staff) ─────────────────────────────────────────────

registerCommand('dispute_panel', async (ctx) => {
  if (!ctx.leagueId) return say(NO_LEAGUE)
  const leagueId = ctx.leagueId

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const actor = await sportsBossActorFor(ctx)
      const loaded = await loadForCommand(ctx, actor)
      if (!loaded.ok) return { content: loaded.content }

      const data = loaded.data
      if (!data.viewer.canManage) return { content: STAFF_ONLY }
      if (!ctx.channelId) {
        return { content: 'Run this in the channel where the support panel should live.' }
      }

      const recent = data.disputes
        .filter((d) => d.status === 'resolved' || d.status === 'dismissed')
        .sort((a, b) => (b.decided_at ?? '').localeCompare(a.decided_at ?? ''))
        .slice(0, 3)
        .map((d) => ({
          disputeNumber: d.dispute_number,
          title: d.title,
          status: d.status,
          decision: d.decision,
        }))
      const dynastyResult = await getDynasty(leagueId)
      const rules =
        dynastyResult.ok && dynastyResult.value
          ? readRulesText(dynastyResult.value.settings)
          : ''
      const content = disputePanelText({
        leagueName: data.league.name,
        counts: data.counts,
        recent,
        rules,
      })

      const saved = await getDisputePanel(leagueId)
      if (!saved.ok) return { content: saved.error }
      const panel = saved.value

      let messageId: string | null = null
      let action = 'posted'

      if (panel && panel.channel_id === ctx.channelId) {
        const edited = await editDynastyMessage(panel.channel_id, panel.message_id, content)
        if (edited.ok) {
          messageId = panel.message_id
          action = 'refreshed'
        } else if (edited.status === 404) {
          // Someone deleted the saved panel message: post a new one.
          const posted = await postDynastyMessage(ctx.channelId, content)
          if (!posted.ok) return { content: `Could not post the panel: ${posted.error}` }
          messageId = posted.messageId
        } else {
          return { content: `Could not refresh the panel: ${edited.error}` }
        }
      } else {
        const posted = await postDynastyMessage(ctx.channelId, content)
        if (!posted.ok) return { content: `Could not post the panel: ${posted.error}` }
        messageId = posted.messageId
        if (panel) {
          // The panel moved to a new channel; remove the old one (best effort).
          await deleteDynastyMessage(panel.channel_id, panel.message_id)
        }
      }

      const stored = await saveDisputePanel(leagueId, actor, {
        channelId: ctx.channelId,
        messageId,
      })
      if (!stored.ok) {
        return { content: `The panel was ${action}, but could not be saved: ${stored.error}` }
      }

      return {
        content: `Support panel ${action} in <#${ctx.channelId}>. Run \`/dispute panel\` again to refresh it.`,
      }
    },
  }
})

// ─── /dispute reconcile (staff) ─────────────────────────────────────────

registerCommand('dispute_reconcile', async (ctx) => {
  if (!ctx.leagueId) return say(NO_LEAGUE)

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const actor = await sportsBossActorFor(ctx)
      const loaded = await loadForCommand(ctx, actor)
      if (!loaded.ok) return { content: loaded.content }

      const data = loaded.data
      if (!data.viewer.canManage) return { content: STAFF_ONLY }

      const decided = data.disputes
        .filter(
          (d) =>
            (d.status === 'resolved' || d.status === 'dismissed') &&
            typeof d.decision === 'string' &&
            d.decision.trim() !== ''
        )
        .sort((a, b) => (b.decided_at ?? '').localeCompare(a.decided_at ?? ''))
      if (decided.length === 0) {
        return { content: `No decided disputes to reconcile in **${data.league.name}**.` }
      }

      const batch = decided.slice(0, 25)
      let present = 0
      let restored = 0
      let posted = 0
      let failed = 0
      const failedNumbers: string[] = []

      for (const dispute of batch) {
        const text = disputeRulingText({
          leagueName: data.league.name,
          disputeNumber: dispute.dispute_number,
          title: dispute.title,
          status: dispute.status,
          decision: dispute.decision,
          decidedByName: dispute.decided_by_name,
          decidedByDiscordId: dispute.decided_by_discord_id,
          decidedAt: dispute.decided_at,
        })

        if (dispute.ruling_channel_id && dispute.ruling_message_id) {
          const exists = await dynastyMessageExists(
            dispute.ruling_channel_id,
            dispute.ruling_message_id
          )
          if (exists) {
            present += 1
            continue
          }
          const reposted = await postDynastyMessage(dispute.ruling_channel_id, text)
          if (reposted.ok) {
            await recordDisputeRuling(dispute.id, actor, {
              channelId: dispute.ruling_channel_id,
              messageId: reposted.messageId,
            })
            restored += 1
          } else {
            failed += 1
            failedNumbers.push(disputeNumberLabel(dispute.dispute_number))
          }
          continue
        }

        // Decided before ruling posts were saved: post it in this channel and
        // remember where it went.
        if (!ctx.channelId) {
          failed += 1
          failedNumbers.push(disputeNumberLabel(dispute.dispute_number))
          continue
        }
        const fresh = await postDynastyMessage(ctx.channelId, text)
        if (fresh.ok) {
          await recordDisputeRuling(dispute.id, actor, {
            channelId: ctx.channelId,
            messageId: fresh.messageId,
          })
          posted += 1
        } else {
          failed += 1
          failedNumbers.push(disputeNumberLabel(dispute.dispute_number))
        }
      }

      const lines = [
        `**${data.league.name} — dispute rulings reconciled**`,
        `${present} already in place · ${restored} restored · ${posted} posted · ${failed} failed`,
      ]
      if (decided.length > batch.length) {
        lines.push(`Checked the ${batch.length} most recent of ${decided.length} decided cases.`)
      }
      if (failedNumbers.length > 0) {
        lines.push(`Failed: ${failedNumbers.join(', ')}`)
      }
      return { content: lines.join('\n') }
    },
  }
})

// ─── /dispute retry-notifications (staff) ───────────────────────────────

registerCommand('dispute_retry-notifications', async (ctx) => {
  if (!ctx.leagueId) return say(NO_LEAGUE)

  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const actor = await sportsBossActorFor(ctx)
      const loaded = await loadForCommand(ctx, actor)
      if (!loaded.ok) return { content: loaded.content }

      const data = loaded.data
      if (!data.viewer.canManage) return { content: STAFF_ONLY }

      const pending = data.disputes
        .filter(
          (d) =>
            (d.status === 'resolved' || d.status === 'dismissed') &&
            typeof d.decision === 'string' &&
            d.decision.trim() !== '' &&
            d.filed_by_discord_id &&
            needsNotifyRetry(d.notify_status)
        )
        .sort((a, b) => (b.decided_at ?? '').localeCompare(a.decided_at ?? ''))
      if (pending.length === 0) {
        return {
          content: `No failed dispute ruling DMs to retry in **${data.league.name}**.`,
        }
      }

      const batch = pending.slice(0, 25)
      let sent = 0
      let failed = 0
      const failedNumbers: string[] = []

      for (const dispute of batch) {
        const dm = await sendDynastyDm(
          dispute.filed_by_discord_id as string,
          disputeRulingDm({
            leagueName: data.league.name,
            disputeNumber: dispute.dispute_number,
            title: dispute.title,
            status: dispute.status,
            decision: dispute.decision,
          })
        )
        await recordDisputeNotification(
          dispute.id,
          actor,
          dm.ok ? { status: 'sent' } : { status: 'failed', error: dm.error }
        )
        if (dm.ok) sent += 1
        else {
          failed += 1
          failedNumbers.push(disputeNumberLabel(dispute.dispute_number))
        }
      }

      const lines = [
        `**${data.league.name} — dispute ruling DMs retried**`,
        `${sent} sent · ${failed} still failing`,
      ]
      if (pending.length > batch.length) {
        lines.push(`Tried the ${batch.length} most recent of ${pending.length} pending.`)
      }
      if (failedNumbers.length > 0) {
        lines.push(`Still failing: ${failedNumbers.join(', ')} (the coach may have DMs closed).`)
      }
      return { content: lines.join('\n') }
    },
  }
})

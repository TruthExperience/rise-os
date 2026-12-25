// src/lib/discord/commands/motion.ts
//
// SportsBoss governance on the Rise Dynasty bot:
//
//   /motion list
//   /motion open   title:… body:… [category:…] [threshold:…]
//   /motion vote   motion:M-001 choice:yes|no|abstain
//   /motion close  motion:M-001 [action:close|withdraw]
//
// Thin wrapper over src/lib/sportsboss/data.ts, which owns every write and the
// permission checks (dynasty commissioner/admin, league commissioner, or
// racing owner/co-owner/commissioner). Definitions live in
// src/lib/discord/dynasty-commands.ts and only the Rise Dynasty bot registers
// them.

import { registerCommand, type CommandContext } from './registry'
import { createAdminClient } from '@/lib/supabase/server'
import {
  MOTION_STATUS_LABELS,
  VOTE_CHOICE_LABELS,
  VOTE_THRESHOLD_LABELS,
  motionNumberLabel,
  parseMotionNumber,
} from '@/lib/sportsboss/governance'
import {
  castVote,
  createMotion,
  decideMotion,
  findMotionByNumber,
  listMotions,
  type MotionView,
} from '@/lib/sportsboss/data'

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

async function actorFor(ctx: CommandContext) {
  const admin = createAdminClient() as any
  const { data: user } = await admin
    .from('users')
    .select('id, username')
    .eq('discord_id', ctx.discordUserId)
    .maybeSingle()
  return {
    userId: (user?.id as string | undefined) ?? null,
    discordId: ctx.discordUserId,
    name:
      ctx.resolvedUsers[ctx.discordUserId]?.username ??
      (user?.username as string | undefined) ??
      null,
  }
}

function motionLine(motion: MotionView): string {
  return (
    `**${motionNumberLabel(motion.motion_number)}** · ${MOTION_STATUS_LABELS[motion.status]} · ` +
    `**${motion.title}**\n` +
    `_${VOTE_THRESHOLD_LABELS[motion.threshold]}_ — ${motion.summary}`
  )
}

// ─── /motion list ───────────────────────────────────────────────────────

registerCommand('motion_list', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")

  const result = await listMotions(ctx.leagueId)
  if (!result.ok) return say(result.error)

  const { motions, eligibleCount, source } = result.value
  if (motions.length === 0) {
    return say(
      `No motions yet. ${eligibleCount} eligible voter${eligibleCount === 1 ? '' : 's'} ` +
        `(${source === 'dynasty' ? 'active dynasty coaches' : source === 'drivers' ? 'driver members' : 'none yet'}).`
    )
  }

  const lines = [
    `**SportsBoss — ${motions.length} motion${motions.length === 1 ? '' : 's'}** · ${eligibleCount} eligible voter${eligibleCount === 1 ? '' : 's'}`,
    '',
  ]
  for (const motion of motions.slice(0, 12)) {
    lines.push(motionLine(motion))
  }
  if (motions.length > 12) lines.push(`…and ${motions.length - 12} more.`)
  lines.push('', 'Vote with `/motion vote`. Commissioners close with `/motion close`.')

  return say(lines.join('\n'))
})

// ─── /motion open ───────────────────────────────────────────────────────

registerCommand('motion_open', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")

  const actor = await actorFor(ctx)
  const created = await createMotion(ctx.leagueId, actor, {
    title: stringOption(ctx, 'title'),
    body: stringOption(ctx, 'body'),
    category: stringOption(ctx, 'category') || undefined,
    threshold: stringOption(ctx, 'threshold') || undefined,
  })
  if (!created.ok) return say(created.error)

  const motion = created.value
  const lines = [
    `**${motionNumberLabel(motion.motion_number)} is open for votes.**`,
    `**${motion.title}**`,
    motion.body,
    '',
    `_${VOTE_THRESHOLD_LABELS[motion.threshold]}_ — quorum ${motion.tally.quorumRequired} of ${motion.tally.eligibleCount} eligible voters.`,
    `Vote with \`/motion vote motion:${motionNumberLabel(motion.motion_number)} choice:yes\`.`,
  ]
  return say(lines.join('\n'))
})

// ─── /motion vote ───────────────────────────────────────────────────────

registerCommand('motion_vote', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")

  const number = parseMotionNumber(ctx.options.motion)
  if (!number) {
    return say('Give the motion number, e.g. `M-001` (see `/motion list`).')
  }

  const motion = await findMotionByNumber(ctx.leagueId, number)
  if (!motion) {
    return say(`No motion ${motionNumberLabel(number)} in this league. Run \`/motion list\`.`)
  }

  const actor = await actorFor(ctx)
  const voted = await castVote(motion.id, actor, ctx.options.choice)
  if (!voted.ok) return say(voted.error)

  const updated = voted.value
  return say(
    [
      `Your vote on **${motionNumberLabel(updated.motion_number)}** — ${VOTE_CHOICE_LABELS[updated.votes.find((v) => v.voter_id === ctx.discordUserId)?.choice ?? 'abstain']}.`,
      `**${updated.title}**`,
      updated.summary,
    ].join('\n')
  )
})

// ─── /motion close ──────────────────────────────────────────────────────

registerCommand('motion_close', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")

  const number = parseMotionNumber(ctx.options.motion)
  if (!number) {
    return say('Give the motion number, e.g. `M-001` (see `/motion list`).')
  }

  const motion = await findMotionByNumber(ctx.leagueId, number)
  if (!motion) {
    return say(`No motion ${motionNumberLabel(number)} in this league. Run \`/motion list\`.`)
  }

  const actor = await actorFor(ctx)
  const action = stringOption(ctx, 'action') || 'close'
  const decided = await decideMotion(motion.id, actor, action)
  if (!decided.ok) return say(decided.error)

  const updated = decided.value
  return say(
    [
      `**${motionNumberLabel(updated.motion_number)} — ${MOTION_STATUS_LABELS[updated.status]}.**`,
      `**${updated.title}**`,
      updated.summary,
    ].join('\n')
  )
})

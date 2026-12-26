// src/lib/discord/commands/scout.ts
//
// CFB 27 scouting board on the Rise Dynasty bot:
//
//   /scout list   [status:…] [position:…]
//   /scout add    name:… position:… [stars:…] [height:…] [weight:…] [class:…] [hometown:…] [state:…] [priority:…] [status:…] [notes:…]
//   /scout update name:… [position:…] [status:…] [stars:…] [priority:…] [notes:…] [class:…] [hometown:…] [state:…] [height:…] [weight:…]
//   /scout remove name:… [position:…]
//
// Thin wrapper over src/lib/sportsboss/scouting-data.ts, the same module the
// app's /sportsboss/scouting page uses. Both write the same
// rise_os.sportsboss_prospects rows, so the app and Discord stay in sync with
// no separate step.

import { registerCommand, type CommandContext } from './registry'
import { sportsBossActorFor } from './sportsboss-actor'
import {
  createProspect,
  deleteProspect,
  getLeagueScouting,
  updateProspect,
  type ProspectView,
} from '@/lib/sportsboss/scouting-data'
import { PROSPECT_STATUS_LABELS } from '@/lib/sportsboss/scouting'

const DISCORD_MAX = 2000
const BOARD_LIMIT = 15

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

function hasOption(ctx: CommandContext, name: string): boolean {
  return ctx.options[name] !== undefined && ctx.options[name] !== null && ctx.options[name] !== ''
}

function starText(stars: number | null): string {
  if (!stars) return ''
  return '★'.repeat(stars) + '☆'.repeat(5 - stars)
}

function prospectLine(prospect: ProspectView): string {
  const bits = [
    `**${prospect.name}** · ${prospect.position}`,
    starText(prospect.stars),
    `_${PROSPECT_STATUS_LABELS[prospect.status]}_`,
    prospect.recruit_class ? `Class ${prospect.recruit_class}` : '',
    prospect.priority ? `Priority ${prospect.priority}` : '',
    prospect.team_name ? `Board: ${prospect.team_name}` : '',
  ].filter(Boolean)
  const line = bits.join(' · ')
  return prospect.notes ? `${line}\n${prospect.notes}` : line
}

async function findProspect(
  ctx: CommandContext,
  name: string,
  position: string
): Promise<{ ok: true; prospect: ProspectView } | { ok: false; error: string }> {
  if (!ctx.leagueId) return { ok: false, error: "Run this inside the league's Discord server." }
  const actor = await sportsBossActorFor(ctx)
  const board = await getLeagueScouting(ctx.leagueId, actor)
  if (!board.ok) return { ok: false, error: board.error }

  const wanted = name.trim().toLowerCase()
  const matches = board.value.prospects.filter((p) => {
    if (p.name.trim().toLowerCase() !== wanted) return false
    if (position && p.position.toUpperCase() !== position.toUpperCase()) return false
    return true
  })
  if (matches.length === 0) {
    return { ok: false, error: `No prospect called "${name}" on the board. Try \`/scout list\`.` }
  }
  if (matches.length > 1) {
    const list = matches.map((p) => `${p.name} (${p.position})`).join(', ')
    return { ok: false, error: `More than one match: ${list}. Add position:… to pick one.` }
  }
  return { ok: true, prospect: matches[0] }
}

// ─── /scout list ────────────────────────────────────────────────────────

registerCommand('scout_list', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")
  const actor = await sportsBossActorFor(ctx)
  const result = await getLeagueScouting(ctx.leagueId, actor)
  if (!result.ok) return say(result.error)

  const { prospects, counts } = result.value
  if (prospects.length === 0) {
    return say(
      'The scouting board is empty. Add a prospect with `/scout add name:… position:…`.'
    )
  }

  const status = stringOption(ctx, 'status').toLowerCase()
  const position = stringOption(ctx, 'position').toUpperCase()
  const filtered = prospects.filter(
    (p) => (!status || p.status === status) && (!position || p.position === position)
  )

  const lines = [
    `**CFB 27 scouting board** — ${prospects.length} prospect${prospects.length === 1 ? '' : 's'} · ` +
      Object.entries(counts)
        .filter(([, n]) => n > 0)
        .map(([key, n]) => `${PROSPECT_STATUS_LABELS[key as keyof typeof PROSPECT_STATUS_LABELS]} ${n}`)
        .join(' · '),
    '',
  ]
  if (filtered.length === 0) {
    lines.push('No prospects match that filter.')
  } else {
    for (const prospect of filtered.slice(0, BOARD_LIMIT)) {
      lines.push(prospectLine(prospect))
    }
    if (filtered.length > BOARD_LIMIT) {
      lines.push(`…and ${filtered.length - BOARD_LIMIT} more.`)
    }
  }
  lines.push('', 'Update with `/scout update`, or open `/sportsboss/scouting` in the Rise OS app.')

  return say(lines.join('\n'))
})

// ─── /scout add ─────────────────────────────────────────────────────────

registerCommand('scout_add', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")
  const actor = await sportsBossActorFor(ctx)
  const created = await createProspect(ctx.leagueId, actor, {
    name: ctx.options.name,
    position: ctx.options.position,
    stars: ctx.options.stars,
    height: ctx.options.height,
    weight: ctx.options.weight,
    recruit_class: ctx.options.class,
    hometown: ctx.options.hometown,
    state: ctx.options.state,
    priority: ctx.options.priority,
    status: ctx.options.status,
    notes: ctx.options.notes,
  })
  if (!created.ok) return say(created.error)

  return say(
    [`**${created.value.name} (${created.value.position}) added to the scouting board.**`, prospectLine(created.value)].join('\n')
  )
})

// ─── /scout update ──────────────────────────────────────────────────────

registerCommand('scout_update', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")
  const name = stringOption(ctx, 'name')
  if (!name) return say('Give the prospect name.')

  const found = await findProspect(ctx, name, stringOption(ctx, 'position'))
  if (!found.ok) return say(found.error)

  const patch: Record<string, unknown> = {}
  if (hasOption(ctx, 'status')) patch.status = ctx.options.status
  if (hasOption(ctx, 'stars')) patch.stars = ctx.options.stars
  if (hasOption(ctx, 'priority')) patch.priority = ctx.options.priority
  if (hasOption(ctx, 'notes')) patch.notes = ctx.options.notes
  if (hasOption(ctx, 'class')) patch.recruit_class = ctx.options.class
  if (hasOption(ctx, 'hometown')) patch.hometown = ctx.options.hometown
  if (hasOption(ctx, 'state')) patch.state = ctx.options.state
  if (hasOption(ctx, 'height')) patch.height = ctx.options.height
  if (hasOption(ctx, 'weight')) patch.weight = ctx.options.weight

  if (Object.keys(patch).length === 0) {
    return say(
      'Give at least one field to change: status, stars, priority, notes, class, hometown, state, height or weight.'
    )
  }

  const actor = await sportsBossActorFor(ctx)
  const updated = await updateProspect(found.prospect.id, actor, patch)
  if (!updated.ok) return say(updated.error)

  return say([`**${updated.value.name} updated.**`, prospectLine(updated.value)].join('\n'))
})

// ─── /scout remove ──────────────────────────────────────────────────────

registerCommand('scout_remove', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")
  const name = stringOption(ctx, 'name')
  if (!name) return say('Give the prospect name.')

  const found = await findProspect(ctx, name, stringOption(ctx, 'position'))
  if (!found.ok) return say(found.error)

  const actor = await sportsBossActorFor(ctx)
  const removed = await deleteProspect(found.prospect.id, actor)
  if (!removed.ok) return say(removed.error)

  return say(`Removed **${found.prospect.name} (${found.prospect.position})** from the scouting board.`)
})

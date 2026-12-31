// src/lib/discord/commands/development.ts
//
// SportsBoss player development on the Rise Dynasty bot:
//
//   /development set    player:… [team:…] [overall:…] [potential:…] [focus:…]
//   /development review [team:…] [limit:…]
//   /development apply  [team:…]
//
// Thin wrapper over src/lib/sportsboss/development-data.ts, which owns every
// write and the permission checks. Definitions live in
// src/lib/discord/dynasty-commands.ts and only the Rise Dynasty bot registers
// them.

import { registerCommand, type CommandContext } from './registry'
import { sportsBossActorFor } from './sportsboss-actor'
import {
  applyDevelopment,
  getLeagueDevelopment,
  setPlayerDevelopment,
} from '@/lib/sportsboss/development-data'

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

function hasOption(ctx: CommandContext, name: string): boolean {
  return Object.prototype.hasOwnProperty.call(ctx.options, name)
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

// ─── /development review ────────────────────────────────────────────────

registerCommand('development_review', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")

  const actor = await sportsBossActorFor(ctx)
  const result = await getLeagueDevelopment(ctx.leagueId, actor, {
    team: stringOption(ctx, 'team'),
  })
  if (!result.ok) return say(result.error)

  const data = result.value
  if (!data.dynasty) {
    return say(
      "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`."
    )
  }

  const limit = limitFor(ctx, DEFAULT_LIMIT)
  const players = data.players
  const unset = Math.max(0, data.roster_total - data.dev_total)
  const header = [
    `**${data.dynasty.name} — player development** · Season ${data.season_number}`,
    `${players.length} player${players.length === 1 ? '' : 's'} with a potential set` +
      (data.dev_total !== players.length ? ` of ${data.dev_total} in the league` : '') +
      (unset > 0 ? ` · ${unset} without one` : ''),
  ]

  if (players.length === 0) {
    return say(
      [
        ...header,
        '',
        'No players have a potential set yet. Staff set one with `/development set player:… potential:…`.',
      ].join('\n')
    )
  }

  const lines = [
    ...header,
    '_Projected offseason growth: overall → projected, capped at potential._',
    '',
  ]

  for (const player of players.slice(0, limit)) {
    const team = player.team_name ? ` · ${player.team_name}` : ''
    lines.push(`**${player.name}** — ${player.position ?? '—'}${team}`)

    let change: string
    if (player.applied_this_season) {
      change = `${player.overall ?? '—'} (applied in Season ${player.applied_season})`
    } else if (player.overall != null && player.projected != null) {
      const gain = player.projected - player.overall
      change = `${player.overall} → ${player.projected} (${gain >= 0 ? '+' : ''}${gain})`
    } else {
      change = `${player.overall ?? '—'} (overall not set)`
    }

    const detail = [
      change,
      `potential ${player.potential}`,
      player.class_year ?? '',
      player.focus ? `focus: ${player.focus}` : '',
    ]
      .filter(Boolean)
      .join(' · ')
    lines.push(detail)
  }

  if (players.length > limit) {
    lines.push(
      `…and ${players.length - limit} more. Ask for up to ${MAX_LIMIT} with \`limit:…\`.`
    )
  }
  lines.push('', 'Staff apply the reviewed growth after the season with `/development apply`.')

  return say(lines.join('\n'))
})

// ─── /development set ───────────────────────────────────────────────────

registerCommand('development_set', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")

  const input: Record<string, unknown> = {
    player: stringOption(ctx, 'player'),
    team: stringOption(ctx, 'team') || undefined,
  }
  if (hasOption(ctx, 'overall')) input.overall = ctx.options.overall
  if (hasOption(ctx, 'potential')) input.potential = ctx.options.potential
  if (hasOption(ctx, 'focus')) {
    const focus = stringOption(ctx, 'focus')
    input.focus = focus.toLowerCase() === 'clear' ? '' : focus
  }

  const actor = await sportsBossActorFor(ctx)
  const saved = await setPlayerDevelopment(ctx.leagueId, actor, input)
  if (!saved.ok) return say(saved.error)

  const player = saved.value
  const head =
    `**${player.name}**${player.position ? ` (${player.position})` : ''}` +
    (player.team_name ? ` — ${player.team_name}` : '')
  const lines = [
    head,
    `**Overall** — ${player.overall ?? 'not set'} · **Potential** — ${player.potential} · **Focus** — ${
      player.focus ?? 'none'
    }`,
  ]
  if (player.applied_this_season) {
    lines.push(`Season ${player.applied_season} development is already applied to this player.`)
  } else if (player.overall != null && player.projected != null) {
    const gain = player.projected - player.overall
    lines.push(`Next offseason: ${player.overall} → ${player.projected} (+${gain})`)
  }
  lines.push('', 'Preview the league with `/development review`.')

  return say(lines.join('\n'))
})

// ─── /development apply ─────────────────────────────────────────────────

registerCommand('development_apply', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")

  const leagueId = ctx.leagueId
  const team = stringOption(ctx, 'team')
  const actor = await sportsBossActorFor(ctx)

  // Growth can touch hundreds of players, so acknowledge now and write in the
  // background (Discord's 3s limit).
  return {
    defer: true,
    ephemeral: true,
    background: async () => {
      const result = await applyDevelopment(leagueId, actor, { team: team || undefined })
      if (!result.ok) return { content: result.error }

      const value = result.value
      if (value.changes.length === 0) {
        const lines = [`**No development applied for Season ${value.season}.**`]
        if (value.already_applied > 0) {
          lines.push(
            `${value.already_applied} player${value.already_applied === 1 ? '' : 's'} already had this season applied.`
          )
        }
        if (value.no_room > 0) {
          lines.push(
            `${value.no_room} player${value.no_room === 1 ? '' : 's'} have no room to grow (at potential or no overall).`
          )
        }
        if (value.failed > 0) {
          lines.push(`${value.failed} update${value.failed === 1 ? '' : 's'} failed — run \`/development apply\` again.`)
        }
        if (value.already_applied === 0 && value.no_room === 0 && value.failed === 0) {
          lines.push('Set overall and potential first with `/development set`.')
        }
        return { content: lines.join('\n') }
      }

      const lines = [
        `**Season ${value.season} development applied${value.team ? ` — ${value.team}` : ''}** — ${
          value.changes.length
        } player${value.changes.length === 1 ? '' : 's'} grew.`,
      ]
      for (const change of value.changes.slice(0, 20)) {
        lines.push(
          `• **${change.name}**${change.position ? ` (${change.position})` : ''} — ${change.from} → ${change.to}`
        )
      }
      if (value.changes.length > 20) {
        lines.push(`…and ${value.changes.length - 20} more.`)
      }
      if (value.already_applied > 0) {
        lines.push(
          `${value.already_applied} player${value.already_applied === 1 ? '' : 's'} were already applied this season.`
        )
      }
      if (value.failed > 0) {
        lines.push(
          `⚠ ${value.failed} update${value.failed === 1 ? '' : 's'} failed — run \`/development apply\` again.`
        )
      }
      return { content: lines.join('\n').slice(0, DISCORD_MAX) }
    },
  }
})

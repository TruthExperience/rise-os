// src/lib/discord/commands/coach.ts
//
// Coaching on the Rise Dynasty bot:
//
//   /coach list
//   /coach profile [offense:…] [defense:…] [notes:…]
//
// Thin wrapper over src/lib/sportsboss/coaching.ts, the same module the app's
// /sportsboss/coaching page uses, so profiles set in Discord show in the app
// and the other way round.

import { registerCommand, type CommandContext } from './registry'
import { sportsBossActorFor } from './sportsboss-actor'
import { getLeagueCoaching, saveCoachProfile } from '@/lib/sportsboss/coaching'
import { roleLabel } from '@/lib/dynasty/types'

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

function hasOption(ctx: CommandContext, name: string): boolean {
  return ctx.options[name] !== undefined && ctx.options[name] !== null && ctx.options[name] !== ''
}

// ─── /coach list ────────────────────────────────────────────────────────

registerCommand('coach_list', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")
  const actor = await sportsBossActorFor(ctx)
  const result = await getLeagueCoaching(ctx.leagueId, actor)
  if (!result.ok) return say(result.error)
  if (!result.value.dynasty) {
    return say("This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`.")
  }

  const { coaches, teams, openTeamCount } = result.value
  if (coaches.length === 0) {
    return say(`No active coaches yet. ${teams.length} team(s), ${openTeamCount} open.`)
  }

  const lines = [
    `**Coaching staff — ${coaches.length} coach${coaches.length === 1 ? '' : 'es'} · ${teams.length} team${teams.length === 1 ? '' : 's'} · ${openTeamCount} open**`,
    '',
  ]
  for (const coach of coaches.slice(0, 15)) {
    const name = coach.display_name?.trim() || 'Unnamed coach'
    const team = coach.team ? coach.team.name : 'No team yet'
    const bits = [
      `**${name}** · ${team} · ${roleLabel(coach.role)}`,
      coach.profile?.offense_scheme ? `Off: ${coach.profile.offense_scheme}` : '',
      coach.profile?.defense_scheme ? `Def: ${coach.profile.defense_scheme}` : '',
    ].filter(Boolean)
    lines.push(bits.join(' — '))
  }
  if (coaches.length > 15) lines.push(`…and ${coaches.length - 15} more.`)
  lines.push('', 'Set your own scheme with `/coach profile`, or open `/sportsboss/coaching` in the app.')
  return say(lines.join('\n'))
})

// ─── /coach profile ─────────────────────────────────────────────────────

registerCommand('coach_profile', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")
  if (!hasOption(ctx, 'offense') && !hasOption(ctx, 'defense') && !hasOption(ctx, 'notes')) {
    return say('Give at least one field: offense, defense or notes.')
  }

  const actor = await sportsBossActorFor(ctx)

  // Keep fields the caller did not give: the profile form replaces the whole
  // row, so read the current profile first and merge.
  const current = await getLeagueCoaching(ctx.leagueId, actor)
  if (!current.ok) return say(current.error)
  const coach = current.value.coaches.find((c) => c.id === current.value.viewer.coach_id)
  if (!coach) {
    return say(
      'Only an active coach in this dynasty can set a coach profile. Join with `/dynasty join` first.'
    )
  }

  const saved = await saveCoachProfile(ctx.leagueId, actor, {
    offense_scheme: hasOption(ctx, 'offense')
      ? ctx.options.offense
      : coach.profile?.offense_scheme ?? null,
    defense_scheme: hasOption(ctx, 'defense')
      ? ctx.options.defense
      : coach.profile?.defense_scheme ?? null,
    notes: hasOption(ctx, 'notes') ? ctx.options.notes : coach.profile?.notes ?? null,
  })
  if (!saved.ok) return say(saved.error)

  const profile = saved.value.profile
  return say(
    [
      '**Coach profile saved.**',
      profile.offense_scheme ? `Offense: ${profile.offense_scheme}` : '',
      profile.defense_scheme ? `Defense: ${profile.defense_scheme}` : '',
      profile.notes ? `Notes: ${profile.notes}` : '',
      'It shows on `/sportsboss/coaching` in the Rise OS app.',
    ]
      .filter(Boolean)
      .join('\n')
  )
})

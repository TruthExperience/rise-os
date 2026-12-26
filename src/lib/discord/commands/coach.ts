// src/lib/discord/commands/coach.ts
//
// Coaching on the Rise Dynasty bot:
//
//   /coach list
//   /coach profile [coach:@user] [offense:…] [defense:…] [notes:…]
//   /coach assign  coach:@user team:…       (governor only; team "none" releases)
//
// Thin wrapper over src/lib/sportsboss/coaching.ts, the same module the app's
// /sportsboss/coaching page uses, so profiles and team moves made in Discord
// show in the app and the other way round.

import { registerCommand, type CommandContext } from './registry'
import { sportsBossActorFor } from './sportsboss-actor'
import {
  assignCoachToTeam,
  getLeagueCoaching,
  saveCoachProfile,
} from '@/lib/sportsboss/coaching'
import { getCoach, resolveTeam } from '@/lib/dynasty/store'
import { roleLabel } from '@/lib/dynasty/types'

const DISCORD_MAX = 2000
const NO_DYNASTY =
  "This league doesn't have a dynasty yet. A commissioner can create one with `/dynasty create`."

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
  if (!result.value.dynasty) return say(NO_DYNASTY)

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
  const current = await getLeagueCoaching(ctx.leagueId, actor)
  if (!current.ok) return say(current.error)
  const dynastyId = current.value.dynasty?.id
  if (!dynastyId) return say(NO_DYNASTY)

  // No `coach:` option means the caller edits their own profile. A governor
  // can name another active coach (saveCoachProfile enforces that).
  const requestedId = stringOption(ctx, 'coach')
  let targetId = current.value.viewer.coach_id
  if (requestedId && requestedId !== ctx.discordUserId) {
    const target = await getCoach(dynastyId, requestedId)
    if (!target.ok) return say(target.error)
    if (!target.value || target.value.status !== 'active') {
      return say("That person isn't an active coach in this dynasty.")
    }
    targetId = target.value.id
  }
  if (!targetId) {
    return say(
      'Only an active coach in this dynasty can set a coach profile. Join with `/dynasty join` first.'
    )
  }
  const coach = current.value.coaches.find((c) => c.id === targetId)
  if (!coach) {
    return say("That person isn't an active coach in this dynasty.")
  }

  // Keep fields the caller did not give: the profile form replaces the whole
  // row, so read the current profile first and merge.
  const saved = await saveCoachProfile(ctx.leagueId, actor, {
    coach_id: targetId,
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
  const whose = coach.id === current.value.viewer.coach_id ? 'Coach profile saved.' : `Profile saved for **${coach.display_name?.trim() || 'the coach'}**.`
  return say(
    [
      `**${whose}**`,
      profile.offense_scheme ? `Offense: ${profile.offense_scheme}` : '',
      profile.defense_scheme ? `Defense: ${profile.defense_scheme}` : '',
      profile.notes ? `Notes: ${profile.notes}` : '',
      'It shows on `/sportsboss/coaching` in the Rise OS app.',
    ]
      .filter(Boolean)
      .join('\n')
  )
})

// ─── /coach assign ──────────────────────────────────────────────────────

const RELEASE_WORDS = ['none', 'release', 'free', 'no team']

registerCommand('coach_assign', async (ctx) => {
  if (!ctx.leagueId) return say("Run this inside the league's Discord server.")
  const targetDiscordId = stringOption(ctx, 'coach')
  const teamQuery = stringOption(ctx, 'team')
  if (!targetDiscordId) return say('Pick the coach to move.')
  if (!teamQuery) {
    return say('Which team? Give its name or abbreviation, or `none` to release them.')
  }

  const actor = await sportsBossActorFor(ctx)
  const current = await getLeagueCoaching(ctx.leagueId, actor)
  if (!current.ok) return say(current.error)
  const dynastyId = current.value.dynasty?.id
  if (!dynastyId) return say(NO_DYNASTY)

  const coachResult = await getCoach(dynastyId, targetDiscordId)
  if (!coachResult.ok) return say(coachResult.error)
  const coach = coachResult.value
  if (!coach || coach.status !== 'active') {
    return say("That person isn't an active coach in this dynasty.")
  }
  const name =
    coach.display_name?.trim() || ctx.resolvedUsers[targetDiscordId]?.username || `<@${targetDiscordId}>`

  if (RELEASE_WORDS.includes(teamQuery.toLowerCase())) {
    const saved = await assignCoachToTeam(ctx.leagueId, actor, {
      coach_id: coach.id,
      team_id: null,
    })
    if (!saved.ok) return say(saved.error)
    return say(`**${name}** is now a free coach with no team.`)
  }

  const teamResult = await resolveTeam(dynastyId, teamQuery)
  if (!teamResult.ok) return say(teamResult.error)

  const saved = await assignCoachToTeam(ctx.leagueId, actor, {
    coach_id: coach.id,
    team_id: teamResult.value.id,
  })
  if (!saved.ok) return say(saved.error)

  const lines = [`**${name}** now coaches **${teamResult.value.name}**.`]
  if (saved.value.released) {
    lines.push(`${saved.value.released} was released from it and can be assigned another team.`)
  }
  return say(lines.join('\n'))
})

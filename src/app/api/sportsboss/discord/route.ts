// SportsBoss Discord — the Discord bots Rise OS runs and their commands.
//
// GET /api/sportsboss/discord
//   Returns each bot (Rise Dynasty first, then PitBoss): what it serves, which
//   command names it advertises, and whether it is ready. Credential names and
//   values are never returned. Also reports the app/bot sync state: the bots
//   and the app read and write the same rise_os tables through shared modules,
//   so there is no separate sync step.
import { NextResponse } from 'next/server'
import { currentGovernanceActor } from '@/lib/sportsboss/actor'
import { BOTS, credentialReport, type BotId } from '@/lib/discord/bots'
import { RISE_DYNASTY_COMMANDS } from '@/lib/discord/dynasty-commands'
import { PITBOSS_COMMANDS } from '@/app/api/discord/register-commands/definitions'

export const dynamic = 'force-dynamic'
export const runtime = 'nodejs'

const noStore = { 'Cache-Control': 'no-store' }

interface CommandSummary {
  name: string
  description: string
}

function summarize(commands: { name: string; description?: string }[]): CommandSummary[] {
  return commands.map((command) => ({
    name: command.name,
    description: command.description ?? '',
  }))
}

export async function GET() {
  const actor = await currentGovernanceActor()
  if (!actor) {
    return NextResponse.json({ error: 'Unauthenticated' }, { status: 401, headers: noStore })
  }

  try {
    const report = credentialReport()
    const order: BotId[] = ['rise-dynasty', 'pitboss']

    const bots = order.map((id) => {
      const bot = BOTS[id]
      const state = report.bots.find((b) => b.id === id)
      const commands = id === 'rise-dynasty' ? RISE_DYNASTY_COMMANDS : PITBOSS_COMMANDS
      return {
        id,
        label: bot.label,
        serves: bot.serves,
        ready: state?.ready ?? false,
        commands: summarize(commands),
      }
    })

    return NextResponse.json(
      {
        bots,
        sync: {
          shared_data: true,
          note: 'The bots and the Rise OS app share one league database. A change in Discord shows in the app, and a change in the app shows in Discord. No manual sync step.',
        },
      },
      { headers: noStore }
    )
  } catch (error: any) {
    console.error('[sportsboss/discord] GET failed:', error?.message ?? error)
    return NextResponse.json(
      { error: 'Could not load the Discord bots' },
      { status: 500, headers: noStore }
    )
  }
}

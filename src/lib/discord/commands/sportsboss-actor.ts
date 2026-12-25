// Shared actor lookup for SportsBoss slash commands: maps the Discord caller
// to the same GovernanceActor shape the SportsBoss web APIs use, so the shared
// data modules apply the same permission rules in Discord and in the app.

import { createAdminClient } from '@/lib/supabase/server'
import type { GovernanceActor } from '@/lib/sportsboss/data'
import type { CommandContext } from './registry'

export async function sportsBossActorFor(ctx: CommandContext): Promise<GovernanceActor> {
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

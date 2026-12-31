// Phase 5 — Discord bot readiness data for QA and the platform admin panel.
// Server-only.
import { createAdminClient } from '@/lib/supabase/server'
import { evaluateBotReadiness, type DiscordBotReadinessInput } from './discord-bot'

export async function getDiscordBotReadiness(): Promise<DiscordBotReadinessInput | null> {
  const admin = createAdminClient()
  const count = async (query: PromiseLike<{ count: number | null; error: any }>) => {
    const { count: n, error } = await query
    return error ? null : n ?? 0
  }
  const [roleSyncOk, checkinPosts, checkinResponses, dmOk, dmFailed] = await Promise.all([
    count(
      admin
        .schema('pitboss')
        .from('role_sync_runs')
        .select('id', { count: 'exact', head: true })
        .eq('ok', true)
        .eq('mode', 'apply')
    ),
    count(admin.schema('pitboss').from('round_checkin_posts').select('id', { count: 'exact', head: true })),
    count(admin.schema('pitboss').from('round_checkins').select('id', { count: 'exact', head: true })),
    count(
      admin
        .schema('pitboss')
        .from('discord_dm_log')
        .select('id', { count: 'exact', head: true })
        .eq('ok', true)
    ),
    count(
      admin
        .schema('pitboss')
        .from('discord_dm_log')
        .select('id', { count: 'exact', head: true })
        .eq('ok', false)
    ),
  ])
  if (
    roleSyncOk === null ||
    checkinPosts === null ||
    checkinResponses === null ||
    dmOk === null ||
    dmFailed === null
  ) {
    return null
  }
  return {
    tokenSet: Boolean(process.env.PITBOSS_DISCORD_BOT_TOKEN),
    applicationIdSet: Boolean(
      process.env.PITBOSS_DISCORD_APPLICATION_ID ?? process.env.DISCORD_APPLICATION_ID
    ),
    roleSyncOk,
    checkinPosts,
    checkinResponses,
    dmOk,
    dmFailed,
  }
}

export async function getDiscordBotOverview() {
  const admin = createAdminClient()
  const readiness = await getDiscordBotReadiness()
  const [dmsRes, runsRes] = await Promise.all([
    admin
      .schema('pitboss')
      .from('discord_dm_log')
      .select('id, league_id, kind, recipient_discord_id, ok, error, context, created_at')
      .order('created_at', { ascending: false })
      .limit(15),
    admin
      .schema('pitboss')
      .from('role_sync_runs')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5),
  ])
  if (dmsRes.error) console.error('[discord-bot-data] dm log failed:', dmsRes.error.message)
  if (runsRes.error) console.error('[discord-bot-data] role sync runs failed:', runsRes.error.message)

  const evaluation = readiness
    ? evaluateBotReadiness(readiness)
    : { checks: [], ready: false }

  return {
    readiness,
    ready: evaluation.ready,
    checks: evaluation.checks,
    recentDms: dmsRes.error ? [] : dmsRes.data ?? [],
    recentRoleSyncRuns: runsRes.error ? [] : runsRes.data ?? [],
    serverTime: new Date().toISOString(),
  }
}

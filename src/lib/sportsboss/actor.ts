// src/lib/sportsboss/actor.ts
//
// Who is asking, for SportsBoss API routes. Combines the Supabase session
// (userId, discordId, username) with the pitboss driver record (for racing
// leagues whose admins are stored in pitboss.driver_leagues). Server-only.

import { getSession } from '@/lib/session'
import { getAuthedDriver } from '@/lib/supabase/server'

export interface GovernanceActor {
  userId: string | null
  discordId: string | null
  driverId: string | null
  name: string | null
}

export async function currentGovernanceActor(): Promise<GovernanceActor | null> {
  const session = await getSession()
  if (!session) return null

  let driver: { id: string; discordId: string | null } | null = null
  try {
    driver = await getAuthedDriver()
  } catch {
    driver = null
  }

  return {
    userId: session.user.userId,
    discordId: session.user.discordId ?? driver?.discordId ?? null,
    driverId: driver?.id ?? null,
    name: session.user.username ?? session.user.email ?? null,
  }
}

// src/app/api/games/titles/route.ts
//
// GET /api/games/titles
//   The catalog of sports game titles Rise OS governs, grouped by sport
//   family, each with the governance packet it requires. Public and static —
//   it is configuration, not league data.

import { NextResponse } from 'next/server'
import { GAME_TITLES, gameTitleGroups } from '@/lib/games/titles'
import { buildGovernancePacket } from '@/lib/games/governance'

export const dynamic = 'force-static'

export async function GET() {
  const groups = gameTitleGroups()

  return NextResponse.json(
    {
      families: groups.map((group) => ({
        family: group.family,
        label: group.label,
        shortLabel: group.shortLabel,
        emoji: group.emoji,
        titleIds: group.titles.map((title) => title.id),
      })),
      titles: GAME_TITLES.map((title) => {
        const packet = buildGovernancePacket(title.id)
        return {
          ...title,
          packet: {
            documents: packet.documents,
            requiredCount: packet.documents.filter((d) => d.required).length,
          },
        }
      }),
    },
    {
      headers: {
        'Cache-Control': 'public, max-age=3600, s-maxage=86400',
      },
    },
  )
}

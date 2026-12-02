// src/app/api/games/titles/[titleId]/route.ts
//
// GET /api/games/titles/<titleId>
//   One title with its season shape, roster rules, governance topics and the
//   full packet of documents a league on that title must publish.

import { NextRequest, NextResponse } from 'next/server'
import {
  isKnownGameValue,
  normalizeGameValue,
  getGameTitle,
  sportFamilyOf,
  SPORT_FAMILIES,
} from '@/lib/games/titles'
import { buildGovernancePacket } from '@/lib/games/governance'

export const dynamic = 'force-dynamic'

export async function GET(
  _req: NextRequest,
  { params }: { params: { titleId: string } },
) {
  const value = normalizeGameValue(params.titleId)
  if (!value) {
    return NextResponse.json(
      { error: `Unknown game title "${params.titleId}"` },
      { status: 404 },
    )
  }

  const title = getGameTitle(value)
  const family = sportFamilyOf(value)
  const packet = buildGovernancePacket(value)

  const body = {
    id: title?.id ?? value,
    known: isKnownGameValue(value),
    family,
    familyLabel: SPORT_FAMILIES[family].label,
    label: packet.label,
    emoji: packet.emoji,
    simRacing: packet.simRacing,
    editionYear: title?.editionYear ?? null,
    platforms: title?.platforms ?? [],
    season: title?.season ?? null,
    roster: title?.roster ?? null,
    topics: packet.topics,
    packet: {
      documents: packet.documents,
      requiredCodes: packet.documents.filter((d) => d.required).map((d) => d.code),
    },
  }

  return NextResponse.json(body, {
    headers: { 'Cache-Control': 'no-store, no-cache, must-revalidate' },
  })
}

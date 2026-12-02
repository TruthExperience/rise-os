// src/lib/games/governance.ts
//
// The governance packet: the document set every league of a given game title
// has to publish before it can be governed. Rows live in
// pitboss.rule_books (one row per document code per league), and the setup
// checklist grades each code against it.
//
// A packet is stable per sport family — CFB 25/26/27 share the college
// packet, Madden 25/26/27 share the NFL packet — because the documents
// describe how the league is run, not which build of the game it runs on.
// The edition only changes the season and roster numbers the documents quote.

import {
  SPORT_FAMILIES,
  getGameTitle,
  sportEmoji,
  sportFamilyOf,
  sportLabel,
  type GameTitle,
  type RosterShape,
  type SeasonShape,
  type SportFamily,
} from './titles'

export interface PacketDocument {
  /** Short code stored in pitboss.rule_books.document_code. */
  code: string
  title: string
  tagline: string
  description: string
  /** 1 = highest authority. Drives the rulebook page ordering. */
  authorityLevel: number
  required: boolean
}

function doc(
  code: string,
  title: string,
  authorityLevel: number,
  tagline: string,
  description: string,
  required = true,
): PacketDocument {
  return { code, title, tagline, description, authorityLevel, required }
}

const CONSTITUTION = doc(
  'CONST',
  'Constitution',
  1,
  'Purpose, authority and structure of the league.',
  'Who runs the league, what powers each office holds, how officiating is appointed and how the league is wound up or merged.',
)

const BYLAWS = doc(
  'BYLAW',
  'Bylaws & Amendments',
  2,
  'How the league changes its own rules.',
  'Amendment procedure, voting thresholds, commissioner term limits and the register of passed motions.',
)

const CONDUCT = doc(
  'COND',
  'Code of Conduct',
  6,
  'Behaviour expected of every member.',
  'Sportsmanship, communication standards, cheating and exploit policy, and Discord conduct including bans and appeals.',
)

const DISCIPLINE = doc(
  'DISC',
  'Discipline, Sanctions & Appeals',
  7,
  'How violations are heard and punished.',
  'Offence scale, evidence standards, penalty ledger, appeal window and who may sit on an appeal panel.',
)

const PACKETS: Record<SportFamily, PacketDocument[]> = {
  sim_racing: [
    CONSTITUTION,
    BYLAWS,
    doc(
      'SPORT',
      'Sporting Regulations',
      3,
      'How a race weekend is run.',
      'Session formats, qualifying, race starts, safety cars, flags, restarts and the no-show and check-in policy.',
    ),
    doc(
      'TECH',
      'Technical Regulations',
      4,
      'What may be driven, and how.',
      'Car legality, setup limits, assist allowances, parc fermé and the telemetry every driver must submit.',
    ),
    doc(
      'STWD',
      'Stewarding & Penalty Guidelines',
      5,
      'How incidents are judged.',
      'Incident categories, the penalty ladder, time penalties, grid drops, licence points and the evidence pack required.',
    ),
    CONDUCT,
  ],

  cfb: [
    CONSTITUTION,
    BYLAWS,
    doc(
      'COMP',
      'Dynasty Competition Rules',
      3,
      'Season structure, scheduling and game settings.',
      'Regular-season length, conference tiebreakers, playoff selection, difficulty and quarter length, and the restart and force-win policy.',
    ),
    doc(
      'ROSTER',
      'Roster & Scholarship Rules',
      4,
      'Who may be on a roster, and for how long.',
      'Scholarship counts, the roster cap, redshirt tracking, position-change limits and eligibility for postseason play.',
    ),
    doc(
      'RECRUIT',
      'Recruiting & Transfer Portal Policy',
      5,
      'How talent is acquired between seasons.',
      'Recruiting hours and visit rules, portal windows, sit-out and immediate-eligibility cases, and NIL disclosure requirements.',
    ),
    CONDUCT,
    DISCIPLINE,
  ],

  madden: [
    CONSTITUTION,
    BYLAWS,
    doc(
      'COMP',
      'Franchise Competition Rules',
      3,
      'Season structure, scheduling and game settings.',
      'Season length, advance cadence, playoff seeding, difficulty and quarter length, and the replay, disconnect and sim policy.',
    ),
    doc(
      'ROSTER',
      'Roster & Salary Cap Rules',
      4,
      'How a 53-man roster is built and paid for.',
      'Cap ceiling and penalties, restructures, practice squad, roster cuts, injured reserve and the trade deadline.',
    ),
    doc(
      'DRAFT',
      'Draft, Free Agency & Trades',
      5,
      'How players change teams.',
      'Rookie draft order and pick trading, free agency windows, franchise tag usage and trade approval by the commissioner.',
    ),
    CONDUCT,
    DISCIPLINE,
  ],

  nba: [
    CONSTITUTION,
    BYLAWS,
    doc(
      'COMP',
      'Season & Playoff Rules',
      3,
      'Season structure, scheduling and game settings.',
      'Game count, playoff format and seeding, quarter length, difficulty and the sim and quit-out policy.',
    ),
    doc(
      'ROSTER',
      'Roster, Cap & Luxury Tax Rules',
      4,
      'How a 15-man roster is built and paid for.',
      'Cap and apron thresholds, two-way slots, G League assignments, buyouts and the trade-matching rules.',
    ),
    doc(
      'DRAFT',
      'Draft, Trades & Free Agency',
      5,
      'How players change teams.',
      'Draft lottery odds, rookie scale, pick protections, trade windows, free agency moratorium and sign-and-trade rules.',
    ),
    CONDUCT,
    DISCIPLINE,
  ],

  mlb: [
    CONSTITUTION,
    BYLAWS,
    doc(
      'COMP',
      'Season & Postseason Rules',
      3,
      'Season structure, scheduling and game settings.',
      'Game count, postseason bracket, extra-innings rules, difficulty, and the sim and disconnect policy.',
    ),
    doc(
      'ROSTER',
      'Roster, Options & Service Time',
      4,
      'How the 26-man and 40-man rosters work.',
      'Option years, service time and arbitration, injured list transactions, waivers and Rule 5 protection.',
    ),
    doc(
      'DRAFT',
      'Draft, Trades & Free Agency',
      5,
      'How players change teams.',
      'Draft length and order, trade deadline, waiver claims, qualifying offers and international signings.',
    ),
    CONDUCT,
    DISCIPLINE,
  ],

  nhl: [
    CONSTITUTION,
    BYLAWS,
    doc(
      'COMP',
      'Season & Playoff Rules',
      3,
      'Season structure, scheduling and game settings.',
      'Game count, playoff seeding, overtime and shootout rules, difficulty and the sim and disconnect policy.',
    ),
    doc(
      'ROSTER',
      'Contracts & Salary Cap Rules',
      4,
      'How a 23-man roster is built and paid for.',
      'Cap ceiling, 50-contract limit, entry-level and bridge deals, waivers, two-way contracts and LTIR.',
    ),
    doc(
      'DRAFT',
      'Entry Draft, Trades & Free Agency',
      5,
      'How players change teams.',
      'Draft lottery odds and order, pick trading, retained salary, trade deadline and free agency windows.',
    ),
    CONDUCT,
    DISCIPLINE,
  ],

  soccer: [
    CONSTITUTION,
    BYLAWS,
    doc(
      'COMP',
      'Competition Rules',
      3,
      'Season structure, scheduling and game settings.',
      'Matchday count, cup formats, tiebreakers, difficulty and half length, and the abandoned-match policy.',
    ),
    doc(
      'SQUAD',
      'Squad Registration Rules',
      4,
      'Who may be registered, and when.',
      'Squad size, homegrown quotas, shirt-number rules, registration deadlines and eligibility for cup ties.',
    ),
    doc(
      'TRANSFER',
      'Transfer & Loan Policy',
      5,
      'How players move between clubs.',
      'Transfer windows, loan limits and recall, wage-budget and financial-fair-play checks, and work-permit eligibility.',
    ),
    CONDUCT,
    DISCIPLINE,
  ],

  other: [
    CONSTITUTION,
    BYLAWS,
    doc(
      'COMP',
      'Competition Rules',
      3,
      'Season structure, scheduling and game settings.',
      'Season length, playoff format, game settings, and the sim, restart and disconnect policy.',
    ),
    doc(
      'ROSTER',
      'Roster & Eligibility Rules',
      4,
      'Who may compete, and for which team.',
      'Roster limits, eligibility, transfers between teams and in-season additions.',
    ),
    CONDUCT,
    DISCIPLINE,
  ],
}

export function packetForFamily(family: SportFamily): PacketDocument[] {
  return PACKETS[family] ?? PACKETS.other
}

export interface GovernancePacket {
  /** Normalised value the packet was resolved from. */
  value: string
  title: GameTitle | null
  family: SportFamily
  label: string
  emoji: string
  simRacing: boolean
  season: SeasonShape | null
  roster: RosterShape | null
  topics: string[]
  documents: PacketDocument[]
}

export function buildGovernancePacket(
  value: string | null | undefined,
): GovernancePacket {
  const family = sportFamilyOf(value)
  const title = getGameTitle(value)
  return {
    value: title?.id ?? (typeof value === 'string' ? value : family),
    title,
    family,
    label: sportLabel(value),
    emoji: sportEmoji(value),
    simRacing: SPORT_FAMILIES[family].pitboss,
    season: title?.season ?? null,
    roster: title?.roster ?? null,
    topics: title?.topics ?? [],
    documents: packetForFamily(family),
  }
}

export type PacketStatus = 'done' | 'partial' | 'todo'

export interface EvaluatedPacketDocument extends PacketDocument {
  status: PacketStatus
  detail: string
  /** rule_books row id when the document exists in the league. */
  ruleBookId: string | null
}

export interface RuleBookRow {
  id?: string | null
  document_code?: string | null
  title?: string | null
  document_url?: string | null
}

/**
 * Grades a league's rule_books rows against the packet its title requires.
 * A row with no uploaded PDF is `partial` — the document exists in the
 * packet but cannot be cited yet.
 */
export function evaluatePacket(
  documents: PacketDocument[],
  rows: RuleBookRow[],
): EvaluatedPacketDocument[] {
  const byCode = new Map<string, RuleBookRow>()
  for (const row of rows) {
    const code = (row.document_code ?? '').trim().toUpperCase()
    if (code) byCode.set(code, row)
  }

  return documents.map((document) => {
    const row = byCode.get(document.code)
    if (!row) {
      return {
        ...document,
        status: 'todo' as PacketStatus,
        detail: 'Not in the packet yet — add it to the rulebook',
        ruleBookId: null,
      }
    }
    if (!row.document_url) {
      return {
        ...document,
        status: 'partial' as PacketStatus,
        detail: 'Slot created — no PDF uploaded yet',
        ruleBookId: row.id ?? null,
      }
    }
    return {
      ...document,
      status: 'done' as PacketStatus,
      detail: 'Published',
      ruleBookId: row.id ?? null,
    }
  })
}

export interface PacketSeedResult {
  created: number
  skipped: number
  error?: string
}

/**
 * Creates the packet's document slots for a league. Existing codes are left
 * alone so a commissioner's uploaded PDF is never overwritten.
 *
 * Takes an untyped client because the Supabase schema clients are generic and
 * would not accept a shared table-literal type; pass `db.schema('pitboss')`.
 */
export async function seedGovernancePacket(
  pitboss: any,
  leagueId: string,
  documents: PacketDocument[],
): Promise<PacketSeedResult> {
  const { data: existing, error: readError } = await pitboss
    .from('rule_books')
    .select('document_code')
    .eq('league_id', leagueId)

  if (readError) {
    return { created: 0, skipped: 0, error: readError.message }
  }

  const have = new Set(
    (existing ?? [])
      .map((row: { document_code?: string | null }) =>
        (row.document_code ?? '').trim().toUpperCase(),
      )
      .filter(Boolean),
  )

  const effectiveDate = new Date().toISOString().slice(0, 10)
  const rows = documents
    .filter((document) => !have.has(document.code))
    .map((document) => ({
      league_id: leagueId,
      title: document.title,
      document_code: document.code,
      version: 'v1.0',
      status: 'draft',
      authority_level: document.authorityLevel,
      effective_date: effectiveDate,
      tagline: document.tagline,
    }))

  if (rows.length === 0) {
    return { created: 0, skipped: documents.length }
  }

  const { data, error } = await pitboss
    .from('rule_books')
    .insert(rows)
    .select('id')

  if (error) {
    return { created: 0, skipped: documents.length - rows.length, error: error.message }
  }

  return {
    created: (data ?? []).length,
    skipped: documents.length - rows.length,
  }
}

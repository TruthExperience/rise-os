// src/lib/games/titles.ts
//
// Catalog of the sports game titles Rise OS can govern.
//
// `rise_os.leagues.sport` stores either a title id from GAME_TITLES
// ("cfb27", "madden26", "f1_26", …) or a family-level id ("cfb",
// "sim_racing") for leagues that predate the catalog or run across editions.
// Nothing in the app should compare `sport` to a literal — go through
// sportFamilyOf() / isSimRacing() / sportLabel() / sportEmoji() so a league on
// any edition resolves to the right module set and the right governance
// packet.
//
// Season and roster shapes are governance defaults, not box scores: they are
// the numbers a commissioner writes into the rulebook, and the setup
// checklist links them to the documents that make them binding.

export type SportFamily =
  | 'sim_racing'
  | 'cfb'
  | 'madden'
  | 'nba'
  | 'mlb'
  | 'nhl'
  | 'soccer'
  | 'other'

export interface SportFamilyMeta {
  label: string
  shortLabel: string
  emoji: string
  /** PitBoss (drivers, certification, stewarding, telemetry) is racing-only. */
  pitboss: boolean
}

export const SPORT_FAMILIES: Record<SportFamily, SportFamilyMeta> = {
  sim_racing: { label: 'Sim Racing', shortLabel: 'Racing', emoji: '🏎️', pitboss: true },
  cfb: { label: 'College Football', shortLabel: 'CFB', emoji: '🏈', pitboss: false },
  madden: { label: 'Madden NFL', shortLabel: 'Madden', emoji: '🏈', pitboss: false },
  nba: { label: 'NBA 2K', shortLabel: 'NBA', emoji: '🏀', pitboss: false },
  mlb: { label: 'MLB The Show', shortLabel: 'MLB', emoji: '⚾', pitboss: false },
  nhl: { label: 'NHL', shortLabel: 'NHL', emoji: '🏒', pitboss: false },
  soccer: { label: 'EA SPORTS FC', shortLabel: 'FC', emoji: '⚽', pitboss: false },
  other: { label: 'Other', shortLabel: 'Other', emoji: '🏆', pitboss: false },
}

export interface SeasonShape {
  /** Scheduled games per team in a regular season. */
  regularSeasonGames: number
  /** Weeks the commissioner schedules before playoffs. */
  regularSeasonWeeks: number
  /** Teams in the post-season field; 0 when the title crowns a season champion. */
  playoffTeams: number
  /** Post-season rounds, including the final. */
  playoffRounds: number
  championship: string
  overtime: string
}

export interface RosterShape {
  /** Players a team may carry in-season. */
  activeLimit: number
  /** Off-season / expanded roster limit, where the title has one. */
  offseasonLimit: number | null
  /** Practice squad, two-way or taxi slots. */
  practiceSquad: number | null
  salaryCap: boolean
  /** Rounds in the rookie / entry draft, where the title has one. */
  draftRounds: number | null
  /** Recruiting classes or transfer windows instead of a draft. */
  recruiting: boolean
  notes: string
}

export interface GameTitle {
  /** Stable id stored in rise_os.leagues.sport. */
  id: string
  family: SportFamily
  /** Full product name. */
  name: string
  /** Short form for chips and badges. */
  shortName: string
  publisher: string
  editionYear: number
  platforms: string[]
  season: SeasonShape
  roster: RosterShape
  /** Governance topics the rulebook must cover for this edition. */
  topics: string[]
}

const EA = 'EA Sports'
const EA_CFB = 'EA Sports (College Football)'
const EA_MADDEN = 'EA Sports (Madden)'
const VISUAL = 'Visual Concepts / 2K'
const SDS = 'San Diego Studio / MLB'
const EA_NHL = 'EA Sports (NHL)'
const EA_FC = 'EA Sports (FC)'
const EA_F1 = 'EA Sports / Codemasters'

const RACING_PLATFORMS = ['PC', 'PS5', 'Xbox Series X|S']
// F1 23 and F1 24 also shipped on the previous console generation.
const LEGACY_RACING_PLATFORMS = ['PC', 'PS5', 'PS4', 'Xbox Series X|S', 'Xbox One']
const CONSOLE_ONLY = ['PS5', 'Xbox Series X|S']
const CONSOLE_AND_PC = ['PC', 'PS5', 'Xbox Series X|S']
const NINTENDO_TOO = ['PC', 'PS5', 'Xbox Series X|S', 'Nintendo Switch 2']

function racingSeason(rounds: number, championship: string): SeasonShape {
  return {
    regularSeasonGames: rounds,
    regularSeasonWeeks: rounds,
    playoffTeams: 0,
    playoffRounds: 0,
    championship,
    overtime: 'Not applicable — races are timed or distance-based',
  }
}

const CFB_SEASON: SeasonShape = {
  regularSeasonGames: 12,
  // 12 games over Week 0 through Week 13, then conference championship week:
  // 15 weeks a commissioner has to advance through before the playoff opens.
  // (The dynasty's Week 0 is its preseason, so Week 0's slate is gated by the
  // preseason advance and these 15 are Weeks 1–14 plus the title game.)
  regularSeasonWeeks: 15,
  playoffTeams: 12,
  playoffRounds: 4,
  championship: 'College Football Playoff National Championship',
  overtime: 'Alternating two-point attempts after the first overtime',
}

const MADDEN_SEASON: SeasonShape = {
  regularSeasonGames: 17,
  regularSeasonWeeks: 18,
  playoffTeams: 14,
  playoffRounds: 4,
  championship: 'Super Bowl',
  overtime: '10-minute sudden death, then a tie',
}

const NBA_SEASON: SeasonShape = {
  regularSeasonGames: 82,
  regularSeasonWeeks: 24,
  playoffTeams: 16,
  playoffRounds: 4,
  championship: 'NBA Finals',
  overtime: 'Five-minute overtime periods until a winner',
}

const MLB_SEASON: SeasonShape = {
  regularSeasonGames: 162,
  regularSeasonWeeks: 27,
  playoffTeams: 12,
  playoffRounds: 4,
  championship: 'World Series',
  overtime: 'Extra innings; automatic runner from the 10th',
}

const NHL_SEASON: SeasonShape = {
  regularSeasonGames: 82,
  regularSeasonWeeks: 26,
  playoffTeams: 16,
  playoffRounds: 4,
  championship: 'Stanley Cup Final',
  overtime: 'Five-minute 3-on-3, then a shootout in the regular season',
}

const FC_SEASON: SeasonShape = {
  regularSeasonGames: 38,
  regularSeasonWeeks: 38,
  playoffTeams: 0,
  playoffRounds: 0,
  championship: 'League title',
  overtime: 'Two 15-minute extra-time periods, then penalties (cup ties)',
}

export const GAME_TITLES: GameTitle[] = [
  // ── College Football ──────────────────────────────────────────────────────
  {
    id: 'cfb25',
    family: 'cfb',
    name: 'EA SPORTS College Football 25',
    shortName: 'CFB 25',
    publisher: EA_CFB,
    editionYear: 2024,
    platforms: CONSOLE_ONLY,
    season: CFB_SEASON,
    roster: {
      activeLimit: 85,
      offseasonLimit: 105,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: null,
      recruiting: true,
      notes: 'Scholarship count and the 105-player roster cap drive eligibility rulings.',
    },
    topics: [
      'Recruiting classes and visit rules',
      'Transfer portal windows and sit-out policy',
      'NIL and compensation disclosure',
      'Scholarship and roster limits',
      'Redshirt and eligibility tracking',
      'Conference tiebreakers and playoff selection',
      'Restarts, quit-outs and force-win policy',
    ],
  },
  {
    id: 'cfb26',
    family: 'cfb',
    name: 'EA SPORTS College Football 26',
    shortName: 'CFB 26',
    publisher: EA_CFB,
    editionYear: 2025,
    platforms: CONSOLE_ONLY,
    season: CFB_SEASON,
    roster: {
      activeLimit: 85,
      offseasonLimit: 105,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: null,
      recruiting: true,
      notes: 'Same scholarship and 105-player roster caps as 25; portal and NIL rules carry over.',
    },
    topics: [
      'Recruiting classes and visit rules',
      'Transfer portal windows and sit-out policy',
      'NIL and compensation disclosure',
      'Scholarship and roster limits',
      'Redshirt and eligibility tracking',
      'Conference tiebreakers and playoff selection',
      'Restarts, quit-outs and force-win policy',
    ],
  },
  {
    id: 'cfb27',
    family: 'cfb',
    name: 'EA SPORTS College Football 27',
    shortName: 'CFB 27',
    publisher: EA_CFB,
    editionYear: 2026,
    platforms: CONSOLE_ONLY,
    season: CFB_SEASON,
    roster: {
      activeLimit: 85,
      offseasonLimit: 105,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: null,
      recruiting: true,
      notes: 'Ratings and roster imports for 27 are already wired through lib/ea-ratings.ts.',
    },
    topics: [
      'Recruiting classes and visit rules',
      'Transfer portal windows and sit-out policy',
      'NIL and compensation disclosure',
      'Scholarship and roster limits',
      'Redshirt and eligibility tracking',
      'Conference tiebreakers and playoff selection',
      'Restarts, quit-outs and force-win policy',
    ],
  },

  // ── Madden NFL ────────────────────────────────────────────────────────────
  {
    id: 'madden25',
    family: 'madden',
    name: 'Madden NFL 25',
    shortName: 'Madden 25',
    publisher: EA_MADDEN,
    editionYear: 2024,
    platforms: NINTENDO_TOO,
    season: MADDEN_SEASON,
    roster: {
      activeLimit: 53,
      offseasonLimit: 90,
      practiceSquad: 16,
      salaryCap: true,
      draftRounds: 7,
      recruiting: false,
      notes: '53-man active roster, 90-man off-season roster, 16-player practice squad.',
    },
    topics: [
      'Salary cap and cap penalties',
      'Franchise tag and contract restructures',
      'Rookie draft order and pick trading',
      'Free agency and trade deadline',
      'Roster cuts and practice squad',
      'Commissioner replay and disconnect rulings',
      'Advance schedule and sim policy',
    ],
  },
  {
    id: 'madden26',
    family: 'madden',
    name: 'Madden NFL 26',
    shortName: 'Madden 26',
    publisher: EA_MADDEN,
    editionYear: 2025,
    platforms: NINTENDO_TOO,
    season: MADDEN_SEASON,
    roster: {
      activeLimit: 53,
      offseasonLimit: 90,
      practiceSquad: 16,
      salaryCap: true,
      draftRounds: 7,
      recruiting: false,
      notes: 'Cap, tag and draft rules carry over from 25; confirm any cap-ceiling change in the patch notes.',
    },
    topics: [
      'Salary cap and cap penalties',
      'Franchise tag and contract restructures',
      'Rookie draft order and pick trading',
      'Free agency and trade deadline',
      'Roster cuts and practice squad',
      'Commissioner replay and disconnect rulings',
      'Advance schedule and sim policy',
    ],
  },
  {
    id: 'madden27',
    family: 'madden',
    name: 'Madden NFL 27',
    shortName: 'Madden 27',
    publisher: EA_MADDEN,
    editionYear: 2026,
    platforms: NINTENDO_TOO,
    season: MADDEN_SEASON,
    roster: {
      activeLimit: 53,
      offseasonLimit: 90,
      practiceSquad: 16,
      salaryCap: true,
      draftRounds: 7,
      recruiting: false,
      notes: 'Treat cap and roster numbers as defaults to re-confirm each cycle.',
    },
    topics: [
      'Salary cap and cap penalties',
      'Franchise tag and contract restructures',
      'Rookie draft order and pick trading',
      'Free agency and trade deadline',
      'Roster cuts and practice squad',
      'Commissioner replay and disconnect rulings',
      'Advance schedule and sim policy',
    ],
  },

  // ── NBA 2K ────────────────────────────────────────────────────────────────
  {
    id: 'nba2k25',
    family: 'nba',
    name: 'NBA 2K25',
    shortName: '2K25',
    publisher: VISUAL,
    editionYear: 2024,
    platforms: CONSOLE_AND_PC,
    season: NBA_SEASON,
    roster: {
      activeLimit: 15,
      offseasonLimit: 20,
      practiceSquad: 3,
      salaryCap: true,
      draftRounds: 2,
      recruiting: false,
      notes: '15 standard contracts plus 3 two-way slots.',
    },
    topics: [
      'Salary cap, apron and luxury tax',
      'Two-way contracts and G League assignments',
      'Rookie scale and draft lottery odds',
      'Trade rules and matching salaries',
      'Free agency moratorium',
      'Load management and sim policy',
    ],
  },
  {
    id: 'nba2k26',
    family: 'nba',
    name: 'NBA 2K26',
    shortName: '2K26',
    publisher: VISUAL,
    editionYear: 2025,
    platforms: CONSOLE_AND_PC,
    season: NBA_SEASON,
    roster: {
      activeLimit: 15,
      offseasonLimit: 20,
      practiceSquad: 3,
      salaryCap: true,
      draftRounds: 2,
      recruiting: false,
      notes: 'Same 15 + 3 structure; confirm cap figures per cycle.',
    },
    topics: [
      'Salary cap, apron and luxury tax',
      'Two-way contracts and G League assignments',
      'Rookie scale and draft lottery odds',
      'Trade rules and matching salaries',
      'Free agency moratorium',
      'Load management and sim policy',
    ],
  },
  {
    id: 'nba2k27',
    family: 'nba',
    name: 'NBA 2K27',
    shortName: '2K27',
    publisher: VISUAL,
    editionYear: 2026,
    platforms: CONSOLE_AND_PC,
    season: NBA_SEASON,
    roster: {
      activeLimit: 15,
      offseasonLimit: 20,
      practiceSquad: 3,
      salaryCap: true,
      draftRounds: 2,
      recruiting: false,
      notes: 'Defaults only — re-confirm apron thresholds before the season opens.',
    },
    topics: [
      'Salary cap, apron and luxury tax',
      'Two-way contracts and G League assignments',
      'Rookie scale and draft lottery odds',
      'Trade rules and matching salaries',
      'Free agency moratorium',
      'Load management and sim policy',
    ],
  },

  // ── MLB The Show ──────────────────────────────────────────────────────────
  {
    id: 'mlb25',
    family: 'mlb',
    name: 'MLB The Show 25',
    shortName: 'The Show 25',
    publisher: SDS,
    editionYear: 2025,
    platforms: NINTENDO_TOO,
    season: MLB_SEASON,
    roster: {
      activeLimit: 26,
      offseasonLimit: 40,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: 20,
      recruiting: false,
      notes: '26-man active roster inside a 40-man roster; options and service time matter.',
    },
    topics: [
      '40-man roster and option years',
      'Service time and arbitration',
      'Rule 5 draft protection',
      'Trade deadline and waivers',
      'Injured list transactions',
      'Extra-innings and mercy rules',
    ],
  },
  {
    id: 'mlb26',
    family: 'mlb',
    name: 'MLB The Show 26',
    shortName: 'The Show 26',
    publisher: SDS,
    editionYear: 2026,
    platforms: NINTENDO_TOO,
    season: MLB_SEASON,
    roster: {
      activeLimit: 26,
      offseasonLimit: 40,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: 20,
      recruiting: false,
      notes: 'Same roster mechanics as 25; confirm draft length in the edition notes.',
    },
    topics: [
      '40-man roster and option years',
      'Service time and arbitration',
      'Rule 5 draft protection',
      'Trade deadline and waivers',
      'Injured list transactions',
      'Extra-innings and mercy rules',
    ],
  },

  // ── NHL ───────────────────────────────────────────────────────────────────
  {
    id: 'nhl25',
    family: 'nhl',
    name: 'NHL 25',
    shortName: 'NHL 25',
    publisher: EA_NHL,
    editionYear: 2024,
    platforms: CONSOLE_ONLY,
    season: NHL_SEASON,
    roster: {
      activeLimit: 23,
      offseasonLimit: 50,
      practiceSquad: null,
      salaryCap: true,
      draftRounds: 7,
      recruiting: false,
      notes: '23-man active roster inside a 50-contract limit.',
    },
    topics: [
      'Salary cap and contract limits',
      'Entry-level and bridge contracts',
      'Waivers and two-way deals',
      'Trade deadline and retained salary',
      'Draft lottery odds',
      'Injured reserve and LTIR',
    ],
  },
  {
    id: 'nhl26',
    family: 'nhl',
    name: 'NHL 26',
    shortName: 'NHL 26',
    publisher: EA_NHL,
    editionYear: 2025,
    platforms: CONSOLE_ONLY,
    season: NHL_SEASON,
    roster: {
      activeLimit: 23,
      offseasonLimit: 50,
      practiceSquad: null,
      salaryCap: true,
      draftRounds: 7,
      recruiting: false,
      notes: 'Cap and contract structure carry over from 25.',
    },
    topics: [
      'Salary cap and contract limits',
      'Entry-level and bridge contracts',
      'Waivers and two-way deals',
      'Trade deadline and retained salary',
      'Draft lottery odds',
      'Injured reserve and LTIR',
    ],
  },
  {
    id: 'nhl27',
    family: 'nhl',
    name: 'NHL 27',
    shortName: 'NHL 27',
    publisher: EA_NHL,
    editionYear: 2026,
    platforms: CONSOLE_ONLY,
    season: NHL_SEASON,
    roster: {
      activeLimit: 23,
      offseasonLimit: 50,
      practiceSquad: null,
      salaryCap: true,
      draftRounds: 7,
      recruiting: false,
      notes: 'Confirm the cap ceiling in the edition patch notes before locking the rulebook.',
    },
    topics: [
      'Salary cap and contract limits',
      'Entry-level and bridge contracts',
      'Waivers and two-way deals',
      'Trade deadline and retained salary',
      'Draft lottery odds',
      'Injured reserve and LTIR',
    ],
  },

  // ── EA SPORTS FC ──────────────────────────────────────────────────────────
  {
    id: 'fc25',
    family: 'soccer',
    name: 'EA SPORTS FC 25',
    shortName: 'FC 25',
    publisher: EA_FC,
    editionYear: 2024,
    platforms: NINTENDO_TOO,
    season: FC_SEASON,
    roster: {
      activeLimit: 25,
      offseasonLimit: 25,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: null,
      recruiting: true,
      notes: 'Squad registration plus two transfer windows replace a draft.',
    },
    topics: [
      'Transfer windows and registration deadlines',
      'Squad size and homegrown quotas',
      'Loan limits and recall rules',
      'Financial fair play and wage budgets',
      'Work permits and eligibility',
      'Abandoned-match and disconnect policy',
    ],
  },
  {
    id: 'fc26',
    family: 'soccer',
    name: 'EA SPORTS FC 26',
    shortName: 'FC 26',
    publisher: EA_FC,
    editionYear: 2025,
    platforms: NINTENDO_TOO,
    season: FC_SEASON,
    roster: {
      activeLimit: 25,
      offseasonLimit: 25,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: null,
      recruiting: true,
      notes: 'Same registration and window structure as FC 25.',
    },
    topics: [
      'Transfer windows and registration deadlines',
      'Squad size and homegrown quotas',
      'Loan limits and recall rules',
      'Financial fair play and wage budgets',
      'Work permits and eligibility',
      'Abandoned-match and disconnect policy',
    ],
  },
  {
    id: 'fc27',
    family: 'soccer',
    name: 'EA SPORTS FC 27',
    shortName: 'FC 27',
    publisher: EA_FC,
    editionYear: 2026,
    platforms: NINTENDO_TOO,
    season: FC_SEASON,
    roster: {
      activeLimit: 25,
      offseasonLimit: 25,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: null,
      recruiting: true,
      notes: 'Defaults only — confirm window dates for the current cycle.',
    },
    topics: [
      'Transfer windows and registration deadlines',
      'Squad size and homegrown quotas',
      'Loan limits and recall rules',
      'Financial fair play and wage budgets',
      'Work permits and eligibility',
      'Abandoned-match and disconnect policy',
    ],
  },

  // ── Sim racing ────────────────────────────────────────────────────────────
  {
    id: 'f1_23',
    family: 'sim_racing',
    name: 'EA SPORTS F1 23',
    shortName: 'F1 23',
    publisher: EA_F1,
    editionYear: 2023,
    platforms: LEGACY_RACING_PLATFORMS,
    season: racingSeason(23, "Drivers' and Constructors' Championships"),
    roster: {
      activeLimit: 20,
      offseasonLimit: 20,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: null,
      recruiting: false,
      notes:
        'Ten teams, two cars each. The reverse-layout circuits in lib/pitboss/f1-tracks.ts start at F1 25, so a 23 calendar is the 23 track list only.',
    },
    topics: [
      'Assists and difficulty settings',
      'Car setup legality and parc fermé',
      'Qualifying and race start procedures',
      'Stewarding, penalties and appeals',
      'Telemetry submission requirements',
      'Attendance, check-in and no-show policy',
    ],
  },
  {
    id: 'f1_24',
    family: 'sim_racing',
    name: 'EA SPORTS F1 24',
    shortName: 'F1 24',
    publisher: EA_F1,
    editionYear: 2024,
    platforms: LEGACY_RACING_PLATFORMS,
    season: racingSeason(24, "Drivers' and Constructors' Championships"),
    roster: {
      activeLimit: 20,
      offseasonLimit: 20,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: null,
      recruiting: false,
      notes:
        'Same 20-driver grid as F1 23 with the 24 calendar; reverse layouts are still F1 25 and later.',
    },
    topics: [
      'Assists and difficulty settings',
      'Car setup legality and parc fermé',
      'Qualifying and race start procedures',
      'Stewarding, penalties and appeals',
      'Telemetry submission requirements',
      'Attendance, check-in and no-show policy',
    ],
  },
  {
    id: 'f1_25',
    family: 'sim_racing',
    name: 'EA SPORTS F1 25',
    shortName: 'F1 25',
    publisher: EA_F1,
    editionYear: 2025,
    platforms: RACING_PLATFORMS,
    season: racingSeason(24, "Drivers' and Constructors' Championships"),
    roster: {
      activeLimit: 20,
      offseasonLimit: 20,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: null,
      recruiting: false,
      notes: 'Two cars per team; driver market is commissioner-run.',
    },
    topics: [
      'Assists and difficulty settings',
      'Car setup legality and parc fermé',
      'Qualifying and race start procedures',
      'Stewarding, penalties and appeals',
      'Telemetry submission requirements',
      'Attendance, check-in and no-show policy',
    ],
  },
  {
    id: 'f1_26',
    family: 'sim_racing',
    name: 'EA SPORTS F1 26',
    shortName: 'F1 26',
    publisher: EA_F1,
    editionYear: 2026,
    platforms: RACING_PLATFORMS,
    season: racingSeason(24, "Drivers' and Constructors' Championships"),
    roster: {
      activeLimit: 20,
      offseasonLimit: 20,
      practiceSquad: null,
      salaryCap: false,
      draftRounds: null,
      recruiting: false,
      notes: 'Telemetry capture for F26 already exists in lib/pitboss/telemetry-capture/f26.ts.',
    },
    topics: [
      'Assists and difficulty settings',
      'Car setup legality and parc fermé',
      'Qualifying and race start procedures',
      'Stewarding, penalties and appeals',
      'Telemetry submission requirements',
      'Attendance, check-in and no-show policy',
    ],
  },
]

/** Family-level ids still stored on leagues created before the catalog existed. */
const LEGACY_ALIASES: Record<string, SportFamily> = {
  sim_racing: 'sim_racing',
  racing: 'sim_racing',
  f1: 'sim_racing',
  cfb: 'cfb',
  college_football: 'cfb',
  nfl: 'madden',
  madden: 'madden',
  nba: 'nba',
  mlb: 'mlb',
  nhl: 'nhl',
  soccer: 'soccer',
  fc: 'soccer',
  other: 'other',
}

const BY_ID: Record<string, GameTitle> = Object.fromEntries(
  GAME_TITLES.map((t) => [t.id, t]),
)

export function getGameTitle(value: string | null | undefined): GameTitle | null {
  if (!value) return null
  const key = value.trim().toLowerCase()
  return BY_ID[key] ?? null
}

/** Accepts a title id or a legacy/family id; returns null when unrecognised. */
export function normalizeGameValue(value: string | null | undefined): string | null {
  if (typeof value !== 'string') return null
  const key = value.trim().toLowerCase()
  if (!key) return null
  if (BY_ID[key]) return key
  const family = LEGACY_ALIASES[key]
  return family ?? null
}

export function isKnownGameValue(value: string | null | undefined): boolean {
  return normalizeGameValue(value) !== null
}

export function sportFamilyOf(value: string | null | undefined): SportFamily {
  const title = getGameTitle(value)
  if (title) return title.family
  if (typeof value === 'string') {
    const alias = LEGACY_ALIASES[value.trim().toLowerCase()]
    if (alias) return alias
  }
  return 'other'
}

export function sportLabel(value: string | null | undefined): string {
  const title = getGameTitle(value)
  if (title) return title.name
  return SPORT_FAMILIES[sportFamilyOf(value)].label
}

export function sportShortLabel(value: string | null | undefined): string {
  const title = getGameTitle(value)
  if (title) return title.shortName
  return SPORT_FAMILIES[sportFamilyOf(value)].shortLabel
}

export function sportEmoji(value: string | null | undefined): string {
  return SPORT_FAMILIES[sportFamilyOf(value)].emoji
}

export function isSimRacing(value: string | null | undefined): boolean {
  return sportFamilyOf(value) === 'sim_racing'
}

/** Every `sport` value that should be treated as racing, for `.in()` filters. */
export const SIM_RACING_SPORT_VALUES: string[] = [
  ...Object.entries(LEGACY_ALIASES)
    .filter(([, family]) => family === 'sim_racing')
    .map(([alias]) => alias),
  ...GAME_TITLES.filter((t) => t.family === 'sim_racing').map((t) => t.id),
]

export function gameTitlesForFamily(family: SportFamily): GameTitle[] {
  return GAME_TITLES.filter((t) => t.family === family).sort(
    (a, b) => b.editionYear - a.editionYear,
  )
}

export function latestGameTitle(family: SportFamily): GameTitle | null {
  return gameTitlesForFamily(family)[0] ?? null
}

export interface GameTitleGroup {
  family: SportFamily
  label: string
  shortLabel: string
  emoji: string
  titles: GameTitle[]
}

/** Picker order: team sports first, racing last, empty families omitted. */
const GROUP_ORDER: SportFamily[] = [
  'cfb',
  'madden',
  'nba',
  'mlb',
  'nhl',
  'soccer',
  'sim_racing',
  'other',
]

export function gameTitleGroups(): GameTitleGroup[] {
  return GROUP_ORDER.map((family) => ({
    family,
    label: SPORT_FAMILIES[family].label,
    shortLabel: SPORT_FAMILIES[family].shortLabel,
    emoji: SPORT_FAMILIES[family].emoji,
    titles: gameTitlesForFamily(family),
  })).filter((g) => g.titles.length > 0)
}

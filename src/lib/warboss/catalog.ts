// src/lib/warboss/catalog.ts
//
// Warboss — Call of Duty and Battlefield weapons and guides.
//
// Static starting catalog for the /warboss page. Ratings (1–10) compare
// weapons inside this catalog only; they are not patch-exact in-game numbers.
// Each weapon is a starting point: the guide text says what to tune.

export const WARBOSS_GAMES = ['cod', 'battlefield'] as const

export type WarbossGame = (typeof WARBOSS_GAMES)[number]

export const WARBOSS_GAME_LABELS: Record<WarbossGame, string> = {
  cod: 'Call of Duty',
  battlefield: 'Battlefield',
}

export const WARBOSS_GAME_TAGLINES: Record<WarbossGame, string> = {
  cod: 'Fast gunfights, small teams, loadout tinkering.',
  battlefield: 'Big maps, vehicles, squads and objectives.',
}

export const WARBOSS_GAME_EMOJI: Record<WarbossGame, string> = {
  cod: '🎯',
  battlefield: '🪖',
}

export interface WeaponRatings {
  /** 1–10, relative inside this catalog. */
  damage: number
  accuracy: number
  range: number
  handling: number
}

export interface WarbossWeapon {
  id: string
  game: WarbossGame
  name: string
  weaponClass: string
  overview: string
  /** Attachments or setup choices to start from. */
  setup: string[]
  tips: string[]
  ratings: WeaponRatings
}

export interface WarbossGuide {
  id: string
  game: WarbossGame
  title: string
  topic: string
  summary: string
  steps: string[]
}

export const WARBOSS_WEAPONS: WarbossWeapon[] = [
  // ── Call of Duty ───────────────────────────────────────────────────────
  {
    id: 'cod-m4',
    game: 'cod',
    name: 'M4',
    weaponClass: 'Assault Rifle',
    overview: 'The all-round starter rifle. Good recoil, good range, nothing it loses badly at.',
    setup: ['Muzzle brake or compensator', 'Vertical foregrip', 'Optic of your choice'],
    tips: [
      'Fire in short bursts past mid range so the recoil resets.',
      'Use it to learn a map before you move to a specialist gun.',
    ],
    ratings: { damage: 6, accuracy: 8, range: 7, handling: 7 },
  },
  {
    id: 'cod-mp5',
    game: 'cod',
    name: 'MP5',
    weaponClass: 'SMG',
    overview: 'A close-range gun with quick aim-down-sights speed. Strong around corners and on objectives.',
    setup: ['Suppressor', 'Merc foregrip', 'Laser for hip fire'],
    tips: [
      'Stay inside buildings and near cover; do not trade shots across open ground.',
      'Pre-aim corners as you turn them.',
    ],
    ratings: { damage: 5, accuracy: 6, range: 4, handling: 9 },
  },
  {
    id: 'cod-ak74',
    game: 'cod',
    name: 'AK-74',
    weaponClass: 'Assault Rifle',
    overview: 'Hits harder than the M4 but kicks more. Good for players who control recoil well.',
    setup: ['Compensator', 'Heavy stock', 'Recoil control grip'],
    tips: [
      'Tap fire at long range instead of holding the trigger.',
      'Aim at the upper chest so the climb lands on the head.',
    ],
    ratings: { damage: 8, accuracy: 6, range: 7, handling: 6 },
  },
  {
    id: 'cod-spr208',
    game: 'cod',
    name: 'SP-R 208',
    weaponClass: 'Marksman Rifle',
    overview: 'A mid-to-long range rifle for one or two clean shots. Rewards patient aim.',
    setup: ['Long barrel', 'Variable zoom scope', 'Steady aim stock'],
    tips: [
      'Hold lanes from cover and move after every shot or two.',
      'Do not push into close range; switch to a sidearm.',
    ],
    ratings: { damage: 8, accuracy: 9, range: 8, handling: 4 },
  },
  {
    id: 'cod-hdr',
    game: 'cod',
    name: 'HDR',
    weaponClass: 'Sniper Rifle',
    overview: 'A long-range sniper. Slow to handle but punishes anyone standing in the open.',
    setup: ['Longest barrel', 'Thermal or high-zoom scope', 'Breath control stock'],
    tips: [
      'Watch the objective from a distance; let your team take the hill.',
      'Reload behind cover every time.',
    ],
    ratings: { damage: 10, accuracy: 9, range: 10, handling: 3 },
  },

  // ── Battlefield ────────────────────────────────────────────────────────
  {
    id: 'bf-m5a3',
    game: 'battlefield',
    name: 'M5A3',
    weaponClass: 'Assault Rifle',
    overview: 'A flexible starter rifle that works at most ranges. Good for learning the maps and classes.',
    setup: ['Compensator', 'Foregrip for vertical recoil', '1.5x or 2x optic'],
    tips: [
      'Play around cover and hold objectives; do not run in the open.',
      'Switch fire modes on the rifle for mid-range fights.',
    ],
    ratings: { damage: 6, accuracy: 8, range: 7, handling: 7 },
  },
  {
    id: 'bf-ak24',
    game: 'battlefield',
    name: 'AK-24',
    weaponClass: 'Assault Rifle',
    overview: 'Heavier-hitting rifle for players who can manage recoil. Good when defending a point.',
    setup: ['Muzzle brake', 'Heavy grip', 'Recoil-friendly stock'],
    tips: [
      'Defend from cover rather than pushing open ground.',
      'Use short bursts at range to keep the pattern tight.',
    ],
    ratings: { damage: 8, accuracy: 6, range: 8, handling: 6 },
  },
  {
    id: 'bf-mp28',
    game: 'battlefield',
    name: 'MP28',
    weaponClass: 'SMG',
    overview: 'Close-quarters SMG for capturing and holding indoor objectives.',
    setup: ['Suppressor', 'Laser', 'Extended magazine'],
    tips: [
      'Stay inside buildings and capture points; avoid long sight lines.',
      'Reload before you push a room.',
    ],
    ratings: { damage: 5, accuracy: 6, range: 4, handling: 9 },
  },
  {
    id: 'bf-sws10',
    game: 'battlefield',
    name: 'SWS-10',
    weaponClass: 'Sniper Rifle',
    overview: 'Bolt-action sniper for overwatch. Good for spotting and picking off defenders.',
    setup: ['Long barrel', 'High-zoom scope', 'Bipod for hull-down cover'],
    tips: [
      'Fire from cover, then move. Do not stay on one rock.',
      'Spot targets for your squad even when you do not shoot.',
    ],
    ratings: { damage: 10, accuracy: 9, range: 10, handling: 3 },
  },
  {
    id: 'bf-pkpbp',
    game: 'battlefield',
    name: 'PKP-BP',
    weaponClass: 'LMG',
    overview: 'Belt-fed light machine gun for laying down suppression and holding a lane.',
    setup: ['Bipod', 'Muzzle brake', 'Low-power optic'],
    tips: [
      'Go prone behind cover to use the bipod.',
      'Fire in longer bursts at groups and choke points, not single targets.',
    ],
    ratings: { damage: 7, accuracy: 5, range: 8, handling: 3 },
  },
]

export const WARBOSS_GUIDES: WarbossGuide[] = [
  {
    id: 'cod-loadout-basics',
    game: 'cod',
    title: 'Build a loadout in three steps',
    topic: 'Loadouts',
    summary: 'Start from the gun, fix its weakest stat, then pick gear for your role.',
    steps: [
      'Pick a gun for the range you expect to fight at: SMG inside, rifle mid, sniper long.',
      'Use one attachment to fix the gun\'s main weakness (recoil, range or aim speed).',
      'Add a sidearm and equipment for the role you play: objective, support or sniper.',
      'Test it in one match, then change one thing at a time.',
    ],
  },
  {
    id: 'cod-recoil-control',
    game: 'cod',
    title: 'Control recoil at range',
    topic: 'Gunplay',
    summary: 'Keep your shots on target by firing in short bursts and resetting between them.',
    steps: [
      'Fire 3–5 rounds, release, then fire again as the sight settles.',
      'Pull down gently as the gun climbs; do not fight it with a big jerk.',
      'Aim at the upper chest or chest so the climb lands higher.',
      'Use cover between bursts and reload behind it.',
    ],
  },
  {
    id: 'cod-close-range',
    game: 'cod',
    title: 'Win close-range fights',
    topic: 'Gunplay',
    summary: 'In tight spaces the first player ready and aimed usually wins.',
    steps: [
      'Hold angles from cover instead of standing in the open.',
      'Pre-aim doorways and corners as you move.',
      'Use hip fire only inside a few metres; aim down sights at the edge of a room.',
      'Keep moving after a kill so the next enemy cannot trade.',
    ],
  },
  {
    id: 'bf-class-roles',
    game: 'battlefield',
    title: 'Play your class',
    topic: 'Classes',
    summary: 'Each class answers a different problem on the battlefield: assault, engineer, support or recon.',
    steps: [
      'Assault: take and hold objectives, heal and resupply teammates.',
      'Engineer: repair friendly vehicles and destroy enemy vehicles.',
      'Support: carry ammo and a light machine gun for suppression.',
      'Recon: spot for the team and take long shots from cover.',
    ],
  },
  {
    id: 'bf-cover-and-spotting',
    game: 'battlefield',
    title: 'Use cover and spot everything',
    topic: 'Basics',
    summary: 'Big maps punish players in the open. Spotting turns a hidden enemy into a team target.',
    steps: [
      'Move from cover to cover; do not cross open ground in a straight line.',
      'Spot enemies before you shoot when your squad is nearby.',
      'Stay near your squad so a downed player can be revived.',
      'Watch the objective markers more than your kill count.',
    ],
  },
  {
    id: 'bf-squad-play',
    game: 'battlefield',
    title: 'Squad spawn and revive',
    topic: 'Squads',
    summary: 'A squad that revives and spawns together takes points faster.',
    steps: [
      'Pick a class with a medic or repair tool to keep the squad alive.',
      'Spawn on a squad mate near the objective, not far back at base.',
      'Revive under cover, then heal before you push.',
      'Use squad orders so everyone attacks the same point.',
    ],
  },
]

export function weaponsForGame(
  weapons: WarbossWeapon[],
  game: WarbossGame
): WarbossWeapon[] {
  return weapons.filter((weapon) => weapon.game === game)
}

export function guidesForGame(
  guides: WarbossGuide[],
  game: WarbossGame
): WarbossGuide[] {
  return guides.filter((guide) => guide.game === game)
}

export function weaponClassesForGame(
  weapons: WarbossWeapon[],
  game: WarbossGame
): string[] {
  const classes: string[] = []
  for (const weapon of weaponsForGame(weapons, game)) {
    if (!classes.includes(weapon.weaponClass)) classes.push(weapon.weaponClass)
  }
  return classes
}

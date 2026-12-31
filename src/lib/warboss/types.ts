export type GameId =
  | "warzone"
  | "mw4-mp"
  | "mw4-dmz"
  | "bo7-mp"
  | "bo7-zombies"
  | "bo6-mp"
  | "bo6-zombies"
  | "mw3-mp"
  | "codm-mp"
  | "codm-dmz"
  | "codm-br"
  | "battlefield-6"
  | "battlefield-redsec"
  | "delta-force-warfare"
  | "delta-force-operations"
  | "wardogs"
  | "pubg"
  | "r6-siege-x"
  | "arc-raiders";

export type Franchise =
  | "Call of Duty"
  | "Battlefield"
  | "Delta Force"
  | "WARDOGS"
  | "PUBG"
  | "Rainbow Six"
  | "ARC Raiders";

export type Tier = "S" | "A" | "B" | "C" | "D" | "U";

export interface Game {
  id: GameId;
  franchise: Franchise;
  name: string;
  title: string;
  subtitle: string;
  mode: string;
  accent: string;
  accentSoft: string;
  accentBorder: string;
  snapshot: string;
}

export interface LoadoutSlot {
  slot: string;
  item: string;
}

export interface WeaponStat {
  label: string;
  value: string;
}

export interface WeaponSource {
  name: string;
  url: string;
}

export interface Weapon {
  id: string;
  game: GameId;
  name: string;
  className: string;
  rankLabel: string;
  roleLabel: string;
  tier: Tier;
  tierLabel: string;
  stats: WeaponStat[];
  build: LoadoutSlot[];
  copyExtras?: string[];
  code?: string;
  why: string[];
  howTo: string;
  pairLabel: string;
  pair: string;
  source: WeaponSource;
}

export interface GuideSection {
  heading: string;
  body?: string;
  bullets?: string[];
}

export interface Guide {
  id: string;
  number: string;
  category: string;
  title: string;
  summary: string;
  readTime: string;
  game: GameId | "all";
  accent: string;
  sections: GuideSection[];
}

export interface ReferenceSite {
  id: string;
  name: string;
  platform: string;
  games: string;
  url: string;
  host: string;
  description: string;
  updated?: string;
}

export type CampaignGameId = "mw4" | "bo7" | "bo6" | "bf6";

export type CampaignMissionKind = "mission" | "safehouse" | "endgame";

export interface CampaignStep {
  heading: string;
  body: string;
}

export interface CampaignCollectible {
  name: string;
  type: string;
  location: string;
  zone?: string;
  code?: string;
  note?: string;
}

export interface CampaignSource {
  name: string;
  url: string;
  note: string;
}

export interface CampaignMission {
  id: string;
  number: number | null;
  name: string;
  kind: CampaignMissionKind;
  summary: string;
  steps: CampaignStep[];
  tips?: string[];
  collectibles: CampaignCollectible[];
  collectibleNote?: string;
  source: { name: string; url: string };
}

export interface CampaignGame {
  id: CampaignGameId;
  title: string;
  shortName: string;
  accent: string;
  subtitle: string;
  length: string;
  overview: string;
  difficulty: string[];
  collectibleSummary: string;
  collectibleTotals: { label: string; count: number }[];
  sources: CampaignSource[];
  missions: CampaignMission[];
  extraSections?: GuideSection[];
}

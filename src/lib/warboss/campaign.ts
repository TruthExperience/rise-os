import type { CampaignGame, CampaignGameId } from "./types";
import { CAMPAIGN_MW4 } from "./campaign-mw4";
import { CAMPAIGN_BO7 } from "./campaign-bo7";
import { CAMPAIGN_BO6 } from "./campaign-bo6";
import { CAMPAIGN_BF6 } from "./campaign-bf6";

export const CAMPAIGN_GAMES: CampaignGame[] = [
  CAMPAIGN_MW4,
  CAMPAIGN_BO7,
  CAMPAIGN_BO6,
  CAMPAIGN_BF6,
];

export const CAMPAIGN_BY_ID = Object.fromEntries(
  CAMPAIGN_GAMES.map((game) => [game.id, game]),
) as Record<CampaignGameId, CampaignGame>;

export function campaignCollectibleCount(game: CampaignGame): number {
  return game.missions.reduce(
    (total, mission) => total + mission.collectibles.length,
    0,
  );
}

export const CAMPAIGN_CHAPTER_COUNT = CAMPAIGN_GAMES.reduce(
  (total, game) => total + game.missions.length,
  0,
);

export const CAMPAIGN_COLLECTIBLE_COUNT = CAMPAIGN_GAMES.reduce(
  (total, game) => total + campaignCollectibleCount(game),
  0,
);

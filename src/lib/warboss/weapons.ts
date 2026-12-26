import { ARC_RAIDERS_WEAPONS } from "./arc-raiders-weapons";
import { BATTLEFIELD_REDSEC_WEAPONS } from "./battlefield-redsec-weapons";
import { BATTLEFIELD_WEAPONS } from "./battlefield-weapons";
import { BO6_MP_WEAPONS } from "./bo6-mp-weapons";
import { BO6_ZOMBIES_WEAPONS } from "./bo6-zombies-weapons";
import { BO7_MP_WEAPONS } from "./bo7-mp-weapons";
import { BO7_ZOMBIES_WEAPONS } from "./bo7-zombies-weapons";
import {
  CODM_BR_WEAPONS,
  CODM_DMZ_WEAPONS,
  CODM_MP_WEAPONS,
} from "./codm-weapons";
import {
  DELTA_FORCE_OPERATIONS_WEAPONS,
  DELTA_FORCE_WARFARE_WEAPONS,
} from "./delta-force-weapons";
import { GAMES, GAME_BY_ID, SNAPSHOT_DATE } from "./games";
import { MW3_MP_WEAPONS } from "./mw3-mp-weapons";
import { MW4_DMZ_WEAPONS } from "./mw4-dmz-weapons";
import { MW4_MP_WEAPONS } from "./mw4-mp-weapons";
import { PUBG_WEAPONS } from "./pubg-weapons";
import { SIEGE_X_WEAPONS } from "./siege-weapons";
import { TIER_ORDER } from "./tier";
import type { Game, Weapon } from "./types";
import { WARDOGS_WEAPONS } from "./wardogs-weapons";
import { WARZONE_WEAPONS } from "./warzone-weapons";

export { BRAND_ACCENT, GAMES, GAME_BY_ID, SNAPSHOT_DATE } from "./games";

export const WEAPONS: Weapon[] = [
  ...WARZONE_WEAPONS,
  ...MW4_MP_WEAPONS,
  ...MW4_DMZ_WEAPONS,
  ...BO7_MP_WEAPONS,
  ...BO7_ZOMBIES_WEAPONS,
  ...BO6_MP_WEAPONS,
  ...BO6_ZOMBIES_WEAPONS,
  ...MW3_MP_WEAPONS,
  ...CODM_MP_WEAPONS,
  ...CODM_DMZ_WEAPONS,
  ...CODM_BR_WEAPONS,
  ...BATTLEFIELD_WEAPONS,
  ...BATTLEFIELD_REDSEC_WEAPONS,
  ...DELTA_FORCE_WARFARE_WEAPONS,
  ...DELTA_FORCE_OPERATIONS_WEAPONS,
  ...WARDOGS_WEAPONS,
  ...PUBG_WEAPONS,
  ...SIEGE_X_WEAPONS,
  ...ARC_RAIDERS_WEAPONS,
];

export function weaponsForGame(gameId: Game["id"]): Weapon[] {
  // Show the strongest tier first (S, then A, B, C and D). Array.sort is
  // stable, so the source order inside each tier is kept.
  return WEAPONS.filter((weapon) => weapon.game === gameId).sort(
    (a, b) => TIER_ORDER[a.tier] - TIER_ORDER[b.tier],
  );
}

export function buildCopyText(weapon: Weapon, game: Game): string {
  const plainTier = `${weapon.tier} tier`;
  const tierLine =
    weapon.tier === "U"
      ? weapon.tierLabel
      : weapon.tierLabel.toLowerCase() === plainTier.toLowerCase()
        ? plainTier
        : `${plainTier}: ${weapon.tierLabel}`;

  const lines = [
    `${weapon.name} - ${weapon.className} (${weapon.rankLabel})`,
    `${game.title} - ${game.mode}`,
    tierLine,
    "",
    ...weapon.build.map((slot) => `${slot.slot}: ${slot.item}`),
  ];

  if (weapon.copyExtras?.length) {
    lines.push("", ...weapon.copyExtras);
  }

  if (weapon.code) {
    lines.push("", `Loadout code: ${weapon.code}`);
  }

  lines.push(
    "",
    `Source: ${weapon.source.name} (snapshot ${SNAPSHOT_DATE})`,
    "via Warboss",
  );

  return lines.join("\n");
}

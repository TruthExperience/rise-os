// File: src/lib/pitboss/fm-setup-reference-data.ts
//
// Per-circuit reference setups supplied by players of F1 Manager 24.
// Each entry is a "close to optimal" dry setup for one track, plus optional
// per-driver variants for drivers who need a different balance there.
//
// Source values are written as they appear in-game:
//   front wing (0-10), rear wing (9-16), anti-roll (front:rear, e.g. "7:3"),
//   tyre camber (negative, e.g. -3.05), toe-out (0-1).
// They are converted to the pitboss slider keys before use:
//   anti_roll_bar stores the rear share, so "7:3" becomes 3.
//
// The data is tuning guidance, not a verified answer. It is used as the
// starting setup for a track with no verified optimal setup at the exact
// track yet, and it is stored as an unverified seed so a real convergence
// (lowest_rule_break 0) or a driver-confirmed optimal setup replaces it.

import {
  FmSetupParamKey,
  FmParamRange,
  rawToStepIndex,
  stepIndexToRaw,
  startingSetupForDriver,
} from "./fm-setup-engine";

export interface FmReferenceSetup {
  frontWing: number;
  rearWing: number;
  /** Anti-roll as shown in-game, front:rear. */
  antiRollFront: number;
  antiRollRear: number;
  /** Tyre camber as shown in-game (negative, e.g. -3.05). */
  tyreCamber: number;
  toeOut: number;
}

export interface FmReferenceDriverSetup {
  driver: string;
  setup: FmReferenceSetup;
}

export interface FmReferenceTrackSetup {
  /** pitboss.fm_circuits.slug */
  slug: string;
  setup: FmReferenceSetup;
  drivers?: FmReferenceDriverSetup[];
}

export const FM_REFERENCE_TRACK_SETUPS: FmReferenceTrackSetup[] = [
  {
    slug: "bahrain",
    setup: { frontWing: 4.5, rearWing: 11.0, antiRollFront: 6, antiRollRear: 4, tyreCamber: -3.35, toeOut: 0.35 },
    drivers: [
      { driver: "Valtteri Bottas", setup: { frontWing: 5.0, rearWing: 11.5, antiRollFront: 7, antiRollRear: 3, tyreCamber: -3.05, toeOut: 0.0 } },
      { driver: "Sergio Perez", setup: { frontWing: 4.0, rearWing: 11.0, antiRollFront: 6, antiRollRear: 4, tyreCamber: -3.4, toeOut: 0.55 } },
    ],
  },
  {
    slug: "jeddah",
    setup: { frontWing: 7.5, rearWing: 11.0, antiRollFront: 8, antiRollRear: 2, tyreCamber: -3.5, toeOut: 0.0 },
    drivers: [
      { driver: "Valtteri Bottas", setup: { frontWing: 7.0, rearWing: 11.0, antiRollFront: 9, antiRollRear: 1, tyreCamber: -3.5, toeOut: 0.0 } },
      { driver: "Sergio Perez", setup: { frontWing: 7.0, rearWing: 11.0, antiRollFront: 9, antiRollRear: 1, tyreCamber: -3.5, toeOut: 0.0 } },
    ],
  },
  {
    slug: "albert-park",
    setup: { frontWing: 8.0, rearWing: 13.0, antiRollFront: 7, antiRollRear: 3, tyreCamber: -3.15, toeOut: 0.65 },
    drivers: [
      { driver: "Lewis Hamilton", setup: { frontWing: 8.0, rearWing: 13.0, antiRollFront: 7, antiRollRear: 3, tyreCamber: -3.15, toeOut: 0.65 } },
      { driver: "Sergio Perez", setup: { frontWing: 8.0, rearWing: 13.0, antiRollFront: 6, antiRollRear: 4, tyreCamber: -3.35, toeOut: 0.95 } },
      { driver: "Max Verstappen", setup: { frontWing: 8.0, rearWing: 13.0, antiRollFront: 6, antiRollRear: 4, tyreCamber: -3.4, toeOut: 1.0 } },
    ],
  },
  {
    slug: "suzuka",
    setup: { frontWing: 7.0, rearWing: 13.0, antiRollFront: 5, antiRollRear: 5, tyreCamber: -3.5, toeOut: 0.0 },
    drivers: [
      { driver: "Valtteri Bottas", setup: { frontWing: 8.0, rearWing: 13.5, antiRollFront: 7, antiRollRear: 3, tyreCamber: -3.0, toeOut: 0.0 } },
      { driver: "Sergio Perez", setup: { frontWing: 7.0, rearWing: 13.0, antiRollFront: 5, antiRollRear: 5, tyreCamber: -3.5, toeOut: 0.0 } },
    ],
  },
  {
    slug: "shanghai",
    setup: { frontWing: 3.0, rearWing: 11.5, antiRollFront: 2, antiRollRear: 8, tyreCamber: -2.8, toeOut: 0.8 },
    drivers: [
      { driver: "Valtteri Bottas", setup: { frontWing: 2.0, rearWing: 11.5, antiRollFront: 2, antiRollRear: 8, tyreCamber: -2.95, toeOut: 0.95 } },
      { driver: "Sergio Perez", setup: { frontWing: 3.5, rearWing: 11.0, antiRollFront: 1, antiRollRear: 9, tyreCamber: -2.75, toeOut: 1.0 } },
    ],
  },
  {
    slug: "miami",
    setup: { frontWing: 7.5, rearWing: 13.5, antiRollFront: 3, antiRollRear: 7, tyreCamber: -3.5, toeOut: 0.35 },
    drivers: [
      { driver: "Sergio Perez", setup: { frontWing: 6.5, rearWing: 13.5, antiRollFront: 4, antiRollRear: 6, tyreCamber: -3.5, toeOut: 0.0 } },
    ],
  },
  {
    slug: "imola",
    setup: { frontWing: 6.5, rearWing: 13.0, antiRollFront: 4, antiRollRear: 6, tyreCamber: -3.5, toeOut: 0.0 },
    drivers: [
      { driver: "Sergio Perez", setup: { frontWing: 6.5, rearWing: 13.0, antiRollFront: 4, antiRollRear: 6, tyreCamber: -3.5, toeOut: 0.0 } },
    ],
  },
  {
    slug: "monaco",
    setup: { frontWing: 10.0, rearWing: 16.0, antiRollFront: 8, antiRollRear: 2, tyreCamber: -3.35, toeOut: 0.65 },
    drivers: [
      { driver: "Valtteri Bottas", setup: { frontWing: 10.0, rearWing: 16.0, antiRollFront: 9, antiRollRear: 1, tyreCamber: -3.1, toeOut: 0.05 } },
    ],
  },
  {
    slug: "montreal",
    setup: { frontWing: 3.5, rearWing: 12.0, antiRollFront: 2, antiRollRear: 8, tyreCamber: -3.15, toeOut: 0.8 },
  },
  {
    slug: "barcelona",
    setup: { frontWing: 8.5, rearWing: 14.0, antiRollFront: 7, antiRollRear: 3, tyreCamber: -3.25, toeOut: 0.8 },
  },
  {
    slug: "red-bull-ring",
    setup: { frontWing: 5.0, rearWing: 13.0, antiRollFront: 1, antiRollRear: 9, tyreCamber: -3.1, toeOut: 0.8 },
  },
  {
    slug: "silverstone",
    setup: { frontWing: 6.0, rearWing: 11.5, antiRollFront: 9, antiRollRear: 1, tyreCamber: -3.25, toeOut: 0.35 },
  },
  {
    slug: "hungaroring",
    setup: { frontWing: 9.5, rearWing: 15.0, antiRollFront: 2, antiRollRear: 8, tyreCamber: -3.2, toeOut: 0.75 },
    drivers: [
      { driver: "Valtteri Bottas", setup: { frontWing: 10.0, rearWing: 15.0, antiRollFront: 3, antiRollRear: 7, tyreCamber: -2.8, toeOut: 0.2 } },
      { driver: "Sergio Perez", setup: { frontWing: 9.5, rearWing: 15.0, antiRollFront: 2, antiRollRear: 8, tyreCamber: -3.2, toeOut: 0.75 } },
    ],
  },
  {
    slug: "spa",
    setup: { frontWing: 3.0, rearWing: 9.5, antiRollFront: 4, antiRollRear: 6, tyreCamber: -3.4, toeOut: 0.6 },
    drivers: [
      { driver: "Sergio Perez", setup: { frontWing: 3.5, rearWing: 10.0, antiRollFront: 5, antiRollRear: 5, tyreCamber: -3.05, toeOut: 0.0 } },
      { driver: "Valtteri Bottas", setup: { frontWing: 3.0, rearWing: 9.5, antiRollFront: 3, antiRollRear: 7, tyreCamber: -3.5, toeOut: 0.85 } },
    ],
  },
  {
    slug: "zandvoort",
    setup: { frontWing: 9.5, rearWing: 13.5, antiRollFront: 6, antiRollRear: 4, tyreCamber: -3.15, toeOut: 0.9 },
    drivers: [
      { driver: "Sergio Perez", setup: { frontWing: 10.0, rearWing: 13.5, antiRollFront: 6, antiRollRear: 4, tyreCamber: -3.1, toeOut: 0.6 } },
      { driver: "Valtteri Bottas", setup: { frontWing: 9.5, rearWing: 13.0, antiRollFront: 4, antiRollRear: 6, tyreCamber: -3.35, toeOut: 1.0 } },
    ],
  },
  {
    slug: "monza",
    setup: { frontWing: 1.0, rearWing: 9.0, antiRollFront: 1, antiRollRear: 9, tyreCamber: -3.0, toeOut: 0.9 },
  },
  {
    slug: "baku",
    setup: { frontWing: 1.5, rearWing: 10.5, antiRollFront: 3, antiRollRear: 7, tyreCamber: -2.95, toeOut: 0.85 },
  },
  {
    slug: "marina-bay",
    setup: { frontWing: 8.0, rearWing: 15.5, antiRollFront: 8, antiRollRear: 2, tyreCamber: -2.75, toeOut: 1.0 },
  },
  {
    slug: "cota",
    setup: { frontWing: 8.0, rearWing: 13.0, antiRollFront: 2, antiRollRear: 8, tyreCamber: -3.45, toeOut: 0.25 },
  },
  {
    slug: "mexico-city",
    setup: { frontWing: 6.5, rearWing: 13.0, antiRollFront: 2, antiRollRear: 8, tyreCamber: -3.45, toeOut: 0.35 },
  },
  {
    slug: "interlagos",
    setup: { frontWing: 7.0, rearWing: 13.0, antiRollFront: 2, antiRollRear: 8, tyreCamber: -3.4, toeOut: 0.55 },
  },
  {
    slug: "las-vegas",
    setup: { frontWing: 0.0, rearWing: 10.5, antiRollFront: 1, antiRollRear: 9, tyreCamber: -3.0, toeOut: 0.55 },
  },
  {
    slug: "losail",
    setup: { frontWing: 8.0, rearWing: 13.0, antiRollFront: 7, antiRollRear: 3, tyreCamber: -3.35, toeOut: 0.9 },
  },
  {
    slug: "yas-marina",
    setup: { frontWing: 5.0, rearWing: 12.5, antiRollFront: 3, antiRollRear: 7, tyreCamber: -3.3, toeOut: 0.95 },
  },
];

/** Converts a reference setup to pitboss slider keys, snapped to the slider grid. */
export function referenceSetupToValues(
  ref: FmReferenceSetup,
  ranges: FmParamRange[],
): Record<FmSetupParamKey, number> {
  const raw: Record<FmSetupParamKey, number> = {
    front_wing_angle: ref.frontWing,
    rear_wing_angle: ref.rearWing,
    anti_roll_bar: ref.antiRollRear,
    // Camber is stored as its size on the slider grid, so flip the sign.
    tyre_camber: Math.abs(ref.tyreCamber),
    toe_out: ref.toeOut,
  };
  const out = {} as Record<FmSetupParamKey, number>;
  for (const range of ranges) {
    out[range.param_key] = Number(
      stepIndexToRaw(rawToStepIndex(raw[range.param_key], range), range).toFixed(4),
    );
  }
  return out;
}

function normalizeName(name: string): string {
  return name
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function driverMatches(entryName: string, driverName: string): boolean {
  const a = normalizeName(entryName);
  const b = normalizeName(driverName);
  if (!a || !b) return false;
  if (a === b) return true;
  const tokens = b.split(" ");
  return a.split(" ").every((token) => tokens.includes(token));
}

/**
 * Reference starting setup for a circuit at dry conditions. Uses the
 * driver's own reference entry when one exists, otherwise the track's
 * general reference setup with the driver preference shift applied.
 * Returns null when the circuit has no reference setup.
 */
export function referenceStartingSetup(params: {
  slug: string | null | undefined;
  ranges: FmParamRange[];
  driverName?: string | null;
  conditions: "dry" | "wet";
}): Record<FmSetupParamKey, number> | null {
  if (params.conditions !== "dry") return null;
  const slug = (params.slug ?? "").trim().toLowerCase();
  const track = FM_REFERENCE_TRACK_SETUPS.find((t) => t.slug === slug);
  if (!track) return null;

  const driverName = params.driverName ?? null;
  if (driverName) {
    const own = (track.drivers ?? []).find((d) => driverMatches(d.driver, driverName));
    if (own) return referenceSetupToValues(own.setup, params.ranges);
  }

  const base = referenceSetupToValues(track.setup, params.ranges);
  const preferred = startingSetupForDriver({
    ranges: params.ranges,
    baseSetup: base,
    driverName,
    conditions: "dry",
  });
  return preferred.setup;
}

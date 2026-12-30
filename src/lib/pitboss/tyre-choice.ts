// src/lib/pitboss/tyre-choice.ts
//
// Which tyre compounds a car class can actually run, and the shared compound
// names. Kept in its own small module so the setup generator page (client)
// and the setup engine (server) read the same rules.
//
// F2 rules differ from F1. F2 has hard, medium, soft, super soft and wet tyres,
// and no intermediate (F1 25 patch 1.13 updated the F2 compounds for the 2025
// season; Pirelli nominates two dry compounds per round, and hard is one of
// them at some rounds, for example Bahrain, Silverstone and Qatar in 2025). In F2 career the game gives the tyres for
// each round and session and does not let the driver pick freely (EA forum
// reports: F1 23 feature-race tyres forced, F1 25 F2 driver career FP at
// Monaco forced wet tyres in the dry). So the generator does not offer an
// intermediate on F2, and on Auto it does not tune the setup for a guessed
// dry compound until the driver picks the compound their game gives them.
//
// F1 offers every compound: soft, medium, hard, intermediate and wet all
// exist at each weekend. In F1 career the driver picks a weekend allocation
// (Softer, Balanced or Harder) that sets how many sets of each compound they
// get (EA forum reports on the MyTeam allocation prompt; F1 25 setup guides
// on the practice and race sets each allocation gives). No compound is banned,
// so the page just asks the driver to pick the compound they are running.

export type TyreCompound =
  | "supersoft"
  | "soft"
  | "medium"
  | "hard"
  | "intermediate"
  | "wet";
export type TyreChoiceInput = "auto" | TyreCompound;

export const TYRE_CHOICE_LABELS: Record<TyreCompound, string> = {
  supersoft: "Super Soft",
  soft: "Soft",
  medium: "Medium",
  hard: "Hard",
  intermediate: "Intermediate",
  wet: "Wet",
};

export function isTyreCompound(value: unknown): value is TyreCompound {
  return typeof value === "string" && Object.prototype.hasOwnProperty.call(TYRE_CHOICE_LABELS, value);
}

export interface TyreChoiceRule {
  /** Compounds the game lets this class use. */
  compounds: TyreCompound[];
  /** True when the game locks the tyres (F2 career gives the tyres per round and session). */
  dryCompoundLocked: boolean;
  /** Shown under the tyre selector. */
  note?: string;
  /** Reason shown when Auto runs with a locked dry compound. */
  lockedDryNote?: string;
}

// F2 runs hard, medium, soft, super soft and wet tyres across the season (the
// game's F2 compounds start with "f2", for example "f2SuperSoft"). No
// intermediate. Pirelli picks two dry compounds for each round, so not every
// round has a hard, but F2 does have hard tyres.
const F2_COMPOUNDS: TyreCompound[] = ["supersoft", "soft", "medium", "hard", "wet"];
const F1_COMPOUNDS: TyreCompound[] = ["soft", "medium", "hard", "intermediate", "wet"];

/**
 * Tyre rules for a car class. An unknown or missing class gets the full F1
 * set so a request is not blocked by missing data.
 */
export function getTyreChoiceRule(params: {
  carClassCode?: string | null;
  category?: string | null;
}): TyreChoiceRule {
  const code = (params.carClassCode ?? "").toUpperCase();
  const category = (params.category ?? "").toUpperCase();
  if (code.startsWith("F2") || category === "F2" || category.startsWith("F2")) {
    return {
      compounds: F2_COMPOUNDS,
      dryCompoundLocked: true,
      note:
        "F2 has hard, medium, soft, super soft and wet tyres, with no intermediate. The dry compounds change by round, so the hard tyre only appears at some rounds. F2 career locks the tyres to the set your game gives you for the round and session. " +
        "Pick the compound your game gives you, or leave Auto so the setup is not tuned for one tyre.",
      lockedDryNote:
        "F2 career locks the tyres to the set your game gives you, so the setup is not tuned for a softer or harder dry tyre. " +
        "Pick the compound your game gives you to tune for it.",
    };
  }
  return {
    compounds: F1_COMPOUNDS,
    dryCompoundLocked: false,
  };
}

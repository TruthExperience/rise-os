// src/lib/pitboss/tyre-choice.ts
//
// Which tyre compounds a car class can actually run, and the shared compound
// names. Kept in its own small module so the setup generator page (client)
// and the setup engine (server) read the same rules.
//
// F2 rules differ from F1: F2 runs one dry compound per round (the game locks
// it for the weekend) and has a wet tyre but no intermediate. So the
// generator does not offer an intermediate on F2, and on Auto it does not
// tune the setup for a guessed dry compound until the driver picks the
// compound their game gives them. F1 offers every compound; in career mode
// the game can still lock a compound in some sessions, so the page shows a
// note asking the driver to pick the one their game gives them.

export type TyreCompound = "soft" | "medium" | "hard" | "intermediate" | "wet";
export type TyreChoiceInput = "auto" | TyreCompound;

export const TYRE_CHOICE_LABELS: Record<TyreCompound, string> = {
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
  /** True when the game locks the dry compound (F2 uses one dry tyre per round). */
  dryCompoundLocked: boolean;
  /** Shown under the tyre selector. */
  note?: string;
  /** Reason shown when Auto runs with a locked dry compound. */
  lockedDryNote?: string;
}

const F2_COMPOUNDS: TyreCompound[] = ["soft", "medium", "hard", "wet"];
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
        "F2 locks you to one dry compound per round and has no intermediate tyre. " +
        "Pick the compound your game gives you, or leave Auto so the setup is not tuned for one tyre.",
      lockedDryNote:
        "F2 locks the dry compound to the round, so the setup is not tuned for a softer or harder tyre. " +
        "Pick the compound your game gives you to tune for it.",
    };
  }
  return {
    compounds: F1_COMPOUNDS,
    dryCompoundLocked: false,
  };
}

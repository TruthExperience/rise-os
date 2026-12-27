// src/lib/dynasty/season-schedule.ts
//
// Pure parser for /season-schedule: one line per game, with a week number.
//
//   Week 1: Alabama vs Georgia        (first team is home)
//   Week 2: Georgia @ Ohio State      (team before @ is away)
//   Week 3: Oregon at Michigan        (same as @)
//   4, LSU, Florida                   (comma form: home, away)
//
// Blank lines and lines starting with # or // are ignored. No database or
// Discord imports, so the unit tests run it with plain Node.

export interface SeasonScheduleEntry {
  /** 1-based line number in the pasted text, for error messages. */
  line: number;
  week: number;
  home: string;
  away: string;
}

export interface SeasonScheduleProblem {
  line: number;
  text: string;
  error: string;
}

export function parseSeasonSchedule(text: string): {
  entries: SeasonScheduleEntry[];
  problems: SeasonScheduleProblem[];
} {
  const entries: SeasonScheduleEntry[] = [];
  const problems: SeasonScheduleProblem[] = [];
  const lines = (text ?? "").replace(/\r\n/g, "\n").split("\n");

  lines.forEach((raw, index) => {
    const lineNumber = index + 1;
    const cleaned = raw.replace(/\s+/g, " ").trim();
    if (!cleaned || cleaned.startsWith("#") || cleaned.startsWith("//")) return;

    const addProblem = (error: string) =>
      problems.push({ line: lineNumber, text: cleaned.slice(0, 80), error });

    const weekMatch = /^(?:(?:week|wk|w)\s*)?(\d{1,2})\s*(?:[:.\-\u2013\u2014,])?\s*(.+)$/i.exec(
      cleaned
    );
    if (!weekMatch) {
      addProblem("Start the line with a week number, e.g. `Week 1: Alabama vs Georgia`.");
      return;
    }
    const week = Number(weekMatch[1]);
    if (!Number.isInteger(week) || week < 0 || week > 30) {
      addProblem("Week must be a whole number from 0 to 30.");
      return;
    }
    const rest = weekMatch[2].trim();

    let home = "";
    let away = "";
    const awayAt = /^(.*?)\s+(?:@|at)\s+(.*)$/i.exec(rest);
    if (awayAt) {
      away = awayAt[1].trim();
      home = awayAt[2].trim();
    } else {
      const vs = /^(.*?)\s+(?:vs\.?|v\.?)\s+(.*)$/i.exec(rest);
      if (vs) {
        home = vs[1].trim();
        away = vs[2].trim();
      } else if (rest.includes(",")) {
        const parts = rest.split(",");
        if (parts.length === 2) {
          home = parts[0].trim();
          away = parts[1].trim();
        }
      }
    }

    if (!home || !away) {
      addProblem("Use `Team A vs Team B`, `Away @ Home`, or `home, away`.");
      return;
    }
    if (home.toLowerCase() === away.toLowerCase()) {
      addProblem("A team cannot play itself.");
      return;
    }
    entries.push({ line: lineNumber, week, home, away });
  });

  return { entries, problems };
}

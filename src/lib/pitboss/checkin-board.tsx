// Renders the check-in attendance card: a Race Director style header (round,
// circuit, series, WEATHER / LINEUP / REMINDERS, race start and check-in close
// with countdowns), a wide circuit hero band, then the attendance panel in two
// rows of two — Confirmed, Declined, Reserve and No Answer Yet — a totals line
// and a strip of every team with its logo.
//
// Discord embeds hold one image and cannot put a logo or a tinted panel on a
// text line, so this layout only exists as a rendered image. Column widths are
// fixed and driver rows are one line high, capped at MAX_LINES with "+N more",
// so a 37+ driver field stays readable on a phone instead of shrinking.
import { ImageResponse } from "next/og";
import type { TrackMap } from "./track-maps";

/** Logo as fetched by the card route: its own pixel size drives its width. */
export type BoardLogo = { src: string; w: number; h: number };

/** One driver line: display name, its team, and the team's logo. */
export type BoardLine = { name: string; team: string; logo?: BoardLogo | null };

/** One cell of the team strip: name, logo and how many drivers responded. */
export type BoardTeam = { name: string; logo: BoardLogo | null; count: number };

/** One timing cell: clock time, relative countdown and the dated stamp. */
export type BoardTime = { time: string; relative: string; date: string } | null;

const W = 1000;
const PAD = 24;
const INNER_W = W - PAD * 2;
const GAP = 16;
// Two attendance columns per row: wide enough for a name plus its team logo.
const PANEL_W = Math.floor((INNER_W - GAP) / 2);
// Bigger rows and type than the first draft: Discord scales the card down to
// the message width, so 16px names shrank to a few pixels on a phone.
const LINE_H = 34;
// Cap per column: 10 rows keeps the whole card near 1,400px on a full field.
const MAX_LINES = 10;
const LOGO_H = 26;
const LOGO_MAX_W = 76;
const LINE_LOGO_H = 18;
const LINE_LOGO_W = 40;
const LOGO_GAP = 8;
const TEAM_CELL_W = Math.floor(INNER_W / 4);
const TEAM_CELL_H = 50;
const PANEL_PAD = 16;
const ICON_ROW = 26;
const PILL_H = 30;
// Fixed header height: title block, WEATHER row and the two timing cells.
const HEADER_H = 376;

const GREEN = "#22c55e";
const RED = "#ef4444";
const BLUE = "#3b82f6";
const GREY = "#94a3b8";
const GREEN_BG = "#0f2318";
const GREEN_BORDER = "#1f7a4c";
const RED_BG = "#251417";
const RED_BORDER = "#7c2d36";
const BLUE_BG = "#101a2b";
const BLUE_BORDER = "#2f5fa8";
const GREY_BG = "#16181d";
const GREY_BORDER = "#3a3f4a";
const CARD_BG = "#101218";
const CARD_BORDER = "1px solid rgba(255,255,255,0.08)";
const MUTED = "#9aa3b2";
const LABEL = "#6f7787";
const TEXT = "#e7eaf0";
const PILL_BG = "rgba(255,255,255,0.08)";

/** Logos are drawn at LOGO_H and as wide as their aspect ratio makes them. */
function logoWidth(logo: BoardLogo | null): number {
  if (!logo) return 30;
  const w = Math.round((LOGO_H * logo.w) / logo.h);
  return Math.min(LOGO_MAX_W, Math.max(16, w));
}

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

/**
 * Coloured rounded square with a white mark. The marks are drawn as shapes:
 * the image font has no tick, cross or clock glyph, and drawing them keeps the
 * icon identical on every render.
 */
function IconBox({
  colour,
  mark,
  size = 24,
}: {
  colour: string;
  mark: "check" | "cross" | "dot" | "clock" | "lock";
  size?: number;
}) {
  const bar = Math.max(2, Math.round(size * 0.1));
  const arm = Math.round(size * 0.5);
  const clockBox = size * 0.52;
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: size,
        height: size,
        borderRadius: Math.round(size * 0.27),
        background: colour,
        flexShrink: 0,
      }}
    >
      {mark === "check" ? (
        <div
          style={{
            display: "flex",
            width: arm * 0.55,
            height: arm,
            borderRight: `${bar}px solid #ffffff`,
            borderBottom: `${bar}px solid #ffffff`,
            transform: "rotate(45deg)",
            marginTop: -arm * 0.2,
          }}
        />
      ) : mark === "cross" ? (
        <div style={{ display: "flex", position: "relative", width: arm, height: arm }}>
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: arm / 2 - bar / 2,
              left: 0,
              width: arm,
              height: bar,
              background: "#ffffff",
              borderRadius: 2,
              transform: "rotate(45deg)",
            }}
          />
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: arm / 2 - bar / 2,
              left: 0,
              width: arm,
              height: bar,
              background: "#ffffff",
              borderRadius: 2,
              transform: "rotate(-45deg)",
            }}
          />
        </div>
      ) : mark === "clock" ? (
        <div
          style={{
            display: "flex",
            position: "relative",
            width: clockBox,
            height: clockBox,
            border: `${bar}px solid #ffffff`,
            borderRadius: size,
          }}
        >
          <div
            style={{
              display: "flex",
              position: "absolute",
              left: clockBox / 2 - bar / 2,
              top: 1,
              width: bar,
              height: clockBox * 0.3,
              background: "#ffffff",
            }}
          />
          <div
            style={{
              display: "flex",
              position: "absolute",
              left: clockBox / 2,
              top: clockBox / 2 - bar / 2,
              width: clockBox * 0.3,
              height: bar,
              background: "#ffffff",
            }}
          />
        </div>
      ) : mark === "lock" ? (
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
          <div
            style={{
              display: "flex",
              width: size * 0.4,
              height: size * 0.26,
              borderTopLeftRadius: size * 0.22,
              borderTopRightRadius: size * 0.22,
              border: `${bar}px solid #ffffff`,
              borderBottom: "none",
            }}
          />
          <div
            style={{
              display: "flex",
              width: size * 0.58,
              height: size * 0.34,
              background: "#ffffff",
              borderRadius: 2,
            }}
          />
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            width: size * 0.36,
            height: size * 0.36,
            borderRadius: size,
            background: "#ffffff",
          }}
        />
      )}
    </div>
  );
}

/** One total in the summary row: icon box, then bold white label. */
function Total({
  colour,
  mark,
  text,
}: {
  colour: string;
  mark: "check" | "cross" | "dot";
  text: string;
}) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginRight: 22 }}>
      <IconBox colour={colour} mark={mark} size={22} />
      <div style={{ display: "flex", fontSize: 24, fontWeight: 700, color: "#ffffff", marginLeft: 8 }}>
        {text}
      </div>
    </div>
  );
}

/**
 * One driver line. The team's logo stands in for its name, so the line reads
 * cleanly in a narrow card; a driver with no roster seat falls back to the
 * team text so nothing is lost.
 */
function LineCell({ line, width }: { line: BoardLine; width: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", width, height: LINE_H }}>
      <div
        style={{
          display: "flex",
          fontSize: 22,
          color: TEXT,
          // Leave the logo its width plus a gap, or it hangs over the border.
          maxWidth: width - LINE_LOGO_W - LOGO_GAP - 4,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {clip(line.name, 26)}
      </div>
      {line.logo ? (
        <div style={{ display: "flex", alignItems: "center", marginLeft: "auto", flexShrink: 0 }}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={line.logo.src}
            width={LINE_LOGO_W}
            height={LINE_LOGO_H}
            style={{ objectFit: "contain" }}
          />
        </div>
      ) : (
        <div
          style={{
            display: "flex",
            fontSize: 13,
            color: MUTED,
            marginLeft: 6,
            maxWidth: 140,
            whiteSpace: "nowrap",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          {clip(line.team, 18)}
        </div>
      )}
    </div>
  );
}

/** Height one column needs for its longest list, including a "+N more" row. */
/** Height one panel needs for its list, in one or more name columns. */
function panelHeight(n: number, cols = 1): number {
  const shown = Math.min(n, MAX_LINES * cols);
  const rows = n === 0 ? 1 : Math.ceil(shown / cols);
  return (
    PANEL_PAD * 2 +
    ICON_ROW +
    18 +
    rows * LINE_H +
    4 +
    (n > shown ? 24 : 0)
  );
}

function Panel({
  title,
  subtitle,
  colour,
  mark,
  bg,
  border,
  lines,
  emptyText,
  width,
  cols = 1,
}: {
  title: string;
  subtitle: string;
  colour: string;
  mark: "check" | "cross" | "dot";
  bg: string;
  border: string;
  lines: BoardLine[];
  emptyText: string;
  width: number;
  /** Name columns: a wide panel splits its list so the card stays short. */
  cols?: number;
}) {
  const height = panelHeight(lines.length, cols);
  const colW = Math.floor((width - PANEL_PAD * 2 - (cols - 1) * GAP) / cols);
  const cellW = colW - 12;
  const shown = lines.slice(0, MAX_LINES * cols);
  const hidden = lines.length - shown.length;
  const chunks: BoardLine[][] = [];
  for (let i = 0; i < cols; i++) {
    chunks.push(shown.slice(Math.ceil(shown.length / cols) * i, Math.ceil(shown.length / cols) * (i + 1)));
  }
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width,
        height,
        background: bg,
        border: `1.5px solid ${border}`,
        borderRadius: 14,
        padding: PANEL_PAD,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", height: ICON_ROW }}>
        <IconBox colour={colour} mark={mark} />
        <div style={{ display: "flex", fontSize: 26, fontWeight: 700, marginLeft: 10, color: "#ffffff" }}>
          {title}
        </div>
        <div
          style={{
            display: "flex",
            marginLeft: "auto",
            fontSize: 15,
            color: "#cfd4dd",
            background: PILL_BG,
            borderRadius: 6,
            padding: "3px 10px",
            height: PILL_H - 6,
            alignItems: "center",
          }}
        >
          {subtitle}
        </div>
      </div>
      {lines.length === 0 ? (
        <div style={{ display: "flex", alignItems: "center", height: LINE_H, marginTop: 18, fontSize: 20, color: "#8a919c" }}>
          {emptyText}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "row", marginTop: 18 }}>
          {chunks.map((chunk, c) => (
            <div
              key={c}
              style={{
                display: "flex",
                flexDirection: "column",
                width: colW,
                // Keep the columns apart, or the first column's logo reads as
                // part of the second column's line.
                marginRight: c < cols - 1 ? GAP : 0,
              }}
            >
              {chunk.map((line, i) => (
                <LineCell key={i} line={line} width={cellW} />
              ))}
            </div>
          ))}
        </div>
      )}
      {hidden > 0 ? (
        <div style={{ display: "flex", alignItems: "center", height: 24, fontSize: 18, color: MUTED }}>
          {`+${hidden} more`}
        </div>
      ) : null}
    </div>
  );
}

function InfoTile({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        justifyContent: "center",
        width: Math.floor(INNER_W / 3),
        height: 60,
        paddingLeft: 16,
        borderLeft: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div style={{ display: "flex", fontSize: 13, color: LABEL, letterSpacing: 1.5 }}>{label}</div>
      <div
        style={{
          display: "flex",
          fontSize: 23,
          fontWeight: 700,
          marginTop: 5,
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {clip(value, 26)}
      </div>
    </div>
  );
}

/** RACE STARTS / CHECK-IN CLOSES: clock time, countdown, then date + zone. */
function TimeTile({
  label,
  value,
  colour,
  mark,
}: {
  label: string;
  value: BoardTime;
  colour: string;
  mark: "clock" | "lock";
}) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        width: Math.floor(INNER_W / 2),
        height: 90,
        paddingLeft: 16,
        borderLeft: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <IconBox colour={colour} mark={mark} size={30} />
      <div style={{ display: "flex", flexDirection: "column", marginLeft: 12 }}>
        <div style={{ display: "flex", fontSize: 13, color: LABEL, letterSpacing: 1.5 }}>{label}</div>
        <div style={{ display: "flex", alignItems: "baseline", marginTop: 4 }}>
          <div style={{ display: "flex", fontSize: 27, fontWeight: 800 }}>{value?.time ?? "TBC"}</div>
          {value?.relative ? (
            <div style={{ display: "flex", fontSize: 16, color: MUTED, marginLeft: 10 }}>{value.relative}</div>
          ) : null}
        </div>
        <div style={{ display: "flex", fontSize: 15, color: LABEL, marginTop: 3 }}>
          {value?.date ?? "Date TBC"}
        </div>
      </div>
    </div>
  );
}

export function renderCheckinBoard(args: {
  /** League logo shown faintly behind the board. */
  logo?: string | null;
  /** e.g. "W11 Racing Series 2026" — the series line under the round. */
  seriesName: string;
  division: string | null;
  /** e.g. "🏁 Round 10 · Brazil". */
  roundTitle: string;
  circuit: string | null;
  country: string | null;
  flag: string | null;
  trackMap: TrackMap | null;
  weather: string;
  lineup: string;
  reminders: string;
  raceStart: BoardTime;
  checkinCloses: BoardTime;
  confirmed: BoardLine[];
  declined: BoardLine[];
  reserve: BoardLine[];
  /** Everyone on the roster with no response yet — kept from our own card. */
  noAnswer: BoardLine[];
  /** Every team in the division, A-Z, with the number who responded. */
  teams: BoardTeam[];
}): ImageResponse {
  const {
    logo,
    seriesName,
    division,
    roundTitle,
    circuit,
    country,
    flag,
    trackMap,
    weather,
    lineup,
    reminders,
    raceStart,
    checkinCloses,
    confirmed,
    declined,
    reserve,
    noAnswer,
    teams,
  } = args;

  const thinW = Math.floor((INNER_W - GAP * 2) / 3);
  const row1H = Math.max(
    panelHeight(confirmed.length),
    panelHeight(declined.length),
    panelHeight(reserve.length)
  );
  const row2H = panelHeight(noAnswer.length, 2);
  const teamRows = Math.max(1, Math.ceil(teams.length / 4));
  const teamsH = teams.length ? 16 + 14 + 8 + teamRows * TEAM_CELL_H : 0;
  const height = PAD + HEADER_H + 22 + 38 + 10 + row1H + GAP + row2H + 18 + 34 + teamsH + PAD;

  const headMapScale = trackMap ? Math.min(150 / trackMap.width, 104 / trackMap.height) : 0;

  return new ImageResponse(
    (
      <div
        style={{
          width: W,
          height,
          display: "flex",
          flexDirection: "column",
          background: "#07070b",
          color: "#ffffff",
          padding: PAD,
          position: "relative",
          overflow: "hidden",
        }}
      >
        {logo ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={logo}
            width={760}
            height={760}
            style={{
              position: "absolute",
              left: Math.round((W - 760) / 2),
              top: Math.round((height - 760) / 2),
              opacity: 0.07,
              objectFit: "contain",
            }}
          />
        ) : null}
        {/* ── Header: round, circuit, series, info row, timing row ─────── */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            height: HEADER_H,
            background: CARD_BG,
            border: CARD_BORDER,
            borderRadius: 16,
            padding: 22,
          }}
        >
          <div style={{ display: "flex", flexDirection: "row", width: "100%", height: 120 }}>
            <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, paddingRight: 16 }}>
              <div
                style={{
                  display: "flex",
                  fontSize: 36,
                  fontWeight: 800,
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                }}
              >
                {clip(roundTitle, 44)}
              </div>
              <div style={{ display: "flex", alignItems: "center", marginTop: 12 }}>
                {flag ? <div style={{ display: "flex", fontSize: 22, marginRight: 10 }}>{flag}</div> : null}
                <div
                  style={{
                    display: "flex",
                    fontSize: 19,
                    fontWeight: 700,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                  }}
                >
                  {clip(circuit ?? "Circuit TBC", 40)}
                </div>
              </div>
              <div style={{ display: "flex", fontSize: 15, color: MUTED, marginTop: 6 }}>
                {clip(country ?? "Location TBC", 40)}
              </div>
              <div style={{ display: "flex", fontSize: 14, color: LABEL, marginTop: 8 }}>
                {clip(`${seriesName} · Division ${division ?? "—"}`, 70)}
              </div>
            </div>
            {trackMap ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 168,
                  height: 120,
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: 12,
                }}
              >
                <svg
                  width={Math.round(trackMap.width * headMapScale)}
                  height={Math.round(trackMap.height * headMapScale)}
                  viewBox={`-3 -3 ${trackMap.width + 6} ${trackMap.height + 6}`}
                  fill="none"
                >
                  <path
                    d={trackMap.path}
                    stroke="#e6e8ee"
                    strokeWidth={2.6}
                    strokeLinejoin="round"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            ) : null}
          </div>

          <div style={{ display: "flex", height: 1, background: "rgba(255,255,255,0.08)", margin: "14px 0 0" }} />

          <div style={{ display: "flex", flexDirection: "row", alignItems: "center", height: 60, marginTop: 0 }}>
            <InfoTile label="WEATHER" value={weather} />
            <InfoTile label="LINEUP" value={lineup} />
            <InfoTile label="REMINDERS" value={reminders} />
          </div>

          <div style={{ display: "flex", height: 1, background: "rgba(255,255,255,0.08)", margin: "14px 0 0" }} />

          <div style={{ display: "flex", flexDirection: "row", alignItems: "center", height: 90, marginTop: 14 }}>
            <TimeTile label="RACE STARTS" value={raceStart} colour={BLUE} mark="clock" />
            <TimeTile label="CHECK-IN CLOSES" value={checkinCloses} colour={GREEN} mark="lock" />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 38,
            marginTop: 22,
            fontSize: 30,
            fontWeight: 800,
          }}
        >
          Attendance
        </div>

        {/* ── Attendance: the three replies side by side, then no answer ── */}
        <div style={{ display: "flex", flexDirection: "row", alignItems: "flex-start", marginTop: 10 }}>
          <Panel
            title="Confirmed"
            subtitle={`${confirmed.length}`}
            colour={GREEN}
            mark="check"
            bg={GREEN_BG}
            border={GREEN_BORDER}
            lines={confirmed}
            emptyText="Nobody yet"
            width={thinW}
          />
          <div style={{ display: "flex", width: GAP }} />
          <Panel
            title="Declined"
            subtitle={`${declined.length}`}
            colour={RED}
            mark="cross"
            bg={RED_BG}
            border={RED_BORDER}
            lines={declined}
            emptyText="Nobody yet"
            width={thinW}
          />
          <div style={{ display: "flex", width: GAP }} />
          <Panel
            title="Reserve"
            subtitle={`${reserve.length}`}
            colour={BLUE}
            mark="dot"
            bg={BLUE_BG}
            border={BLUE_BORDER}
            lines={reserve}
            emptyText="No reserves"
            width={thinW}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "row", alignItems: "flex-start", marginTop: GAP }}>
          <Panel
            title="No Answer Yet"
            subtitle={`${noAnswer.length} still to respond`}
            colour={GREY}
            mark="dot"
            bg={GREY_BG}
            border={GREY_BORDER}
            lines={noAnswer}
            emptyText="All responded"
            width={INNER_W}
            cols={2}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", marginTop: 18, height: 34 }}>
          <Total colour={GREEN} mark="check" text={`Confirmed: ${confirmed.length}`} />
          <Total colour={RED} mark="cross" text={`Declined: ${declined.length}`} />
          <Total colour={BLUE} mark="dot" text={`Reserve: ${reserve.length}`} />
          <Total colour={GREY} mark="dot" text={`No Answer: ${noAnswer.length}`} />
        </div>

        {teams.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", marginTop: 16 }}>
            <div style={{ display: "flex", fontSize: 15, color: LABEL, letterSpacing: 1.5 }}>TEAMS</div>
            <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", marginTop: 8 }}>
              {teams.map((team, i) => (
                <div
                  key={i}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    width: TEAM_CELL_W,
                    height: TEAM_CELL_H,
                    paddingRight: 10,
                  }}
                >
                  {team.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={team.logo.src}
                      width={logoWidth(team.logo)}
                      height={LOGO_H}
                      style={{ objectFit: "contain", flexShrink: 0 }}
                    />
                  ) : (
                    // No logo on file: show the team name so the strip still
                    // says which team the count belongs to.
                    <div
                      style={{
                        display: "flex",
                        width: 108,
                        height: LOGO_H,
                        flexShrink: 0,
                        alignItems: "center",
                        fontSize: 13,
                        color: MUTED,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                      }}
                    >
                      {clip(team.name, 16)}
                    </div>
                  )}
                  <div
                    style={{
                      display: "flex",
                      fontSize: 17,
                      fontWeight: 700,
                      color: MUTED,
                      marginLeft: LOGO_GAP,
                      flexShrink: 0,
                    }}
                  >
                    {`${team.count}`}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    ),
    { width: W, height, headers: { "Cache-Control": "public, max-age=60" } }
  );
}

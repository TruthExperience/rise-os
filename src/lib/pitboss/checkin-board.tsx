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
const LINE_H = 32;
// Cap per column: 10 rows keeps the whole card near 1,600px on a full field.
const MAX_LINES = 10;
const LOGO_H = 24;
const LOGO_MAX_W = 88;
const LINE_LOGO_H = 18;
const LINE_LOGO_W = 40;
const LOGO_GAP = 8;
const TEAM_CELL_W = Math.floor(INNER_W / 4);
const TEAM_CELL_H = 44;
const PANEL_PAD = 16;
const ICON_ROW = 24;
const PILL_H = 28;
// Fixed header height: title block, WEATHER row and the two timing cells.
const HEADER_H = 372;
const HERO_H = 170;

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
    <div style={{ display: "flex", alignItems: "center", marginRight: 18 }}>
      <IconBox colour={colour} mark={mark} size={20} />
      <div style={{ display: "flex", fontSize: 21, fontWeight: 700, color: "#ffffff", marginLeft: 7 }}>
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
    <div style={{ display: "flex", alignItems: "center", width, height: LINE_H, paddingRight: 4 }}>
      <div
        style={{
          display: "flex",
          fontSize: 21,
          color: TEXT,
          maxWidth: width - LINE_LOGO_W - 6,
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
            fontSize: 11,
            color: MUTED,
            marginLeft: 6,
            maxWidth: 110,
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
function panelHeight(n: number): number {
  return (
    PANEL_PAD * 2 +
    ICON_ROW +
    8 +
    PILL_H +
    10 +
    Math.max(1, Math.min(n, MAX_LINES)) * LINE_H +
    6 +
    (n > MAX_LINES ? 22 : 0)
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
  height,
}: {
  title: string;
  subtitle: string;
  colour: string;
  mark: "check" | "cross" | "dot";
  bg: string;
  border: string;
  lines: BoardLine[];
  emptyText: string;
  height: number;
}) {
  const cellW = PANEL_W - PANEL_PAD * 2;
  const shown = lines.slice(0, MAX_LINES);
  const hidden = lines.length - shown.length;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: PANEL_W,
        height,
        background: bg,
        border: `1.5px solid ${border}`,
        borderRadius: 14,
        padding: PANEL_PAD,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", height: ICON_ROW }}>
        <IconBox colour={colour} mark={mark} />
        <div style={{ display: "flex", fontSize: 23, fontWeight: 700, marginLeft: 10, color: "#ffffff" }}>
          {title}
        </div>
        <div
          style={{
            display: "flex",
            marginLeft: "auto",
            fontSize: 14,
            color: "#cfd4dd",
            background: PILL_BG,
            borderRadius: 6,
            padding: "3px 9px",
            height: PILL_H - 6,
            alignItems: "center",
          }}
        >
          {subtitle}
        </div>
      </div>
      {lines.length === 0 ? (
        <div style={{ display: "flex", alignItems: "center", height: LINE_H, marginTop: 10 + 8, fontSize: 18, color: "#8a919c" }}>
          {emptyText}
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", marginTop: 10 + 8 }}>
          {shown.map((line, i) => (
            <LineCell key={i} line={line} width={cellW} />
          ))}
          {hidden > 0 ? (
            <div style={{ display: "flex", alignItems: "center", height: 24, fontSize: 16, color: MUTED }}>
              {`+${hidden} more`}
            </div>
          ) : null}
        </div>
      )}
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

  const row1H = Math.max(panelHeight(confirmed.length), panelHeight(declined.length));
  const row2H = Math.max(panelHeight(reserve.length), panelHeight(noAnswer.length));
  const teamRows = Math.max(1, Math.ceil(teams.length / 4));
  const teamsH = teams.length ? 16 + 14 + 8 + teamRows * TEAM_CELL_H : 0;
  const height =
    PAD + HEADER_H + 16 + HERO_H + 20 + 34 + 10 + row1H + GAP + row2H + 16 + 30 + teamsH + PAD;

  const headMapScale = trackMap ? Math.min(150 / trackMap.width, 104 / trackMap.height) : 0;
  const heroMapScale = trackMap
    ? Math.min(360 / trackMap.width, (HERO_H - 34) / trackMap.height)
    : 0;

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
        }}
      >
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
                  fontSize: 30,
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

        {/* ── Hero band: the circuit, big, with the event on the left ───── */}
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            width: INNER_W,
            height: HERO_H,
            marginTop: 16,
            borderRadius: 16,
            border: CARD_BORDER,
            background: "linear-gradient(115deg, #17202f 0%, #0b0e14 72%)",
            padding: "0 24px",
            overflow: "hidden",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", flexGrow: 1 }}>
            <div style={{ display: "flex", fontSize: 12, color: LABEL, letterSpacing: 2 }}>
              RACE WEEKEND
            </div>
            <div style={{ display: "flex", alignItems: "center", marginTop: 8 }}>
              {flag ? <div style={{ display: "flex", fontSize: 26, marginRight: 12 }}>{flag}</div> : null}
              <div style={{ display: "flex", fontSize: 34, fontWeight: 800 }}>
                {clip(country ?? circuit ?? "Circuit TBC", 28)}
              </div>
            </div>
            <div style={{ display: "flex", fontSize: 15, color: MUTED, marginTop: 8 }}>
              {clip(seriesName, 60)}
            </div>
          </div>
          {trackMap ? (
            <svg
              width={Math.round(trackMap.width * heroMapScale)}
              height={Math.round(trackMap.height * heroMapScale)}
              viewBox={`-3 -3 ${trackMap.width + 6} ${trackMap.height + 6}`}
              fill="none"
            >
              <path
                d={trackMap.path}
                stroke="rgba(255,255,255,0.32)"
                strokeWidth={4}
                strokeLinejoin="round"
                strokeLinecap="round"
              />
            </svg>
          ) : null}
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 34,
            marginTop: 20,
            fontSize: 26,
            fontWeight: 800,
          }}
        >
          Attendance
        </div>

        {/* ── Attendance: Confirmed / Declined, then Reserve / No Answer ── */}
        <div style={{ display: "flex", flexDirection: "row", marginTop: 10 }}>
          <Panel
            title="Confirmed"
            subtitle={`${confirmed.length} responded`}
            colour={GREEN}
            mark="check"
            bg={GREEN_BG}
            border={GREEN_BORDER}
            lines={confirmed}
            emptyText="Nobody yet"
            height={panelHeight(confirmed.length)}
          />
          <div style={{ display: "flex", width: GAP }} />
          <Panel
            title="Declined"
            subtitle={`${declined.length} responded`}
            colour={RED}
            mark="cross"
            bg={RED_BG}
            border={RED_BORDER}
            lines={declined}
            emptyText="Nobody yet"
            height={panelHeight(declined.length)}
          />
        </div>

        <div style={{ display: "flex", flexDirection: "row", marginTop: GAP }}>
          <Panel
            title="Reserve"
            subtitle={`${reserve.length} responded`}
            colour={BLUE}
            mark="dot"
            bg={BLUE_BG}
            border={BLUE_BORDER}
            lines={reserve}
            emptyText="No reserves"
            height={panelHeight(reserve.length)}
          />
          <div style={{ display: "flex", width: GAP }} />
          <Panel
            title="No Answer Yet"
            subtitle={`${noAnswer.length} still to respond`}
            colour={GREY}
            mark="dot"
            bg={GREY_BG}
            border={GREY_BORDER}
            lines={noAnswer}
            emptyText="All responded"
            height={panelHeight(noAnswer.length)}
          />
        </div>

        <div style={{ display: "flex", alignItems: "center", marginTop: 16, height: 30 }}>
          <Total colour={GREEN} mark="check" text={`Confirmed: ${confirmed.length}`} />
          <Total colour={RED} mark="cross" text={`Declined: ${declined.length}`} />
          <Total colour={BLUE} mark="dot" text={`Reserve: ${reserve.length}`} />
          <Total colour={GREY} mark="dot" text={`No Answer: ${noAnswer.length}`} />
        </div>

        {teams.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", marginTop: 16 }}>
            <div style={{ display: "flex", fontSize: 14, color: LABEL, letterSpacing: 1.5 }}>TEAMS</div>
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
                        fontSize: 11,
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
                      fontSize: 13,
                      color: MUTED,
                      marginLeft: LOGO_GAP,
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

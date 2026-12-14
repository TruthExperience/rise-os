// Renders the check-in card image: a round card at the top (with the circuit
// map and the event times), then three attendance cards - checked in, not
// racing, and every driver on the roster who has not answered yet - and a strip
// of every team with its logo. Discord embeds hold one image and no per-field
// icons, so a panel style like Race Director's tinted boxes can only exist in a
// rendered board like this.
import { ImageResponse } from "next/og";
import type { TrackMap } from "./track-maps";

/** Logo as fetched by the card route: its own pixel size drives its width. */
export type BoardLogo = { src: string; w: number; h: number };

/** One driver line: display name, its team, and the team's logo. */
export type BoardLine = { name: string; team: string; logo?: BoardLogo | null };

/** One cell of the team strip: name, logo and how many drivers responded. */
export type BoardTeam = { name: string; logo: BoardLogo | null; count: number };

const W = 1000;
const PAD = 28;
const INNER_W = W - PAD * 2;
const CARD_GAP = 16;
// Three equal attendance cards, as on the Race Director card.
const CARD_W = Math.floor((INNER_W - CARD_GAP * 2) / 3);
const LINE_H = 26;
const LOGO_H = 24;
const LOGO_MAX_W = 88;
const LINE_LOGO_H = 18;
const LINE_LOGO_W = 40;
const LOGO_GAP = 8;
const TEAM_CELL_W = Math.floor(INNER_W / 4);
const TEAM_CELL_H = 44;
const PANEL_PAD = 16;
const ICON_ROW = 24;
const PILL_ROW = 44;

// Race Director style: the whole box is tinted in the panel's colour, with a
// matching border.
const GREEN = "#22c55e";
const RED = "#ef4444";
const AMBER = "#f0a83c";
const GREEN_BG = "#0f2318";
const GREEN_BORDER = "#1f7a4c";
const RED_BG = "#251417";
const RED_BORDER = "#7c2d36";
const AMBER_BG = "#231b0f";
const AMBER_BORDER = "#8a6322";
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
 * the image font has no tick or cross glyph, and drawing them keeps the icon
 * identical on every render.
 */
function IconBox({
  colour,
  mark,
  size = 24,
}: {
  colour: string;
  mark: "check" | "cross" | "dot";
  size?: number;
}) {
  const bar = Math.max(2, Math.round(size * 0.1));
  const arm = Math.round(size * 0.5);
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
    <div style={{ display: "flex", alignItems: "center", marginRight: 20 }}>
      <IconBox colour={colour} mark={mark} size={22} />
      <div style={{ display: "flex", fontSize: 19, fontWeight: 700, color: "#ffffff", marginLeft: 8 }}>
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
          fontSize: 16,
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
            maxWidth: 74,
            whiteSpace: "nowrap",
            overflow: "hidden",
            flexShrink: 0,
          }}
        >
          {clip(line.team, 12)}
        </div>
      )}
    </div>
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
  const cellW = CARD_W - PANEL_PAD * 2;
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: CARD_W,
        height,
        background: bg,
        border: `1.5px solid ${border}`,
        borderRadius: 14,
        padding: PANEL_PAD,
      }}
    >
      <div style={{ display: "flex", alignItems: "center", height: ICON_ROW }}>
        <IconBox colour={colour} mark={mark} />
        <div style={{ display: "flex", fontSize: 21, fontWeight: 700, marginLeft: 10, color: "#ffffff" }}>
          {title}
        </div>
      </div>
      <div style={{ display: "flex", marginTop: 10 }}>
        <div
          style={{
            display: "flex",
            fontSize: 13,
            color: "#cfd4dd",
            background: PILL_BG,
            borderRadius: 6,
            padding: "3px 9px",
          }}
        >
          {subtitle}
        </div>
      </div>
      {lines.length === 0 ? (
        <div style={{ display: "flex", fontSize: 15, color: "#7a8272", marginTop: 10 }}>{emptyText}</div>
      ) : (
        <div style={{ display: "flex", flexDirection: "row", flexWrap: "wrap", marginTop: 10 }}>
          {lines.map((line, i) => (
            <LineCell key={i} line={line} width={cellW} />
          ))}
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
        width: Math.floor(INNER_W / 3),
        paddingLeft: 16,
        borderLeft: "1px solid rgba(255,255,255,0.07)",
      }}
    >
      <div style={{ display: "flex", fontSize: 11, color: LABEL, letterSpacing: 1.5 }}>{label}</div>
      <div style={{ display: "flex", fontSize: 21, fontWeight: 700, marginTop: 4 }}>{value}</div>
    </div>
  );
}

export function renderCheckinBoard(args: {
  leagueName: string;
  division: string | null;
  roundLine: string | null;
  circuit: string | null;
  country: string | null;
  flag: string | null;
  trackMap: TrackMap | null;
  weather: string | null;
  raceStart: string | null;
  checkinCloses: string | null;
  checkedIn: BoardLine[];
  notRacing: BoardLine[];
  /**
   * Everyone on the division's roster who has no response yet, with their
   * team, so a fresh card lists every driver from the start. Null hides the
   * card (the roster could not be read).
   */
  notAnswered?: BoardLine[] | null;
  /** Tentative / healer / damage responses, counted but not listed. */
  otherCount: number;
  /** Every team in the division, A-Z, with the number who responded. */
  teams: BoardTeam[];
}): ImageResponse {
  const {
    leagueName,
    division,
    roundLine,
    circuit,
    country,
    flag,
    trackMap,
    weather,
    raceStart,
    checkinCloses,
    checkedIn,
    notRacing,
    notAnswered = null,
    otherCount,
    teams,
  } = args;

  // Each card is as tall as its own list: the three sit side by side at the
  // top, so a full roster makes the "no answer" card taller without stretching
  // the two quiet ones to match.
  const panelHeight = (n: number) =>
    PANEL_PAD * 2 + ICON_ROW + PILL_ROW + Math.max(1, n) * LINE_H + 4;
  const panelH = Math.max(
    panelHeight(checkedIn.length),
    panelHeight(notRacing.length),
    notAnswered ? panelHeight(notAnswered.length) : 0
  );
  const teamRows = Math.max(1, Math.ceil(teams.length / 4));
  const headerH = 249;
  const height =
    PAD +
    headerH +
    18 +
    34 +
    10 +
    panelH +
    14 +
    28 +
    16 +
    12 +
    8 +
    (teams.length ? teamRows * TEAM_CELL_H : 0) +
    PAD;

  const mapScale = trackMap ? Math.min(150 / trackMap.width, 118 / trackMap.height) : 0;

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
        {/* Round card: name, circuit, map, then the event times. */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            height: headerH,
            background: CARD_BG,
            border: CARD_BORDER,
            borderRadius: 16,
            padding: 20,
          }}
        >
          <div style={{ display: "flex", flexDirection: "row", width: "100%", height: 132 }}>
            <div style={{ display: "flex", flexDirection: "column", flexGrow: 1, paddingRight: 16 }}>
              <div style={{ display: "flex", fontSize: 34, fontWeight: 800 }}>
                {roundLine ?? leagueName}
              </div>
              <div style={{ display: "flex", alignItems: "center", marginTop: 10 }}>
                {flag ? <div style={{ display: "flex", fontSize: 24, marginRight: 10 }}>{flag}</div> : null}
                <div style={{ display: "flex", fontSize: 21, fontWeight: 700 }}>
                  {circuit ?? "Circuit TBC"}
                </div>
              </div>
              <div style={{ display: "flex", fontSize: 17, color: MUTED, marginTop: 6 }}>
                {country ?? ""}
              </div>
              <div style={{ display: "flex", fontSize: 16, color: MUTED, marginTop: 8 }}>
                {`${leagueName} · Division ${division ?? "—"}`}
              </div>
            </div>
            {trackMap ? (
              <div
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 174,
                  height: 132,
                  background: "rgba(255,255,255,0.03)",
                  borderRadius: 12,
                }}
              >
                <svg
                  width={Math.round(trackMap.width * mapScale)}
                  height={Math.round(trackMap.height * mapScale)}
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

          <div style={{ display: "flex", height: 1, background: "rgba(255,255,255,0.08)", margin: "14px 0" }} />

          <div style={{ display: "flex", flexDirection: "row", alignItems: "center" }}>
            <InfoTile label="WEATHER" value={weather ?? "TBC"} />
            <InfoTile label="RACE STARTS" value={raceStart ?? "TBC"} />
            <InfoTile label="CHECK-IN CLOSES" value={checkinCloses ?? "TBC"} />
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 34,
            marginTop: 18,
            fontSize: 28,
            fontWeight: 800,
          }}
        >
          Attendance
        </div>

        <div style={{ display: "flex", flexDirection: "row", alignItems: "flex-start", marginTop: 10 }}>
          <Panel
            title="Checked In"
            subtitle={`${checkedIn.length} responded`}
            colour={GREEN}
            mark="check"
            bg={GREEN_BG}
            border={GREEN_BORDER}
            lines={checkedIn}
            emptyText="Nobody yet"
            height={panelHeight(checkedIn.length)}
          />
          <div style={{ display: "flex", width: CARD_GAP }} />
          <Panel
            title="Not Racing"
            subtitle={`${notRacing.length} responded`}
            colour={RED}
            mark="cross"
            bg={RED_BG}
            border={RED_BORDER}
            lines={notRacing}
            emptyText="Nobody yet"
            height={panelHeight(notRacing.length)}
          />
          <div style={{ display: "flex", width: CARD_GAP }} />
          {notAnswered ? (
            <Panel
              title="No Answer Yet"
              subtitle={`${notAnswered.length} still to respond`}
              colour={AMBER}
              mark="dot"
              bg={AMBER_BG}
              border={AMBER_BORDER}
              lines={notAnswered}
              emptyText="All responded"
              height={panelHeight(notAnswered.length)}
            />
          ) : (
            <div style={{ display: "flex", width: CARD_W }} />
          )}
        </div>

        <div style={{ display: "flex", alignItems: "center", marginTop: 14, height: 28 }}>
          <Total colour={GREEN} mark="check" text={`Total Checked In: ${checkedIn.length}`} />
          <Total colour={RED} mark="cross" text={`Total Not Racing: ${notRacing.length}`} />
          {notAnswered ? <Total colour={AMBER} mark="dot" text={`No Answer Yet: ${notAnswered.length}`} /> : null}
          {otherCount > 0 ? (
            <div style={{ display: "flex", fontSize: 17, color: MUTED, marginLeft: 4 }}>
              {`${otherCount} tentative / other`}
            </div>
          ) : null}
        </div>

        {teams.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", marginTop: 16 }}>
            <div style={{ display: "flex", fontSize: 12, color: LABEL, letterSpacing: 1.5 }}>TEAMS</div>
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
                    <div style={{ display: "flex", width: 30, height: LOGO_H, flexShrink: 0 }} />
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

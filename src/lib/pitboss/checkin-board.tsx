// Renders the check-in card image: a race header, the event times, the
// attendance panels (checked in / not racing, then everyone on the roster who
// has not answered yet) and a strip of every team with its logo. Discord embeds
// hold one image and no per-field icons, so a panel style like Race Director's
// tinted boxes can only exist in a rendered board like this. The third panel is
// why a card posted before anyone answers still names every driver.
import { ImageResponse } from "next/og";

/** Logo as fetched by the card route: its own pixel size drives its width. */
export type BoardLogo = { src: string; w: number; h: number };

/** One driver line: display name and team. */
export type BoardLine = { name: string; team: string };

/** One cell of the team strip: name, logo and how many drivers responded. */
export type BoardTeam = { name: string; logo: BoardLogo | null; count: number };

const W = 1000;
const PAD = 28;
const PANEL_GAP = 16;
const PANEL_W = Math.floor((W - PAD * 2 - PANEL_GAP) / 2);
const LINE_H = 26;
const LOGO_H = 24;
const LOGO_MAX_W = 88;
const LOGO_GAP = 8;
const TEAM_CELL_W = Math.floor((W - PAD * 2) / 4);
const TEAM_CELL_H = 46;
// The "no answer yet" panel runs the full width in three columns, so a whole
// division's roster fits without making the card very tall.
const FULL_W = W - PAD * 2;
const THIRD_GAP = 12;
const THIRD_CELL_W = Math.floor((FULL_W - 32 - THIRD_GAP * 2) / 3);
const THIRD_COLUMNS = 3;
// Panel chrome: 16px padding top and bottom, the icon + title row, and the
// "N responded" pill with its breathing room.
const PANEL_PAD = 16;
const ICON_ROW = 24;
const PILL_ROW = 44;

// Race Director style: the whole box is tinted in the panel's colour, with a
// matching border, instead of a plain dark box with a coloured top edge.
const GREEN = "#22c55e";
const RED = "#ef4444";
const AMBER = "#f0a83c";
const GREEN_BG = "#0f2318";
const GREEN_BORDER = "#1f7a4c";
const RED_BG = "#251417";
const RED_BORDER = "#7c2d36";
const AMBER_BG = "#231b0f";
const AMBER_BORDER = "#8a6322";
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
function IconBox({ colour, mark }: { colour: string; mark: "check" | "cross" | "dot" }) {
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        width: 24,
        height: 24,
        borderRadius: 6,
        background: colour,
        flexShrink: 0,
      }}
    >
      {mark === "check" ? (
        <div
          style={{
            display: "flex",
            width: 6,
            height: 11,
            borderRight: "2.5px solid #ffffff",
            borderBottom: "2.5px solid #ffffff",
            transform: "rotate(45deg)",
            marginTop: -3,
          }}
        />
      ) : mark === "cross" ? (
        <div style={{ display: "flex", position: "relative", width: 12, height: 12 }}>
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: 5,
              left: 0,
              width: 12,
              height: 2.5,
              background: "#ffffff",
              borderRadius: 2,
              transform: "rotate(45deg)",
            }}
          />
          <div
            style={{
              display: "flex",
              position: "absolute",
              top: 5,
              left: 0,
              width: 12,
              height: 2.5,
              background: "#ffffff",
              borderRadius: 2,
              transform: "rotate(-45deg)",
            }}
          />
        </div>
      ) : (
        <div
          style={{ display: "flex", width: 8, height: 8, borderRadius: 4, background: "#ffffff" }}
        />
      )}
    </div>
  );
}

function InfoCell({ label, value }: { label: string; value: string }) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: Math.floor((W - PAD * 2) / 3),
        paddingLeft: 18,
      }}
    >
      <div style={{ display: "flex", fontSize: 12, color: LABEL, letterSpacing: 1.5 }}>{label}</div>
      <div style={{ display: "flex", fontSize: 22, fontWeight: 700, marginTop: 4 }}>{value}</div>
    </div>
  );
}

/** One total in the summary row: icon box, then bold white label. */
function Total({ colour, mark, text }: { colour: string; mark: "check" | "cross" | "dot"; text: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", marginRight: 20 }}>
      <IconBox colour={colour} mark={mark} />
      <div style={{ display: "flex", fontSize: 20, fontWeight: 700, color: "#ffffff", marginLeft: 8 }}>
        {text}
      </div>
    </div>
  );
}

/** One driver line: name, then team, sized for the column it sits in. */
function LineCell({ line, width }: { line: BoardLine; width: number }) {
  return (
    <div style={{ display: "flex", alignItems: "center", width, height: LINE_H, paddingRight: 6 }}>
      <div
        style={{
          display: "flex",
          fontSize: 16,
          color: TEXT,
          maxWidth: Math.round(width * 0.56),
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {clip(line.name, 24)}
      </div>
      <div
        style={{
          display: "flex",
          fontSize: 13,
          color: MUTED,
          marginLeft: 6,
          maxWidth: Math.round(width * 0.4),
          whiteSpace: "nowrap",
          overflow: "hidden",
        }}
      >
        {clip(line.team, 18)}
      </div>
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
  width,
  columns = 1,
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
  width: number;
  columns?: number;
  emptyText: string;
  height: number;
}) {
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
            <LineCell key={i} line={line} width={columns > 1 ? THIRD_CELL_W : width - PANEL_PAD * 2} />
          ))}
        </div>
      )}
    </div>
  );
}

export function renderCheckinBoard(args: {
  leagueName: string;
  division: string | null;
  roundLine: string | null;
  weather: string | null;
  raceStart: string | null;
  checkinCloses: string | null;
  checkedIn: BoardLine[];
  notRacing: BoardLine[];
  /**
   * Everyone on the division's roster who has no response yet, with their
   * team, so a fresh card lists every driver from the start. Null hides the
   * panel (the roster could not be read).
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
    weather,
    raceStart,
    checkinCloses,
    checkedIn,
    notRacing,
    notAnswered = null,
    otherCount,
    teams,
  } = args;

  const maxLines = Math.max(checkedIn.length, notRacing.length, 1);
  const panelH = PANEL_PAD * 2 + ICON_ROW + PILL_ROW + maxLines * LINE_H + 4;
  const thirdRows = notAnswered ? Math.max(1, Math.ceil(notAnswered.length / THIRD_COLUMNS)) : 0;
  const thirdH = notAnswered ? PANEL_PAD * 2 + ICON_ROW + PILL_ROW + thirdRows * LINE_H + 4 : 0;
  const teamRows = Math.max(1, Math.ceil(teams.length / 4));
  const headerH = 84;
  const infoH = 62;
  const height =
    PAD +
    headerH +
    infoH +
    26 +
    40 +
    8 +
    panelH +
    (notAnswered ? 16 + thirdH : 0) +
    18 +
    34 +
    (teams.length ? 20 + teamRows * TEAM_CELL_H : 0) +
    PAD;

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
        <div style={{ display: "flex", flexDirection: "column", height: headerH }}>
          <div style={{ display: "flex", fontSize: 38, fontWeight: 800 }}>{roundLine ?? leagueName}</div>
          <div style={{ display: "flex", fontSize: 19, color: MUTED, marginTop: 8 }}>
            {`${leagueName} · Division ${division ?? "—"}`}
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: infoH,
            background: "#101218",
            border: "1px solid rgba(255,255,255,0.08)",
            borderRadius: 14,
          }}
        >
          <InfoCell label="WEATHER" value={weather ?? "TBC"} />
          <InfoCell label="RACE STARTS" value={raceStart ?? "TBC"} />
          <InfoCell label="CHECK-IN CLOSES" value={checkinCloses ?? "TBC"} />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            height: 40,
            marginTop: 26,
            fontSize: 30,
            fontWeight: 800,
          }}
        >
          Attendance
        </div>

        <div style={{ display: "flex", flexDirection: "row", marginTop: 8 }}>
          <Panel
            title="Checked In"
            subtitle={`${checkedIn.length} responded`}
            colour={GREEN}
            mark="check"
            bg={GREEN_BG}
            border={GREEN_BORDER}
            lines={checkedIn}
            width={PANEL_W}
            emptyText="Nobody yet"
            height={panelH}
          />
          <div style={{ display: "flex", width: PANEL_GAP }} />
          <Panel
            title="Not Racing"
            subtitle={`${notRacing.length} responded`}
            colour={RED}
            mark="cross"
            bg={RED_BG}
            border={RED_BORDER}
            lines={notRacing}
            width={PANEL_W}
            emptyText="Nobody yet"
            height={panelH}
          />
        </div>

        {notAnswered ? (
          <div style={{ display: "flex", flexDirection: "row", marginTop: 16 }}>
            <Panel
              title="No Answer Yet"
              subtitle={`${notAnswered.length} driver${notAnswered.length === 1 ? "" : "s"} still to respond`}
              colour={AMBER}
              mark="dot"
              bg={AMBER_BG}
              border={AMBER_BORDER}
              lines={notAnswered}
              width={FULL_W}
              columns={THIRD_COLUMNS}
              emptyText="Everyone on the roster has responded"
              height={thirdH}
            />
          </div>
        ) : null}

        <div style={{ display: "flex", alignItems: "center", marginTop: 18, height: 28 }}>
          <Total colour={GREEN} mark="check" text={`Total Checked In: ${checkedIn.length}`} />
          <Total colour={RED} mark="cross" text={`Total Not Racing: ${notRacing.length}`} />
          {notAnswered ? (
            <Total colour={AMBER} mark="dot" text={`No Answer Yet: ${notAnswered.length}`} />
          ) : null}
          {otherCount > 0 ? (
            <div style={{ display: "flex", fontSize: 17, color: MUTED, marginLeft: 4 }}>
              {`${otherCount} tentative / other`}
            </div>
          ) : null}
        </div>

        {teams.length > 0 ? (
          <div style={{ display: "flex", flexDirection: "column", marginTop: 20 }}>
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
                      flexDirection: "column",
                      marginLeft: LOGO_GAP,
                      overflow: "hidden",
                    }}
                  >
                    <div style={{ display: "flex", fontSize: 14, fontWeight: 700, whiteSpace: "nowrap" }}>
                      {clip(team.name, 20)}
                    </div>
                    <div style={{ display: "flex", fontSize: 12, color: MUTED, marginTop: 2 }}>
                      {`${team.count} responded`}
                    </div>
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

// Renders the check-in card image: a race header, the event times, the two
// attendance panels (checked in / not racing) and a strip of every team with
// its logo. Discord embeds hold one image and no per-field icons, so a logo
// beside each team can only exist in a rendered board like this.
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
const LINE_H = 24;
const LOGO_H = 24;
const LOGO_MAX_W = 88;
const LOGO_GAP = 8;
const TEAM_CELL_W = Math.floor((W - PAD * 2) / 4);
const TEAM_CELL_H = 46;

const GREEN = "#2ecc71";
const RED = "#e74c3c";
const PANEL_BG = "#101218";
const MUTED = "#8b93a1";
const LABEL = "#6f7787";
const TEXT = "#e7eaf0";

/** Logos are drawn at LOGO_H and as wide as their aspect ratio makes them. */
function logoWidth(logo: BoardLogo | null): number {
  if (!logo) return 30;
  const w = Math.round((LOGO_H * logo.w) / logo.h);
  return Math.min(LOGO_MAX_W, Math.max(16, w));
}

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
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

function Panel({
  title,
  colour,
  lines,
  height,
}: {
  title: string;
  colour: string;
  lines: BoardLine[];
  height: number;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        width: PANEL_W,
        height,
        background: PANEL_BG,
        border: `1px solid rgba(255,255,255,0.08)`,
        borderTop: `3px solid ${colour}`,
        borderRadius: 14,
        padding: 16,
      }}
    >
      <div style={{ display: "flex", alignItems: "center" }}>
        <div style={{ display: "flex", width: 10, height: 10, borderRadius: 5, background: colour }} />
        <div style={{ display: "flex", fontSize: 21, fontWeight: 700, marginLeft: 8 }}>{title}</div>
      </div>
      <div style={{ display: "flex", fontSize: 14, color: MUTED, marginTop: 3, marginBottom: 8 }}>
        {`${lines.length} responded`}
      </div>
      {lines.length === 0 ? (
        <div style={{ display: "flex", fontSize: 15, color: "#6b7280" }}>Nobody yet</div>
      ) : (
        lines.map((line, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", height: LINE_H }}>
            <div
              style={{
                display: "flex",
                fontSize: 16,
                color: TEXT,
                maxWidth: 250,
                whiteSpace: "nowrap",
                overflow: "hidden",
              }}
            >
              {clip(line.name, 26)}
            </div>
            <div
              style={{
                display: "flex",
                fontSize: 13,
                color: MUTED,
                marginLeft: 8,
                maxWidth: 170,
                whiteSpace: "nowrap",
                overflow: "hidden",
              }}
            >
              {clip(line.team, 24)}
            </div>
          </div>
        ))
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
    otherCount,
    teams,
  } = args;

  const maxLines = Math.max(checkedIn.length, notRacing.length, 1);
  const panelH = 16 * 2 + 28 + 25 + maxLines * LINE_H + 4;
  const teamRows = Math.max(1, Math.ceil(teams.length / 4));
  const headerH = 84;
  const infoH = 62;
  const height =
    PAD + headerH + infoH + 26 + 36 + 8 + panelH + 16 + 30 + (teams.length ? 20 + teamRows * TEAM_CELL_H : 0) + PAD;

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
            background: PANEL_BG,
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
            height: 36,
            marginTop: 26,
            fontSize: 28,
            fontWeight: 800,
          }}
        >
          Attendance
        </div>

        <div style={{ display: "flex", flexDirection: "row", marginTop: 4 }}>
          <Panel title="Checked In" colour={GREEN} lines={checkedIn} height={panelH} />
          <div style={{ display: "flex", width: PANEL_GAP }} />
          <Panel title="Not Racing" colour={RED} lines={notRacing} height={panelH} />
        </div>

        <div style={{ display: "flex", alignItems: "center", marginTop: 16 }}>
          <div style={{ display: "flex", fontSize: 20, fontWeight: 700, color: GREEN }}>
            {`Total Checked In: ${checkedIn.length}`}
          </div>
          <div style={{ display: "flex", fontSize: 20, color: LABEL, margin: "0 10px" }}>·</div>
          <div style={{ display: "flex", fontSize: 20, fontWeight: 700, color: RED }}>
            {`Total Not Racing: ${notRacing.length}`}
          </div>
          {otherCount > 0 ? (
            <div style={{ display: "flex", fontSize: 17, color: MUTED, marginLeft: 12 }}>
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

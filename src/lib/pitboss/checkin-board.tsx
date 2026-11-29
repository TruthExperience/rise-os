// Renders the check-in card's team board: every team in the division with its
// logo and the drivers who have responded, each with a status dot. Discord
// embeds hold a single image and no per-field icons, so a logo beside each
// team line can only exist in an image like this one.
import { ImageResponse } from "next/og";

export type BoardDriver = { name: string; status: string };

export type BoardTeam = { name: string; logo: string | null; drivers: BoardDriver[] };

const STATUS_META = [
  ["confirmed", "#2ecc71", "Confirmed"],
  ["tentative", "#5865f2", "Tentative"],
  ["healer", "#9b59b6", "Healer"],
  ["damage", "#e67e22", "Damage"],
  ["declined", "#e74c3c", "Declined"],
] as const;

function colorOf(status: string): string {
  return STATUS_META.find(([key]) => key === status)?.[1] ?? "#6b7280";
}

function clip(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

export function renderCheckinBoard(args: {
  leagueName: string;
  division: string | null;
  roundLine: string | null;
  teams: BoardTeam[];
}): ImageResponse {
  const { leagueName, division, roundLine, teams } = args;

  const COLS = 2;
  const BLOCK_W = 460;
  const BLOCK_H = 156;
  const GAP = 16;
  const PAD = 28;
  const HEAD = 124;
  const LEGEND = 40;
  const rowCount = Math.max(1, Math.ceil(teams.length / COLS));
  const width = PAD * 2 + COLS * BLOCK_W + GAP;
  const height = PAD + HEAD + rowCount * BLOCK_H + LEGEND + PAD;

  return new ImageResponse(
    (
      <div
        style={{
          width,
          height,
          display: "flex",
          flexDirection: "column",
          background: "#07070b",
          color: "#ffffff",
          padding: PAD,
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", height: HEAD }}>
          <div style={{ fontSize: 18, color: "#8b93a1", letterSpacing: 2 }}>CHECK-IN</div>
          <div style={{ fontSize: 38, fontWeight: 700, marginTop: 4 }}>{leagueName}</div>
          <div style={{ fontSize: 20, color: "#9aa4b2", marginTop: 6 }}>
            {`Division ${division ?? ""}${roundLine ? ` · ${roundLine}` : ""}`}
          </div>
        </div>

        {teams.length === 0 ? (
          <div style={{ display: "flex", fontSize: 22, color: "#8b93a1" }}>
            No teams set up for this division yet.
          </div>
        ) : (
          Array.from({ length: rowCount }).map((_, row) => (
            <div key={row} style={{ display: "flex", flexDirection: "row", height: BLOCK_H }}>
              {teams.slice(row * COLS, row * COLS + COLS).map((cell, i) => (
                <div
                  key={`${row}-${i}`}
                  style={{
                    display: "flex",
                    width: BLOCK_W,
                    marginRight: i === 0 ? GAP : 0,
                    paddingRight: 10,
                    alignItems: "flex-start",
                  }}
                >
                  {cell.logo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={cell.logo}
                      width={48}
                      height={48}
                      style={{ objectFit: "contain", flexShrink: 0 }}
                    />
                  ) : (
                    <div style={{ width: 48, height: 48, flexShrink: 0 }} />
                  )}
                  <div
                    style={{
                      display: "flex",
                      flexDirection: "column",
                      marginLeft: 14,
                      flex: 1,
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        display: "flex",
                        height: 48,
                        alignItems: "center",
                        fontSize: 18,
                        fontWeight: 700,
                        whiteSpace: "nowrap",
                        overflow: "hidden",
                      }}
                    >
                      {clip(cell.name, 32)}
                    </div>
                    {cell.drivers.length === 0 ? (
                      <div style={{ fontSize: 14, color: "#6b7280", marginTop: 8 }}>No check-ins</div>
                    ) : (
                      cell.drivers.slice(0, 3).map((d) => (
                        <div
                          key={`${d.status}-${d.name}`}
                          style={{ display: "flex", alignItems: "center", marginTop: 5 }}
                        >
                          <div
                            style={{
                              width: 8,
                              height: 8,
                              borderRadius: 4,
                              background: colorOf(d.status),
                              flexShrink: 0,
                            }}
                          />
                          <div
                            style={{
                              marginLeft: 7,
                              fontSize: 15,
                              color: "#d5d9e0",
                              whiteSpace: "nowrap",
                              overflow: "hidden",
                            }}
                          >
                            {clip(d.name, 24)}
                          </div>
                        </div>
                      ))
                    )}
                    {cell.drivers.length > 3 ? (
                      <div style={{ fontSize: 13, color: "#8b93a1", marginTop: 3 }}>
                        {`+${cell.drivers.length - 3} more`}
                      </div>
                    ) : null}
                  </div>
                </div>
              ))}
            </div>
          ))
        )}

        <div style={{ display: "flex", height: LEGEND, alignItems: "flex-end" }}>
          {STATUS_META.map(([status, color, name]) => (
            <div key={status} style={{ display: "flex", alignItems: "center", marginRight: 18 }}>
              <div style={{ width: 8, height: 8, borderRadius: 4, background: color }} />
              <div style={{ marginLeft: 6, fontSize: 13, color: "#8b93a1" }}>{name}</div>
            </div>
          ))}
        </div>
      </div>
    ),
    { width, height, headers: { "Cache-Control": "public, max-age=300" } }
  );
}

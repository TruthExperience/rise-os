"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { trackMapFor } from "@/lib/pitboss/track-maps";
import {
  safetyCarLabel,
  type FlagState,
  type LiveCar,
  type LiveRace,
} from "@/lib/pitboss/live-race";

interface LiveResponse {
  leagues: Array<{ id: string; name: string }>;
  races: LiveRace[];
  serverTime: string;
}

const TEAM_COLORS: Record<number, string> = {
  0: "#27F4D2",
  1: "#E8002D",
  2: "#3671C6",
  3: "#64C4FF",
  4: "#229971",
  5: "#FF87BC",
  6: "#6692FF",
  7: "#B6BABD",
  8: "#FF8000",
  9: "#52E252",
  10: "#C8CCD0",
};

const FLAG_STYLE: Record<FlagState, string> = {
  red: "bg-[#E8284A] text-white",
  yellow: "bg-[#F2C94C] text-black",
  blue: "bg-[#3B82F6] text-white",
  green: "bg-[#22C55E] text-black",
  none: "bg-[#1C2128] text-[#8B95A3] border border-[#262B33]",
};

const FLAG_TEXT: Record<FlagState, string> = {
  red: "RED FLAG",
  yellow: "YELLOW FLAG",
  blue: "BLUE FLAG",
  green: "GREEN",
  none: "TRACK CLEAR",
};

function fmtLap(ms: number | null): string {
  if (!ms || ms <= 0) return "—";
  const total = Math.round(ms);
  const mins = Math.floor(total / 60000);
  const secs = Math.floor((total % 60000) / 1000);
  const millis = total % 1000;
  return `${mins}:${String(secs).padStart(2, "0")}.${String(millis).padStart(3, "0")}`;
}

function fmtGap(car: LiveCar, isRace: boolean, leader: boolean): string {
  if (!isRace) return "—";
  if (leader) return "LEADER";
  if (car.gapToLeaderMs === null) return "—";
  const total = Math.round(car.gapToLeaderMs);
  const mins = Math.floor(total / 60000);
  const secs = Math.floor((total % 60000) / 1000);
  const millis = total % 1000;
  const s = `${secs}.${String(millis).padStart(3, "0")}`;
  return mins > 0 ? `+${mins}:${String(secs).padStart(2, "0")}.${String(millis).padStart(3, "0")}` : `+${s}`;
}

function fmtSessionTime(sec: number | null): string {
  if (sec === null || !Number.isFinite(sec) || sec < 0) return "—";
  const h = Math.floor(sec / 3600);
  const m = Math.floor((sec % 3600) / 60);
  const s = Math.floor(sec % 60);
  if (h > 0) return `${h}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  return `${m}:${String(s).padStart(2, "0")}`;
}

function fmtTemp(v: number | null): string {
  return v === null ? "—" : `${v}°C`;
}

function carStatusLabel(car: LiveCar): string {
  if (car.pitStatus === 1) return "PITTING";
  if (car.pitStatus === 2) return "PIT LANE";
  if (car.resultStatus === 3) return "FINISHED";
  if (car.resultStatus === 4) return "DNF";
  if (car.resultStatus === 5) return "DSQ";
  if (car.resultStatus === 6) return "NOT CLASSIFIED";
  if (car.resultStatus === 7) return "RETIRED";
  if (car.driverStatus === 0) return "GARAGE";
  if (car.driverStatus === 1) return "FLYING LAP";
  if (car.driverStatus === 2) return "IN LAP";
  if (car.driverStatus === 3) return "OUT LAP";
  return "ON TRACK";
}

function zoneFlagState(flag: number): FlagState {
  if (flag === 1) return "green";
  if (flag === 2) return "blue";
  if (flag === 3) return "yellow";
  if (flag === 4) return "red";
  return "none";
}

function TrackPositionMap({ race }: { race: LiveRace }) {
  const map = useMemo(() => trackMapFor(race.trackMapCircuit), [race.trackMapCircuit]);
  const pathRef = useRef<SVGPathElement>(null);
  const [points, setPoints] = useState<
    Array<{ key: number; x: number; y: number; label: string; fill: string }>
  >([]);

  useEffect(() => {
    const path = pathRef.current;
    if (!path || !map || !race.trackLengthM) {
      setPoints([]);
      return;
    }
    const length = path.getTotalLength();
    const next = race.cars
      .filter((c) => c.lapDistanceM !== null)
      .map((c) => {
        const frac = Math.min(
          1,
          Math.max(0, (c.lapDistanceM as number) / (race.trackLengthM as number))
        );
        const pt = path.getPointAtLength(frac * length);
        return {
          key: c.carIndex,
          x: pt.x,
          y: pt.y,
          label: `${c.position ? `P${c.position} ` : ""}${c.name}`,
          fill: TEAM_COLORS[c.teamId ?? -1] ?? "#E7EAEE",
        };
      });
    setPoints(next);
  }, [map, race.cars, race.trackLengthM]);

  if (!map) {
    return (
      <div className="flex h-[220px] items-center justify-center rounded-md border border-[#262B33] bg-[#0B0E12] font-mono text-xs text-[#5B6572]">
        No track outline for this circuit.
      </div>
    );
  }

  return (
    <div className="rounded-md border border-[#262B33] bg-[#0B0E12] p-3">
      <svg
        viewBox={`0 0 ${map.width} ${map.height}`}
        className="mx-auto h-[220px] w-full"
        role="img"
        aria-label={`${race.trackName} track map with live car positions`}
      >
        <path
          ref={pathRef}
          d={map.path}
          fill="none"
          stroke="#3A424D"
          strokeWidth={2}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {points.map((p) => (
          <g key={p.key}>
            <circle cx={p.x} cy={p.y} r={2.1} fill={p.fill} stroke="#0B0E12" strokeWidth={0.5}>
              <title>{p.label}</title>
            </circle>
          </g>
        ))}
      </svg>
      <p className="mt-1 text-center font-mono text-[10px] text-[#5B6572]">
        Car dots follow lap distance along the circuit outline.
      </p>
    </div>
  );
}

function FlagBadge({ flag }: { flag: FlagState }) {
  return (
    <span
      className={`rounded px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${FLAG_STYLE[flag]}`}
    >
      {FLAG_TEXT[flag]}
    </span>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">{label}</div>
      <div className="font-mono text-sm text-[#E7EAEE]">{value}</div>
    </div>
  );
}

function RaceCard({ race, now }: { race: LiveRace; now: number }) {
  const isRace = race.sessionType === 15 || race.sessionType === 16;
  const ageS = Math.max(0, Math.round((now - new Date(race.capturedAt).getTime()) / 1000));
  const sc = safetyCarLabel(race.safetyCarStatus);
  const activeZones = race.zones.filter((z) => z.state !== "none" && z.state !== "green");

  return (
    <section className="space-y-4 rounded-lg border border-[#262B33] bg-[#12161B] p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-mono text-base uppercase tracking-wider text-[#E7EAEE]">
              {race.trackName}
            </h2>
            <span className="rounded border border-[#262B33] px-2 py-1 font-mono text-[10px] uppercase tracking-wider text-[#8B95A3]">
              {race.sessionTypeLabel}
            </span>
            <FlagBadge flag={race.flag} />
            {sc && (
              <span className="rounded bg-[#F2C94C] px-2 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-black">
                {sc}
              </span>
            )}
          </div>
          <p className="mt-1 font-mono text-xs text-[#5B6572]">
            {race.leagueName} · {race.cars.length} car{race.cars.length === 1 ? "" : "s"} ·{" "}
            {race.connectedDrivers.length} telemetry feed
            {race.connectedDrivers.length === 1 ? "" : "s"}
            {race.connectedDrivers.length > 0 && (
              <>
                {" "}
                (
                {race.connectedDrivers
                  .map((d) => d.name ?? "Unknown driver")
                  .join(", ")}
                )
              </>
            )}
            {" "}
            · updated {ageS}s ago
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <Metric label="Weather" value={race.weatherLabel} />
          <Metric label="Track" value={fmtTemp(race.trackTempC)} />
          <Metric label="Air" value={fmtTemp(race.airTempC)} />
          <Metric
            label={isRace ? "Laps" : "Time left"}
            value={
              isRace && race.totalLaps
                ? `${race.cars[0]?.lap ?? 0} / ${race.totalLaps}`
                : fmtSessionTime(race.sessionTimeLeftS)
            }
          />
        </div>
      </div>

      {activeZones.length > 0 && (
        <div className="flex flex-wrap items-center gap-2 font-mono text-[10px] uppercase tracking-wider text-[#8B95A3]">
          <span>Sector flags:</span>
          {activeZones.map((z, i) => (
            <span
              key={i}
              className={`rounded px-1.5 py-0.5 ${FLAG_STYLE[z.state]}`}
            >
              {Math.round(z.startFraction * 100)}% {z.state}
            </span>
          ))}
        </div>
      )}

      <div className="grid gap-4 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)]">
        <TrackPositionMap race={race} />

        <div className="overflow-x-auto rounded-md border border-[#262B33]">
          <table className="w-full min-w-[720px] border-collapse text-left">
            <thead>
              <tr className="border-b border-[#262B33] bg-[#0B0E12] font-mono text-[10px] uppercase tracking-wider text-[#5B6572]">
                <th className="px-2 py-2">Pos</th>
                <th className="px-2 py-2">Driver</th>
                <th className="px-2 py-2">Lap</th>
                <th className="px-2 py-2">Gap</th>
                <th className="px-2 py-2">Last lap</th>
                <th className="px-2 py-2">Tyre</th>
                <th className="px-2 py-2">Fuel</th>
                <th className="px-2 py-2">Speed</th>
                <th className="px-2 py-2">Gear</th>
                <th className="px-2 py-2">Pens</th>
                <th className="px-2 py-2">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#1C2128] font-mono text-xs text-[#C7CED6]">
              {race.cars.map((car, index) => {
                const leader = index === 0;
                const flagState = zoneFlagState(car.fiaFlag);
                return (
                  <tr key={car.carIndex} className="hover:bg-[#14181D]">
                    <td className="px-2 py-2 text-[#E7EAEE]">{car.position ?? "—"}</td>
                    <td className="px-2 py-2">
                      <div className="flex items-center gap-2">
                        <span
                          className="inline-block h-2.5 w-2.5 shrink-0 rounded-sm"
                          style={{ background: TEAM_COLORS[car.teamId ?? -1] ?? "#5B6572" }}
                        />
                        <span className="text-[#E7EAEE]">
                          {car.raceNumber !== null ? `#${car.raceNumber} ` : ""}
                          {car.name}
                        </span>
                        {car.ai && (
                          <span className="rounded border border-[#262B33] px-1 text-[9px] text-[#5B6572]">
                            AI
                          </span>
                        )}
                        {flagState !== "none" && flagState !== "green" && (
                          <span
                            className={`rounded px-1 text-[9px] uppercase ${FLAG_STYLE[flagState]}`}
                          >
                            {flagState}
                          </span>
                        )}
                        {car.drs && (
                          <span className="rounded bg-[#22C55E] px-1 text-[9px] font-semibold text-black">
                            DRS
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-2 py-2">{car.lap || "—"}</td>
                    <td className="px-2 py-2">{fmtGap(car, isRace, leader)}</td>
                    <td className="px-2 py-2">{fmtLap(car.lastLapMs)}</td>
                    <td className="px-2 py-2">
                      {car.tyre ? (
                        <span>
                          {car.tyre}
                          {car.tyreAgeLaps !== null && (
                            <span className="text-[#5B6572]"> ({car.tyreAgeLaps})</span>
                          )}
                        </span>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-2 py-2">
                      {car.fuelKg === null ? "—" : `${car.fuelKg.toFixed(1)} kg`}
                    </td>
                    <td className="px-2 py-2">
                      {car.speedKph === null ? "—" : `${car.speedKph} km/h`}
                    </td>
                    <td className="px-2 py-2">{car.gear ?? "—"}</td>
                    <td className="px-2 py-2">{car.penalties > 0 ? car.penalties : "—"}</td>
                    <td className="px-2 py-2 text-[10px] uppercase tracking-wider text-[#8B95A3]">
                      {carStatusLabel(car)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
          {race.cars.length === 0 && (
            <p className="px-3 py-4 font-mono text-xs text-[#5B6572]">
              Snapshot has no car data yet.
            </p>
          )}
        </div>
      </div>
    </section>
  );
}

export default function RaceDirectorDashboard() {
  const [data, setData] = useState<LiveResponse | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [leagueId, setLeagueId] = useState<string>("");
  const [now, setNow] = useState<number>(Date.now());

  useEffect(() => {
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function load() {
      try {
        const res = await fetch("/api/pitboss/telemetry/live", { cache: "no-store" });
        const json = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (!res.ok) {
          setError(json?.error ?? `Request failed (${res.status})`);
        } else {
          setError(null);
          setData(json as LiveResponse);
          setLeagueId((current) => {
            if (current && json.leagues?.some((l: { id: string }) => l.id === current)) {
              return current;
            }
            return json.races?.[0]?.leagueId ?? json.leagues?.[0]?.id ?? "";
          });
        }
        setNow(Date.now());
      } catch {
        if (!cancelled) setError("Network error");
      } finally {
        if (!cancelled) {
          setLoading(false);
          timer = setTimeout(load, 2000);
        }
      }
    }

    load();
    return () => {
      cancelled = true;
      if (timer) clearTimeout(timer);
    };
  }, []);

  const leagues = data?.leagues ?? [];
  const races = (data?.races ?? []).filter((r) => !leagueId || r.leagueId === leagueId);

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="font-mono text-lg uppercase tracking-widest text-[#E7EAEE]">
            Live Race Director
          </h1>
          <p className="mt-1 font-mono text-xs text-[#5B6572]">
            Live UDP telemetry for the leagues you steward. Updates every 2 seconds.
          </p>
        </div>
        <Link
          href="/pitboss/telemetry"
          className="rounded-md border border-[#262B33] px-4 py-2 font-mono text-xs uppercase tracking-wider text-[#C7CED6] transition-colors hover:bg-[#14181D]"
        >
          Telemetry sessions
        </Link>
      </div>

      {leagues.length > 1 && (
        <div className="flex flex-wrap items-center gap-2">
          <label
            htmlFor="race-director-league"
            className="font-mono text-[10px] uppercase tracking-wider text-[#5B6572]"
          >
            League
          </label>
          <select
            id="race-director-league"
            value={leagueId}
            onChange={(e) => setLeagueId(e.target.value)}
            className="rounded-md border border-[#262B33] bg-[#0B0E12] px-3 py-2 font-mono text-xs text-[#E7EAEE]"
          >
            {leagues.map((l) => (
              <option key={l.id} value={l.id}>
                {l.name}
              </option>
            ))}
          </select>
        </div>
      )}

      {error && (
        <div className="rounded-md border border-[#5B1E2A] bg-[#1B1014] px-4 py-3 font-mono text-xs text-[#F2A0AE]">
          {error}
        </div>
      )}

      {loading && !data ? (
        <p className="font-mono text-sm text-[#5B6572]">Loading live data…</p>
      ) : leagues.length === 0 ? (
        <div className="rounded-md border border-[#262B33] bg-[#12161B] px-4 py-6 font-mono text-sm text-[#8B95A3]">
          You need steward or director access in a league to use the Live Race Director.
        </div>
      ) : races.length === 0 ? (
        <div className="rounded-md border border-[#262B33] bg-[#12161B] px-4 py-6 font-mono text-sm text-[#8B95A3]">
          No live sessions right now. When a driver in your league has UDP telemetry
          switched on and a port assigned, their session appears here within a few
          seconds.
        </div>
      ) : (
        <div className="space-y-5">
          {races.map((race) => (
            <RaceCard key={race.raceKey} race={race} now={now} />
          ))}
        </div>
      )}
    </div>
  );
}

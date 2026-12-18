"use client";

// IncidentReplay — short clip around an incident marker on one uploaded lap.
// Frames carry distance but no timestamps, so elapsed time is rebuilt from
// distance and speed and scaled to the lap's recorded time (same method as
// TelemetryReplay). Playback loops inside 8 seconds before and after the
// incident marker.

import React, { useEffect, useMemo, useRef, useState } from "react";
import type { TelemetryFrame, TelemetryLap } from "@/lib/telemetry-types";

const PRIMARY = "#00B8D9";
const MONO = "'JetBrains Mono', monospace";
const BEFORE_SECONDS = 8;
const AFTER_SECONDS = 8;
const MAP_W = 420;
const MAP_H = 250;
const MAP_PAD = 18;

interface PreparedLap {
  frames: TelemetryFrame[];
  time: number[];
  totalTime: number;
  totalDist: number;
  lapTime: number;
}

function prepareLap(lap: TelemetryLap): PreparedLap | null {
  const frames = lap.frames;
  if (!frames || frames.length < 2) return null;
  const time = new Array<number>(frames.length);
  time[0] = 0;
  for (let i = 1; i < frames.length; i++) {
    const dd = Math.max(0, frames[i].dist - frames[i - 1].dist);
    const v = Math.max((frames[i].speed + frames[i - 1].speed) / 2 / 3.6, 1);
    time[i] = time[i - 1] + dd / v;
  }
  const raw = time[frames.length - 1];
  const total = lap.lapTime > 0 ? lap.lapTime : raw;
  const k = raw > 0 ? total / raw : 1;
  for (let i = 0; i < time.length; i++) time[i] *= k;
  return {
    frames,
    time,
    totalTime: total,
    totalDist: Math.max(0, frames[frames.length - 1].dist),
    lapTime: total,
  };
}

function lowerBound(len: number, ge: (i: number) => boolean): number {
  let lo = 0;
  let hi = len;
  while (lo < hi) {
    const mid = (lo + hi) >> 1;
    if (ge(mid)) hi = mid;
    else lo = mid + 1;
  }
  return lo;
}

function cap(frac: number) {
  return Math.max(0, Math.min(1, frac));
}

function lerp(a: number, b: number, f: number) {
  return a + (b - a) * f;
}

function sampleAtTime(p: PreparedLap, t: number): TelemetryFrame {
  const tt = Math.max(0, Math.min(t, p.totalTime));
  const i = lowerBound(p.time.length, (k) => p.time[k] >= tt);
  if (i <= 0) return p.frames[0];
  if (i >= p.frames.length) return p.frames[p.frames.length - 1];
  const span = p.time[i] - p.time[i - 1] || 1;
  const f = (tt - p.time[i - 1]) / span;
  const a = p.frames[i - 1];
  const b = p.frames[i];
  return {
    ...a,
    dist: lerp(a.dist, b.dist, f),
    speed: lerp(a.speed, b.speed, f),
    throttle: lerp(a.throttle, b.throttle, f),
    brake: lerp(a.brake, b.brake, f),
    gear: f < 0.5 ? a.gear : b.gear,
    steer: lerp(a.steer, b.steer, f),
    drs: f < 0.5 ? a.drs : b.drs,
    x: lerp(a.x, b.x, f),
    y: lerp(a.y, b.y, f),
    rpm: lerp(a.rpm, b.rpm, f),
    gLat: lerp(a.gLat, b.gLat, f),
    gLon: lerp(a.gLon, b.gLon, f),
  };
}

function frameAtDist(p: PreparedLap, d: number): TelemetryFrame {
  const i = lowerBound(p.frames.length, (k) => p.frames[k].dist >= d);
  if (i <= 0) return p.frames[0];
  if (i >= p.frames.length) return p.frames[p.frames.length - 1];
  return p.frames[i];
}

function timeAtDist(p: PreparedLap, d: number): number {
  const i = lowerBound(p.frames.length, (k) => p.frames[k].dist >= d);
  if (i <= 0) return 0;
  if (i >= p.frames.length) return p.totalTime;
  const span = p.frames[i].dist - p.frames[i - 1].dist || 1;
  return lerp(p.time[i - 1], p.time[i], (d - p.frames[i - 1].dist) / span);
}

function fmtTime(t: number): string {
  const s = Math.max(0, t);
  const m = Math.floor(s / 60);
  return `${m}:${(s - m * 60).toFixed(3).padStart(6, "0")}`;
}

function Stat({ label, value, highlight }: { label: string; value: string; highlight?: boolean }) {
  return (
    <div className={`rounded-lg px-2.5 py-2 ${highlight ? "bg-rise-red/15 border border-rise-red/30" : "bg-black/30"}`}>
      <div className="font-mono text-[9px] uppercase tracking-wider text-white/40">{label}</div>
      <div className={`font-mono text-sm mt-0.5 ${highlight ? "text-rise-red" : "text-white"}`}>{value}</div>
    </div>
  );
}

export function IncidentReplay({
  lap,
  markerDistanceM,
  canSetMarker = false,
  onSetMarker,
}: {
  lap: TelemetryLap;
  markerDistanceM: number | null;
  canSetMarker?: boolean;
  onSetMarker?: (distanceM: number) => Promise<void> | void;
}) {
  const prepared = useMemo(() => prepareLap(lap), [lap]);
  const [playing, setPlaying] = useState(false);
  const [rate, setRate] = useState(1);
  const [t, setT] = useState(0);
  const [savingMarker, setSavingMarker] = useState(false);
  const [savedMarkerDist, setSavedMarkerDist] = useState<number | null>(null);
  const [markerError, setMarkerError] = useState("");
  const rafRef = useRef(0);
  const lastTsRef = useRef(0);

  const markerDist = useMemo(() => {
    if (!prepared) return 0;
    const d = markerDistanceM ?? prepared.totalDist / 2;
    return Math.max(0, Math.min(d, prepared.totalDist));
  }, [prepared, markerDistanceM]);

  const markerTime = prepared ? timeAtDist(prepared, markerDist) : 0;
  const clipStart = prepared ? Math.max(0, markerTime - BEFORE_SECONDS) : 0;
  const clipEnd = prepared
    ? Math.max(clipStart + 0.5, Math.min(prepared.totalTime, markerTime + AFTER_SECONDS))
    : 0;

  // Reset the clip when the linked lap or marker changes.
  useEffect(() => {
    setT(clipStart);
    setPlaying(false);
  }, [lap.lapNum, markerDist, clipStart]);

  useEffect(() => {
    setSavedMarkerDist(null);
  }, [lap.lapNum]);

  useEffect(() => {
    if (!playing || !prepared) return;
    lastTsRef.current = 0;
    const step = (ts: number) => {
      if (!lastTsRef.current) lastTsRef.current = ts;
      const dt = Math.min(0.1, (ts - lastTsRef.current) / 1000);
      lastTsRef.current = ts;
      setT((prev) => {
        const next = prev + dt * rate;
        if (next >= clipEnd) return clipStart;
        return next;
      });
      rafRef.current = requestAnimationFrame(step);
    };
    rafRef.current = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafRef.current);
  }, [playing, rate, prepared, clipStart, clipEnd]);

  const geometry = useMemo(() => {
    if (!prepared) return null;
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const f of prepared.frames) {
      if (f.x < minX) minX = f.x;
      if (f.x > maxX) maxX = f.x;
      if (f.y < minY) minY = f.y;
      if (f.y > maxY) maxY = f.y;
    }
    const rx = maxX - minX || 1;
    const ry = maxY - minY || 1;
    const s = Math.min((MAP_W - MAP_PAD * 2) / rx, (MAP_H - MAP_PAD * 2) / ry);
    const offX = (MAP_W - rx * s) / 2;
    const offY = (MAP_H - ry * s) / 2;
    const project = (x: number, y: number): [number, number] => [
      offX + (x - minX) * s,
      MAP_H - (offY + (y - minY) * s),
    ];
    const step = Math.max(1, Math.floor(prepared.frames.length / 500));
    const pts: string[] = [];
    for (let i = 0; i < prepared.frames.length; i += step) {
      const [px, py] = project(prepared.frames[i].x, prepared.frames[i].y);
      pts.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    }
    return { project, path: `M${pts.join(" L")}` };
  }, [prepared]);

  if (!prepared || !geometry) {
    return (
      <div className="bg-white/5 rounded-2xl px-4 py-5 text-sm text-white/40">
        This lap has no frame data for replay.
      </div>
    );
  }

  const cur = sampleAtTime(prepared, t);
  const [carX, carY] = geometry.project(cur.x, cur.y);
  const markerFrame = frameAtDist(prepared, markerDist);
  const [markerX, markerY] = geometry.project(markerFrame.x, markerFrame.y);
  const markerPct = cap((markerTime - clipStart) / Math.max(0.01, clipEnd - clipStart)) * 100;
  const curPct = cap((t - clipStart) / Math.max(0.01, clipEnd - clipStart)) * 100;
  const toMarker = markerTime - t;
  const markerSaved =
    savedMarkerDist != null && Math.abs(markerDist - savedMarkerDist) < 0.5;

  async function handleSetMarker() {
    if (!onSetMarker) return;
    setSavingMarker(true);
    setMarkerError("");
    try {
      await onSetMarker(cur.dist);
      setSavedMarkerDist(cur.dist);
    } catch (err: any) {
      setMarkerError(err?.message ?? "Could not save the incident marker");
    } finally {
      setSavingMarker(false);
    }
  }

  return (
    <div className="bg-white/5 rounded-2xl p-4 space-y-4">
      <div className="flex items-start justify-between gap-3 flex-wrap">
        <div>
          <p className="text-white font-bold text-sm">
            Incident Replay · Lap {lap.lapNum}
          </p>
          <p className="text-white/35 text-xs mt-0.5">
            {lap.track} · loops {BEFORE_SECONDS}s before and {AFTER_SECONDS}s after the marker
          </p>
        </div>
        <span className="text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 rounded-full border border-rise-red/40 text-rise-red bg-rise-red/10">
          Incident marker
        </span>
      </div>

      <div className="relative rounded-xl overflow-hidden bg-black/60 border border-white/10">
        <svg viewBox={`0 0 ${MAP_W} ${MAP_H}`} className="w-full h-auto block">
          <path d={geometry.path} fill="none" stroke="rgba(255,255,255,0.16)" strokeWidth={7} strokeLinecap="round" strokeLinejoin="round" />
          <path d={geometry.path} fill="none" stroke="rgba(0,184,217,0.35)" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
          <circle cx={markerX} cy={markerY} r={11} fill="rgba(232,40,74,0.18)" stroke="#E8284A" strokeWidth={2} />
          <line x1={markerX - 15} x2={markerX + 15} y1={markerY} y2={markerY} stroke="#E8284A" strokeWidth={1.5} />
          <line x1={markerX} x2={markerX} y1={markerY - 15} y2={markerY + 15} stroke="#E8284A" strokeWidth={1.5} />
          <circle cx={carX} cy={carY} r={7} fill={PRIMARY} stroke="#fff" strokeWidth={2} />
        </svg>
        <div className="absolute left-3 bottom-2 text-[10px] font-mono text-white/40">
          Red marker = incident · Blue dot = car
        </div>
      </div>

      <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
        <Stat label="Lap time" value={fmtTime(t)} />
        <Stat label="Speed" value={`${Math.round(cur.speed)} km/h`} />
        <Stat label="Gear" value={cur.gear === 0 ? "N" : cur.gear < 0 ? "R" : String(cur.gear)} />
        <Stat label="Throttle" value={`${Math.round(cur.throttle * 100)}%`} />
        <Stat label="Brake" value={`${Math.round(cur.brake * 100)}%`} />
        <Stat label="Steer" value={`${Math.round(cur.steer)}°`} />
        <Stat label="RPM" value={String(Math.round(cur.rpm))} />
        <Stat label="G lat" value={`${cur.gLat.toFixed(2)}g`} />
        <Stat label="G lon" value={`${cur.gLon.toFixed(2)}g`} />
        <Stat label="DRS" value={cur.drs ? "Open" : "Closed"} />
        <Stat label="Distance" value={`${Math.round(cur.dist)} m`} />
        <Stat
          label="To marker"
          value={Math.abs(toMarker) < 0.05 ? "At incident" : `${toMarker > 0 ? "−" : "+"}${Math.abs(toMarker).toFixed(2)}s`}
          highlight={Math.abs(toMarker) < 0.25}
        />
      </div>

      <div>
        <div className="h-2 rounded-full bg-black/50 relative overflow-hidden">
          <div className="absolute inset-y-0 left-0 bg-white/10" style={{ width: `${curPct}%` }} />
          <div
            className="absolute top-0 bottom-0 w-0.5 bg-rise-red"
            style={{ left: `${markerPct}%` }}
            title="Incident marker"
          />
        </div>
        <div className="relative h-3">
          <span
            className="absolute -translate-x-1/2 text-[9px] font-bold uppercase tracking-wider text-rise-red whitespace-nowrap"
            style={{ left: `${markerPct}%` }}
          >
            Incident
          </span>
        </div>
        <input
          type="range"
          min={clipStart}
          max={clipEnd}
          step={0.01}
          value={Math.min(clipEnd, Math.max(clipStart, t))}
          onChange={(e) => {
            setPlaying(false);
            setT(Number(e.target.value));
          }}
          className="w-full accent-cyan-400"
          aria-label="Incident replay position"
        />
        <div className="flex justify-between text-[10px] font-mono text-white/35">
          <span>{fmtTime(clipStart)}</span>
          <span>
            Marker {fmtTime(markerTime)} · {Math.round(markerDist)} m
          </span>
          <span>{fmtTime(clipEnd)}</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={() => {
            if (!playing && (t <= clipStart + 0.01 || t >= clipEnd - 0.01)) setT(clipStart);
            setPlaying((p) => !p);
          }}
          className="bg-rise-red text-white font-bold px-4 py-2 rounded-xl text-xs uppercase tracking-wider"
        >
          {playing ? "Pause" : "Play clip"}
        </button>
        <button
          onClick={() => {
            setPlaying(false);
            setT(clipStart);
          }}
          className="bg-white/5 text-white/70 font-bold px-3 py-2 rounded-xl text-xs uppercase tracking-wider"
        >
          Restart before
        </button>
        <div className="flex items-center gap-1 ml-auto">
          {[0.25, 0.5, 1].map((r) => (
            <button
              key={r}
              onClick={() => setRate(r)}
              className={`px-2.5 py-2 rounded-lg text-[11px] font-bold ${
                rate === r ? "bg-blue-600 text-white" : "bg-white/5 text-white/40"
              }`}
            >
              {r}x
            </button>
          ))}
        </div>
      </div>

      {canSetMarker && onSetMarker && (
        <div className="flex items-center justify-between gap-3 pt-3 border-t border-white/10 flex-wrap">
          <p className="text-white/35 text-xs">
            Scrub to the incident moment, then save that point as the marker.
          </p>
          <div className="flex flex-col items-end gap-1">
            <button
              onClick={handleSetMarker}
              disabled={savingMarker}
              className="bg-white/10 hover:bg-white/15 text-white font-bold px-3 py-2 rounded-xl text-xs disabled:opacity-40"
            >
              {savingMarker ? "Saving…" : markerSaved ? "Marker saved" : "Set marker at this point"}
            </button>
            {markerError && <p className="text-red-400 text-[11px]">{markerError}</p>}
          </div>
        </div>
      )}
    </div>
  );
}

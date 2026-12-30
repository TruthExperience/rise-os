"use client";

import React, { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import type {
  CoachingReport,
  CornerCoaching,
  StraightCoaching,
  DetectedIssue,
} from "@/lib/pitboss/telemetry-coach-types";
import { answerCoachQuestion } from "@/lib/pitboss/telemetry-qa";
import type { LapAnalysis } from "@/lib/pitboss/lap-analysis";
import { speakLines, stopSpeaking } from "@/lib/pitboss/browser-speech";
import VoiceMicButton from "@/components/pitboss/VoiceMicButton";

// ---------------------------------------------------------------------------
// Feedback (thumbs) types + helpers. Contract comes from
// /api/pitboss/telemetry/coach/feedback/route.ts
// ---------------------------------------------------------------------------

type FeedbackKind = "summary" | "corner" | "straight" | "suggestion";
type Rating = 1 | -1;
type RatingMap = Record<string, Rating>;

// The route reads the coach's wording from the saved report by array index,
// so `index` must be the position in report.corners / report.straights /
// report.suggestions (NOT corner.id, and NOT the track-ordered render order).
// "summary" has no index; the route stores it as -1.
const fbKey = (kind: FeedbackKind, index: number) =>
  `${kind}:${kind === "summary" ? -1 : index}`;

const FEEDBACK_URL = "/api/pitboss/telemetry/coach/feedback";
const SETUP_SUGGESTIONS_URL = "/api/pitboss/telemetry/coach/setup-suggestions";

interface SetupSuggestion {
  paramKey: string;
  label: string;
  current: number;
  suggested: number;
  direction: "increase" | "decrease";
  supportCount: number;
  benchmarkCount: number;
}

interface SetupSuggestionsContext {
  track_id: string | null;
  track_name: string | null;
  car_class_id: string | null;
  conditions: string | null;
  session_type: string | null;
  source_session_id: string | null;
}

interface SetupSuggestionsResponse {
  status: "ok" | "insufficient_data" | "lap_invalid" | "no_setup";
  minRequired: number;
  benchmarkLaps: number;
  medianGapSeconds: number | null;
  suggestions: SetupSuggestion[];
  context?: SetupSuggestionsContext;
}

// Hand-off to the Setup Generator. The F1 25 setups page reads this exact key
// and JSON shape and sends `coach_values` to the recommend route.
const COACH_SUGGESTION_KEY = "rise-os.pitboss.setups.coach-suggestion";

interface CoachSuggestionPayload {
  created_at: string;
  track_id: string;
  track_name: string | null;
  car_class_id: string | null;
  conditions: string | null;
  session_type: string | null;
  source_session_id: string | null;
  values: Record<string, number>;
  notes: { param_key: string; value: number; reason?: string }[];
}

function buildCoachSuggestionPayload(data: SetupSuggestionsResponse): CoachSuggestionPayload | null {
  const ctx = data.context;
  if (!ctx?.track_id || data.suggestions.length === 0) return null;
  const values: Record<string, number> = {};
  const notes: { param_key: string; value: number; reason?: string }[] = [];
  for (const s of data.suggestions) {
    values[s.paramKey] = s.suggested;
    notes.push({
      param_key: s.paramKey,
      value: s.suggested,
      reason: `${s.label}: ${fmtSetup(s.current)} \u2192 ${fmtSetup(s.suggested)} (${s.supportCount}/${s.benchmarkCount} faster laps)`,
    });
  }
  return {
    created_at: new Date().toISOString(),
    track_id: ctx.track_id,
    track_name: ctx.track_name,
    car_class_id: ctx.car_class_id,
    conditions: ctx.conditions,
    session_type: ctx.session_type,
    source_session_id: ctx.source_session_id,
    values,
    notes,
  };
}

const fmtSetup = (n: number) => String(Number(n.toFixed(3)));

function Panel({ title, subtitle, children, style }: { title: string; subtitle?: string; children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div style={{
      background: "#14181D", border: "1px solid #262B33", borderRadius: 6,
      padding: "16px 18px", ...style
    }}>
      <div style={{ marginBottom: 10 }}>
        <div style={{
          fontFamily: "'Titillium Web', sans-serif", fontWeight: 700, fontSize: 13,
          letterSpacing: "0.08em", textTransform: "uppercase", color: "#E7EAEE"
        }}>{title}</div>
        {subtitle && <div style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#5B6572", marginTop: 2
        }}>{subtitle}</div>}
      </div>
      {children}
    </div>
  );
}

const badgeStyle = (color: string): React.CSSProperties => ({
  display: "inline-block", fontFamily: "'JetBrains Mono', monospace", fontSize: 10,
  color, border: `1px solid ${color}`, borderRadius: 999, padding: "2px 8px",
  textTransform: "uppercase", letterSpacing: "0.05em",
});

const severityColor = (sev: DetectedIssue["severity"]) => (sev === "major" ? "#FF5C77" : "#FFC400");

function ThumbsRow({
  rating,
  onRate,
  label,
}: {
  rating?: Rating;
  onRate: (r: Rating) => void;
  label: string;
}) {
  const btn = (value: Rating, glyph: string, activeColor: string, aria: string): React.ReactNode => {
    const active = rating === value;
    return (
      <button
        type="button"
        aria-label={`${aria}: ${label}`}
        aria-pressed={active}
        onClick={() => onRate(value)}
        style={{
          background: active ? "#1D2229" : "transparent",
          border: `1px solid ${active ? activeColor : "#262B33"}`,
          color: active ? activeColor : "#5B6572",
          borderRadius: 4, padding: "2px 8px", fontSize: 12, lineHeight: 1.4,
          cursor: "pointer",
        }}
      >
        {glyph}
      </button>
    );
  };

  return (
    <div style={{ display: "flex", gap: 6, alignItems: "center", marginTop: 8 }}>
      {btn(1, "\u{1F44D}", "#00C853", "Helpful")}
      {btn(-1, "\u{1F44E}", "#FF5C77", "Not helpful")}
    </div>
  );
}

function TipLine({ text, color }: { text: string; color: string }) {
  return (
    <div style={{
      fontFamily: "'Inter', sans-serif", fontSize: 12, color: "#E7EAEE",
      lineHeight: 1.45, marginTop: 8, paddingTop: 8, borderTop: "1px dashed #1D2229",
      display: "flex", gap: 8,
    }}>
      <span style={{ color, fontWeight: 700, flexShrink: 0 }}>TIP</span>
      <span>{text}</span>
    </div>
  );
}

function IssueRow({ issue }: { issue: DetectedIssue }) {
  return (
    <div style={{
      display: "flex", gap: 10, alignItems: "baseline",
      fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, color: "#B7BFC9",
      padding: "4px 0",
    }}>
      <span style={badgeStyle(severityColor(issue.severity))}>{issue.severity}</span>
      <span style={{ color: "#5B6572" }}>{Math.round(issue.dist)}m</span>
      <span>{issue.note}</span>
    </div>
  );
}

function CornerCard({
  corner,
  rating,
  onRate,
}: {
  corner: CornerCoaching;
  rating?: Rating;
  onRate?: (r: Rating) => void;
}) {
  const { corner: seg, braking, throttle, issues, deltaVsReferenceSeconds, coachingNote, suggestion } = corner;
  const hasMajorIssue = issues.some((iss: DetectedIssue) => iss.severity === "major");

  return (
    <div style={{
      border: "1px solid #1D2229", borderRadius: 6, padding: "12px 14px",
      background: "#0E1116",
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{
          fontFamily: "'Titillium Web', sans-serif", fontWeight: 700, fontSize: 13, color: "#E7EAEE"
        }}>
          CORNER {seg.id + 1} <span style={{ color: "#5B6572", fontWeight: 400 }}>· {seg.direction.toUpperCase()}</span>
        </div>
        {issues.length > 0 && (
          <span style={badgeStyle(hasMajorIssue ? "#FF5C77" : "#FFC400")}>
            {issues.length} issue{issues.length > 1 ? "s" : ""}
          </span>
        )}
      </div>

      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 16px",
        fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, color: "#B7BFC9", marginBottom: 10
      }}>
        <div><span style={{ color: "#5B6572" }}>Brake pt</span> {Math.round(braking.brakePointDist)}m</div>
        <div><span style={{ color: "#5B6572" }}>Min speed</span> {Math.round(braking.minSpeedInCorner)} km/h</div>
        <div><span style={{ color: "#5B6572" }}>Peak brake</span> {(braking.brakePeakPressure * 100).toFixed(0)}%</div>
        <div><span style={{ color: "#5B6572" }}>Trail brake</span> {(braking.trailBrakePercent * 100).toFixed(0)}%</div>
        <div><span style={{ color: "#5B6572" }}>Throttle @</span> {throttle.distFromApexToThrottle >= 0 ? "+" : ""}{Math.round(throttle.distFromApexToThrottle)}m from apex</div>
        <div><span style={{ color: "#5B6572" }}>Full throttle</span> {throttle.fullThrottleDist != null ? `${Math.round(throttle.fullThrottleDist)}m` : "—"}</div>
        {deltaVsReferenceSeconds != null && (
          <div style={{ gridColumn: "1 / -1" }}>
            <span style={{ color: "#5B6572" }}>Delta here</span>{" "}
            <span style={{ color: deltaVsReferenceSeconds <= 0 ? "#00C853" : "#FF5C77", fontWeight: 700 }}>
              {deltaVsReferenceSeconds >= 0 ? "+" : ""}{deltaVsReferenceSeconds.toFixed(3)}s
            </span>
          </div>
        )}
      </div>

      {coachingNote && (
        <div style={{
          fontFamily: "'Inter', sans-serif", fontSize: 12.5, color: "#E7EAEE",
          lineHeight: 1.5, borderTop: "1px solid #1D2229", paddingTop: 10,
        }}>
          {coachingNote}
          {onRate && (
            <ThumbsRow rating={rating} onRate={onRate} label={`corner ${seg.id + 1} coaching note`} />
          )}
        </div>
      )}

      {issues.length > 0 && (
        <div style={{ marginTop: 8, borderTop: "1px solid #1D2229", paddingTop: 6 }}>
          {issues.map((iss: DetectedIssue, i: number) => <IssueRow key={i} issue={iss} />)}
        </div>
      )}

      {suggestion && <TipLine text={suggestion} color="#00C853" />}
    </div>
  );
}

function StraightCard({
  straight,
  rating,
  onRate,
}: {
  straight: StraightCoaching;
  rating?: Rating;
  onRate?: (r: Rating) => void;
}) {
  const { straight: seg, analysis, coachingNote, suggestion } = straight;
  return (
    <div style={{
      border: "1px solid #1D2229", borderRadius: 6, padding: "12px 14px",
      background: "#0B0E11", // slightly darker than corner cards — visually distinct at a glance
    }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
        <div style={{
          fontFamily: "'Titillium Web', sans-serif", fontWeight: 700, fontSize: 13, color: "#5DA9E9"
        }}>
          STRAIGHT <span style={{ color: "#5B6572", fontWeight: 400 }}>
            {seg.afterCornerId != null ? `after C${seg.afterCornerId + 1}` : "start"}
            {" → "}
            {seg.beforeCornerId != null ? `C${seg.beforeCornerId + 1}` : "finish"}
          </span>
        </div>
      </div>

      <div style={{
        display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 16px",
        fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, color: "#B7BFC9", marginBottom: 10
      }}>
        <div><span style={{ color: "#5B6572" }}>Length</span> {Math.round(analysis.lengthMeters)}m</div>
        <div><span style={{ color: "#5B6572" }}>Top speed</span> {Math.round(analysis.topSpeed)} km/h</div>
        <div><span style={{ color: "#5B6572" }}>Avg throttle</span> {(analysis.avgThrottle * 100).toFixed(0)}%</div>
        <div><span style={{ color: "#5B6572" }}>DRS active</span> {(analysis.drsActivePercent * 100).toFixed(0)}%</div>
        {analysis.deltaVsReferenceSeconds != null && (
          <div style={{ gridColumn: "1 / -1" }}>
            <span style={{ color: "#5B6572" }}>Delta here</span>{" "}
            <span style={{ color: analysis.deltaVsReferenceSeconds <= 0 ? "#00C853" : "#FF5C77", fontWeight: 700 }}>
              {analysis.deltaVsReferenceSeconds >= 0 ? "+" : ""}{analysis.deltaVsReferenceSeconds.toFixed(3)}s
            </span>
          </div>
        )}
      </div>

      {coachingNote && (
        <div style={{
          fontFamily: "'Inter', sans-serif", fontSize: 12.5, color: "#E7EAEE",
          lineHeight: 1.5, borderTop: "1px solid #1D2229", paddingTop: 10,
        }}>
          {coachingNote}
          {onRate && (
            <ThumbsRow rating={rating} onRate={onRate} label="straight coaching note" />
          )}
        </div>
      )}

      {suggestion && <TipLine text={suggestion} color="#5DA9E9" />}
    </div>
  );
}

function SetupSuggestionsBlock({ data, onUse }: { data: SetupSuggestionsResponse; onUse?: () => void }) {
  // Nothing useful to say for an invalid lap or one with no stored setup.
  if (data.status === "lap_invalid" || data.status === "no_setup") return null;

  const box: React.CSSProperties = {
    background: "#0E1116", border: "1px solid #1D2229", borderRadius: 6,
    padding: "12px 14px", marginBottom: 16,
  };
  const heading: React.CSSProperties = {
    fontFamily: "'Titillium Web', sans-serif", fontWeight: 700, fontSize: 11.5,
    letterSpacing: "0.06em", textTransform: "uppercase", color: "#5DA9E9", marginBottom: 8,
  };
  const muted: React.CSSProperties = {
    fontFamily: "'Inter', sans-serif", fontSize: 12, color: "#5B6572", lineHeight: 1.5,
  };

  if (data.status === "insufficient_data") {
    return (
      <div style={box}>
        <div style={heading}>Setup changes</div>
        <div style={muted}>
          Suggestions need at least {data.minRequired} faster laps at this track in the same conditions.
          Import more laps to unlock them.
        </div>
      </div>
    );
  }

  return (
    <div style={box}>
      <div style={heading}>Setup changes</div>

      {data.suggestions.length === 0 ? (
        <div style={muted}>
          Your setup matches what the faster laps ran. Nothing to change.
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {data.suggestions.map((s) => (
            <div key={s.paramKey} style={{
              display: "flex", justifyContent: "space-between", alignItems: "baseline", gap: 12,
              fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#B7BFC9",
            }}>
              <span style={{ color: "#E7EAEE" }}>{s.label}</span>
              <span style={{ whiteSpace: "nowrap" }}>
                {fmtSetup(s.current)}
                <span style={{ color: "#5B6572" }}> → </span>
                <span style={{ color: s.direction === "increase" ? "#00C853" : "#FFC400", fontWeight: 700 }}>
                  {fmtSetup(s.suggested)}
                </span>
                <span style={{ color: "#5B6572" }}> · {s.supportCount}/{s.benchmarkCount} laps</span>
              </span>
            </div>
          ))}
        </div>
      )}

      <div style={{ ...muted, marginTop: 10, fontSize: 11.5 }}>
        Based on {data.benchmarkLaps} faster lap{data.benchmarkLaps === 1 ? "" : "s"}
        {data.medianGapSeconds != null ? ` (median ${data.medianGapSeconds.toFixed(2)}s quicker)` : ""} at this
        track and conditions. Differences can come from driving style, so change one or two at a time.
      </div>

      {data.suggestions.length > 0 && onUse && data.context?.track_id && (
        <div style={{ marginTop: 12, paddingTop: 10, borderTop: "1px dashed #1D2229" }}>
          <button
            type="button"
            onClick={onUse}
            style={{
              background: "transparent", color: "#00C853", border: "1px solid #00C853",
              borderRadius: 4, padding: "4px 10px", fontFamily: "'JetBrains Mono', monospace",
              fontSize: 11.5, fontWeight: 700, cursor: "pointer",
            }}
          >
            Use in setup generator
          </button>
          <div style={{ ...muted, marginTop: 6, fontSize: 11 }}>
            Opens the Setup Generator with these values pre-set.
          </div>
        </div>
      )}
    </div>
  );
}

// `index` is the item's position in report.corners / report.straights, which
// is what the feedback route expects (render order is sorted by startDist).
type TrackSegment =
  | { kind: "corner"; index: number; startDist: number; data: CornerCoaching }
  | { kind: "straight"; index: number; startDist: number; data: StraightCoaching };

interface CoachingPanelProps {
  sessionUid: string;
  lapNum: number;
  referenceLapNum?: number;
  shareToken?: string;
  readOnly?: boolean;
  lapAnalysis?: LapAnalysis;
}

export default function CoachingPanel({
  sessionUid,
  lapNum,
  referenceLapNum,
  shareToken,
  readOnly = false,
  lapAnalysis,
}: CoachingPanelProps) {
  const router = useRouter();
  const [report, setReport] = useState<CoachingReport | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [ratings, setRatings] = useState<RatingMap>({});
  const [canRate, setCanRate] = useState(true);
  const [feedbackError, setFeedbackError] = useState<string | null>(null);
  const [setupSuggestions, setSetupSuggestions] = useState<SetupSuggestionsResponse | null>(null);
  const [exchange, setExchange] = useState<{ q: string; a: string } | null>(null);

  const reportId = report?.id;

  useEffect(() => {
    setExchange(null);
  }, [sessionUid, lapNum, referenceLapNum]);

  useEffect(() => () => stopSpeaking(), []);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(null);

    const params = new URLSearchParams({ session_uid: sessionUid, lap: String(lapNum) });
    if (referenceLapNum != null) params.set("reference_lap", String(referenceLapNum));
    if (shareToken) params.set("share_token", shareToken);

    fetch(`/api/pitboss/telemetry/coach?${params.toString()}`)
      .then(async (res) => {
        if (!res.ok) throw new Error((await res.json()).error ?? "failed to load coaching report");
        return res.json();
      })
      .then((data: CoachingReport) => { if (!cancelled) setReport(data); })
      .catch((err) => { if (!cancelled) setError(String(err.message ?? err)); })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [sessionUid, lapNum, referenceLapNum, shareToken]);

  // Load any ratings already saved for this report so thumbs show their state.
  useEffect(() => {
    let cancelled = false;
    setRatings({});
    setFeedbackError(null);
    setCanRate(true);
    if (!reportId || readOnly) return;

    fetch(`${FEEDBACK_URL}?report_id=${encodeURIComponent(reportId)}`)
      .then(async (res) => {
        if (!res.ok) return { feedback: [] };
        return res.json();
      })
      .then((data: { feedback?: { target_kind: FeedbackKind; target_index: number; rating: number }[] }) => {
        if (cancelled) return;
        const next: RatingMap = {};
        for (const f of data.feedback ?? []) {
          if (f.rating === 1 || f.rating === -1) {
            next[fbKey(f.target_kind, f.target_index)] = f.rating;
          }
        }
        setRatings(next);
      })
      .catch(() => { /* non-fatal: thumbs just start unselected */ });

    return () => { cancelled = true; };
  }, [reportId, readOnly]);

  // Suggested setup changes for this lap. Independent of the coaching report,
  // and non-fatal: if it fails the block just doesn't render.
  useEffect(() => {
    let cancelled = false;
    setSetupSuggestions(null);
    if (readOnly) return;

    const params = new URLSearchParams({ session_uid: sessionUid, lap: String(lapNum) });
    fetch(`${SETUP_SUGGESTIONS_URL}?${params.toString()}`)
      .then(async (res) => (res.ok ? res.json() : null))
      .then((data: SetupSuggestionsResponse | null) => { if (!cancelled) setSetupSuggestions(data); })
      .catch(() => { /* non-fatal */ });

    return () => { cancelled = true; };
  }, [sessionUid, lapNum, readOnly]);

  const rate = useCallback(
    async (kind: FeedbackKind, index: number, value: Rating) => {
      if (!reportId) return;
      const key = fbKey(kind, index);
      const prev = ratings[key];

      // Optimistic update; reverted below if the save fails.
      setRatings((r) => ({ ...r, [key]: value }));
      setFeedbackError(null);

      try {
        const res = await fetch(FEEDBACK_URL, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            report_id: reportId,
            target_kind: kind,
            ...(kind === "summary" ? {} : { target_index: index }),
            rating: value,
          }),
        });
        if (!res.ok) {
          // Only the report's own driver can rate it; hide thumbs for anyone else.
          if (res.status === 403) setCanRate(false);
          const body = await res.json().catch(() => ({}));
          throw new Error(body.error ?? "failed to save feedback");
        }
      } catch (err) {
        setRatings((r) => {
          const next = { ...r };
          if (prev === undefined) delete next[key];
          else next[key] = prev;
          return next;
        });
        setFeedbackError(err instanceof Error ? err.message : String(err));
      }
    },
    [reportId, ratings],
  );

  if (loading) {
    return (
      <Panel title="PitBoss Coach" style={{ marginTop: 18 }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#5B6572", padding: "20px 0" }}>
          Analyzing lap {lapNum}…
        </div>
      </Panel>
    );
  }

  if (error) {
    return (
      <Panel title="PitBoss Coach" style={{ marginTop: 18 }}>
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#FF5C77", padding: "20px 0" }}>
          Failed to load coaching report: {error}
        </div>
      </Panel>
    );
  }

  if (!report) return null;

  const askCoach = (question: string) => {
    const answer = answerCoachQuestion(report, question, lapAnalysis);
    setExchange({ q: question, a: answer });
    speakLines([answer]);
  };

  const useSetupSuggestion = () => {
    if (!setupSuggestions) return;
    const payload = buildCoachSuggestionPayload(setupSuggestions);
    if (!payload) return;
    try {
      window.localStorage.setItem(COACH_SUGGESTION_KEY, JSON.stringify(payload));
    } catch {
      // Storage full or switched off: stay on the page rather than open the
      // generator with nothing pre-set.
      return;
    }
    router.push("/pitboss/setups");
  };

  const cmp = report.comparison;
  const ratingEnabled = !!reportId && canRate && !readOnly;

  // Merge corners and straights into one track-ordered list for rendering,
  // so the coaching timeline reads in the same order the car actually
  // drives the lap, rather than corners-then-straights.
  const segments: TrackSegment[] = [
    ...report.corners.map((c, i): TrackSegment => ({ kind: "corner", index: i, startDist: c.corner.entryDist, data: c })),
    ...report.straights.map((s, i): TrackSegment => ({ kind: "straight", index: i, startDist: s.straight.startDist, data: s })),
  ].sort((a, b) => a.startDist - b.startDist);

  return (
    <Panel
      title="PitBoss Coach"
      subtitle={`lap ${report.lapNum}${report.referenceLapNum != null ? ` vs lap ${report.referenceLapNum}${report.referenceSessionUid && report.referenceSessionUid !== sessionUid ? " (another session at this track)" : ""}` : ""}${report.narrativeSource === "deterministic" ? " · offline analysis" : ""}`}
      style={{ marginTop: 18 }}
    >
      <div style={{ display: "flex", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 12 }}>
        <VoiceMicButton
          label="Ask the coach"
          shareToken={shareToken}
          onText={askCoach}
          title="Ask about a corner, what you notice on this lap, where you lost time, or what to change next lap"
        />
        <span style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#5B6572" }}>
          Try: &quot;what did you notice on this lap?&quot;, &quot;what should I change in corner 3?&quot; or &quot;where did I lose time?&quot;
        </span>
      </div>

      {exchange && (
        <div style={{
          background: "#0E1116", border: "1px solid #1D2229", borderRadius: 6,
          padding: "10px 12px", marginBottom: 16,
          fontFamily: "'Inter', sans-serif", fontSize: 12.5, lineHeight: 1.5,
        }}>
          <div style={{ color: "#5B6572", marginBottom: 4 }}>You: {exchange.q}</div>
          <div style={{ color: "#00B8D9" }}>Coach: {exchange.a}</div>
        </div>
      )}

      {lapAnalysis && (
        <div style={{
          background: "#0E1116", border: "1px solid #1D2229", borderRadius: 6,
          padding: "12px 14px", marginBottom: 16,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", gap: 10, flexWrap: "wrap", marginBottom: 8 }}>
            <div style={{
              fontFamily: "'Titillium Web', sans-serif", fontWeight: 700, fontSize: 11.5,
              letterSpacing: "0.06em", textTransform: "uppercase", color: "#00B8D9",
            }}>
              Lap data reader · lap {lapAnalysis.lapNum}
            </div>
            <button
              type="button"
              onClick={() => speakLines([lapAnalysis.spokenSummary])}
              style={{
                background: "transparent", color: "#00B8D9", border: "1px solid #00B8D9",
                borderRadius: 4, padding: "3px 9px", fontFamily: "'JetBrains Mono', monospace",
                fontSize: 11, cursor: "pointer",
              }}
            >
              Read aloud
            </button>
          </div>
          <ul style={{ margin: 0, paddingLeft: 18 }}>
            {lapAnalysis.notes.map((note, i) => (
              <li key={i} style={{
                fontFamily: "'Inter', sans-serif", fontSize: 12.5, color: "#E7EAEE",
                lineHeight: 1.5, marginBottom: i < lapAnalysis.notes.length - 1 ? 4 : 0,
              }}>
                {note}
              </li>
            ))}
          </ul>
        </div>
      )}

      <div style={{
        fontFamily: "'Inter', sans-serif", fontSize: 13.5, color: "#E7EAEE",
        lineHeight: 1.55, marginBottom: 16,
      }}>
        {report.summaryText}
        {ratingEnabled && report.summaryText && (
          <ThumbsRow
            rating={ratings[fbKey("summary", -1)]}
            onRate={(v) => rate("summary", -1, v)}
            label="lap summary"
          />
        )}
      </div>

      {feedbackError && (
        <div style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 11.5, color: "#FF5C77", marginBottom: 12,
        }}>
          Couldn't save feedback: {feedbackError}
        </div>
      )}

      {report.suggestions.length > 0 && (
        <div style={{
          background: "#0E1116", border: "1px solid #1D2229", borderRadius: 6,
          padding: "12px 14px", marginBottom: 16,
        }}>
          <div style={{
            fontFamily: "'Titillium Web', sans-serif", fontWeight: 700, fontSize: 11.5,
            letterSpacing: "0.06em", textTransform: "uppercase", color: "#00C853", marginBottom: 8,
          }}>
            Next Lap
          </div>
          <ol style={{ margin: 0, paddingLeft: 18 }}>
            {report.suggestions.map((s: string, i: number) => (
              <li key={i} style={{
                fontFamily: "'Inter', sans-serif", fontSize: 12.5, color: "#E7EAEE",
                lineHeight: 1.5, marginBottom: i < report.suggestions.length - 1 ? 6 : 0,
              }}>
                {s}
                {ratingEnabled && (
                  <ThumbsRow
                    rating={ratings[fbKey("suggestion", i)]}
                    onRate={(v) => rate("suggestion", i, v)}
                    label={`next lap tip ${i + 1}`}
                  />
                )}
              </li>
            ))}
          </ol>
        </div>
      )}

      {setupSuggestions && <SetupSuggestionsBlock data={setupSuggestions} onUse={useSetupSuggestion} />}

      {report.ratingsTuned && (
        <div style={{
          fontFamily: "'JetBrains Mono', monospace", fontSize: 11, color: "#5B6572",
          marginBottom: 12,
        }}>
          Notes tuned from your past ratings
        </div>
      )}

      {cmp && (
        <div style={{
          display: "flex", gap: 18, flexWrap: "wrap",
          fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#B7BFC9",
          marginBottom: 16, padding: "10px 0", borderTop: "1px solid #1D2229", borderBottom: "1px solid #1D2229",
        }}>
          <div>
            <span style={{ color: "#5B6572" }}>TOTAL </span>
            <span style={{ color: cmp.totalDeltaSeconds <= 0 ? "#00C853" : "#FF5C77", fontWeight: 700 }}>
              {cmp.totalDeltaSeconds >= 0 ? "+" : ""}{cmp.totalDeltaSeconds.toFixed(3)}s
            </span>
          </div>
          <div><span style={{ color: "#5B6572" }}>S1 </span>{cmp.sectorDeltas.sector1 >= 0 ? "+" : ""}{cmp.sectorDeltas.sector1.toFixed(3)}</div>
          <div><span style={{ color: "#5B6572" }}>S2 </span>{cmp.sectorDeltas.sector2 >= 0 ? "+" : ""}{cmp.sectorDeltas.sector2.toFixed(3)}</div>
          <div><span style={{ color: "#5B6572" }}>S3 </span>{cmp.sectorDeltas.sector3 >= 0 ? "+" : ""}{cmp.sectorDeltas.sector3.toFixed(3)}</div>
          {cmp.biggestGainZone && (
            <div style={{ color: "#00C853" }}>
              Best gain {cmp.biggestGainZone.gainedSeconds.toFixed(2)}s @ {Math.round(cmp.biggestGainZone.startDist)}–{Math.round(cmp.biggestGainZone.endDist)}m
            </div>
          )}
          {cmp.biggestLossZone && (
            <div style={{ color: "#FF5C77" }}>
              Biggest loss {cmp.biggestLossZone.lostSeconds.toFixed(2)}s @ {Math.round(cmp.biggestLossZone.startDist)}–{Math.round(cmp.biggestLossZone.endDist)}m
            </div>
          )}
        </div>
      )}

      {segments.length === 0 ? (
        <div style={{ fontFamily: "'JetBrains Mono', monospace", fontSize: 12, color: "#5B6572" }}>
          No corners or straights detected for this lap.
        </div>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(280px, 1fr))", gap: 12 }}>
          {segments.map((seg) =>
            seg.kind === "corner"
              ? (
                <CornerCard
                  key={`corner-${seg.data.corner.id}`}
                  corner={seg.data}
                  rating={ratings[fbKey("corner", seg.index)]}
                  onRate={ratingEnabled ? (v) => rate("corner", seg.index, v) : undefined}
                />
              )
              : (
                <StraightCard
                  key={`straight-${seg.data.straight.id}`}
                  straight={seg.data}
                  rating={ratings[fbKey("straight", seg.index)]}
                  onRate={ratingEnabled ? (v) => rate("straight", seg.index, v) : undefined}
                />
              )
          )}
        </div>
      )}
    </Panel>
  );
}

"use client";

import Link from "next/link";
import { useState } from "react";

// Imports a CSV with one row per lap (the format the telemetry dashboard's
// "Laps CSV" button exports). Creates a new session with timing data only —
// there are no frames, so replay and lap stats stay empty.

const INGEST_URL = "/api/pitboss/setups/telemetry-csv-ingest";

type Status = "idle" | "uploading" | "success" | "error";

export default function CsvTelemetryImport({
  carClassCode,
  leagueId,
  disabled = false,
}: {
  carClassCode: string;
  leagueId: string;
  disabled?: boolean;
}) {
  const [status, setStatus] = useState<Status>("idle");
  const [message, setMessage] = useState<string | null>(null);
  const [sessionUid, setSessionUid] = useState<string | null>(null);

  async function onPick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;

    setStatus("uploading");
    setMessage(null);
    setSessionUid(null);

    const formData = new FormData();
    formData.append("file", file);
    formData.append("car_class_code", carClassCode);
    if (leagueId.trim()) formData.append("league_id", leagueId.trim());

    try {
      const res = await fetch(INGEST_URL, { method: "POST", body: formData });
      const body = await res.json().catch(() => null);
      if (!res.ok) {
        setStatus("error");
        setMessage(body?.error ?? `Import failed (${res.status}).`);
        return;
      }
      setStatus("success");
      setSessionUid(typeof body?.session_uid === "string" ? body.session_uid : null);
      const count = Number(body?.laps_imported ?? 0);
      setMessage(`${count} lap${count === 1 ? "" : "s"} imported from ${file.name}.`);
    } catch {
      setStatus("error");
      setMessage("Couldn't reach the server. Check your connection and try again.");
    }
  }

  const busy = disabled || status === "uploading";

  return (
    <section className="flex flex-col gap-3 rounded-lg border border-white/10 bg-gray-900/60 p-4">
      <div className="flex flex-col gap-1">
        <h2 className="text-sm font-medium text-white/80">Import laps from CSV</h2>
        <p className="text-xs text-white/40">
          One row per lap. Needs lap number, lap time and track columns. Works with the Laps CSV
          export. Timing and race engineer calls work; replay and lap stats need frames, so they
          stay empty.
        </p>
      </div>

      <div>
        <label
          className={`inline-block rounded-lg bg-white/10 px-4 py-3 text-sm font-semibold text-white ${
            busy ? "pointer-events-none opacity-50" : "cursor-pointer active:scale-[0.99]"
          }`}
        >
          {status === "uploading" ? "Importing…" : "Choose CSV"}
          <input
            type="file"
            accept=".csv,text/csv"
            disabled={busy}
            onChange={onPick}
            className="hidden"
          />
        </label>
      </div>

      {status !== "idle" && message && (
        <div
          role="status"
          className={`rounded-lg border px-4 py-3 text-sm ${
            status === "success"
              ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-300"
              : status === "error"
              ? "border-rise-red/30 bg-rise-red/10 text-rise-red"
              : "border-white/10 bg-white/5 text-white/70"
          }`}
        >
          <p>{message}</p>
          {status === "success" && sessionUid && (
            <Link
              href={`/pitboss/telemetry/${encodeURIComponent(sessionUid)}`}
              className="mt-2 inline-block font-semibold text-white underline"
            >
              Open session
            </Link>
          )}
        </div>
      )}
    </section>
  );
}

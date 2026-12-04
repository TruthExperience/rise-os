// src/app/pitboss/admin/WalletAdminControls.tsx
//
// Client-side controls shared by the cap dashboard and the wallet dashboard.
// Both pages are server components that read Supabase directly, so the writes
// go through /api/admin/* and then router.refresh() re-reads the page.
"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

type AmountEditorProps = {
  leagueId: string;
  walletId: string;
  /** "cap" edits the franchise's cap; "balance" edits its cash. */
  kind: "cap" | "balance";
  current: number;
  /** Prefix shown in the label, e.g. "£W11". */
  currency: string;
};

/**
 * Inline editor for one number on one wallet. A balance edit sends a reason,
 * because the API writes it into the wallet's ledger as a manual adjustment —
 * without that the balance would stop matching its own history and the
 * dashboards would flag the team as drifted.
 */
export function AmountEditor({ leagueId, walletId, kind, current, currency }: AmountEditorProps) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [value, setValue] = useState(String(current));
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(null);
    setBusy(true);
    try {
      const res = await fetch("/api/admin/wallets/adjust", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          leagueId,
          walletId,
          kind,
          amount: Number(value),
          reason: kind === "balance" ? reason : undefined,
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        updated?: number;
        previous?: number;
        value?: number;
      };
      if (!res.ok) {
        setError(json.error ?? `Request failed (${res.status})`);
        return;
      }
      setDone(
        json.updated === 0
          ? "Already at that amount — nothing changed."
          : `${kind === "cap" ? "Cap" : "Balance"} set to ${currency} ${
              json.value?.toLocaleString("en-US") ?? value
            }.`
      );
      setOpen(false);
      setReason("");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="mt-2">
      {!open ? (
        <button
          type="button"
          onClick={() => {
            setOpen(true);
            setValue(String(current));
            setDone(null);
            setError(null);
          }}
          className="text-[11px] text-[#8A8D93] underline decoration-dotted hover:text-[#EDEDEE]"
        >
          Edit {kind}
        </button>
      ) : (
        <form onSubmit={submit} className="mt-1 space-y-1.5">
          <label className="block text-[11px] text-[#8A8D93]">
            {kind} ({currency})
          </label>
          <input
            type="number"
            min={0}
            step="0.01"
            value={value}
            onChange={(e) => setValue(e.target.value)}
            className="w-full rounded-sm border border-[#232428] bg-[#0C0D0F] px-2 py-1 text-sm tabular-nums text-[#EDEDEE] focus:outline-none focus:ring-1 focus:ring-[#3A3C42]"
            required
          />
          {kind === "balance" && (
            <input
              type="text"
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="Reason (goes in the wallet ledger)"
              className="w-full rounded-sm border border-[#232428] bg-[#0C0D0F] px-2 py-1 text-xs text-[#EDEDEE] placeholder:text-[#5B5E64] focus:outline-none focus:ring-1 focus:ring-[#3A3C42]"
              required
            />
          )}
          <div className="flex items-center gap-2">
            <button
              type="submit"
              disabled={busy}
              className="rounded-sm bg-[#1F2E22] px-2 py-1 text-[11px] text-[#7CC28A] disabled:opacity-50"
            >
              {busy ? "Saving…" : "Save"}
            </button>
            <button
              type="button"
              onClick={() => setOpen(false)}
              className="rounded-sm border border-[#232428] px-2 py-1 text-[11px] text-[#8A8D93]"
            >
              Cancel
            </button>
          </div>
          {error && <p className="text-[11px] text-[#E8735C]">{error}</p>}
        </form>
      )}
      {done && <p className="mt-1 text-[11px] text-[#7CC28A]">{done}</p>}
    </div>
  );
}

type OpenSeasonFormProps = {
  leagueId: string;
  franchises: { id: string; division: string | null }[];
  divisions: string[];
  /** Suggested season, e.g. the next number after the newest one. */
  defaultSeason: string;
};

/**
 * Opens a fresh wallet for every franchise in a division and season by calling
 * the same endpoint the league uses today, so the season opening grant is
 * written to the ledger exactly once. Re-running it for a season that already
 * has wallets is a no-op on the money: the endpoint only creates missing rows.
 */
export function OpenSeasonForm({ leagueId, franchises, divisions, defaultSeason }: OpenSeasonFormProps) {
  const router = useRouter();
  const [season, setSeason] = useState(defaultSeason);
  const [division, setDivision] = useState(divisions[0] ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);

  // Franchises with no division of their own (W11's are all null) belong to the
  // division being opened; ones pinned to another division are left out.
  const eligible = franchises.filter(
    (f) => (f.division ?? null) === null || f.division === division
  );

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setDone(null);

    if (!division.trim()) {
      setError("Choose the division these wallets belong to.");
      return;
    }
    if (eligible.length === 0) {
      setError(`No franchises found for division ${division}.`);
      return;
    }
    if (!season.trim()) {
      setError("Enter the season these wallets are for.");
      return;
    }

    setBusy(true);
    try {
      const res = await fetch("/api/admin/wallets/initialize", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          leagueId,
          division: division.trim(),
          season: season.trim(),
          franchiseIds: eligible.map((f) => f.id),
        }),
      });
      const json = (await res.json().catch(() => ({}))) as {
        error?: string;
        initialized?: number;
        skipped?: number;
      };
      if (!res.ok) {
        setError(json.error ?? `Request failed (${res.status})`);
        return;
      }
      setDone(
        `Season ${season.trim()}: ${json.initialized ?? 0} wallet${
          (json.initialized ?? 0) === 1 ? "" : "s"
        } opened${json.skipped ? `, ${json.skipped} already existed` : ""}.`
      );
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Request failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
      <label className="text-[11px] uppercase tracking-wide text-[#8A8D93]">
        Season
        <input
          value={season}
          onChange={(e) => setSeason(e.target.value)}
          className="mt-1 block w-24 rounded-sm border border-[#232428] bg-[#0C0D0F] px-2 py-1.5 text-sm text-[#EDEDEE] focus:outline-none focus:ring-1 focus:ring-[#3A3C42]"
          required
        />
      </label>
      <label className="text-[11px] uppercase tracking-wide text-[#8A8D93]">
        Division
        <select
          value={division}
          onChange={(e) => setDivision(e.target.value)}
          className="mt-1 block rounded-sm border border-[#232428] bg-[#0C0D0F] px-2 py-1.5 text-sm text-[#EDEDEE] focus:outline-none focus:ring-1 focus:ring-[#3A3C42]"
        >
          {divisions.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>
      </label>
      <button
        type="submit"
        disabled={busy}
        className="rounded-sm bg-[#1F2E22] px-3 py-1.5 text-sm text-[#7CC28A] disabled:opacity-50"
      >
        {busy ? "Opening…" : `Open ${season ? `season ${season}` : "wallets"}`}
      </button>
      <span className="text-[11px] text-[#8A8D93]">
        {eligible.length} franchise{eligible.length === 1 ? "" : "s"} in {division || "this division"}
      </span>
      {error && <p className="w-full text-[11px] text-[#E8735C]">{error}</p>}
      {done && <p className="w-full text-[11px] text-[#7CC28A]">{done}</p>}
    </form>
  );
}

"use client";

// Creates, copies and removes the read-only engineer link for a session.
// The URL is built in the browser so it matches whatever host the viewer uses.

import React, { useEffect, useState } from "react";

const SHARE_URL = "/api/pitboss/telemetry/share";
const MONO = "'JetBrains Mono', monospace";

const btnStyle: React.CSSProperties = {
  background: "transparent",
  color: "#9AA3AF",
  border: "1px solid #2B313A",
  borderRadius: 4,
  padding: "6px 10px",
  fontFamily: MONO,
  fontSize: 11,
  cursor: "pointer",
};

export default function EngineerLinkControl({ sessionUid }: { sessionUid: string }) {
  const [token, setToken] = useState<string | null>(null);
  const [origin, setOrigin] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  useEffect(() => {
    let cancelled = false;
    fetch(`${SHARE_URL}?session_uid=${encodeURIComponent(sessionUid)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data: { token?: string | null } | null) => {
        if (!cancelled && data?.token) setToken(data.token);
      })
      .catch(() => { /* no existing link shown */ });
    return () => { cancelled = true; };
  }, [sessionUid]);

  useEffect(() => {
    if (!copied) return;
    const id = window.setTimeout(() => setCopied(false), 2000);
    return () => window.clearTimeout(id);
  }, [copied]);

  async function createLink() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(SHARE_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_uid: sessionUid }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.token) {
        throw new Error(data?.error ?? "Could not create the engineer link.");
      }
      setToken(data.token);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not create the engineer link.");
    } finally {
      setBusy(false);
    }
  }

  async function removeLink() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(SHARE_URL, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ session_uid: sessionUid }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.error ?? "Could not remove the engineer link.");
      }
      setToken(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not remove the engineer link.");
    } finally {
      setBusy(false);
    }
  }

  async function copyLink() {
    if (!token) return;
    try {
      await navigator.clipboard.writeText(`${origin}/pitboss/telemetry/share/${token}`);
      setCopied(true);
    } catch {
      setError("Copy failed. Select the link and copy it.");
    }
  }

  const url = token ? `${origin}/pitboss/telemetry/share/${token}` : "";

  return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
      {token ? (
        <>
          <input
            readOnly
            value={url}
            aria-label="Engineer link"
            onFocus={(e) => e.currentTarget.select()}
            style={{
              ...btnStyle,
              width: 250,
              maxWidth: "60vw",
              color: "#E7EAEE",
              background: "#0B0E11",
              cursor: "text",
            }}
          />
          <button type="button" onClick={copyLink} style={btnStyle}>
            {copied ? "Copied" : "Copy"}
          </button>
          <button type="button" onClick={removeLink} disabled={busy} style={{ ...btnStyle, color: "#FF5C77" }}>
            Remove
          </button>
        </>
      ) : (
        <button type="button" onClick={createLink} disabled={busy} style={btnStyle}>
          {busy ? "Creating…" : "Engineer link"}
        </button>
      )}
      {error && (
        <span role="alert" style={{ fontFamily: MONO, fontSize: 11, color: "#FF5C77" }}>
          {error}
        </span>
      )}
    </div>
  );
}

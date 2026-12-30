"use client";

import { useEffect, useState } from "react";
import type { CampaignCollectible, CampaignGame } from "@/lib/warboss/types";

type NavItem = {
  id: string;
  label: string;
  number: number | null;
  kind: "overview" | "mission" | "safehouse" | "endgame";
  collectibles: number;
};

const KIND_LABEL: Record<string, string> = {
  mission: "Mission",
  safehouse: "Safehouse",
  endgame: "Endgame",
};

function kindLabel(kind: string): string {
  if (kind === "safehouse") return "The Rook · Safehouse";
  return KIND_LABEL[kind] ?? "Mission";
}

function CollectibleCard({
  item,
  index,
  accent,
}: {
  item: CampaignCollectible;
  index: number;
  accent: string;
}) {
  return (
    <li className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
      <div className="flex items-start gap-3">
        <span
          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[10px] font-black text-[#090B08]"
          style={{ backgroundColor: accent }}
        >
          {index + 1}
        </span>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <p className="text-sm font-bold text-white">{item.name}</p>
            <span
              className="rounded-full border px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider"
              style={{
                borderColor: `${accent}55`,
                color: accent,
                backgroundColor: `${accent}12`,
              }}
            >
              {item.type}
            </span>
            {item.zone && (
              <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white/45">
                {item.zone}
              </span>
            )}
            {item.code && (
              <span className="rounded-full border border-white/15 bg-black/30 px-2 py-0.5 font-mono text-[10px] font-bold tracking-wider text-white/80">
                Code {item.code}
              </span>
            )}
          </div>
          <p className="mt-1.5 text-xs leading-relaxed text-white/60">
            {item.location}
          </p>
          {item.note && (
            <p className="mt-1 text-[11px] leading-relaxed text-white/40">
              {item.note}
            </p>
          )}
        </div>
      </div>
    </li>
  );
}

export default function CampaignDialog({
  game,
  onClose,
}: {
  game: CampaignGame | null;
  onClose: () => void;
}) {
  const [selectedId, setSelectedId] = useState("overview");
  const gameId = game?.id ?? null;

  useEffect(() => {
    setSelectedId("overview");
  }, [gameId]);

  if (!game) return null;

  const items: NavItem[] = [
    {
      id: "overview",
      label: "Overview",
      number: null,
      kind: "overview",
      collectibles: 0,
    },
    ...game.missions.map((mission) => ({
      id: mission.id,
      label: mission.name,
      number: mission.number,
      kind: mission.kind,
      collectibles: mission.collectibles.length,
    })),
  ];

  const mission = game.missions.find((item) => item.id === selectedId) ?? null;
  const missionIndex = mission
    ? game.missions.findIndex((item) => item.id === mission.id)
    : -1;
  const prevMission = missionIndex > 0 ? game.missions[missionIndex - 1] : null;
  const nextMission =
    missionIndex >= 0 && missionIndex < game.missions.length - 1
      ? game.missions[missionIndex + 1]
      : null;

  return (
    <div
      className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="campaign-dialog-title"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Close campaign walkthrough"
        onClick={onClose}
        className="absolute inset-0 h-full w-full cursor-default bg-black/80 backdrop-blur-sm"
      />

      <div className="relative flex h-[92dvh] w-full max-w-5xl flex-col overflow-hidden rounded-t-3xl border border-white/10 bg-[#0D110C] shadow-2xl sm:h-[88vh] sm:max-h-[90vh] sm:rounded-3xl">
        <div
          aria-hidden
          className="h-1 w-full shrink-0"
          style={{ backgroundColor: game.accent }}
        />

        <div className="flex shrink-0 items-start justify-between gap-4 border-b border-white/[0.07] p-5 sm:px-6 sm:py-5">
          <div>
            <p
              className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em]"
              style={{ color: game.accent }}
            >
              Campaign walkthrough // {game.subtitle}
            </p>
            <h3
              id="campaign-dialog-title"
              className="mt-2.5 text-2xl font-black leading-tight tracking-tight text-white sm:text-3xl"
            >
              {game.title}
            </h3>
          </div>

          <button
            autoFocus
            type="button"
            onClick={onClose}
            aria-label="Close campaign walkthrough"
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-white/15 bg-white/[0.04] text-white/70 transition hover:bg-white/10 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]"
          >
            <svg
              viewBox="0 0 20 20"
              className="h-4 w-4"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              aria-hidden
            >
              <path d="M5 5l10 10M15 5L5 15" strokeLinecap="round" />
            </svg>
          </button>
        </div>

        <div className="flex min-h-0 flex-1 flex-col md:flex-row">
          <nav
            aria-label="Campaign chapters"
            className="flex shrink-0 gap-2 overflow-x-auto border-b border-white/[0.07] p-3 md:w-64 md:flex-col md:gap-1 md:overflow-x-hidden md:overflow-y-auto md:border-b-0 md:border-r"
          >
            {items.map((item) => {
              const active = selectedId === item.id;
              const code =
                item.kind === "overview"
                  ? "00"
                  : item.number !== null
                    ? String(item.number).padStart(2, "0")
                    : "EX";
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedId(item.id)}
                  aria-current={active ? "true" : undefined}
                  className={`flex shrink-0 items-center gap-2 rounded-xl border px-3 py-2 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43] md:w-full ${
                    active
                      ? "border-white/20 bg-white/[0.08] text-white"
                      : "border-transparent text-white/55 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <span
                    className="font-mono text-[10px] font-bold"
                    style={{ color: active ? game.accent : undefined }}
                  >
                    {code}
                  </span>
                  <span className="whitespace-nowrap text-xs font-semibold md:whitespace-normal">
                    {item.label}
                  </span>
                  {item.kind === "safehouse" && (
                    <span className="rounded-full border border-white/10 px-1.5 py-0.5 font-mono text-[8px] uppercase tracking-wider text-white/35">
                      Rook
                    </span>
                  )}
                  {item.collectibles > 0 && (
                    <span className="ml-auto rounded-full border border-white/10 px-1.5 py-0.5 font-mono text-[9px] text-white/45">
                      {item.collectibles}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-5 pb-[max(1.5rem,env(safe-area-inset-bottom))] sm:p-6">
            {mission ? (
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: game.accent }}
                  >
                    {mission.number !== null
                      ? `Chapter ${String(mission.number).padStart(2, "0")}`
                      : "Bonus chapter"}{" "}
                    // {kindLabel(mission.kind)}
                  </span>
                </div>
                <h4 className="mt-2 text-2xl font-black leading-tight tracking-tight text-white">
                  {mission.name}
                </h4>
                <p className="mt-2 text-sm leading-relaxed text-white/55">
                  {mission.summary}
                </p>

                <div className="mt-7">
                  <h5 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                    Walkthrough
                  </h5>
                  <ol className="mt-3 space-y-4">
                    {mission.steps.map((step, index) => (
                      <li key={step.heading} className="flex gap-3">
                        <span
                          className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-md border border-white/10 bg-white/[0.03] font-mono text-[10px] font-bold text-white/60"
                        >
                          {index + 1}
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-bold text-white">
                            {step.heading}
                          </p>
                          <p className="mt-1 text-sm leading-relaxed text-white/60">
                            {step.body}
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </div>

                {mission.tips && mission.tips.length > 0 && (
                  <div className="mt-7 rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                    <h5 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                      Tips
                    </h5>
                    <ul className="mt-2 space-y-2">
                      {mission.tips.map((tip) => (
                        <li
                          key={tip}
                          className="flex gap-2.5 text-xs leading-relaxed text-white/60"
                        >
                          <span
                            aria-hidden
                            className="mt-[6px] h-1 w-1 shrink-0 rounded-sm"
                            style={{ backgroundColor: game.accent }}
                          />
                          <span>{tip}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                <div className="mt-7">
                  <div className="flex flex-wrap items-center gap-2">
                    <h5 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                      Collectibles
                    </h5>
                    <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[10px] text-white/50">
                      {mission.collectibles.length}
                    </span>
                  </div>

                  {mission.collectibleNote && (
                    <p className="mt-2 text-xs leading-relaxed text-white/50">
                      {mission.collectibleNote}
                    </p>
                  )}

                  {mission.collectibles.length > 0 && (
                    <ul className="mt-3 space-y-3">
                      {mission.collectibles.map((item, index) => (
                        <CollectibleCard
                          key={item.name}
                          item={item}
                          index={index}
                          accent={game.accent}
                        />
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[11px] leading-relaxed text-white/40">
                    Walkthrough source:{" "}
                    <a
                      href={mission.source.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="font-semibold text-white/70 underline decoration-white/20 underline-offset-4 transition hover:text-white"
                    >
                      {mission.source.name} ↗
                    </a>
                  </p>
                  <div className="flex shrink-0 gap-2">
                    {prevMission && (
                      <button
                        type="button"
                        onClick={() => setSelectedId(prevMission.id)}
                        className="rounded-xl border border-white/15 bg-white/[0.04] px-3 py-2 text-xs font-semibold text-white/75 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]"
                      >
                        ← Previous
                      </button>
                    )}
                    {nextMission && (
                      <button
                        type="button"
                        onClick={() => setSelectedId(nextMission.id)}
                        className="rounded-xl px-3 py-2 text-xs font-bold text-[#090B08] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                        style={{ backgroundColor: game.accent }}
                      >
                        Next chapter →
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div>
                <p
                  className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                  style={{ color: game.accent }}
                >
                  Campaign overview
                </p>
                <h4 className="mt-2 text-2xl font-black leading-tight tracking-tight text-white">
                  {game.shortName} campaign
                </h4>
                <p className="mt-3 text-sm leading-relaxed text-white/60">
                  {game.overview}
                </p>

                <dl className="mt-5 grid gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                    <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                      Chapters
                    </dt>
                    <dd className="mt-1 text-lg font-black text-white">
                      {game.missions.length}
                    </dd>
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                    <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                      Collectibles
                    </dt>
                    <dd className="mt-1 text-lg font-black text-white">
                      {game.collectibleTotals.reduce(
                        (total, item) => total + item.count,
                        0,
                      )}
                    </dd>
                  </div>
                  <div className="rounded-2xl border border-white/[0.08] bg-white/[0.025] p-4">
                    <dt className="font-mono text-[9px] uppercase tracking-[0.16em] text-white/35">
                      Length
                    </dt>
                    <dd className="mt-1 text-xs font-semibold leading-relaxed text-white/75">
                      {game.length}
                    </dd>
                  </div>
                </dl>

                <div className="mt-7">
                  <h5 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                    Difficulty and rules
                  </h5>
                  <ul className="mt-3 space-y-2">
                    {game.difficulty.map((line) => (
                      <li
                        key={line}
                        className="flex gap-2.5 text-sm leading-relaxed text-white/60"
                      >
                        <span
                          aria-hidden
                          className="mt-[8px] h-1 w-1 shrink-0 rounded-sm"
                          style={{ backgroundColor: game.accent }}
                        />
                        <span>{line}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7">
                  <h5 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                    Collectibles
                  </h5>
                  <p className="mt-2 text-sm leading-relaxed text-white/60">
                    {game.collectibleSummary}
                  </p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {game.collectibleTotals.map((item) => (
                      <span
                        key={item.label}
                        className="rounded-full border px-3 py-1 font-mono text-[10px] uppercase tracking-wider"
                        style={{
                          borderColor: `${game.accent}55`,
                          color: game.accent,
                          backgroundColor: `${game.accent}12`,
                        }}
                      >
                        {item.count} {item.label}
                      </span>
                    ))}
                  </div>
                </div>

                {(game.extraSections ?? []).map((section) => (
                  <div key={section.heading} className="mt-7">
                    <h5 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                      {section.heading}
                    </h5>
                    {section.body && (
                      <p className="mt-2 text-sm leading-relaxed text-white/60">
                        {section.body}
                      </p>
                    )}
                    {section.bullets && (
                      <ul className="mt-3 space-y-2">
                        {section.bullets.map((bullet) => (
                          <li
                            key={bullet}
                            className="flex gap-2.5 text-xs leading-relaxed text-white/60"
                          >
                            <span
                              aria-hidden
                              className="mt-[6px] h-1 w-1 shrink-0 rounded-sm"
                              style={{ backgroundColor: game.accent }}
                            />
                            <span>{bullet}</span>
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}

                <div className="mt-7">
                  <h5 className="font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-white/45">
                    Sources
                  </h5>
                  <ul className="mt-3 space-y-2">
                    {game.sources.map((source) => (
                      <li key={`${source.name}-${source.url}`}>
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="group block rounded-xl border border-white/[0.08] bg-white/[0.025] px-3 py-2.5 transition hover:border-white/20 hover:bg-white/[0.05]"
                        >
                          <span className="flex items-center justify-between gap-2 text-xs font-bold text-white/80 transition group-hover:text-white">
                            <span>
                              {source.name}
                              <span className="ml-2 font-normal text-white/45">
                                {source.note}
                              </span>
                            </span>
                            <span aria-hidden className="shrink-0 text-white/40">
                              ↗
                            </span>
                          </span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex flex-col gap-3 rounded-2xl border border-white/10 bg-white/[0.025] p-4 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-[11px] leading-relaxed text-white/40">
                    Text is a short rewrite of the linked sources. Open them for
                    images, video and updates. Sources read Dec 30, 2026.
                  </p>
                  <button
                    type="button"
                    onClick={() => setSelectedId(game.missions[0].id)}
                    className="shrink-0 rounded-xl px-4 py-2.5 text-xs font-bold text-[#090B08] transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
                    style={{ backgroundColor: game.accent }}
                  >
                    Start chapter 1 →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

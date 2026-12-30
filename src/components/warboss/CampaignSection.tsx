"use client";

import type { CampaignGame } from "@/lib/warboss/types";
import {
  CAMPAIGN_CHAPTER_COUNT,
  CAMPAIGN_COLLECTIBLE_COUNT,
  CAMPAIGN_GAMES,
  campaignCollectibleCount,
} from "@/lib/warboss/campaign";
import SectionTag from "./SectionTag";

export default function CampaignSection({
  onOpen,
}: {
  onOpen: (game: CampaignGame) => void;
}) {
  return (
    <section
      id="campaign"
      className="scroll-mt-24 border-b border-white/[0.07] py-16 sm:py-20"
    >
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <SectionTag number="03">Campaign guides</SectionTag>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Play the story. Find it all.
            </h2>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-base">
              Full mission-by-mission walkthroughs for the four shooters with a
              story campaign. Every chapter has simple steps and all published
              collectibles, built from IGN walkthroughs, PowerPyx collectible
              guides and Shacknews on Battlefield 6.
            </p>
          </div>
          <span className="shrink-0 self-start rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/40 sm:self-auto">
            {CAMPAIGN_GAMES.length} games · {CAMPAIGN_CHAPTER_COUNT} chapters ·{" "}
            {CAMPAIGN_COLLECTIBLE_COUNT} collectibles
          </span>
        </div>

        <div className="mt-8 grid gap-4 md:grid-cols-2">
          {CAMPAIGN_GAMES.map((game) => {
            const collectibles = campaignCollectibleCount(game);
            return (
              <button
                key={game.id}
                type="button"
                onClick={() => onOpen(game)}
                aria-haspopup="dialog"
                className="group relative flex flex-col overflow-hidden rounded-2xl border border-white/10 bg-[#0D110C] p-5 text-left transition hover:border-white/25 hover:bg-[#11160F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43] motion-safe:hover:-translate-y-0.5 sm:p-6"
              >
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-0 h-0.5 opacity-80"
                  style={{ backgroundColor: game.accent }}
                />

                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                    <span style={{ color: game.accent }}>CAMPAIGN</span>
                    <span aria-hidden className="h-px w-4 bg-white/20" />
                    {game.missions.length} chapters
                  </span>
                  <span className="shrink-0 font-mono text-[10px] uppercase tracking-wider text-white/30">
                    {collectibles} collectibles
                  </span>
                </div>

                <h3
                  className="mt-5 text-xl font-extrabold leading-tight tracking-tight text-white sm:text-2xl"
                  style={{ color: game.accent }}
                >
                  {game.shortName}
                </h3>
                <p className="mt-1 text-sm font-semibold text-white/65">
                  {game.subtitle}
                </p>
                <p className="mt-2.5 flex-1 text-sm leading-relaxed text-white/50">
                  {game.overview}
                </p>

                <div className="mt-5 flex flex-wrap items-center gap-2">
                  {game.collectibleTotals.map((item) => (
                    <span
                      key={item.label}
                      className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-white/45"
                    >
                      {item.count} {item.label}
                    </span>
                  ))}
                  <span className="rounded-full border border-white/10 bg-white/[0.03] px-2.5 py-1 font-mono text-[9px] uppercase tracking-wider text-white/45">
                    {game.length.replace(/\.$/, "")}
                  </span>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-white/[0.07] pt-4">
                  <span className="text-xs font-semibold text-white/65 transition group-hover:text-white">
                    Open the walkthrough
                  </span>
                  <span
                    aria-hidden
                    className="flex h-8 w-8 items-center justify-center rounded-full border border-white/10 text-sm text-white/55 transition group-hover:border-white/25 group-hover:text-white"
                  >
                    →
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}

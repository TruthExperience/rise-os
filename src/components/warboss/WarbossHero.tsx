"use client";

import type { CSSProperties } from "react";
import type { GameId } from "@/lib/warboss/types";
import { BRAND_ACCENT, GAMES, SNAPSHOT_DATE, WEAPONS, weaponsForGame } from "@/lib/warboss/weapons";
import { GUIDES } from "@/lib/warboss/guides";
import { CAMPAIGN_GAMES } from "@/lib/warboss/campaign";

const FEATURED_BOARDS: GameId[] = [
  "warzone",
  "mw4-mp",
  "mw4-dmz",
  "delta-force-warfare",
  "wardogs",
  "battlefield-6",
  "battlefield-redsec",
];

const TOP_PICKS = FEATURED_BOARDS.map((id) => ({
  game: GAMES.find((item) => item.id === id)!,
  weapon: weaponsForGame(id)[0],
}));

const HERO_STATS = [
  { value: WEAPONS.length, label: "Build sheets" },
  { value: GAMES.length, label: "Game boards" },
  { value: GUIDES.length, label: "Field guides" },
  { value: CAMPAIGN_GAMES.length, label: "Campaigns" },
];

const GRID_STYLE: CSSProperties = {
  backgroundImage:
    "linear-gradient(rgba(255,255,255,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.045) 1px, transparent 1px)",
  backgroundSize: "48px 48px",
  maskImage: "linear-gradient(to bottom, black, transparent 92%)",
  WebkitMaskImage: "linear-gradient(to bottom, black, transparent 92%)",
};

export default function WarbossHero({
  onPick,
}: {
  onPick: (gameId: GameId, weaponId: string) => void;
}) {
  return (
    <section className="relative overflow-hidden border-b border-white/[0.07]">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={GRID_STYLE}
      />
      <div
        aria-hidden
        className="pointer-events-none absolute -left-40 -top-52 h-[34rem] w-[34rem] rounded-full opacity-[0.09] blur-[110px]"
        style={{ backgroundColor: BRAND_ACCENT }}
      />

      <div className="relative mx-auto grid w-full max-w-6xl gap-12 px-4 pb-16 pt-14 sm:px-6 sm:pb-20 sm:pt-20 lg:grid-cols-[1.12fr_0.88fr] lg:items-center lg:gap-14 lg:px-8">
        <div>
          <p className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.16em] text-white/60">
            <span
              aria-hidden
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: BRAND_ACCENT }}
            />
            Tactical field guide // live shooter boards
          </p>

          <h1 className="mt-6 text-[2.9rem] font-black uppercase leading-[0.9] tracking-[-0.045em] text-white sm:text-6xl md:text-7xl lg:text-[5.3rem]">
            Know what
            <br />
            <span style={{ color: BRAND_ACCENT }}>wins.</span>
          </h1>

          <p className="mt-6 max-w-xl text-base leading-relaxed text-white/60 sm:text-lg">
            Every live board, from Call of Duty and Battlefield to Delta Force,
            WARDOGS, PUBG: Battlegrounds, Rainbow Six Siege X and ARC Raiders,
            with its full build, tier where published and source. Warzone's
            Legacy guns, CODM's Battle Royale coverage, Black Ops 7 and Black
            Ops 6 Zombies tiers, DMZ: Recon rules and each board's coverage are
            noted on the boards. The campaign section adds full walkthroughs
            and collectibles for Modern Warfare 4, Black Ops 7, Black Ops 6
            and Battlefield 6. Pick a game or mode, copy the build, then get
            back to the match.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <a
              href="#meta"
              className="inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-bold transition hover:brightness-105 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[#080A08]"
              style={{ backgroundColor: BRAND_ACCENT, color: "#090B08" }}
            >
              Open the meta board <span aria-hidden>↓</span>
            </a>
            <a
              href="#guides"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-semibold text-white/85 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]"
            >
              Read the field guides
            </a>
            <a
              href="#campaign"
              className="inline-flex items-center gap-2 rounded-xl border border-white/15 bg-white/[0.04] px-5 py-3.5 text-sm font-semibold text-white/85 transition hover:bg-white/[0.08] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]"
            >
              Campaign walkthroughs
            </a>
          </div>

          <p className="mt-3 text-xs text-white/35">
            Free to browse. No sign-in needed.
          </p>

          <dl className="mt-10 grid max-w-lg grid-cols-2 gap-4 border-t border-white/10 pt-6 sm:grid-cols-4">
            {HERO_STATS.map((stat) => (
              <div key={stat.label}>
                <dd className="text-2xl font-black leading-none text-white sm:text-3xl">
                  {stat.value}
                </dd>
                <dt className="mt-1.5 font-mono text-[9px] uppercase tracking-[0.14em] text-white/35 sm:text-[10px]">
                  {stat.label}
                </dt>
              </div>
            ))}
          </dl>
        </div>

        <div className="rounded-3xl border border-white/10 bg-[#0D110C]/95 p-4 shadow-[0_24px_80px_rgba(0,0,0,0.45)] sm:p-5">
          <div className="flex items-center justify-between gap-3 border-b border-white/[0.07] pb-4">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.22em] text-white/40">
                Top of the meta
              </p>
              <p className="mt-1 text-sm font-bold text-white">
                Featured picks from seven live boards. Full build inside.
              </p>
            </div>
            <span className="shrink-0 rounded-full border border-white/10 px-2.5 py-1 font-mono text-[9px] uppercase tracking-widest text-white/45">
              Snapshot
            </span>
          </div>

          <div className="mt-4 space-y-3">
            {TOP_PICKS.map(({ game, weapon }) => (
              <button
                key={game.id}
                type="button"
                onClick={() => onPick(game.id, weapon.id)}
                className="group relative w-full overflow-hidden rounded-2xl border border-white/10 bg-white/[0.025] p-4 text-left transition hover:border-white/25 hover:bg-white/[0.05] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43]"
              >
                <span
                  aria-hidden
                  className="absolute inset-y-0 left-0 w-1"
                  style={{ backgroundColor: game.accent }}
                />
                <div className="flex items-center justify-between gap-2">
                  <span
                    className="font-mono text-[10px] font-semibold uppercase tracking-[0.16em]"
                    style={{ color: game.accent }}
                  >
                    {game.name} <span className="text-white/25">//</span>{" "}
                    <span className="text-white/45">{weapon.rankLabel}</span>
                  </span>
                  <span
                    className="flex h-6 w-6 shrink-0 items-center justify-center rounded-md font-mono text-[11px] font-black text-[#090B08]"
                    style={{ backgroundColor: game.accent }}
                  >
                    {weapon.tier}
                  </span>
                </div>

                <div className="mt-3 flex items-end justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-2xl font-black uppercase leading-none tracking-tight text-white">
                      {weapon.name}
                    </p>
                    <p className="mt-1.5 text-xs text-white/45">
                      {weapon.className} · {weapon.roleLabel}
                    </p>
                  </div>
                  <span className="shrink-0 pb-0.5 text-xs font-semibold text-white/55 transition group-hover:text-white">
                    Open build <span aria-hidden>→</span>
                  </span>
                </div>
              </button>
            ))}
          </div>

          <p className="mt-4 text-center font-mono text-[9px] uppercase tracking-[0.14em] text-white/30">
            Snapshot {SNAPSHOT_DATE} · Sources linked on every sheet
          </p>
        </div>
      </div>
    </section>
  );
}

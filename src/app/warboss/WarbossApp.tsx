"use client";

import { useEffect, useMemo, useState } from "react";
import type { CampaignGame, GameId, Guide, Weapon } from "@/lib/warboss/types";
import { tierBadgeStyle } from "@/lib/warboss/tier";
import {
  GAMES,
  GAME_BY_ID,
  SNAPSHOT_DATE,
  weaponsForGame,
} from "@/lib/warboss/weapons";
import CampaignDialog from "@/components/warboss/CampaignDialog";
import CampaignSection from "@/components/warboss/CampaignSection";
import GuideDialog from "@/components/warboss/GuideDialog";
import GuidesSection from "@/components/warboss/GuidesSection";
import LoadoutDetail from "@/components/warboss/LoadoutDetail";
import SectionTag from "@/components/warboss/SectionTag";
import SourcesSection from "@/components/warboss/SourcesSection";
import WarbossHero from "@/components/warboss/WarbossHero";
import WarbossMobileSheet from "@/components/warboss/WarbossMobileSheet";
import { WarbossFooter, WarbossHeader } from "@/components/warboss/WarbossChrome";

const INITIAL_GAME = GAMES[0];
const INITIAL_WEAPON = weaponsForGame(INITIAL_GAME.id)[0];

function matchesQuery(weapon: Weapon, query: string): boolean {
  if (!query) return true;

  const haystack = [
    weapon.name,
    weapon.className,
    weapon.rankLabel,
    weapon.roleLabel,
    ...weapon.build.flatMap((slot) => [slot.slot, slot.item]),
  ]
    .join(" ")
    .toLowerCase();

  return query
    .split(/\s+/)
    .filter(Boolean)
    .every((term) => haystack.includes(term));
}

export default function WarbossApp() {
  const [gameId, setGameId] = useState<GameId>(INITIAL_GAME.id);
  const [classFilter, setClassFilter] = useState("All");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState(INITIAL_WEAPON.id);
  const [sheetOpen, setSheetOpen] = useState(false);
  const [guide, setGuide] = useState<Guide | null>(null);
  const [campaign, setCampaign] = useState<CampaignGame | null>(null);

  const game = GAME_BY_ID[gameId];
  const gameWeapons = useMemo(() => weaponsForGame(gameId), [gameId]);
  const classes = useMemo(
    () => ["All", ...Array.from(new Set(gameWeapons.map((weapon) => weapon.className)))],
    [gameWeapons],
  );
  const filteredWeapons = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return gameWeapons.filter(
      (weapon) =>
        (classFilter === "All" || weapon.className === classFilter) &&
        matchesQuery(weapon, normalizedQuery),
    );
  }, [classFilter, gameWeapons, query]);

  const activeWeapon =
    filteredWeapons.find((weapon) => weapon.id === selectedId) ??
    filteredWeapons[0] ??
    null;

  useEffect(() => {
    if (!sheetOpen && !guide && !campaign) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setSheetOpen(false);
        setGuide(null);
        setCampaign(null);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [campaign, guide, sheetOpen]);

  function switchGame(nextGameId: GameId) {
    if (nextGameId === gameId) return;
    const nextWeapons = weaponsForGame(nextGameId);
    setGameId(nextGameId);
    setClassFilter("All");
    setQuery("");
    setSheetOpen(false);
    if (nextWeapons.length > 0) setSelectedId(nextWeapons[0].id);
  }

  function pickClass(nextClass: string) {
    setClassFilter(nextClass);
    const normalizedQuery = query.trim().toLowerCase();
    const next = gameWeapons.filter(
      (weapon) =>
        (nextClass === "All" || weapon.className === nextClass) &&
        matchesQuery(weapon, normalizedQuery),
    );
    if (next.length > 0 && !next.some((weapon) => weapon.id === selectedId)) {
      setSelectedId(next[0].id);
    }
  }

  function updateQuery(nextQuery: string) {
    setQuery(nextQuery);
    const normalizedQuery = nextQuery.trim().toLowerCase();
    const next = gameWeapons.filter(
      (weapon) =>
        (classFilter === "All" || weapon.className === classFilter) &&
        matchesQuery(weapon, normalizedQuery),
    );
    if (next.length > 0 && !next.some((weapon) => weapon.id === selectedId)) {
      setSelectedId(next[0].id);
    }
  }

  function resetFilters() {
    setClassFilter("All");
    setQuery("");
    if (gameWeapons.length > 0) setSelectedId(gameWeapons[0].id);
  }

  function handleWeaponClick(weapon: Weapon) {
    setSelectedId(weapon.id);
    if (
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches
    ) {
      setSheetOpen(true);
    }
  }

  function focusWeapon(nextGameId: GameId, weaponId: string) {
    const nextWeapons = weaponsForGame(nextGameId);
    const target =
      nextWeapons.find((weapon) => weapon.id === weaponId) ?? nextWeapons[0];

    setGameId(nextGameId);
    setClassFilter("All");
    setQuery("");
    if (target) setSelectedId(target.id);

    const isMobile =
      typeof window !== "undefined" &&
      window.matchMedia("(max-width: 1023px)").matches;

    window.requestAnimationFrame(() => {
      document.getElementById("meta")?.scrollIntoView({
        behavior: isMobile ? "auto" : "smooth",
        block: "start",
      });
      if (isMobile && target) setSheetOpen(true);
    });
  }

  return (
    <main className="min-h-screen bg-[#080A08] text-white selection:bg-[#D9FF43] selection:text-black">
      <WarbossHeader />
      <WarbossHero onPick={focusWeapon} />

      <section
        id="meta"
        className="scroll-mt-20 border-b border-white/[0.07] py-16 sm:py-20"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div>
              <SectionTag number="01">Meta board</SectionTag>
              <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl">
                What wins right now.
              </h2>
              <p className="mt-3 max-w-2xl text-sm leading-relaxed text-white/55 sm:text-base">
                Every weapon on each board is here. Pick a game or mode, filter
                by class and open any weapon for its full build, tier and
                source.
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-2 self-start rounded-full border border-white/10 bg-white/[0.03] px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.14em] text-white/45 lg:self-auto">
              <span
                aria-hidden
                className="h-1.5 w-1.5 rounded-full bg-[#D9FF43]"
              />
              Snapshot · {SNAPSHOT_DATE}
            </div>
          </div>

          <div
            role="group"
            aria-label="Choose a game and mode"
            className="mt-8 space-y-5"
          >
            {Array.from(new Set(GAMES.map((item) => item.franchise))).map(
              (franchise) => {
                const boards = GAMES.filter(
                  (item) => item.franchise === franchise,
                );
                return (
                  <div key={franchise}>
                    <div className="mb-2 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">
                      <span>{franchise}</span>
                      <span aria-hidden className="h-px flex-1 bg-white/10" />
                      <span>
                        {boards.length} {boards.length === 1 ? "board" : "boards"}
                      </span>
                    </div>
                    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                      {boards.map((item) => {
                        const active = item.id === gameId;
                        const count = weaponsForGame(item.id).length;
                        return (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => switchGame(item.id)}
                            aria-pressed={active}
                            className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3.5 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43] ${
                              active
                                ? "border-transparent"
                                : "border-white/10 bg-white/[0.02] text-white/60 hover:border-white/20 hover:bg-white/[0.05] hover:text-white"
                            }`}
                            style={
                              active
                                ? { backgroundColor: item.accent, color: "#090B08" }
                                : undefined
                            }
                          >
                            <span className="min-w-0">
                              <span className="block truncate text-sm font-extrabold uppercase tracking-tight">
                                {item.name}
                              </span>
                              <span
                                className={`mt-0.5 block truncate text-[10px] font-medium ${
                                  active ? "text-black/60" : "text-white/35"
                                }`}
                              >
                                {item.subtitle}
                              </span>
                            </span>
                            <span
                              className={`shrink-0 font-mono text-[9px] font-bold uppercase tracking-wider ${
                                active ? "text-black/55" : "text-white/30"
                              }`}
                            >
                              {count} {item.id === "r6-siege-x" ? "ops" : "guns"}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                );
              },
            )}
          </div>

          {gameId === "warzone" && (
            <aside
              aria-label="Warzone Legacy weapons"
              className="mt-5 rounded-2xl border border-[rgba(182,242,74,0.28)] bg-[rgba(182,242,74,0.05)] p-4 sm:p-5"
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <h3 className="text-base font-extrabold tracking-tight text-white">
                  Warzone also has Legacy weapons.
                </h3>
                <span className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em] text-[#B6F24A]/80">
                  MWII · MWIII · BO6 · BO7
                </span>
              </div>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/55 sm:text-[13px]">
                Warzone keeps older weapons from Modern Warfare II, Modern
                Warfare III, Black Ops 6 and Black Ops 7 in a separate Legacy
                tab. They are separate from the 30 ranked Modern Warfare 4
                weapons on this board.
              </p>
              <ul className="mt-3 grid gap-2 text-xs leading-relaxed text-white/55 sm:grid-cols-2">
                <li className="rounded-xl border border-white/10 bg-black/20 px-3 py-2.5">
                  <span className="font-semibold text-white/80">
                    Fixed preset.
                  </span>{" "}
                  Each Legacy base weapon comes with five attachments chosen for
                  Warzone. You cannot edit them in Gunsmith.
                </li>
                <li className="rounded-xl border border-white/10 bg-black/20 px-3 py-2.5">
                  <span className="font-semibold text-white/80">
                    Unlock and equip.
                  </span>{" "}
                  Earn Player XP for the weapon in Armory Unlocks, then pick it
                  from the Legacy tab in Create-a-Class. Old blueprints keep
                  their attachments but start locked.
                </li>
                <li className="rounded-xl border border-white/10 bg-black/20 px-3 py-2.5">
                  <span className="font-semibold text-white/80">
                    No codes or mastery.
                  </span>{" "}
                  Legacy weapons have no build codes, no Mastery camos, no
                  reticle challenges and no build sharing.
                </li>
                <li className="rounded-xl border border-white/10 bg-black/20 px-3 py-2.5">
                  <span className="font-semibold text-white/80">
                    No invented builds.
                  </span>{" "}
                  Activision has not published the five preset attachments, so
                  Warboss does not list copyable builds for Legacy guns.
                </li>
              </ul>
              <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold">
                <a
                  href="#guides"
                  className="text-[#B6F24A] underline decoration-[#B6F24A]/30 underline-offset-4 transition hover:text-white"
                >
                  Read the Legacy guide
                </a>
                <a
                  href="https://www.callofduty.com/patchnotes/2026/11/call-of-duty-mw4-warzone-season-1-patch-notes"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-white/55 underline decoration-white/15 underline-offset-4 transition hover:text-white"
                >
                  Official rules ↗
                </a>
              </p>
            </aside>
          )}

          {(gameId === "codm-mp" || gameId === "codm-dmz") && (
            <aside
              aria-label="CODM coverage note"
              className="mt-5 rounded-2xl border p-4 sm:p-5"
              style={{
                borderColor: game.accentBorder,
                backgroundColor: game.accentSoft,
              }}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <h3 className="text-base font-extrabold tracking-tight text-white">
                  CODM boards cover the full live roster: 130 weapons, 131 in DMZ: Recon.
                </h3>
                <span
                  className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em]"
                  style={{ color: game.accent }}
                >
                  Multiplayer · DMZ: Recon
                </span>
              </div>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/55 sm:text-[13px]">
                28 weapons use BestLoadout builds (13 carry an S, A or B
                badge, 15 show U, and BestLoadout publishes no codes). 96 more
                use SmithBase player-ranked Gunsmith builds with slots and
                in-game gunsmith codes; SmithBase publishes no S/A/B tier, so
                those sheets show U. The MX Guardian uses a zilliongamer build
                with five unlabeled attachments. Dobvra, Nail Gun, JAK-12 and
                SP-R 208 have no current published build, and MicroMG 9mm is
                DMZ: Recon only, so those five are 0-attachment roster entries
                (PickOrBan roster). DMZ: Recon uses the same Gunsmith builds as
                Multiplayer and adds MicroMG 9mm. BR-tagged builds stay off
                both boards and live on the CODM Battle Royale board. CODM
                Zombies has no board because no current full-roster Zombies
                build source was verified.
              </p>
              <p className="mt-3 text-[11px] font-semibold">
                <a
                  href="#guides"
                  className="underline decoration-white/20 underline-offset-4 transition"
                  style={{ color: game.accent }}
                >
                  Read the CODM DMZ: Recon guide
                </a>
              </p>
            </aside>
          )}

          {gameId === "codm-br" && (
            <aside
              aria-label="CODM Battle Royale coverage note"
              className="mt-5 rounded-2xl border p-4 sm:p-5"
              style={{
                borderColor: game.accentBorder,
                backgroundColor: game.accentSoft,
              }}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <h3 className="text-base font-extrabold tracking-tight text-white">
                  No single BR source covers all 130 CODM weapons; 55 have
                  current published BR builds.
                </h3>
                <span
                  className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em]"
                  style={{ color: game.accent }}
                >
                  Battle Royale · 55 builds · 75 roster entries
                </span>
              </div>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/55 sm:text-[13px]">
                BestLoadout (15), SmithBase (18), zilliongamer (14),
                MobileMatters (6), KeyGold (1) and Esports Guides (1) publish
                Battle Royale builds for 55 weapons: 6 S tier, 5 A tier, 2 B
                tier and 42 untiered. 31 of the 55 carry an in-game loadout
                code (13 BestLoadout, 18 SmithBase). The other 75 weapons stay
                on the board as roster entries with 0 attachments and say no
                current BR build is published; that includes the six weapons
                added to the roster on Dec 30, 2026. Older 2022-2023 codsito BR
                pages are not shown because they are out of date. A broader
                Dec 26-30, 2026 recheck of MobileMatters, BestLoadout, Shwoom,
                ReviByte, PickOrBan, non-English guides and other sources found
                no extra verified current BR build. Warboss does not copy
                Multiplayer builds onto this board.
              </p>
              <p className="mt-3 text-[11px] font-semibold">
                <a
                  href="#guides"
                  className="underline decoration-white/20 underline-offset-4 transition"
                  style={{ color: game.accent }}
                >
                  Read the CODM Battle Royale guide
                </a>
              </p>
            </aside>
          )}

          {(gameId === "bo7-zombies" || gameId === "bo6-zombies") && (
            <aside
              aria-label="Zombies coverage note"
              className="mt-5 rounded-2xl border p-4 sm:p-5"
              style={{
                borderColor: game.accentBorder,
                backgroundColor: game.accentSoft,
              }}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <h3 className="text-base font-extrabold tracking-tight text-white">
                  {gameId === "bo7-zombies"
                    ? "Black Ops 7 Zombies covers all 54 weapons."
                    : "Black Ops 6 Zombies covers all 54 weapons."}
                </h3>
                <span
                  className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em]"
                  style={{ color: game.accent }}
                >
                  {gameId === "bo7-zombies"
                    ? "Zombies · 54 builds · 48 loadout codes"
                    : "Zombies · 54 builds · no loadout codes"}
                </span>
              </div>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/55 sm:text-[13px]">
                {gameId === "bo7-zombies"
                  ? "CODMETAHUB's Black Ops 7 Zombies board ranks all 54 weapons: Meta 5, A Tier 18, B Tier 1, C Tier 1 and D Tier 29 (Dec 21 and Dec 29, 2026 syncs). Each sheet carries one recommended Zombies build. The 49 sheets from the Dec 21 sync match CODMunity's build and code; 48 list a loadout code and VST lists N/A. The five sheets added Dec 30, 2026 (Grimhawk, Roc 20mm, Siren, NX Ravager and GDL Havoc) use CODMETAHUB's Dec 29 board: 1-2 attachments each and no loadout codes. Sheets keep CODMunity's TTK and EaseScore figures where listed. The board is separate from the Black Ops 7 Multiplayer board, so tiers and builds can differ."
                  : "CODMETAHUB's Black Ops 6 board ranks all 54 Zombies weapons: Meta 9, A Tier 17 and D Tier 28 (Dec 21 and Dec 29, 2026 syncs); the old Black Ops 6 Zombies URL now points to this board. The 52 sheets from the Dec 21 sync match CODMunity's build and are tagged High Rounds, Camo Grind or Pack-a-Punchers. The two sheets added Dec 30, 2026 (X52 Resonator and Nail Gun) use CODMETAHUB's Dec 29 board: no attachments, no loadout code and the Versatile tag. CODMETAHUB publishes no loadout codes for this board, and CODMunity publishes no stat boxes for these builds. Olympia has a one-attachment build (Cut-Off Stock); D1.3 Sector has four."}
              </p>
            </aside>
          )}

          {(gameId === "delta-force-warfare" ||
            gameId === "delta-force-operations") && (
            <aside
              aria-label="Delta Force coverage note"
              className="mt-5 rounded-2xl border p-4 sm:p-5"
              style={{
                borderColor: game.accentBorder,
                backgroundColor: game.accentSoft,
              }}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <h3 className="text-base font-extrabold tracking-tight text-white">
                  Delta Force boards cover all 69 Warfare and 69 Operations weapons.
                </h3>
                <span
                  className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em]"
                  style={{ color: game.accent }}
                >
                  Season 12 Aurora · 69 Warfare · 69 Operations
                </span>
              </div>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/55 sm:text-[13px]">
                Warfare lists all 69 weapons: 19 TopBuilds builds, 48
                CODMunity Havoc Warfare builds, AR-57 from Delta Force
                Builds and FS-12 from RNKD. Operations lists all 69: 10
                TopBuilds builds, 46 Delta Force Builds community builds,
                M870, PSG-1, S12K and M1014 from Delta Game Hub and RNKD, 8
                Delta Force Tools builds for 725 Double-Barrel Shotgun, 93R,
                Desert Eagle, FS-12, G18, M1911, QSZ-92G and SV-98, and a
                zilliongamer build for the Compound Bow. Community codes were
                decoded with Arenyze, except the Compound Bow Operations
                code, which Arenyze could not decode, so its three attachments
                come from zilliongamer. Tier grades come from TopBuilds on its
                29 sheets and CODMunity on its 48 Warfare sheets; other
                community sheets show U because their sources publish no
                tier. TopBuilds marks M82, KC17, AN-94 and AR-57 as not
                confirmed, and tags AN-94 as new. Every sheet except FS-12
                Warfare includes a share code.
              </p>
            </aside>
          )}

          {gameId === "wardogs" && (
            <aside
              aria-label="WARDOGS coverage note"
              className="mt-5 rounded-2xl border p-4 sm:p-5"
              style={{
                borderColor: game.accentBorder,
                backgroundColor: game.accentSoft,
              }}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <h3 className="text-base font-extrabold tracking-tight text-white">
                  WARDOGS covers all 38 weapons; 33 have attachment builds.
                </h3>
                <span
                  className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em]"
                  style={{ color: game.accent }}
                >
                  Season 3 · 38 weapons · 5 roster entries without builds
                </span>
              </div>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/55 sm:text-[13px]">
                WARDOGS is live in PC Early Access. DontLag&apos;s Season 3
                tier list, updated Dec 10, 2026, covers 38 weapons and
                publishes builds for the 4 META and 12 A-tier weapons. The
                other 22 (14 B, 5 C and 3 D tier) are filled from WARDOGS
                Tracker, WARDOGS Tools (AMR 50), WARDOGS Hub (Bushmaster M17S),
                MetaBot (Mosin Nagant) and WardogsXP (PP-19 Bizon); 17 have
                attachments. MAAWS, MGL-40, MP43, Judge and 9K333 Verba have
                no published attachment build on any reviewed site, so their
                sheets are roster entries with 0 attachments. No WARDOGS
                source publishes share codes, so sheets copy the slot list
                plus kit, cost and unlock notes where listed.
              </p>
            </aside>
          )}

          {gameId === "pubg" && (
            <aside
              aria-label="PUBG coverage note"
              className="mt-5 rounded-2xl border p-4 sm:p-5"
              style={{
                borderColor: game.accentBorder,
                backgroundColor: game.accentSoft,
              }}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <h3 className="text-base font-extrabold tracking-tight text-white">
                  PUBG: Battlegrounds lists 48 weapons; 45 have Ethilos
                  attachment picks.
                </h3>
                <span
                  className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em]"
                  style={{ color: game.accent }}
                >
                  Battle Royale · 48 weapons · 45 builds
                </span>
              </div>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/55 sm:text-[13px]">
                Ethilos (updated Dec 11, 2026; patch 43.2 with Update 44.2
                items read Dec 11, 2026) lists 47 firearms in its table. 45 have
                recommended attachments across muzzle, grip, magazine, stock
                and sight (1-5 slots per gun). P90 has only a built-in Red Dot
                Sight and Sawed-off takes no attachments, so those two are
                roster entries with 0 slots. Ethilos publishes no tier or share
                code; attachments are looted during a match. The Repeating
                Crossbow, added in Update 44.2, is not in Ethilos&apos;s table
                yet; its note gives attachment rules only (Tactical Stock and
                scopes up to 6x, no magazine), so its sheet is a third roster
                entry with 0 attachments and no invented build.
              </p>
            </aside>
          )}

          {gameId === "r6-siege-x" && (
            <aside
              aria-label="Rainbow Six Siege X coverage note"
              className="mt-5 rounded-2xl border p-4 sm:p-5"
              style={{
                borderColor: game.accentBorder,
                backgroundColor: game.accentSoft,
              }}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <h3 className="text-base font-extrabold tracking-tight text-white">
                  Rainbow Six Siege X covers all 78 operators for Y11S4.1.
                </h3>
                <span
                  className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em]"
                  style={{ color: game.accent }}
                >
                  Y11S4.1 · 78 operators · 39 Attackers · 39 Defenders
                </span>
              </div>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/55 sm:text-[13px]">
                Timesaver R6 (published Sep 8, 2026; updated Dec 24, 2026 for
                Y11S4.1) lists one loadout per operator: primary, barrel where
                the source gives one, secondary where listed, and gadget. Blitz,
                Kali, Montagne and Clash have no barrel listed, and Blackbeard
                has no secondary listed. Timesaver publishes only the barrel
                per operator, not a full sight, grip and laser set, and
                publishes no tier or share code.
              </p>
            </aside>
          )}

          {gameId === "arc-raiders" && (
            <aside
              aria-label="ARC Raiders coverage note"
              className="mt-5 rounded-2xl border p-4 sm:p-5"
              style={{
                borderColor: game.accentBorder,
                backgroundColor: game.accentSoft,
              }}
            >
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <h3 className="text-base font-extrabold tracking-tight text-white">
                  ARC Raiders covers all 26 guns; 21 have coe.gg mod picks.
                </h3>
                <span
                  className="shrink-0 font-mono text-[9px] uppercase tracking-[0.16em]"
                  style={{ color: game.accent }}
                >
                  26 guns · 21 with mods · 5 with no mod slots
                </span>
              </div>
              <p className="mt-2 max-w-3xl text-xs leading-relaxed text-white/55 sm:text-[13px]">
                coe.gg (updated Dec 11, 2026) gives recommended mods for all 26
                guns: 21 carry 1-4 mods across muzzle, underbarrel, magazine
                and stock; Bantam, Dolabra, Equalizer, Jupiter and Rascal have
                no mod slots and show as 0-mod roster entries. Tier grades come
                from CFNBoost&apos;s weapon tier list updated Dec 23, 2026
                (S 4, A 9, B 9, C 4). coe.gg publishes no share code, and notes
                some wiki mod compatibility lists are not fully updated, so
                check each mod fits in game.
              </p>
            </aside>
          )}

          <div className="mt-6 grid gap-5 lg:grid-cols-12 lg:items-start">
            <div className="lg:col-span-5">
              <div className="rounded-2xl border border-white/10 bg-[#0D110C] p-3 sm:p-4">
                <div className="relative">
                  <svg
                    viewBox="0 0 20 20"
                    className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-white/30"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.8"
                    aria-hidden
                  >
                    <circle cx="9" cy="9" r="5.5" />
                    <path d="M13.5 13.5L17 17" strokeLinecap="round" />
                  </svg>
                  <input
                    type="search"
                    value={query}
                    onChange={(event) => updateQuery(event.target.value)}
                    placeholder="Search guns, classes or attachments"
                    aria-label="Search weapons"
                    className="w-full rounded-xl border border-white/10 bg-black/25 py-3 pl-10 pr-3 text-sm text-white outline-none transition placeholder:text-white/30 focus:border-white/30"
                  />
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {classes.map((className) => {
                    const active = classFilter === className;
                    return (
                      <button
                        key={className}
                        type="button"
                        onClick={() => pickClass(className)}
                        aria-pressed={active}
                        className={`rounded-full border px-3 py-1.5 text-[11px] font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43] ${
                          active
                            ? ""
                            : "border-white/10 bg-white/[0.02] text-white/45 hover:border-white/20 hover:text-white"
                        }`}
                        style={
                          active
                            ? {
                                backgroundColor: game.accentSoft,
                                borderColor: game.accentBorder,
                                color: game.accent,
                              }
                            : undefined
                        }
                      >
                        {className === "All" ? "All classes" : className}
                      </button>
                    );
                  })}
                </div>

                <div className="mt-4 flex items-center justify-between gap-3 border-t border-white/[0.07] pt-3">
                  <p className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/35">
                    {filteredWeapons.length} of {gameWeapons.length} weapons
                  </p>
                  {(classFilter !== "All" || query.trim() !== "") && (
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="text-[11px] font-medium text-white/45 underline decoration-white/20 underline-offset-2 transition hover:text-white"
                    >
                      Reset filters
                    </button>
                  )}
                </div>

                {filteredWeapons.length > 0 ? (
                  <div className="mt-2 space-y-1">
                    {filteredWeapons.map((weapon) => {
                      const selected = activeWeapon?.id === weapon.id;
                      const rank =
                        gameWeapons.findIndex((item) => item.id === weapon.id) + 1;

                      return (
                        <button
                          key={weapon.id}
                          type="button"
                          onClick={() => handleWeaponClick(weapon)}
                          aria-pressed={selected}
                          className={`group flex w-full items-center gap-3 rounded-xl border px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43] ${
                            selected
                              ? ""
                              : "border-transparent hover:border-white/10 hover:bg-white/[0.035]"
                          }`}
                          style={
                            selected
                              ? {
                                  borderColor: game.accentBorder,
                                  backgroundColor: game.accentSoft,
                                }
                              : undefined
                          }
                        >
                          <span className="w-5 shrink-0 font-mono text-[10px] text-white/30">
                            {String(rank).padStart(2, "0")}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-extrabold uppercase tracking-tight text-white">
                              {weapon.name}
                            </span>
                            <span className="mt-0.5 block truncate text-[11px] text-white/40">
                              {weapon.className} · {weapon.rankLabel}
                            </span>
                          </span>
                          <span className="flex shrink-0 items-center gap-2">
                            <span className="hidden font-mono text-[9px] uppercase tracking-wider text-white/30 sm:inline">
                              {weapon.build.length} {weapon.build.length === 1 ? "slot" : "slots"}
                            </span>
                            <span
                              className="flex h-7 w-7 items-center justify-center rounded-lg border font-mono text-xs font-black"
                              style={tierBadgeStyle(weapon.tier, game.accent)}
                            >
                              {weapon.tier}
                            </span>
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="mt-3 rounded-xl border border-dashed border-white/10 px-4 py-8 text-center">
                    <p className="text-sm font-bold text-white">
                      No weapons match that search.
                    </p>
                    <p className="mt-1 text-xs text-white/45">
                      Try a gun name, a class, or an attachment.
                    </p>
                    <button
                      type="button"
                      onClick={resetFilters}
                      className="mt-4 rounded-xl border border-white/15 bg-white/[0.04] px-4 py-2.5 text-xs font-semibold text-white/80 transition hover:bg-white/[0.08] hover:text-white"
                    >
                      Reset filters
                    </button>
                  </div>
                )}

                <p className="mt-3 px-1 text-[11px] leading-relaxed text-white/35">
                  <span className="hidden lg:inline">
                    Select a row to load its build sheet on the right.
                  </span>
                  <span className="lg:hidden">
                    Tap a weapon to open its build sheet.
                  </span>
                </p>
              </div>
            </div>

            <div className="hidden lg:col-span-7 lg:block">
              {activeWeapon ? (
                <div className="lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto lg:overscroll-contain lg:pr-1">
                  <LoadoutDetail weapon={activeWeapon} game={game} />
                </div>
              ) : (
                <div className="flex min-h-[420px] items-center justify-center rounded-2xl border border-dashed border-white/10 bg-[#0D110C] p-8 text-center">
                  <div>
                    <p className="text-sm font-bold text-white">
                      Nothing selected.
                    </p>
                    <p className="mt-1 text-xs text-white/45">
                      Clear the filters to load a build sheet.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      <GuidesSection onOpen={setGuide} />
      <CampaignSection onOpen={setCampaign} />
      <SourcesSection />
      <WarbossFooter />

      <WarbossMobileSheet
        open={sheetOpen}
        weapon={activeWeapon}
        game={game}
        onClose={() => setSheetOpen(false)}
      />
      <GuideDialog guide={guide} onClose={() => setGuide(null)} />
      <CampaignDialog game={campaign} onClose={() => setCampaign(null)} />
    </main>
  );
}

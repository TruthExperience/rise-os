import { REFERENCE_SITES } from "@/lib/warboss/sources";
import SectionTag from "./SectionTag";

const METHOD = [
  {
    label: "Campaign walkthroughs + collectibles",
    value:
      "IGN wiki walkthroughs cover every chapter of Modern Warfare 4 (16), Black Ops 7 (11 plus Endgame), Black Ops 6 (18 field and Rook chapters) and Battlefield 6 (9). PowerPyx supplies every collectible location: 64 Notes and 26 Yellow Supply Crates in MW4, 31 intel in BO7, 9 safes and 8 safehouse puzzles in BO6, and 30 dog tags in BF6. Shacknews is a second check for Battlefield 6. Text is a short rewrite in simple English; each chapter links its IGN source and each game lists its collectible sources. Read Dec 30, 2026.",
  },
  {
    label: "Warzone builds + import codes",
    value:
      "CODMETAHUB, all 30 ranked Modern Warfare 4 Warzone weapons, synced Dec 22, 2026.",
  },
  {
    label: "Warzone Legacy weapons",
    value:
      "Older MWII, MWIII, Black Ops 6 and Black Ops 7 guns sit in Warzone's Legacy tab as fixed five-attachment presets. Activision has not published the preset attachments and Legacy weapons have no codes, so Warboss explains them without build sheets.",
  },
  {
    label: "COD Multiplayer + DMZ builds",
    value:
      "CODMETAHUB boards, read Dec 23-29, 2026: MW4 Multiplayer 31, MW4 DMZ 31, Black Ops 7 54, Black Ops 6 54 and all 119 Modern Warfare 3 weapons (71 from CODMETAHUB plus 48 D-tier builds from its WarzoneLoadout.games mirror). Loadout codes appear where CODMETAHUB publishes them.",
  },
  {
    label: "Black Ops 7 + Black Ops 6 Zombies builds",
    value:
      "CODMETAHUB Zombies boards (Dec 21 and Dec 29, 2026 syncs; the Dec 21 boards cross-checked Dec 26, 2026): Black Ops 7 Zombies covers all 54 weapons and Black Ops 6 Zombies covers all 54 weapons, with one recommended build per weapon. The 49 Black Ops 7 and 52 Black Ops 6 sheets from the Dec 21 sync keep their CODMunity-linked builds (Black Ops 7 tiers: Meta 5, A Tier 18 and D Tier 26; Black Ops 6 tiers: Meta 9, A Tier 17 and D Tier 26). 5 Black Ops 7 sheets (Grimhawk, Roc 20mm, Siren, NX Ravager and GDL Havoc) and 2 Black Ops 6 sheets (X52 Resonator and Nail Gun) were added Dec 30, 2026 from CODMETAHUB's Dec 29 sync because CODMunity's pages for them could not be read. Black Ops 7 added B Tier 1 and C Tier 1 and moved 3 more sheets to D (D Tier 29); Black Ops 6 added 2 D Tier sheets (D Tier 28). 48 of 54 Black Ops 7 sheets carry a loadout code (VST lists N/A); CODMETAHUB publishes no codes for Black Ops 6. Each old Black Ops 6 build is tagged High Rounds, Camo Grind or Pack-a-Punchers; the two new sheets use the Versatile tag. Black Ops 7 sheets keep CODMunity TTK and EaseScore figures where listed; Black Ops 6 sheets have no stat boxes.",
  },
  {
    label: "CODM Multiplayer + DMZ: Recon builds",
    value:
      "CODM Multiplayer covers all 130 weapons and DMZ: Recon covers 131. 28 use BestLoadout standard builds (read Dec 25, 2026; 13 have an S, A or B badge, 15 show U, no import codes). 96 more use SmithBase player-ranked Gunsmith builds (updated December 2026) with slots and in-game gunsmith codes; SmithBase publishes no S/A/B tier, so they show U. 1 (MX Guardian) uses a zilliongamer build with five unlabeled attachments and no code. 4 weapons (Dobvra, Nail Gun, JAK-12 and SP-R 208) have no current published build, and MicroMG 9mm is DMZ: Recon only, so those five are 0-attachment roster entries from PickOrBan's roster (checked Dec 30, 2026). DMZ: Recon reuses the same Gunsmith builds and adds MicroMG 9mm; BR-tagged BestLoadout builds stay off both boards and live on the CODM Battle Royale board. zilliongamer's weapon lists and PickOrBan cross-checked the roster and classes.",
  },
  {
    label: "CODM Battle Royale builds",
    value:
      "CODM Battle Royale covers all 130 weapons, but no single source publishes BR builds for the full roster. 55 weapons use current 2026 BR builds: 15 BestLoadout (6 S tier, 5 A tier, 2 B tier and 2 untiered), 18 SmithBase player-ranked builds with gunsmith codes, 14 zilliongamer builds, 6 MobileMatters Season 9 builds, 1 KeyGold BR build (Fennec, updated Sep 15, 2026) and 1 Esports Guides BR build (Holger 26, Jul 30, 2026). 31 of the 55 carry an in-game loadout code. The other 75 are roster entries with 0 attachments and say no current BR build is published; that includes the six weapons added to the roster on Dec 30, 2026 (Dobvra, Nail Gun, JAK-12, SP-R 208, Shorty and MX Guardian). No Multiplayer build is copied onto the BR board. A Dec 26-30, 2026 recheck of the BestLoadout sitemap, all 11 MobileMatters BR pages, Shwoom, ReviByte, PickOrBan, non-English 2026 guides and other sources found no extra verified current BR build: MobileMatters' Peacekeeper MK2 BR page is already the board's AR sheet, not the MK2 marksman rifle. ReviByte's alternate Holger 26 BR build is noted on its source card, older 2022-2023 codsito BR pages are not shown because they are out of date, and MobileMatters pages without a BR section were not used.",
  },
  {
    label: "Warzone stats",
    value:
      "CODMunity, Dec 16, 2026 snapshot, for the featured picks. LMG figures come from CODMETAHUB.",
  },
  {
    label: "Battlefield 6 Multiplayer builds + tiers",
    value:
      "BF Tactics weapons database for 67 Battlefield 6 weapons (last updated Nov 11, 2026), plus Battlefinity's Dec 9, 2026 builds for NSW4 and Mk1 Mod 0; 69 weapons total.",
  },
  {
    label: "Battlefield 6 REDSEC builds",
    value:
      "Battlefinity REDSEC board, all 69 weapons, updated Dec 9, 2026. Top REDSEC loadout, tier and point cost for each weapon.",
  },
  {
    label: "Battlefield 6 cross-check",
    value:
      "Battlefield Meta class ranks, board dated Dec 9, 2026. Shown beside the BF Tactics grade as a second opinion.",
  },
  {
    label: "Delta Force Warfare + Operations builds + tiers",
    value:
      "Warfare (69 builds): TopBuilds Season 12 Aurora for 19 weapons (TopBuilds tiers, updated Dec 25, 2026); CODMunity Havoc Warfare pages and tier list for 48 more (read Dec 24, 2026); Delta Force Builds for AR-57 and RNKD for FS-12 (attachments only; code not verified). Operations (69 builds, full roster): TopBuilds for 10 weapons plus 59 community builds from Delta Force Builds (46), Delta Game Hub (M870, PSG-1, S12K), RNKD (M1014), Delta Force Tools (8: 725 Double-Barrel Shotgun, 93R, Desert Eagle, FS-12, G18, M1911, QSZ-92G, SV-98) and zilliongamer (Compound Bow). 58 community codes were decoded with Arenyze; Arenyze could not decode the Compound Bow Operations code, so that sheet's three attachments come from zilliongamer. Both boards cover all 69 weapons.",
  },
  {
    label: "Delta Force stats",
    value:
      "Base stats on the 20 TopBuilds weapons are TopBuilds' values from the Official Delta Force wiki, compared Dec 15, 2026. The other 49 weapons use DFLoadout.gg's game-data weapon library (Vietnamese interface), read Dec 25, 2026.",
  },
  {
    label: "WARDOGS builds + tiers",
    value:
      "WARDOGS Season 3 covers all 38 weapons. DontLag (updated Dec 10, 2026) supplies 16 builds (4 META, 12 A tier) and the B/C/D tier list. The other 22 are filled from WARDOGS Tracker (13), WARDOGS Tools (AMR 50), WARDOGS Hub (Bushmaster M17S), MetaBot (Mosin Nagant) and WardogsXP (PP-19 Bizon); 17 have 1-5 attachments. MAAWS, MGL-40, MP43, Judge and 9K333 Verba have no published attachment build on any reviewed site, so those five sheets are roster entries with 0 attachments. No WARDOGS source publishes share codes.",
  },
  {
    label: "Online-only boards",
    value:
      "Only games and modes that still run online are shown. Shut-down or unsupported games such as XDefiant, World War 3, Splitgate 2 and Warface: Clutch are excluded. Warzone Mobile closed Apr 17, 2026 and is not listed; Call of Duty: Mobile is live and has its own boards. Legacy MW2 DMZ gets no updates, so the live MW4 DMZ board is shown instead. Delta Force, WARDOGS, PUBG: Battlegrounds, Rainbow Six Siege X and ARC Raiders are live online games, so each has a board.",
  },
  {
    label: "PUBG: Battlegrounds builds",
    value:
      "Ethilos guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026). 47 table weapons: 45 recommended builds with 1-5 slots (muzzle, grip, magazine, stock, sight) and 2 roster entries (P90 built-in sight only, Sawed-off no attachments). The Repeating Crossbow (Update 44.2) is not in Ethilos's table yet and has no published build, so its sheet is a third 0-attachment roster entry using Ethilos's rules (Tactical Stock only, scopes up to 6x, no magazine). 48 weapons total. No tiers or share codes; attachments are found as loot in a match.",
  },
  {
    label: "Rainbow Six Siege X builds",
    value:
      "Timesaver R6 best loadout for every operator (Y11S4.1), published Sep 8, 2026 and updated Dec 24, 2026. All 78 operators: 39 Attackers and 39 Defenders, with primary, barrel where listed, secondary where listed and gadget. Timesaver publishes only the barrel per operator; no tiers or share codes.",
  },
  {
    label: "ARC Raiders builds + tiers",
    value:
      "coe.gg best attachments for all 26 guns (updated Dec 11, 2026) supplies 21 builds with 1-4 mods and 5 roster entries with no mod slots (Bantam, Dolabra, Equalizer, Jupiter, Rascal). CFNBoost's weapon tier list (updated Dec 23, 2026) supplies the grades: S 4, A 9, B 9, C 4. No share codes; check mod fit in game because coe.gg notes some wiki compatibility lists are not fully updated.",
  },
];

export default function SourcesSection() {
  return (
    <section id="sources" className="scroll-mt-24 py-16 sm:py-20">
      <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-10 lg:grid-cols-[0.78fr_1.22fr] lg:gap-14">
          <div>
            <SectionTag number="04">Sources & method</SectionTag>
            <h2 className="mt-4 text-3xl font-black tracking-tight text-white sm:text-4xl">
              Built from sites players already use.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-white/55 sm:text-base">
              Warboss is a static snapshot, not a live tracker. Each board
              states its own coverage and source. Every sheet links its build
              source so you can check for updates.
            </p>

            <dl className="mt-6 space-y-3">
              {METHOD.map((item) => (
                <div
                  key={item.label}
                  className="border-l border-white/10 pl-3.5"
                >
                  <dt className="font-mono text-[10px] font-semibold uppercase tracking-[0.14em] text-white/65">
                    {item.label}
                  </dt>
                  <dd className="mt-1 text-xs leading-relaxed text-white/45">
                    {item.value}
                  </dd>
                </div>
              ))}
            </dl>

            <div className="mt-7 rounded-2xl border border-white/10 bg-white/[0.025] p-4">
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
                Independent fan project
              </p>
              <p className="mt-2 text-xs leading-relaxed text-white/45">
                Warboss is not affiliated with or endorsed by Activision, EA,
                DICE, Team Jade, TiMi Studio Group, BULKHEAD, Team17, Krafton,
                Ubisoft, Embark Studios or any site listed here. Game and
                weapon names belong to their owners. Meta information changes
                with every patch: verify in game.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {REFERENCE_SITES.map((site) => (
              <a
                key={site.id}
                href={site.url}
                target="_blank"
                rel="noopener noreferrer"
                className="group flex flex-col rounded-2xl border border-white/10 bg-[#0D110C] p-4 transition hover:border-white/25 hover:bg-[#11160F] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#D9FF43] sm:p-5"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="rounded-full border border-white/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-wider text-white/40">
                    {site.platform}
                  </span>
                  <span className="shrink-0 font-mono text-[9px] uppercase tracking-wider text-white/25">
                    {site.games}
                  </span>
                </div>

                <h3 className="mt-4 text-lg font-extrabold tracking-tight text-white">
                  {site.name}
                </h3>
                <p className="mt-2 flex-1 text-xs leading-relaxed text-white/50">
                  {site.description}
                </p>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-white/[0.07] pt-3">
                  <span className="truncate font-mono text-[9px] uppercase tracking-wider text-white/30">
                    {site.updated ?? site.host}
                  </span>
                  <span className="shrink-0 text-[11px] font-semibold text-white/55 transition group-hover:text-white">
                    Open <span aria-hidden>↗</span>
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

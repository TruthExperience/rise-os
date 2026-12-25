# Warboss reference notes

Warboss is a meta loadout and field guide hub for live shooter boards: **Call of Duty** (Warzone, Modern Warfare 4 Multiplayer and DMZ, Black Ops 7, Black Ops 6, Modern Warfare 3, and Call of Duty: Mobile Multiplayer and DMZ: Recon), **Battlefield 6** (Multiplayer and REDSEC), **Delta Force** (Warfare and Operations) and **WARDOGS** (Season 3 Early Access). It lives inside Rise OS at `/warboss` and is public: no sign-in is needed to browse. Only games and modes that still run online are shown.

## What Warboss includes now

- Public `/warboss` page with a hero, game switch, searchable meta board, filter chips, build sheets, guides, and source links.
- 502 build sheets across 13 active boards, grouped under Call of Duty, Battlefield, Delta Force and WARDOGS in the game switch:
  - **Warzone** (30): all 30 weapons from CODMETAHUB, graded Meta (S), A Tier and D Tier. The 8 featured sheets keep their CODMunity stat boxes; the rest carry the full attachment list and loadout code.
  - **MW4 Multiplayer** (31): all 31 weapons from CODMETAHUB, graded Meta 5, A 13 and D 13. Every sheet has a full build and loadout code.
  - **MW4 DMZ** (31): all 31 weapons from CODMETAHUB, graded Meta 5, A 19 and D 7. Every sheet has a full build, loadout code and up to three stats. Uses the Dec 23 class-page sync, which is newer than the Dec 22 main board.
  - **BO7 Multiplayer** (50): all 50 weapons from CODMETAHUB, graded S 5, A 36 and D 9. Full builds; 49 loadout codes (CODMETAHUB lists VST's code as N/A).
  - **BO6 Multiplayer** (52): all 52 weapons from CODMETAHUB, graded A 6 and D 46. Full builds; the source publishes no loadout codes for this board.
  - **MW3 Multiplayer** (71 of 119): partial CODMETAHUB board with all 20 A-tier and 51 D-tier builds. The remaining 48 D-tier weapons are still to fill. No loadout codes are published for this board.
  - **CODM Multiplayer** (28): standard (non-BR) BestLoadout builds for 28 weapons, one per weapon, graded S 7, A 5, B 1 and U 15 (no tier published). 23 builds use five attachments and 5 use four. No import codes; copy the slot list. Builds dated Jul 1-Dec 23, 2026.
  - **CODM DMZ: Recon** (28): the same 28 BestLoadout Gunsmith builds mapped to DMZ: Recon. BestLoadout publishes no DMZ: Recon-tagged builds and no import codes, so every sheet says the build is a standard CODM loadout and explains the extraction kit. BR-tagged builds are left off both CODM boards.
  - **Battlefield 6 Multiplayer** (67): all 67 weapons from BF Tactics, graded S 14, A 41, B 9 and C 3, with full attachment lists and point budgets.
  - **BF6 REDSEC** (69): all 69 weapons from Battlefinity's REDSEC board, graded S 5, A 10, B 13, C 32 and D 9, using the top REDSEC loadout per weapon. Battlefinity publishes no share codes, so these sheets copy the attachment list.
  - **Delta Force Warfare** (19 of 61): TopBuilds Season 12 Aurora meta builds for Havoc Warfare, graded S 3, A 5, B 3 and U 8 (not ranked in Warfare), with full attachments, share codes and six base stats. TopBuilds marks M82 (B), KC17 (U) and AN-94 (U) as not confirmed; AN-94 is also new.
  - **Delta Force Operations** (10 of 61): the same TopBuilds source for Hazard Operations, graded S 2, A 3, B 2 and U 3 (M82, AN-94 and AR-57; all three not confirmed; AN-94 is also new). K416 shares one build across both modes. TopBuilds lists CI-19 A tier and SVCH B tier in Operations but publishes only Warfare builds for those two, so they have no Operations sheet. TopBuilds publishes builds for 20 meta weapons only; the other 41 weapons have no sheet.
  - **WARDOGS** (16 of 38): DontLag Season 3 board, updated Dec 10, 2026, graded META (S) 4 and A 12. Every sheet has the full attachment list, kit, loadout cost, unlock levels, pros, cons, a build source link and no share code. The other 22 weapons (B 14, C 5, D 3) say "No build for this weapon in this mode yet." and are left off.
- **Warzone Legacy note and guide 06:** explains that MWII, MWIII, Black Ops 6 and Black Ops 7 weapons stay usable in Warzone's Legacy tab as fixed five-attachment presets. They have no Gunsmith editing, build codes, Mastery camos or build sharing. Warboss lists no copyable Legacy builds because Activision has not published the preset attachments.
- Copy build button on every sheet. Where the source publishes an in-game loadout code (Warzone, MW4 Multiplayer, MW4 DMZ, most of Black Ops 7 and every Delta Force sheet), a second button copies the code. CODM, Battlefield 6, REDSEC, Black Ops 6, Modern Warfare 3 and WARDOGS sources publish none.
- 7 field guides: two-gun Warzone loadouts, Battlefield 6 attachment budgets (Multiplayer and REDSEC), recoil control, how Warboss reads the meta, an MW4 DMZ kit guide, Warzone Legacy weapons, and a CODM DMZ: Recon kit guide.
- 15 linked reference sources in the UI, plus the wider research list below.
- Entry points from the public landing page (`/`) and the signed-in dashboard module grid.

Not in this slice: live scraping, saved builds, accounts, user submissions, a custom loadout builder, per-weapon URLs, or a board for Rainbow Six Siege X. That stays in the candidate list below. Modern Warfare 3 (71 of 119 weapons), the two CODM boards (28 current BestLoadout builds each, with no Battle Royale or Zombies boards yet), Delta Force (20 of 61 weapons across two modes) and WARDOGS (16 of 38 weapons) are partial. Dead, closed or support-ended games are kept out of the app, including Warzone Mobile (closed Apr 17, 2026). Warzone Legacy weapons are covered by a note and guide, not build sheets, because the five preset attachments are unpublished and Legacy guns have no codes.

## Reference apps and websites

These were reviewed for product patterns and, where noted, used as seed-data sources.

| Reference | Platform | URL | What it offers | What Warboss borrows |
| --- | --- | --- | --- | --- |
| Call of Duty patch notes (official) | Website | https://www.callofduty.com/patchnotes/2026/11/call-of-duty-mw4-warzone-season-1-patch-notes | Official Warzone Season 1 rules for Legacy weapons | Warzone Legacy rules and restrictions. |
| Call of Duty: Mobile (official) | Website | https://www.callofduty.com/mobile | Official site | Confirms the live Multiplayer, Battle Royale, Zombies and DMZ: Recon modes. |
| CODMETAHUB | Website | https://codmetahub.com/ | Game hubs, daily weapon rankings, first build per row, loadout codes, camo tracker, level builds, community builds, an AI assistant | Ranked rows that open into a build, copyable import codes, short "meta in short" answers. Used for Warzone builds and codes. |
| CODMunity | Website + iOS/Android app | https://codmunity.gg/ | S/A tier lists, pick rate, TTK, ease and mobility scores, build codes, guides | Third-party TTK and pick-rate figures on Warzone sheets. |
| WZStats / Warzone Meta | Website + iOS/Android app | https://wzstats.gg/ | Per-weapon loadout pages, stat deltas against the base gun, pros and cons, best pairings, perks and equipment, patch history | "Pair with" field, pros/cons framing, and a named source link on each sheet. |
| WarzoneLoadout.games | Website | https://warzoneloadout.games/ | S/A/B/C meta board, multiple builds per weapon, playstyle filters | Tier wording and role labels such as Long Range and Sniper Support. |
| MetaRadar | Website | https://metaradar.gg/ | Updated stamps, best-loadout cards, weapon pages, patch pages | Snapshot/update stamps in the board header and hero panel. |
| Battlefield Meta (BF6 Meta app) | Website + app | https://battlefieldmeta.gg/ | BF6 meta pool, class rankings, best loadouts by class, field specs, camo | Battlefield 6 class ranks in the snapshot (for example, #1 LMG and #1 SMG). |
| BF Tactics | Website | https://www.bftactics.com/weapons-database | Weapons database grouped by class with full attachment lists, point budgets and per-weapon letter grades | Battlefield 6 Multiplayer attachment lists and build-point totals. |
| Battlefinity | Website + iOS app | https://battlefinity.gg/ | BF6 REDSEC and Multiplayer boards with tiers, pick rates, TTK and full attachment loadouts | Source for the 69-weapon Battlefield 6 REDSEC board. |
| Battlefield6.gg | Website | https://www.battlefield6.gg/ | Meta tier list with point costs, alternate builds, weapon pages, maps, classes and patch notes | Class-rank context and a second view of BF6 tiers. |
| BF6 Loadouts | Website | https://bf6loadouts.com/weapon-builds | Community-rated builds with votes, views, written "why this works" notes, and a loadout creator | Explanation style. Candidate reference for community features later. |
| BestLoadout | Website | https://bestloadout.com/mobile | User-submitted loadouts with filters, tiers, tags and dates; CODM loadout library | Used for the 28-build CODM Multiplayer and DMZ: Recon boards (tiers where published, no import codes). |
| TopBuilds | Website | https://topbuilds.gg/delta-force/weapons/ | Delta Force weapon builds with Warfare/Operations tiers, base stats, full attachments and share codes | Source for the Delta Force Warfare (19) and Operations (10) boards. |
| DontLag | Website | https://dontlag.com/games/wardogs/loadouts | WARDOGS Season 3 tier list and builds with attachments, armour, sidearm, class kit, cost and unlocks | Source for the 16-build WARDOGS board. |
| WARDOGS (official) | Website | https://wardogs.com/ | Official site for the PC Early Access shooter | Confirms live Early Access status and Season 3. |
| BotLobbies Warzone Meta | Website | https://botlobbies.com/warzone-meta | Live-style tier board with TTK at 10 m and 50 m, plus expandable builds | Compact stat rows beside each weapon. |
| EA official BF6 loadout guide | Website | https://www.ea.com/games/battlefield/battlefield-6/news/loadout-creation-and-weapon-classes | Official explanation of Battlefield 6 loadouts, weapon classes, gadgets and training paths | Class and loadout vocabulary only. |

The app-style references (CODMunity, WZStats / Warzone Meta, Battlefield Meta) publish mobile apps. Warboss links to their source pages and does not bundle or reproduce those apps.

## Source mapping in the app

| Data | Source in the app | Snapshot used |
| --- | --- | --- |
| Warzone builds and loadout codes | CODMETAHUB, all 30 weapons, linked per weapon | Synced Dec 22, 2026 |
| Warzone TTK, pick rate, one-shot range, bullet velocity | CODMunity for the 8 featured picks; CODMETAHUB for the three LMGs | Dec 16 and Dec 22-23, 2026 |
| Warzone tier labels | CODMETAHUB Meta tier (S), A Tier and D Tier | Synced Dec 22, 2026 |
| COD Multiplayer and DMZ builds, tiers and codes | CODMETAHUB boards for MW4 Multiplayer (31), MW4 DMZ (31), Black Ops 7 (50), Black Ops 6 (52) and Modern Warfare 3 (71 of 119), linked per weapon | Board, class and weapon pages read Dec 22-25, 2026; MW4 DMZ uses the Dec 23 sync |
| CODM Multiplayer and DMZ: Recon builds and tiers | BestLoadout CODM library, 28 standard builds, linked per weapon | Pages read Dec 25, 2026; newest loadout dated Dec 23, 2026 |
| CODM active modes | Official Call of Duty: Mobile site and DMZ: Recon guides | Checked Dec 25, 2026 |
| Battlefield 6 Multiplayer attachment lists, point totals and tier grades | BF Tactics weapons database, all 67 weapons, linked on every BF6 sheet | Page showed "Last Updated 11-11-2026" |
| Battlefield 6 REDSEC attachment lists, point totals and tier grades | Battlefinity REDSEC board, all 69 weapons, top REDSEC loadout per weapon, linked on every REDSEC sheet | Updated Dec 9, 2026 |
| Battlefield 6 class ranks cross-check | Battlefield Meta board | Board dated Dec 9, 2026 |
| Delta Force Warfare and Operations builds, tiers, codes and stats | TopBuilds weapon pages and Warfare/Operations tier lists, 20 meta weapons, linked per weapon | Season 12 Aurora, updated Dec 25, 2026; stats compared Dec 15, 2026 |
| WARDOGS builds and tiers | DontLag WARDOGS loadouts, 16 META/A-tier builds of 38 weapons, linked per weapon | Updated Dec 10, 2026 (Season 3) |
| Online-only rule | Games and modes must still run online and have a current build source. Warzone Mobile closed Apr 17, 2026 and is excluded; CODM is live | Checked Dec 25, 2026 |
| Warzone Legacy rules | Activision Warzone Season 1 patch notes (Nov 2026); mypandaplay and TourneyTime confirm preset attachments are unpublished | Checked Dec 25, 2026 |
| Reference directory cards | All sites above | Checked Dec 25, 2026 |

Per-weapon detail pages link to the source named on the sheet. The reference directory also links every site used or reviewed.

## Design patterns worth keeping

- **Answer first:** name the top pick and its role at the top, then show the full build. Players do not want a long article before the attachments.
- **Copy is the primary action:** Warzone import codes and one-tap copy matter more than another paragraph of analysis.
- **One build, one source:** naming the build source avoids mixing attachments from pages updated on different dates.
- **Full roster, not only the highlights:** every weapon is searchable, so off-meta guns still get a build sheet and a clear tier label.
- **Show the date:** every meta site stamps its update. Warboss uses "Snapshot" and a visible date rather than claiming live data.
- **Short "why" and "how":** two reasons the build works plus one practical tip are more useful than a wall of stats.
- **Guide as a tool:** the guide cards open quick, numbered steps, not long editorial pages.

## Known conflicts and guardrails

- **Do not mix stat sets.** CODMunity, CODMETAHUB, WZStats and BotLobbies report different TTK values for the same guns. Warboss Warzone sheets use CODMunity for the 8 featured picks, CODMETAHUB for the LMG figures and CODMETAHUB for every build and loadout code. The sheet says so.
- **BF6 sources disagree on some tiers.** BF Tactics grades every weapon S/A/B/C and supplies the attachment builds and point totals. Battlefield Meta class ranks appear as a second opinion. For example, Battlefield Meta ranks KTS100 MK8 the #1 LMG while BF Tactics grades its build A tier; Battlefield Meta ranks SVDM the #1 DMR while BF Tactics grades its build B tier. Warboss uses the BF Tactics grade for the badge and keeps the Battlefield Meta rank in the sheet stats so the conflict is visible.
- **Builds can differ between sites.** For example, BF Tactics lists SGX with a CQB Suppressor and 30-round mag at 95/100 points, while a BF6 Loadouts community build uses a Standard Suppressor, 36-round mag, blue laser and FMJ. Warboss ships the BF Tactics build and does not blend the two.
- **Season names were unclear across sources.** Some pages said Season 5, some Season 1 Reloaded, and one CODMETAHUB link mentioned Season 02 Reloaded. The UI avoids season numbers and uses "Battle Royale" and "Multiplayer" with snapshot dates instead.
- **Online-only rule.** Warboss only lists games and modes that still run online with current builds. Dead or support-ended games stay out of the app even if old build pages still exist. Legacy MW2 DMZ is playable but gets no updates, so it has no board.
- **Do not blend Battlefield rosters across sources.** BF6 Multiplayer uses the BF Tactics 67-weapon roster. BF6 REDSEC uses Battlefinity's 69-weapon REDSEC board. NSW4 and other Battlefinity additions appear on the REDSEC board; each sheet names its own source.
- **COD sources do not code every board.** CODMETAHUB publishes loadout codes for Warzone, MW4 Multiplayer, MW4 DMZ and most of Black Ops 7. It does not publish codes for Black Ops 6 or Modern Warfare 3, and VST's code is listed as N/A. BestLoadout publishes no import codes for CODM. Those sheets show the attachment list with no code box.
- **CODM: no codes, some untiered builds, partial roster.** BestLoadout publishes no import codes for CODM, so CODM sheets copy the slot list. It badges 13 of the 28 selected builds S, A or B; the other 15 show U with "No tier published". Its CODM library covers 28 weapons with standard (non-BR) builds, not the full roster. BR-tagged loadouts are not mixed into the Multiplayer or DMZ: Recon boards, and DMZ: Recon reuses the standard Gunsmith builds because BestLoadout publishes no DMZ-tagged builds. CODM Battle Royale and Zombies are live but have no separate boards yet.
- **Warzone Legacy weapons are not ranked builds.** Older guns from MWII, MWIII, Black Ops 6 and Black Ops 7 stay usable in Warzone's Legacy tab, but each base weapon comes as a fixed five-attachment preset with no Gunsmith editing, build codes, Mastery camos or build sharing. Activision has not published the five preset attachments, and old tracker pages still show historical Warzone-era builds under Legacy labels. Warboss explains the rules on the Warzone board and in guide 06 and does not publish unconfirmed presets as current builds.
- **No copyrighted game art.** The first slice uses text, colour and a custom W mark only. It does not hotlink weapon renders from reference sites.
- **Delta Force covers only TopBuilds' 20 meta weapons.** TopBuilds publishes one build per weapon and mode for 20 of 61 weapons. Warboss uses TopBuilds' own Warfare and Operations tier lists; U means no rank in that mode. TopBuilds marks M82, KC17, AN-94 and AR-57 "not confirmed". Codes can stop working after balance patches, so each sheet tells players to recheck attachments after import.
- **WARDOGS is partial and has no codes.** DontLag lists 38 weapons but only the 4 META (S) and 12 A-tier weapons have builds; the other 22 say "No build for this weapon in this mode yet." DontLag publishes no share codes, so WARDOGS sheets copy the slot list and kit.
- **Independent fan project.** Warboss is not affiliated with or endorsed by Activision, EA, DICE, Team Jade, TiMi Studio Group, BULKHEAD, Team17 or any reference site. The UI states this in the Sources section and footer.

## Candidate games for expansion (checked Dec 25, 2026)

Warboss fits a game best when three things are true:

1. The game is active and has a PvP audience close to COD or Battlefield.
2. Players choose attachments or a loadout before the match, so a build sheet is useful.
3. A public source covers the full weapon roster and shows current builds.

The research below checked those tests. Battlefield REDSEC is in the app as the BF6 REDSEC board, Call of Duty: Mobile is in as the CODM Multiplayer and DMZ: Recon boards, and Delta Force and WARDOGS are now live boards. The other candidates below are still not added.

### Strong fits

| Game | Status | Sources checked | Where it fits Warboss | Effort and caveats |
| --- | --- | --- | --- | --- |
| **Delta Force** | **Added Dec 25, 2026.** Live, Season 12 Aurora | [TopBuilds Delta Force](https://topbuilds.gg/delta-force/weapons): 20 meta weapon builds with share codes for Warfare and Operations, updated Dec 25, 2026. [Delta Force Tools](https://deltaforcetools.gg/weapon-builds): community codes and copy counts. [Delta Force Database](https://deltaforcedb.com/builds): 61 weapons, 244 builds; the domain did not resolve from the workspace network on Dec 25, 2026. | **Added** as Delta Force Warfare (19 builds) and Delta Force Operations (10 builds): full attachments, codes, base stats and mode tier lists from TopBuilds. | Partial boards: TopBuilds covers 20 of 61 weapons; the other 41 have no sheet. M82, KC17, AN-94 and AR-57 carry TopBuilds' "not confirmed" flag. |
| **WARDOGS** | **Added Dec 25, 2026.** Live in PC Early Access, Season 3 (0.3.3, Nov 12, 2026) | [DontLag WARDOGS](https://dontlag.com/games/wardogs/loadouts): 38-weapon tier list and 16 full S/A builds, updated Dec 10, 2026. [Official site](https://wardogs.com/): PC Early Access. [WARDOGS Tools](https://wardogs.tools/loadouts): community kits, game version 0.3.3. | **Added** as the WARDOGS board: 16 of 38 weapons (4 META, 12 A tier) with full attachments, kit, cost, unlocks, pros and cons. No share codes. | Partial board. DontLag publishes no builds for the other 22 weapons (B-D tier). Community sources such as WARDOGS Tools and MetaBot have kits or partial data but were not used as the named source. |
| **Call of Duty: Mobile** | **Added Dec 25, 2026.** Live, Season 11 "Winter Wasteland" | [BestLoadout CODM](https://bestloadout.com/mobile): 111 loadouts, entries dated Dec 23, 2026; [official site](https://www.callofduty.com/mobile): live Multiplayer, Battle Royale, Zombies and DMZ: Recon. | **Added** as CODM Multiplayer and CODM DMZ: Recon boards: 28 standard BestLoadout builds each, graded S 7, A 5, B 1 and U 15. No import codes. | Done for Multiplayer and DMZ: Recon. BestLoadout covers 28 weapons with standard builds (not the full roster), publishes no codes, and leaves 15 selected builds untiered. BR-tagged builds stay off both boards; Battle Royale and Zombies boards are later work. |
| **Rainbow Six Siege X** | Live, Y11S4.1 "Operation Vital Signal" | [Timesaver R6 loadouts](https://timesaver.gg/blog/rainbow-six-siege-best-loadout-every-operator-y11s3): one loadout for all 78 operators, checked Dec 24, 2026. [Siege Strats](https://siegestrats.com/loadouts) and [R6Loadouts](https://www.r6loadouts.com/loadouts): dedicated loadout libraries. | Large tactical FPS audience with steady demand for loadout and operator guides. | Medium-high. Needs a new "operator loadout" template: side, primary, barrel, secondary and gadget. No five-attachment gunsmith, no import codes, and sources pick one barrel per gun. |
| **Battlefield REDSEC** | Live, Season 5 "Frozen Aces" | [Battlefinity](https://battlefinity.gg/): 69 weapons and 98 loadouts, pick rates, TTK and S-D tiers, updated Dec 9, 2026. [Battlefield6.gg](https://www.battlefield6.gg/): attachment builds and REDSEC variants. | **Added Dec 25, 2026** as the BF6 REDSEC board: all 69 weapons with Battlefinity's top REDSEC loadout, tier and point cost. | Done. BF6 Multiplayer keeps its own 67-weapon BF Tactics board. |

### Later or narrower fits

| Game | Status | Sources checked | Fit and caveats |
| --- | --- | --- | --- |
| **Arena Breakout: Infinite** | Live, Season 8 beta | [ABI Builder](https://abibuilder.com/builds): official partner, build codes, votes and tags. [Official site](https://www.arenabreakoutinfinite.com/): 75+ weapons, 900+ mods and 20+ attachment slots. | Strong build-code model, but 20+ slots need a denser sheet, and extraction rules (ammo, armor, insurance) add extra guides. |
| **Escape from Tarkov** | Live, patch 1.3.5.0 (Nov 24, 2026) | [SenseOS Tarkov weapons](https://senseos.gg/wiki/escape-from-tarkov/weapons): 172 weapons, parts, presets and rounds. [Tarkov Guide](https://tarkov.aquapado.com/guide/en/mods): 163 guns with recommended builds. | Deepest weapon-building on the list, but no official share codes. Trader levels, ammo and 12+ slots make each sheet much heavier. |
| **Gray Zone Warfare** | Live, Update 0.5 "Rogue Ops" | [GZW Loadout](https://gzwloadout.com/builds): 66 firearms, 1,243 parts and shareable community builds. | Good builder, small community, no tier list and few recent votes. Keep as a later extraction pick. |
| **The Finals** | Live, Update 12.9.0 (Dec 24, 2026) | [TheFinals.gg](https://thefinals.gg/loadouts?mode=ranked): 360 ranked builds. [TheFinalsLoadout](https://thefinalsloadout.com/weapons): 38 weapons and tiers. | No weapon attachments: a loadout is one specialization, one weapon and three gadgets. Needs a composition sheet, not a gun-build sheet. |
| **PUBG: Battlegrounds** | Live, Update 44.2 (Dec 2026) | [Winner Meta attachments](https://www.winnermeta.win/pubg/weapons/attachments): 528 attachment-weapon pairings, updated Dec 19, 2026. [PaxJax builds](https://paxjax.com/blog/pubg-attachments-and-loadouts-2026). | Attachments are found during the match. There are no saved builds or codes, so content is tier lists and pairing advice only. |
| **ARC Raiders** | Live, update 2.9.0 (Dec 8, 2026) | [The ARC Raiders Database](https://thearcraiders.com/weapons); Smaw guides (Dec 11, 2026). | Mod families and upgrade levels exist, but there is no build calculator, codes or rich meta library yet. Fan sources only. |

### Not a fit for the current format

- **Apex Legends** (live, Season 31 "Cipher", Split 2): attachments are looted during a match and there are no persistent builds or codes. [ApexDB](https://apexdb.gg/weapons) lists the 29 weapons; [Apex Legends Status](https://apexlegendsstatus.com/meta) rates legends (Dec 25, 2026), not weapon builds. Good for a tier list, not for Warboss build cards.
- **Valorant, Counter-Strike 2, Halo Infinite, Overwatch 2, Marvel Rivals**: fixed weapons or hero kits; no attachment builds.
- **Helldivers 2** (live, 8.0.0 on Dec 8, 2026): co-op PvE with fixed weapons and stratagems. U.GG publishes builds, but it is not a COD/BF-style PvP shooter.
- **Destiny 2**: Bungie says no planned live-service updates after Jun 9, 2026. Weapons drop with random perk rolls, not attachment builds.
- **Battlefield 2042, V, 1 and 4**: still online but content-ended; no current full-roster build or meta source was verified.
- **BattleBit Remastered**: 177 players in game on Dec 24, 2026 ([SteamDB](https://steamdb.info/app/671860/charts)); no current meta site.
- **Warface**: Warface: Clutch closed in 2026; a separate Astrum global Warface launched in June 2026, with no current full-roster build site verified.
- **CrossFire**: fixed weapons and cosmetic variants, region-dependent, no dedicated build site.
- **FragPunk**: card and hero shooter, not a gunsmith game; the Korean service closes Jun 15, 2027, and no current build site was verified.
- **Closed or removed in 2025-2026:** XDefiant (closed Jun 3, 2025), World War 3 (servers offline Aug 3, 2026), Splitgate 2 (active development ended Aug 26, 2026), Fortnite Ballistic (removed Apr 16, 2026).

### Recommendation

1. **Battlefield REDSEC is done.** It is live in the app as the BF6 REDSEC board with 69 Battlefinity loadouts. BF6 Multiplayer keeps its 67-weapon BF Tactics board, and the two boards name their own sources.
2. **COD Multiplayer and DMZ boards are in.** MW4 Multiplayer (31), MW4 DMZ (31), Black Ops 7 (50) and Black Ops 6 (52) are complete. Modern Warfare 3 is at 71 of 119 weapons; the remaining 48 D-tier builds are the next COD fill. Call of Duty: Mobile Multiplayer (28 builds) and DMZ: Recon (28 builds) were added Dec 25, 2026 from BestLoadout.
3. **CODM Battle Royale and Zombies are later work.** BestLoadout has some BR-tagged builds but no full-roster source for BR or Zombies was verified. Keep BR-tagged builds out of the Multiplayer and DMZ: Recon boards until a dedicated source is found.
4. **Delta Force is in.** Added Dec 25, 2026 as Warfare (19 builds) and Operations (10 builds) boards from TopBuilds. The full 61-weapon roster still needs a working source; Delta Force Database did not resolve from the workspace network on Dec 25, 2026.
5. **WARDOGS is in.** Added Dec 25, 2026 as a 16-build board from DontLag; the other 22 weapons have no published build.
6. **Rainbow Six Siege X later.** It needs a new operator-loadout template, so do it as a separate design step instead of forcing it into the weapon-build model.
7. **Keep dead or support-ended games out.** No boards for XDefiant, World War 3, Splitgate 2, Fortnite Ballistic, Warface: Clutch, Warzone Mobile (closed Apr 17, 2026) or legacy Battlefield titles. The original MW2 DMZ is still playable but gets no updates, so Warboss tracks the live MW4 DMZ and CODM DMZ: Recon boards instead.

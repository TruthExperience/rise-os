import type { Guide } from "./types";

export const GUIDES: Guide[] = [
  {
    id: "warzone-two-gun-loadout",
    number: "01",
    category: "Warzone",
    title: "Build a two-gun Warzone loadout",
    summary:
      "Pick one gun for 40-80 m and one for 0-25 m. Then copy the build that fixes each gun's weak range.",
    readTime: "4 min",
    game: "warzone",
    accent: "#B6F24A",
    sections: [
      {
        heading: "Start with range, not rarity",
        body: "A loadout is a pair, not a single gun. Your long-range weapon takes 40-80 m fights. Your close-range weapon takes buildings, roofs and the rotate. In the current snapshot, Axion (Long Range) plus CSG-35 (Close Range) is the cleanest pair: the #1 long-range AR and the #1 close-range SMG.",
      },
      {
        heading: "Copy a full build before you change it",
        body: "Meta builds usually fix one or two weak points: recoil, bullet velocity, magazine size or handling. Run the full five-attachment build for 5-10 matches before you swap anything. Change one slot at a time so you can tell what helped.",
        bullets: [
          "Use the loadout code on the weapon sheet to apply all five attachments at once.",
          "If you have not unlocked a slot yet, use the closest attachment that improves the same stat.",
        ],
      },
      {
        heading: "Pair by job",
        bullets: [
          "Long-range AR + close-range SMG: Axion + CSG-35 or PPSh-41.",
          "Sniper + sniper support: KG-7 Vulcan + VEL 46 or M4.",
          "Marksman + fast SMG: Mosin-Nagant + CSG-35.",
        ],
      },
      {
        heading: "Recheck after every patch",
        body: "These builds are a snapshot from Dec 16-22, 2026. One tuning update can move a weapon two tiers. Check the source pages linked on each sheet before a ranked session. Legacy weapons from MWII, MWIII, Black Ops 6 and Black Ops 7 use fixed presets with no editable builds; guide 06 covers how they work.",
      },
    ],
  },
  {
    id: "bf6-attachment-budget",
    number: "02",
    category: "Battlefield 6",
    title: "Spend your 100 attachment points better",
    summary:
      "Every Battlefield 6 attachment has a point cost and a fixed budget. Here is how the top builds spend theirs.",
    readTime: "4 min",
    game: "battlefield-6",
    accent: "#FF8B3D",
    sections: [
      {
        heading: "The budget is the build",
        body: "Battlefield 6 limits each weapon to a point budget: 100 for most primaries and 60 for sidearms. A costly scope or laser can force you to drop a suppressor. Most builds in this snapshot spend at least 90 percent of their budget, and every choice has to earn its place. The same 100-point logic applies in REDSEC; the REDSEC board uses Battlefinity's top loadout for each weapon.",
      },
      {
        heading: "Suppressor first, then recoil",
        body: "Nearly every top build here runs a suppressor. It keeps you off the minimap and is worth the points in most fights. After that, spend on the recoil problem you actually feel: a foregrip for vertical kick or a barrel for control at range.",
      },
      {
        heading: "Match the optic to your lane",
        bullets: [
          "1.0x-1.25x for SMGs and close maps.",
          "2.0x-3.0x for assault rifles, carbines and LMGs holding 20-50 m.",
          "4.0x+ for DMRs, and 6.0x or higher with anti-glare for snipers.",
        ],
      },
      {
        heading: "Build for your class, not just the gun",
        body: "Support wants ammo and revives. Engineer wants launchers and repairs. Recon wants spotting tools. Assault wants to break a point. Pick a weapon that covers the range your class cannot cover with gadgets.",
      },
    ],
  },
  {
    id: "recoil-control-routine",
    number: "03",
    category: "Aim",
    title: "Control recoil before you blame the gun",
    summary:
      "A five-minute range routine that turns a meta build into hits at 40 m.",
    readTime: "3 min",
    game: "all",
    accent: "#D9FF43",
    sections: [
      {
        heading: "Learn the first five shots",
        body: "Most gunfights are decided in the first five rounds. Empty five-round bursts into a wall at 30 m and watch the pattern. If it climbs, pull down slightly faster. If it drifts sideways, wait for the drift and correct against it.",
      },
      {
        heading: "Burst, reset, repeat",
        bullets: [
          "Inside 15 m: hold the trigger and strafe.",
          "15-40 m: five-round bursts with a short reset.",
          "40 m+: tap fire, or switch to single-fire if the weapon has it.",
        ],
      },
      {
        heading: "Change one thing at a time",
        body: "Do not add three recoil attachments at once. Run the stock meta build for five matches. If the kick still costs you fights, swap the one slot that targets that recoil and test again.",
      },
      {
        heading: "Practice in the range, not in ranked",
        body: "Spend five minutes in the firing range before your first match: 10 bursts at 30 m, 10 taps at 50 m and 10 hip-fire shots inside 10 m. If those groups are clean, the build is not your problem.",
      },
    ],
  },
  {
    id: "how-warboss-reads-the-meta",
    number: "04",
    category: "Method",
    title: "How Warboss reads the meta",
    summary:
      "What the tiers mean, where the data comes from, and why a snapshot can disagree with a live site.",
    readTime: "3 min",
    game: "all",
    accent: "#D9FF43",
    sections: [
      {
        heading: "Tiers are a short answer",
        bullets: [
          "S tier: the best picks in a class. CODMETAHUB calls its top group Meta, Battlefinity calls it S Tier, and BestLoadout badges some CODM loadouts S tier.",
          "A tier: strong picks that can still win fights.",
          "B and C tier: usable picks that trail the top options. Battlefield 6 uses these grades.",
          "D tier: off-meta picks. Many CODMETAHUB boards use this grade for weapons outside the current meta, including its Black Ops 7 and Black Ops 6 Zombies boards.",
          "U (untiered): the source publishes no tier for that weapon in that mode. BestLoadout CODM sheets show U with the label \"No tier published.\"; the 96 SmithBase CODM sheets show U with \"SmithBase player pick\" because SmithBase publishes player rankings, not tiers; the zilliongamer MX Guardian sheet and PickOrBan roster entries also show U with their own labels; CODM Battle Royale sheets show U for SmithBase BR picks, zilliongamer BR builds, MobileMatters BR builds, the KeyGold Fennec build, the Esports Guides Holger 26 build, the two untiered BestLoadout BR pages and the 75 zero-attachment roster entries; TopBuilds Delta Force sheets show U when a weapon is not on that mode's tier list; Delta Force community builds from other sources show U because those sources publish no tier; DontLag WARDOGS placements are tiered META (S), A, B, C or D, and the five WARDOGS roster entries with 0 attachments show their DontLag tier.",
        ],
      },
      {
        heading: "Builds come from one named source",
        body: "Every sheet names its build source. Warzone builds and import codes come from CODMETAHUB for all 30 ranked Modern Warfare 4 weapons. Earlier MWII, MWIII, Black Ops 6 and Black Ops 7 guns are Legacy weapons with fixed presets and no codes, so Warboss explains them in a board note instead. Multiplayer and DMZ builds for MW4, Black Ops 7, Black Ops 6 and Modern Warfare 3 come from CODMETAHUB's own boards: 31 MW4 Multiplayer, 31 MW4 DMZ, 54 Black Ops 7, 54 Black Ops 6 and all 119 Modern Warfare 3 weapons (71 from CODMETAHUB and 48 D-tier builds from WarzoneLoadout.games, which mirrors the same CODMETAHUB board). Black Ops 7 Zombies and Black Ops 6 Zombies cover 54 weapons each: the 49 and 52 sheets from CODMETAHUB's Dec 21, 2026 Zombies sync keep their CODMunity-linked builds (all 48 Black Ops 7 loadout codes match CODMETAHUB), while 5 Black Ops 7 sheets and 2 Black Ops 6 sheets added Dec 30, 2026 use CODMETAHUB's Dec 29, 2026 board because CODMunity's pages for them could not be read. Battlefield 6 Multiplayer attachment lists, point totals and tier grades come from BF Tactics for 67 weapons, plus Battlefinity's Dec 9, 2026 builds for NSW4 and Mk1 Mod 0 (69 total). Battlefield 6 REDSEC builds come from Battlefinity's 69-weapon board, using the top REDSEC loadout for each weapon. CODM Multiplayer covers all 130 weapons: 28 standard BestLoadout builds, 96 SmithBase player-ranked Gunsmith builds with slots and gunsmith codes, 1 zilliongamer build (MX Guardian, five unlabeled attachments) and 4 roster entries with no current published build (Dobvra, Nail Gun, JAK-12 and SP-R 208). DMZ: Recon uses the same builds and adds the MicroMG 9mm (131 weapons; DMZ: Recon only). Battle Royale-tagged BestLoadout builds stay off both boards. CODM Battle Royale covers all 130 weapons: 15 BestLoadout BR builds, 18 SmithBase BR builds, 14 zilliongamer BR builds, 6 MobileMatters BR builds, 1 KeyGold Fennec build and 1 Esports Guides Holger 26 build; the other 75 weapons are roster entries with 0 attachments because no reviewed source publishes a current BR build for them. CODMunity and CODMETAHUB do not cover Call of Duty: Mobile; zilliongamer's weapon lists and PickOrBan's roster cross-checked the classes and roster. Delta Force Warfare lists all 69 weapons: 19 TopBuilds Season 12 Aurora builds (TopBuilds tiers and codes), 48 CODMunity Havoc Warfare builds and tier grades (read Dec 24, 2026), AR-57 from Delta Force Builds and FS-12 from RNKD. Delta Force Operations lists all 69 weapons: 10 TopBuilds builds plus 59 community builds from Delta Force Builds (46), Delta Game Hub (3), RNKD (1), Delta Force Tools (8) and zilliongamer (1), with 58 community share codes decoded with Arenyze. The Compound Bow sheet uses zilliongamer's three-attachment Operations build; Arenyze could not decode that code, so the attachments are copied from the page. Community sheets show U because those sources publish no tier. WARDOGS covers all 38 weapons: DontLag supplies 16 builds for the 4 META and 12 A-tier weapons and the B/C/D tier list; the other 22 weapons are filled from WARDOGS Tracker (13 builds), WARDOGS Tools (AMR 50), WARDOGS Hub (Bushmaster M17S), MetaBot (Mosin Nagant) and WardogsXP (PP-19 Bizon). MAAWS, MGL-40, MP43, Judge and 9K333 Verba have no published attachment build on any reviewed site, so those five sheets are roster entries with 0 attachments. Where sites disagree on a build, Warboss does not mix them: the named source is the one to check. PUBG: Battlegrounds uses Ethilos (updated Dec 11, 2026) for 47 table weapons: 45 builds with 1-5 slots and 2 roster entries with no attachable slots (P90 and Sawed-off). The Repeating Crossbow, added in Update 44.2, is not in Ethilos's table yet and has no published build, so its sheet is a third 0-attachment roster entry using Ethilos's attachment rules (Tactical Stock only, scopes up to 6x, no magazine). Rainbow Six Siege X uses Timesaver R6 (updated Dec 24, 2026 for Y11S4.1) for all 78 operators: primary, barrel where listed, secondary where listed and gadget; only the barrel is published per operator. ARC Raiders uses coe.gg (updated Dec 11, 2026) for all 26 guns: 21 builds with 1-4 mods and 5 roster entries with no mod slots, with tier grades from CFNBoost's Dec 23, 2026 tier list. None of these three sources publishes share codes.",
      },
      {
        heading: "Stats are third-party numbers",
        body: "Warzone TTK, pick rate, one-shot range and bullet velocity figures come from CODMunity's Dec 16, 2026 snapshot for the featured picks. Warzone LMG figures come from CODMETAHUB. Battlefield 6 tier grades and build point totals come from BF Tactics, Battlefield Meta class ranks appear as a second opinion, and REDSEC point costs and tiers come from Battlefinity. CODMETAHUB does not publish stat blocks for every COD board, and BestLoadout and SmithBase publish no stat block for CODM, and the zilliongamer and MobileMatters BR pages list no stat boxes, so sheets without confirmed stats show no stat boxes. Delta Force base stats come from TopBuilds, which compares Official Delta Force wiki values on Dec 15, 2026, for its 20 weapons, and from DFLoadout.gg's game-data weapon library for the other 49 weapons. WARDOGS sheets have no stat boxes because the WARDOGS sources publish no stat block. Black Ops 7 Zombies sheets show CODMunity's TTK and EaseScore figures where listed; Black Ops 6 Zombies sheets have no stat boxes because CODMunity lists none for those builds. Tiers on both Zombies boards follow CODMETAHUB. Treat third-party numbers as a guide.",
      },
      {
        heading: "Always check the date",
        body: "Warboss is a snapshot, not a live tracker. Sources update after patches. Open the linked source page before a ranked session if a patch landed since Dec 25, 2026.",
      },
    ],
  },
  {
    id: "dmz-kit-for-bots-and-operators",
    number: "05",
    category: "DMZ",
    title: "Build a DMZ kit for bots and operators",
    summary:
      "DMZ throws bots and players at you in the same raid. Pick builds that cover both without changing your insured gun mid-match.",
    readTime: "3 min",
    game: "mw4-dmz",
    accent: "#59E3B0",
    sections: [
      {
        heading: "Two threats, one kit",
        body: "Bots expose your position and chip your armor. Operators wait for the noise. Use controlled, quieter builds for bots and keep a second insured weapon for the range your first gun cannot cover.",
      },
      {
        heading: "Start from the board, then tune for the raid",
        body: "The MW4 DMZ board lists CODMETAHUB's recommended build for all 31 weapons. Copy the code and run it as-is first. Change one slot at a time after you know which fights cost you armor.",
        bullets: [
          "The Meta sheets at the top of the board are the current top picks.",
          "A and D tier sheets still carry a full build and code if you want an off-meta pick.",
        ],
      },
      {
        heading: "Pair for the range you cannot cover",
        bullets: [
          "Long-range AR or sniper + close-range SMG for buildings.",
          "LMG for holding a lane while your squad moves, plus an SMG for the push.",
          "Bring a sidearm you can use when your primary is empty.",
        ],
      },
      {
        heading: "Check what is still live",
        body: "Warboss tracks MW4 DMZ and Call of Duty: Mobile's DMZ: Recon, the live DMZ modes. The original MW2 DMZ is legacy and no longer gets updates, so it has no board here. Guide 07 covers the CODM extraction kit. Recheck CODMETAHUB after a patch, because DMZ tuning moves weapons between tiers.",
      },
    ],
  },
  {
    id: "warzone-legacy-fixed-presets",
    number: "06",
    category: "Warzone",
    title: "Warzone Legacy weapons: fixed presets, no codes",
    summary:
      "Older MWII, MWIII, Black Ops 6 and Black Ops 7 guns stay usable in Warzone as fixed Warzone builds. Here is what that means.",
    readTime: "3 min",
    game: "warzone",
    accent: "#D6B46A",
    sections: [
      {
        heading: "Which guns are Legacy?",
        body: "When Modern Warfare 4 took over Warzone on Nov 6, 2026, the older guns moved to a separate Legacy tab. All weapons from Modern Warfare II, Modern Warfare III, Black Ops 6 and Black Ops 7 are still usable there. The 30 ranked weapons on the Warzone board are the Modern Warfare 4 guns; Legacy guns are not part of that ranking.",
      },
      {
        heading: "One fixed preset per base weapon",
        body: "Each Legacy base weapon comes as a fixed Warzone build with five attachments. You cannot change those attachments in Gunsmith. A Legacy blueprint you already own keeps its old attachments, and those blueprints also start locked. Build sharing does not work for Legacy weapons, so old build codes will not load in Warzone.",
      },
      {
        heading: "How to unlock and equip one",
        bullets: [
          "Open Armory Unlocks and choose the Legacy weapon you want. Earn Player XP to unlock its preset Warzone build or a blueprint. Live-menu reports show 250,000 XP per weapon, and you can earn XP for one unlock at a time; Activision has not published the costs.",
          "Open Create-a-Class, select a Primary or Secondary weapon slot, open the Legacy tab and equip the gun.",
          "Legacy weapons earn no Mastery camos, reticle challenges or cosmetic Gunsmith changes.",
        ],
      },
      {
        heading: "Why Warboss lists no Legacy build codes",
        body: "Activision has not published the five attachments for any Legacy preset. Some tracker pages still show older Warzone-era builds under a Legacy label, but those are historical Gunsmith builds and do not match the fixed preset. Warboss will only add a Legacy preset after the actual five attachments are confirmed. At Season 1 launch, the ROC 20MM had no Legacy blueprint listed.",
      },
      {
        heading: "Should you use one?",
        body: "Use a Legacy gun if you already like it or own its blueprint. For current tuning and camo progress, pick one of the 30 Modern Warfare 4 guns on the board. Balance updates and Mastery camos are built around the new guns. For editable builds on the older guns, use their own MW3, BO6 or BO7 Multiplayer boards.",
      },
    ],
  },
  {
    id: "codm-dmz-recon-kit",
    number: "07",
    category: "CODM",
    title: "Build a CODM DMZ: Recon kit",
    summary:
      "DMZ: Recon is an extraction mode. Take a top CODM Gunsmith build, bring armor and a backpack, loot, then extract before your squad wipes.",
    readTime: "3 min",
    game: "codm-dmz",
    accent: "#5EEAD4",
    sections: [
      {
        heading: "DMZ: Recon is an extraction mode",
        body: "You deploy with a kit you chose before the match: a Gunsmith weapon, armor, plates, ammo and a backpack. In the match you fight bots and other operators, loot, then try to extract. If your squad wipes, you lose the gear you carried in.",
      },
      {
        heading: "Start from a standard CODM build",
        body: "The DMZ: Recon board uses the same 130 CODM builds as the Multiplayer board (28 BestLoadout, 96 SmithBase and 1 zilliongamer MX Guardian build) plus the MicroMG 9mm as a 0-attachment roster entry (DMZ: Recon only). Four other weapons (Dobvra, Nail Gun, JAK-12 and SP-R 208) have no current published build and are 0-attachment roster entries. Neither source publishes DMZ: Recon-tagged builds, so Warboss does not pretend a build was tuned only for DMZ. Start from an S or A tier BestLoadout build, or a SmithBase player pick, then change one slot at a time if your raids need different range.",
        bullets: [
          "S tier: Static HV, Switchblade X9, FSS Hurricane, AK117, BAL-27, Hades and BY-15.",
          "A tier: BP50, ISO Hemlock, M4, Fennec and KRM-262.",
          "U (untiered): BestLoadout gives 15 sheets no tier badge; the 96 SmithBase, 1 zilliongamer and 5 roster-entry sheets also show U because those sources publish player rankings or no build, not S/A/B tiers.",
        ],
      },
      {
        heading: "Bring a full kit, not just a gun",
        body: "A good weapon does not save a thin kit. Fill armor, plates, ammo and a backpack before you deploy. Use the safe slot for your most valuable find, and do not carry gear you cannot afford to lose while you learn the map.",
      },
      {
        heading: "Pick the gun for the job",
        bullets: [
          "Assault rifle: mid-range fights against bots and operators. AK117, BAL-27, BP50, ISO Hemlock and M4 are the top tiered picks.",
          "SMG or shotgun: close fights inside buildings. Static HV, Switchblade X9, FSS Hurricane and BY-15 lead.",
          "LMG or sniper: hold a lane or long sightline while your squad loots. Hades is the S tier LMG.",
          "Pistol: J358, MW11, Renetti, .50 GS, L-CAR 9, Machine Pistol and Shorty carry sidearm builds; Dobvra and Nail Gun are 0-attachment roster entries.",
        ],
      },
      {
        heading: "What is not on the board",
        body: "BestLoadout publishes no codes on its standard CODM pages, so its 28 Multiplayer and DMZ sheets copy the slot list; SmithBase lists an in-game gunsmith code for each of the other 96 CODM sheets. The MX Guardian uses a zilliongamer loadout (5 unlabeled attachments, no code), and Dobvra, Nail Gun, JAK-12, SP-R 208 and DMZ-only MicroMG 9mm are 0-attachment roster entries because no current reviewed source publishes a build for them. BestLoadout's Battle Royale-tagged builds are left off the Multiplayer and DMZ: Recon boards and sit on the CODM Battle Royale board, which also lists 18 SmithBase, 14 zilliongamer, 6 MobileMatters, 1 KeyGold and 1 Esports Guides BR builds; 75 roster entries have no current published BR build. CODM Zombies has no separate board because no current full-roster Zombies build source was verified: MobileMatters' only Zombies Classic guns page is from Jan 2025 and lists five guns, and BestLoadout and SmithBase publish no CODM Zombies-tagged builds. CODMunity and CODMETAHUB do not cover Call of Duty: Mobile, and zilliongamer's weapon lists were used to cross-check classes. Check the official Call of Duty: Mobile site and the linked source pages after each season.",
      },
    ],
  },
  {
    id: "codm-battle-royale-builds",
    number: "08",
    category: "CODM",
    title: "Read a CODM Battle Royale build sheet",
    summary:
      "No single site publishes Battle Royale builds for all 130 CODM weapons. Here is what the 55 current BR builds and 75 roster entries mean.",
    readTime: "3 min",
    game: "codm-br",
    accent: "#FF9B71",
    sections: [
      {
        heading: "No single site covers the full BR roster",
        body: "No reviewed source publishes Call of Duty: Mobile Battle Royale builds for all 130 weapons. Warboss uses six 2026 sources: BestLoadout (15), SmithBase (18), zilliongamer (14), MobileMatters (6), KeyGold (1, Fennec) and Esports Guides (1, Holger 26). Together they give 55 weapons a current published BR build. The other 75 weapons stay on the board as roster entries with 0 attachments and say no current BR build is published; that includes the six weapons added to the roster on Dec 30, 2026 (Dobvra, Nail Gun, JAK-12, SP-R 208, Shorty and MX Guardian). Warboss does not copy Multiplayer builds onto this board. Older 2022-2023 codsito BR pages exist for 50 of those 75 weapons, but Warboss leaves them off because they are out of date, often lack slot labels and sometimes list Perks as attachments.",
      },
      {
        heading: "Read the tiers",
        bullets: [
          "S tier (6): AK117, BAL-27, BY-15, Hades, Static HV and Switchblade X9, all from BestLoadout BR pages.",
          "A tier (5): DL Q33, ISO Hemlock, Lachmann-556, M4 and Oden, from BestLoadout BR pages.",
          "B tier (2): GRAV and Striker, from BestLoadout BR pages.",
          "U (42 published builds plus 75 roster entries): SmithBase BR picks, zilliongamer BR builds, MobileMatters BR builds, the KeyGold Fennec build, the Esports Guides Holger 26 build and two untiered BestLoadout BR pages publish no S/A/B tier; roster entries have no current published BR build.",
        ],
      },
      {
        heading: "Codes and slot labels",
        body: "31 of the 55 BR builds list an in-game loadout code: 13 BestLoadout pages and all 18 SmithBase pages. Copy build or the code button on those sheets copies the code. BestLoadout's AK-47 and M4 BR pages list No Code; zilliongamer, MobileMatters, KeyGold and Esports Guides publish no codes. Three zilliongamer tables lack full slot labels: MG 82 and the DP27 alternate set mark each slot as Attachment, and the SO-14 sheet takes each slot from the page's effect text. KeyGold's Fennec BR table also lacks slot labels, so it marks each slot as Attachment. SO-14 uses zilliongamer's Semi Auto set because its page says that set was built specifically for Battle Royale; DP27 uses the Alternate DP27 Attachments set that says it was built for Battle Royale.",
      },
      {
        heading: "Pair by range in Battle Royale",
        bullets: [
          "Assault rifle or LMG for 20-40 m lanes plus an SMG or shotgun for buildings.",
          "Sniper or marksman rifle from high ground plus an SMG or AR for pushes.",
          "SMG for close fights plus an AR for open ground.",
        ],
      },
      {
        heading: "Check the date",
        body: "The BR pages are dated Jul 30-Dec 25, 2026, plus KeyGold's Sep 15, 2026 update: BestLoadout Oct 28-Dec 18, SmithBase updated December 2026, zilliongamer Dec 24-25, MobileMatters Season 9 on Oct 25, Esports Guides on Jul 30 and KeyGold updated Sep 15. ReviByte's Jul 21 alternate Holger 26 BR build is listed on its source card, and MobileMatters loadout pages without a BR section were not used. A Dec 26-30, 2026 recheck of the BestLoadout sitemap, all 11 MobileMatters BR pages, Shwoom, ReviByte, PickOrBan, non-English 2026 guides and other sources found no extra verified current BR build; MobileMatters' Peacekeeper MK2 BR page is already the AR sheet, not the MK2 marksman rifle. Recheck the linked BR source pages after each season, and check the official Call of Duty: Mobile site for mode changes.",
      },
    ],
  },
];

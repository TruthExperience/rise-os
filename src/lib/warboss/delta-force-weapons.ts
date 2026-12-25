import type { Weapon } from "./types";

// Delta Force weapon builds, read Dec 25, 2026.
// Warfare (69): 19 TopBuilds Season 12 Aurora builds (TopBuilds tiers), 48 CODMunity
// Havoc Warfare builds (CODMunity tier list, updated Dec 24, 2026), AR-57 from Delta
// Force Builds and FS-12 from RNKD (attachments only; code could not be decoded).
// Operations (69): 10 TopBuilds builds plus 59 community builds from Delta Force Builds
// (46), Delta Game Hub (3), RNKD (1), Delta Force Tools (8) and zilliongamer (1).
// Community codes were decoded with Arenyze except the Compound Bow Operations code,
// which Arenyze could not decode, so that sheet copies the three attachments listed on
// zilliongamer. All 69 weapons are on both boards. Community sheets show U because
// their sources publish no tier. Base stats come from TopBuilds on its 20 weapons and
// from DFLoadout's weapon library for the other 49.

export const DELTA_FORCE_WARFARE_WEAPONS: Weapon[] = [
  {
    "id": "df-warfare-akm",
    "game": "delta-force-warfare",
    "name": "AKM",
    "className": "Assault Rifle",
    "rankLabel": "S tier",
    "roleLabel": "Assault",
    "tier": "S",
    "tierLabel": "TopBuilds Warfare S tier",
    "stats": [
      {
        "label": "Damage",
        "value": "40"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "39"
      },
      {
        "label": "Handling",
        "value": "54"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "53"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Barrel",
        "item": "AKM Beaver Long Barrel Combo"
      },
      {
        "slot": "Handguard",
        "item": "DD Python Handguard"
      },
      {
        "slot": "Stock",
        "item": "AK Polymer Stock + AK Stock Recoil Pad"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Heavy Tower Grip + Balanced Grip Base"
      },
      {
        "slot": "Magazine",
        "item": "AKM 30-Round Polymer Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P.Mag Assist"
      },
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Optic",
        "item": "Mini Red Dot"
      }
    ],
    "code": "AKM Assault Rifle-Warfare-6M900G802L1NQ3KFUF33E",
    "why": [
      "The fastest time-to-kill of the classic rifles if you can control the recoil. In Operations, Season 12 removed the Performance Barrel Combo's range bonus.",
      "The AKM is a high-damage rifle with a large magazine: 40 damage (6th of 25), 42 armor penetration (6th) and 30 rounds, which makes 1,200 damage per magazine. The cost is in the handling columns: handling 54 (19th), recoil control 39 (18th), a slow 600 rounds per minute (19th) and a muzzle velocity of 525 m/s (20th).",
      "TopBuilds ranks it S tier in Warfare for Season 12 Aurora.",
      "The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "D-Wolf · Vyron · Tempest",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/akm/"
    }
  },
  {
    "id": "df-warfare-ci-19",
    "game": "delta-force-warfare",
    "name": "CI-19",
    "className": "Assault Rifle",
    "rankLabel": "S tier",
    "roleLabel": "Assault",
    "tier": "S",
    "tierLabel": "TopBuilds Warfare S tier",
    "stats": [
      {
        "label": "Damage",
        "value": "35"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "60"
      },
      {
        "label": "Stability",
        "value": "50"
      },
      {
        "label": "Accuracy",
        "value": "56"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "New Leviathan Tactical Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Advanced Multi-Caliber Suppressor"
      },
      {
        "slot": "Gas Block",
        "item": "New Stabilizing Gas Block"
      },
      {
        "slot": "Handguard",
        "item": "DD Python Handguard"
      },
      {
        "slot": "Stock",
        "item": "416 Stable Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "New Type Samurai Heavy Grip"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Optic",
        "item": "Reflex Sight"
      }
    ],
    "code": "CI-19 Assault Rifle-Warfare-6HNEL2G0EIPHRNLI0J8JI",
    "why": [
      "A popular Warfare 5.8x42mm rifle with top-five handling and accuracy among 25 rifles, but mid-table range (35 m). No Season 12 balance changes (checked December 7, 2026).",
      "The CI-19 is the lightest of the 25 rifles in the official list at 2.6 kg, and its handling (60) and accuracy (56) are both fifth best. Its damage (35) and listed range (35 m) sit in the middle of the table, and its stability (50) is among the lowest.",
      "TopBuilds ranks it S tier in Warfare for Season 12 Aurora.",
      "The shared code was the most-copied Warfare build in Season 11; its attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "D-Wolf · Vyron · Nox · Tempest",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/ci-19/"
    }
  },
  {
    "id": "df-warfare-m4a1",
    "game": "delta-force-warfare",
    "name": "M4A1",
    "className": "Assault Rifle",
    "rankLabel": "S tier",
    "roleLabel": "Assault",
    "tier": "S",
    "tierLabel": "TopBuilds Warfare S tier",
    "stats": [
      {
        "label": "Damage",
        "value": "31"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "41"
      },
      {
        "label": "Handling",
        "value": "58"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "55"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Spiral Fire Flash Hider"
      },
      {
        "slot": "Barrel",
        "item": "AR Gabriel Long Barrel Combo"
      },
      {
        "slot": "Handguard",
        "item": "KC Hound Handguard"
      },
      {
        "slot": "Stock",
        "item": "Restricted Zone Integral Stock"
      },
      {
        "slot": "Magazine",
        "item": "5.56x45 30-Round Polymer Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist"
      },
      {
        "slot": "Foregrip",
        "item": "Folding Grip"
      },
      {
        "slot": "Optic",
        "item": "Reflex Sight"
      }
    ],
    "code": "M4A1 Assault Rifle-Warfare-6M900V002L1NQ3KFUF33E",
    "why": [
      "Cheap, early and consistent: 5.56x45mm with good range and handling among 25 rifles, but low armor penetration (33). No Season 12 balance changes (checked December 7, 2026).",
      "The M4A1 is a mid-table rifle in almost every column: 31 damage (17th of 25), 40 m listed range (9th), 58 handling (7th) and 55 accuracy (6th). Its weak spot is armor penetration at 33, which ranks 21st.",
      "TopBuilds ranks it S tier in Warfare for Season 12 Aurora.",
      "The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "D-Wolf · Nox",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/m4a1/"
    }
  },
  {
    "id": "df-warfare-awm",
    "game": "delta-force-warfare",
    "name": "AWM",
    "className": "Sniper Rifle",
    "rankLabel": "A tier",
    "roleLabel": "Recon",
    "tier": "A",
    "tierLabel": "TopBuilds Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "100"
      },
      {
        "label": "Range",
        "value": "200 m"
      },
      {
        "label": "Control",
        "value": "20"
      },
      {
        "label": "Handling",
        "value": "44"
      },
      {
        "label": "Stability",
        "value": "74"
      },
      {
        "label": "Accuracy",
        "value": "23"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Resonant Sniper Rifle Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "AWM Skyline Long Barrel"
      },
      {
        "slot": "Bipod",
        "item": "AWM Bipod"
      },
      {
        "slot": "Rails",
        "item": "KC Hound Rails"
      },
      {
        "slot": "Kit",
        "item": "AWM M-Lok Kit"
      },
      {
        "slot": "Optic Accessory",
        "item": "Honeycomb Killflash"
      },
      {
        "slot": "Optic",
        "item": "6/12 Marksman Sniper Scope"
      }
    ],
    "code": "AWM Sniper Rifle-Warfare-6M901IG02L1NQ3KFUF33E",
    "why": [
      "The top bolt-action: 100 damage, 200 m range and the best stability (74) of the snipers, but the lowest armor penetration (10). The M82 also deals 100. No Season 12 balance changes (checked December 7, 2026).",
      "The AWM has the highest damage (100, tied with the M82), the longest listed range (200 m, also tied) and the fastest muzzle velocity (750 m/s) of the five snipers, plus the best stability along with the SV-98 (74).",
      "TopBuilds ranks it A tier in Warfare for Season 12 Aurora.",
      "The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Luna",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/awm/"
    }
  },
  {
    "id": "df-warfare-k416",
    "game": "delta-force-warfare",
    "name": "K416",
    "className": "Assault Rifle",
    "rankLabel": "A tier",
    "roleLabel": "Support",
    "tier": "A",
    "tierLabel": "TopBuilds Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "31"
      },
      {
        "label": "Range",
        "value": "27 m"
      },
      {
        "label": "Control",
        "value": "44"
      },
      {
        "label": "Handling",
        "value": "61"
      },
      {
        "label": "Stability",
        "value": "52"
      },
      {
        "label": "Accuracy",
        "value": "57"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Barrel",
        "item": "K416 A8 Barrel Combo"
      },
      {
        "slot": "Handguard",
        "item": "KC Hound Handguard"
      },
      {
        "slot": "Stock",
        "item": "Elite Light Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip + Balanced Grip Base"
      },
      {
        "slot": "Magazine",
        "item": "5.56x45 30-Round Polymer Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist"
      },
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      }
    ],
    "code": "K416 Assault Rifle-Warfare-6M903K802L1NQ3KFUF33E",
    "why": [
      "A steady rifle for holding lanes, and a value pick in Operations. Season 12 raised its Operations damage from 31 to 32 but shortened its damage falloff range.",
      "The K416 has the second-best handling of the 25 rifles (61) and the second-best accuracy (57), with a fast 880 rounds per minute (5th). Its listed range is the weak point: 27 m is 24th of 25.",
      "TopBuilds ranks it A tier in Warfare for Season 12 Aurora.",
      "About 380k Tekniq Alloy in Operations. The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Stinger · Toxik · Vlinder · Rover",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/k416/"
    }
  },
  {
    "id": "df-warfare-rm277",
    "game": "delta-force-warfare",
    "name": "RM277",
    "className": "Battle Rifle",
    "rankLabel": "A tier",
    "roleLabel": "Engineer",
    "tier": "A",
    "tierLabel": "TopBuilds Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "41"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "48"
      },
      {
        "label": "Handling",
        "value": "50"
      },
      {
        "label": "Stability",
        "value": "59"
      },
      {
        "label": "Accuracy",
        "value": "50"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Whale Shark Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Grip Base",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P.Mag Assist"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "RM277-Warfare-6KMFSPS05E7GMC01NIUGE",
    "why": [
      "Anti-armor 6.8x51mm rifle with the longest listed range (55 m) and among the fastest bullets of 25 rifles, but weak handling (50). The December 10 update raised accuracy from 44 to 50 in all modes.",
      "The RM277 has the longest listed range of the 25 rifles (55 m, tied at the top) and the fastest bullets (650 m/s). Its damage (41, tied for 3rd), stability (59, 3rd) and recoil control (48, 5th) are all strong. Handling is the clear weakness: 50 is 24th of 25.",
      "TopBuilds ranks it A tier in Warfare for Season 12 Aurora."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Uluru · N-Two",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/rm277/"
    }
  },
  {
    "id": "df-warfare-smg-45",
    "game": "delta-force-warfare",
    "name": "SMG-45",
    "className": "SMG",
    "rankLabel": "A tier",
    "roleLabel": "Support / Recon",
    "tier": "A",
    "tierLabel": "TopBuilds Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "35"
      },
      {
        "label": "Range",
        "value": "27 m"
      },
      {
        "label": "Control",
        "value": "52"
      },
      {
        "label": "Handling",
        "value": "70"
      },
      {
        "label": "Stability",
        "value": "41"
      },
      {
        "label": "Accuracy",
        "value": "65"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "SMG-45 Fission Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Spiral Fire Flash Hider"
      },
      {
        "slot": "Foregrip",
        "item": "Phase Combat Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Invasion Rear Grip"
      },
      {
        "slot": "Stock",
        "item": "Invasion Core Stock"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Mag Assist",
        "item": "Hornet SMG Mag Assist"
      },
      {
        "slot": "Magazine",
        "item": "SMG-45 40-Round Extended Mag"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      }
    ],
    "code": "SMG-45 Submachine Gun-Warfare-6M902LC02L1NQ3KFUF33E",
    "why": [
      "The best-handling SMG (70) with the longest range (27 m) of 12 SMGs, so it stays usable past close quarters. No Season 12 balance changes (checked December 7, 2026).",
      "The SMG-45 has the best handling of the 12 SMGs in the list (70) and the longest listed range (27 m), with 35 damage (4th) and the second-best armor penetration (40). Its recoil control (52) is third best.",
      "TopBuilds ranks it A tier in Warfare for Season 12 Aurora.",
      "The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Stinger · Vlinder · Rover · Hackclaw · Raptor",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/smg-45/"
    }
  },
  {
    "id": "df-warfare-sr-3m",
    "game": "delta-force-warfare",
    "name": "SR-3M",
    "className": "SMG",
    "rankLabel": "A tier",
    "roleLabel": "Support",
    "tier": "A",
    "tierLabel": "TopBuilds Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "36"
      },
      {
        "label": "Range",
        "value": "15 m"
      },
      {
        "label": "Control",
        "value": "45"
      },
      {
        "label": "Handling",
        "value": "63"
      },
      {
        "label": "Stability",
        "value": "43"
      },
      {
        "label": "Accuracy",
        "value": "68"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "SR-3M Cast Steel Tactical Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Scorpio Rear Grip"
      },
      {
        "slot": "Panels",
        "item": "Hornet + Ranger Handguard Panels"
      },
      {
        "slot": "Light",
        "item": "Flare Tactical Flashlight"
      },
      {
        "slot": "Mag Assist",
        "item": "Hornet SMG Mag Assist"
      },
      {
        "slot": "Magazine",
        "item": "VSS 30-Round Mag"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      }
    ],
    "code": "SR-3M Compact Assault Rifle-Warfare-6M900QK02L1NQ3KFUF33E",
    "why": [
      "A 9x39mm SMG-class gun with the highest damage (36) and armor penetration (48) of 12 SMGs, but the slowest bullets (330 m/s) and the shortest range (15 m). No Season 12 balance changes (checked December 7, 2026).",
      "The SR-3M breaks the usual SMG pattern. It has the highest damage (36, tied with the Vityaz and others at the top) and the highest armor penetration (48) of the 12 SMGs, and the best accuracy (68, tied with the MP5 and MP7). In exchange it has the shortest listed range (15 m) and the slowest muzzle velocity (330 m/s) of the class.",
      "TopBuilds ranks it A tier in Warfare for Season 12 Aurora.",
      "The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Nox · Stinger · Toxik · Hackclaw · Morse",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/sr-3m/"
    }
  },
  {
    "id": "df-warfare-m250",
    "game": "delta-force-warfare",
    "name": "M250",
    "className": "LMG",
    "rankLabel": "B tier",
    "roleLabel": "Engineer",
    "tier": "B",
    "tierLabel": "TopBuilds Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "55"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "38"
      },
      {
        "label": "Stability",
        "value": "50"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Sentinel Short Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Invasion Rear Grip"
      },
      {
        "slot": "Stock",
        "item": "Cardinal Stable Stock"
      },
      {
        "slot": "Laser",
        "item": "LA-3C Green Laser-Light Combo"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "M250 General Machine Gun-Warfare-6F4O0E005E7GMC01NIUGE",
    "why": [
      "Heavy LMG for suppression. Its recoil was raised on mobile on September 8, so expect more kick there. Season 12 added a limited-time Haavk M250 Monolith Magazine with no trigger delay.",
      "The M250 is the heaviest hitter of the four LMGs: 55 damage and 53 armor penetration are both the best in the class, and its 125-round magazine is worth 6,875 damage, about double the 3,375 of the PKM. Its muzzle velocity (630 m/s) ties for the highest.",
      "TopBuilds ranks it B tier in Warfare for Season 12 Aurora.",
      "The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Shepherd",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/m250/"
    }
  },
  {
    "id": "df-warfare-m82",
    "game": "delta-force-warfare",
    "name": "M82",
    "className": "Anti-materiel Rifle",
    "rankLabel": "B tier",
    "roleLabel": "Recon",
    "tier": "B",
    "tierLabel": "TopBuilds Warfare B tier · not confirmed",
    "stats": [
      {
        "label": "Damage",
        "value": "100"
      },
      {
        "label": "Range",
        "value": "200 m"
      },
      {
        "label": "Control",
        "value": "10"
      },
      {
        "label": "Handling",
        "value": "20"
      },
      {
        "label": "Stability",
        "value": "66"
      },
      {
        "label": "Accuracy",
        "value": "15"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Crocodile Barrel Combo"
      },
      {
        "slot": "Foregrip",
        "item": "Folding Grip"
      },
      {
        "slot": "Bipod",
        "item": "Colossus Stabilizer"
      },
      {
        "slot": "Stock",
        "item": "AMR-HT Hollow Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Grip Base",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Optic",
        "item": "Recon 1.5/5 Adjustable Scope"
      }
    ],
    "code": "M82 Sniper Rifle-Warfare-6JS41E005E7GMC01NIUGE",
    "why": [
      "An anti-armor sniper rifle. The handling of its Crocodile Barrel Combo and AMR-HT Hollow Stock was buffed on September 8. No Season 12 balance changes.",
      "The M82 is the heaviest weapon in the whole list at 9.1 kg, with 100 damage (tied with the AWM), 200 m listed range and a gunshot sound range of 1,000 m, the largest of any gun. It is the only sniper in the list with a high fire rate (100 per minute against 35 to 56 for the bolt-actions).",
      "TopBuilds ranks it B tier in Warfare for Season 12 Aurora. TopBuilds marks it not confirmed.",
      "Community build from a single guide, not an official loadout. Check the attachments after importing the code. Last checked November 23, 2026."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Who can use it",
    "pair": "Warfare: Recon · Operations: Every operator",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/m82/"
    }
  },
  {
    "id": "df-warfare-qjb201",
    "game": "delta-force-warfare",
    "name": "QJB201",
    "className": "LMG",
    "rankLabel": "B tier",
    "roleLabel": "Engineer",
    "tier": "B",
    "tierLabel": "TopBuilds Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "52"
      },
      {
        "label": "Handling",
        "value": "50"
      },
      {
        "label": "Stability",
        "value": "56"
      },
      {
        "label": "Accuracy",
        "value": "50"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "QJB201 Newtype Sledgehammer Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Gas Block",
        "item": "QJB201 Newtype Stable Gas Block"
      },
      {
        "slot": "Rear Grip",
        "item": "Newtype Vanguard Light Grip"
      },
      {
        "slot": "Stock",
        "item": "Practical Tactical Stock"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "QJB201 Light Machine Gun-Warfare-6HLOC5C09MFFCME3G7LT2",
    "why": [
      "A 5.8x42mm LMG with the best recoil control (52), handling (50) and accuracy (50) of the four LMGs and a 125-round magazine. No Season 12 balance changes (checked December 7, 2026).",
      "The QJB201 leads the four LMGs in recoil control (52), handling (50) and accuracy (50), and it is second in stability (56) and fire rate (785 per minute). Its damage (32) and armor penetration (38) are the lowest or near the lowest of the group.",
      "TopBuilds ranks it B tier in Warfare for Season 12 Aurora.",
      "The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Uluru · Gizmo",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/qjb201/"
    }
  },
  {
    "id": "df-warfare-an-94",
    "game": "delta-force-warfare",
    "name": "AN-94",
    "className": "Assault Rifle",
    "rankLabel": "Not ranked",
    "roleLabel": "Assault",
    "tier": "U",
    "tierLabel": "Not ranked in Warfare · not confirmed, new",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "39"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "52"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "AN-94 Assault Rifle Quick Release Short Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Grip Base",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Stock",
        "item": "Cardinal Stable Stock"
      },
      {
        "slot": "Panels",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "AN-94 Assault Rifle-Warfare-6LTC9JG05E7GMC01NIUGE",
    "why": [
      "A 5.45x39mm assault rifle for Assault operators with the highest fire rate of 25 rifles (1,200/min) but low stability (48) and control (39). Both builds below are community builds.",
      "The AN-94 lists a fire rate of 1,200 rounds per minute, the highest of the 25 rifles and well above the AS Val (972) and SG552 (906). That gives about 680 calculated damage per second, roughly 45 percent above the next best rifle, the K437 (468).",
      "TopBuilds publishes no Warfare tier for this weapon for Season 12 Aurora. TopBuilds marks it not confirmed, new.",
      "Community build from a single guide, not an official loadout. Check the attachments after importing the code. Last checked November 23, 2026."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Who can use it",
    "pair": "Warfare: Assault · Operations: Every operator",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/an-94/"
    }
  },
  {
    "id": "df-warfare-k437",
    "game": "delta-force-warfare",
    "name": "K437",
    "className": "Assault Rifle",
    "rankLabel": "Not ranked",
    "roleLabel": "Assault",
    "tier": "U",
    "tierLabel": "Not ranked in Warfare",
    "stats": [
      {
        "label": "Damage",
        "value": "36"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "45"
      },
      {
        "label": "Handling",
        "value": "48"
      },
      {
        "label": "Stability",
        "value": "53"
      },
      {
        "label": "Accuracy",
        "value": "49"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "K437 Lancer Long Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Invasion Rear Grip"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Laser",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      }
    ],
    "code": "K437 Assault Rifle-Warfare-6HPNFU80EIPHRNLI0J8JI",
    "why": [
      "A top Operations rifle. The Lancer barrel was buffed on September 8 (Operations range and muzzle velocity +30% to +50%) and Operations limb damage cut from 0.4x to 0.3x on October 9. No Season 12 changes.",
      "The K437 has the lowest handling of all 25 rifles (48), so it is the slowest to aim and turn in its class. In return it is one of the better-controlled rifles (recoil control 45, 8th) with solid damage (36, 9th) and a fire rate of 780 rounds per minute (7th).",
      "TopBuilds publishes no Warfare tier for this weapon for Season 12 Aurora.",
      "The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "D-Wolf · Vyron · Nox · Tempest",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/k437/"
    }
  },
  {
    "id": "df-warfare-kc17",
    "game": "delta-force-warfare",
    "name": "KC17",
    "className": "Assault Rifle",
    "rankLabel": "Not ranked",
    "roleLabel": "Support",
    "tier": "U",
    "tierLabel": "Not ranked in Warfare · not confirmed",
    "stats": [
      {
        "label": "Damage",
        "value": "31"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "53"
      },
      {
        "label": "Handling",
        "value": "53"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "KC17 Longsword Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Grip Base",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Stock",
        "item": "Elite Light Stock"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Magazine",
        "item": "AK-12 30 Round Polymer Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "KC17 Assault Rifle-Warfare-6HLOAJG09MFFCME3G7LT2",
    "why": [
      "A 5.45x39mm rifle with top-tier range (55 m), second-best recoil control (53) and armor penetration (48) of 25 rifles, but low handling (53). Community builds; its Season 12 change is Detonation only.",
      "The KC-17 combines a long listed range (55 m, tied for the top of 25 rifles) with the second-best recoil control (53) and the joint-second-best armor penetration (48). Its weak columns are handling (53, 21st), stability (48, 22nd) and accuracy (45, 19th).",
      "TopBuilds publishes no Warfare tier for this weapon for Season 12 Aurora. TopBuilds marks it not confirmed.",
      "Community build from a single source, not an official loadout. The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Toxik",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/kc17/"
    }
  },
  {
    "id": "df-warfare-m7",
    "game": "delta-force-warfare",
    "name": "M7",
    "className": "Battle Rifle",
    "rankLabel": "Not ranked",
    "roleLabel": "Engineer",
    "tier": "U",
    "tierLabel": "Not ranked in Warfare",
    "stats": [
      {
        "label": "Damage",
        "value": "37"
      },
      {
        "label": "Range",
        "value": "50 m"
      },
      {
        "label": "Control",
        "value": "34"
      },
      {
        "label": "Handling",
        "value": "51"
      },
      {
        "label": "Stability",
        "value": "58"
      },
      {
        "label": "Accuracy",
        "value": "43"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "M7 Practical Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "M7 Practical Long Barrel Combo"
      },
      {
        "slot": "Handguard",
        "item": "DD Python Handguard"
      },
      {
        "slot": "Stock",
        "item": "MRGS Skeleton Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip + Balanced Grip Base"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P.Mag Assist"
      },
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Optic",
        "item": "Reflex Sight"
      }
    ],
    "code": "M7 Battle Rifle-Warfare-6M9013K02L1NQ3KFUF33E",
    "why": [
      "A 6.8x51mm battle rifle with top-ten damage and range (37, 50 m) but some of the weakest recoil control (34) and handling (51) of 25 rifles. No Season 12 balance changes (checked December 7, 2026).",
      "The M7 deals 37 damage (8th of 25) with a listed range of 50 m (8th), a muzzle velocity of 630 m/s (2nd) and good stability (58, 5th). Its weak columns are control: recoil control 34 (22nd), handling 51 (22nd) and accuracy 43 (24th).",
      "TopBuilds publishes no Warfare tier for this weapon for Season 12 Aurora.",
      "The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Shepherd · Uluru · Sineva · Gizmo · N-Two",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/m7/"
    }
  },
  {
    "id": "df-warfare-mcx-lt",
    "game": "delta-force-warfare",
    "name": "MCX LT",
    "className": "Assault Rifle",
    "rankLabel": "Not ranked",
    "roleLabel": "Support / Recon",
    "tier": "U",
    "tierLabel": "Not ranked in Warfare",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "30 m"
      },
      {
        "label": "Control",
        "value": "44"
      },
      {
        "label": "Handling",
        "value": "61"
      },
      {
        "label": "Stability",
        "value": "52"
      },
      {
        "label": "Accuracy",
        "value": "57"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Magazine",
        "item": "AR 30-Round Polymer Mag"
      },
      {
        "slot": "Grip Base",
        "item": "Stable Grip Base"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Stock",
        "item": "416 Stable Stock"
      },
      {
        "slot": "Panels",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "MCX LT Assault Rifle-Warfare-6J2E4LC05E7GMC01NIUGE",
    "why": [
      "Stable and cheap, and a strong budget pick in Operations. Since Season 12 its gunshots are audible from 350 m instead of 500 m. The Operations Fierce Barrel's abdomen multiplier also went from 0.9x to 1.0x.",
      "The MCX-LT shares the K416's handling (61, second of 25), accuracy (57, second) and recoil control (44). It differs in the damage columns: 34 damage against 31, but only 26 armor penetration, the lowest of all 25 rifles, and 30 m of listed range against 27 m.",
      "TopBuilds publishes no Warfare tier for this weapon for Season 12 Aurora."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Stinger · Vlinder · Rover · Hackclaw · Raptor · Morse",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/mcx-lt/"
    }
  },
  {
    "id": "df-warfare-mdr",
    "game": "delta-force-warfare",
    "name": "MDR",
    "className": "Assault Rifle",
    "rankLabel": "Not ranked",
    "roleLabel": "Assault",
    "tier": "U",
    "tierLabel": "Not ranked in Warfare",
    "stats": [
      {
        "label": "Damage",
        "value": "41"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "58"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "54"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "MDR.308 Confronter Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Phantom Rear Grip"
      },
      {
        "slot": "Recoil Pad",
        "item": "MDR.308 Recoil Pad"
      },
      {
        "slot": "Cheek Pad",
        "item": "MDR.308 Cheek Pad"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Magazine",
        "item": "MDR.308 Extended MagHandling (Warfare) -4"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P.Mag Assist"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "MDR Assault Rifle-Warfare-6LB6PE405E7GMC01NIUGE",
    "why": [
      "A 7.62x51 bullpup rifle with heavy hits at range, added in Season 11. Season 12 cut the MDR.308 Extended Mag's Warfare Handling penalty from -12 to -4.",
      "The MDR is a heavy hitter among rifles: 41 damage (3rd of 25), 43 armor penetration (5th) and 630 m/s muzzle velocity (2nd). Its handling (58) and accuracy (54) are good, while stability (48) is among the lowest and the 20-round magazine is small next to the 30 rounds of most rifles.",
      "TopBuilds publishes no Warfare tier for this weapon for Season 12 Aurora."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Vyron · Tempest",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/mdr/"
    }
  },
  {
    "id": "df-warfare-svch",
    "game": "delta-force-warfare",
    "name": "SVCH",
    "className": "Marksman Rifle",
    "rankLabel": "Not ranked",
    "roleLabel": "Recon",
    "tier": "U",
    "tierLabel": "Not ranked in Warfare",
    "stats": [
      {
        "label": "Damage",
        "value": "47"
      },
      {
        "label": "Range",
        "value": "65 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "42"
      },
      {
        "label": "Stability",
        "value": "50"
      },
      {
        "label": "Accuracy",
        "value": "35"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "SVCH Precision Short Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Advanced Multi-Caliber Suppressor"
      },
      {
        "slot": "Handguard",
        "item": "SVCH Assault Short Handguard"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "SVCH Windshade Lightweight Grip"
      },
      {
        "slot": "Stock",
        "item": "Invasion Core Stock"
      },
      {
        "slot": "Magazine",
        "item": "SVCH Swiftwind Dual Mag"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Optic",
        "item": "M3 Sniper Scope"
      }
    ],
    "code": "SVCH Marksman Rifle-Warfare-6LUV6NG0FDJD1GJFBH6T3",
    "why": [
      "Full-auto capable marksman rifle for mid-range Recon play. Season 12 removed the Extended Mag's reload penalty; the December 10 update raised that mag from 20 to 25 rounds.",
      "The SVCH has the second-highest fire rate of the ten marksman rifles (600 per minute, behind only the M14's 727) and the second-fastest muzzle velocity (680 m/s). Its damage (47) and armor penetration (46) are mid-table, and its listed range (65 m) is shorter than the SVD (70), SR9 (90) or PSG-1 (90).",
      "TopBuilds publishes no Warfare tier for this weapon for Season 12 Aurora.",
      "The dual mag was a time-limited item; use the largest standard mag if you don't have it. The share code's attachments can differ slightly from the list."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Luna · Raptor",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/svch/"
    }
  },
  {
    "id": "df-warfare-thompson",
    "game": "delta-force-warfare",
    "name": "Thompson",
    "className": "SMG",
    "rankLabel": "Not ranked",
    "roleLabel": "Support / Recon",
    "tier": "U",
    "tierLabel": "Not ranked in Warfare",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "18 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "67"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "60"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Thompson Premium Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Thompson Polymer Rear Grip"
      },
      {
        "slot": "Handguard",
        "item": "Thompson Extended Handguard"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Magazine",
        "item": "Thompson Extended Mag (35)"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      }
    ],
    "code": "Thompson SMG-Warfare-6LB8O5S05E7GMC01NIUGE",
    "why": [
      "A .45 SMG with a big extended magazine, added in Season 11. Season 12 lowered its Warfare headshot multiplier from 1.9x to 1.6x and tightened its damage falloff in both modes.",
      "The Thompson lists 900 rounds per minute, the third-highest fire rate of the 12 SMGs, and about 510 calculated damage per second, second only to the Vector's roughly 582. Its handling (67, fourth) and stability (48, third) are strong for the class.",
      "TopBuilds publishes no Warfare tier for this weapon for Season 12 Aurora."
    ],
    "howTo": "Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Rover · Morse",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/thompson/"
    }
  },
  {
    "id": "df-warfare-357-revolver",
    "game": "delta-force-warfare",
    "name": ".357 Revolver",
    "className": "Pistol",
    "rankLabel": "C tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "C",
    "tierLabel": "CODMunity Warfare C tier",
    "stats": [
      {
        "label": "Damage",
        "value": "56"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "34"
      },
      {
        "label": "Handling",
        "value": "62"
      },
      {
        "label": "Stability",
        "value": "43"
      },
      {
        "label": "Accuracy",
        "value": "65"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Barrel",
        "item": ".357 Revolver Zephyr Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Pistol Flash Hider"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": ".357 Revolver Zephyr Rear Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": ".357 Revolver Zephyr Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Modular Handguard Panel"
      }
    ],
    "code": ".357 Revolver-Warfare-6HLODI809MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Secondary Havoc Warfare pick for the .357 Revolver on its weapon page (26 Sep 2025).",
      "CODMunity ranks .357 Revolver C tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 8 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Secondary",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/357-revolver"
    }
  },
  {
    "id": "df-warfare-725-double-barrel-shotgun",
    "game": "delta-force-warfare",
    "name": "725 Double-Barrel Shotgun",
    "className": "Shotgun",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "17"
      },
      {
        "label": "Range",
        "value": "15 m"
      },
      {
        "label": "Control",
        "value": "25"
      },
      {
        "label": "Handling",
        "value": "50"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "47"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Competition Hand Stop"
      },
      {
        "slot": "Barrel",
        "item": "725 Double-Barrel Shotgun Falcon Long Barrel"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "725 Double-Barrel Shotgun Governor Short Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Hornet Handguard Panel"
      }
    ],
    "code": "725 Double-Barrel Shotgun-Warfare-6HLOBVK09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the 725 Double-Barrel Shotgun on its weapon page (24 Dec 2026).",
      "CODMunity ranks 725 Double-Barrel Shotgun B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 5 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/725-double-barrel-shotgun"
    }
  },
  {
    "id": "df-warfare-93r",
    "game": "delta-force-warfare",
    "name": "93R",
    "className": "Pistol",
    "rankLabel": "A tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "A",
    "tierLabel": "CODMunity Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "22 m"
      },
      {
        "label": "Control",
        "value": "44"
      },
      {
        "label": "Handling",
        "value": "67"
      },
      {
        "label": "Stability",
        "value": "38"
      },
      {
        "label": "Accuracy",
        "value": "78"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "93R Tactical Barrel"
      },
      {
        "slot": "Left Rail",
        "item": "OLIGHT Baldr Pro R Multi-Function Flashlight"
      },
      {
        "slot": "Magazine",
        "item": "93R 24-Round Mag"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Pistol Flash Hider"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "M9 Carneose Stable Rear Grip"
      }
    ],
    "code": "93R-Warfare-6HLODEO09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Secondary Havoc Warfare pick for the 93R on its weapon page (24 Dec 2026).",
      "CODMunity ranks 93R A tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 6 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Secondary",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/93r"
    }
  },
  {
    "id": "df-warfare-ak-12",
    "game": "delta-force-warfare",
    "name": "AK-12",
    "className": "Assault Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "30"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "48"
      },
      {
        "label": "Handling",
        "value": "57"
      },
      {
        "label": "Stability",
        "value": "56"
      },
      {
        "label": "Accuracy",
        "value": "54"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "AK-12 Elite Bipod Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "AKS-74 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Skeleton Foregrip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      }
    ],
    "code": "AK-12 Assault Rifle-Warfare-6HLOB1O09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the AK-12 on its weapon page (24 Dec 2026).",
      "CODMunity ranks AK-12 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 11 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/ak-12"
    }
  },
  {
    "id": "df-warfare-aks-74",
    "game": "delta-force-warfare",
    "name": "AKS-74",
    "className": "Assault Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "35"
      },
      {
        "label": "Handling",
        "value": "60"
      },
      {
        "label": "Stability",
        "value": "53"
      },
      {
        "label": "Accuracy",
        "value": "52"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Angled Hand Stop"
      },
      {
        "slot": "Grip Mount",
        "item": "Stable Grip Base"
      },
      {
        "slot": "Handguard",
        "item": "AKS-74 Lower Rail Handguard"
      },
      {
        "slot": "Magazine",
        "item": "AKS-74 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Heavy Tower Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "PT1 Spec Ops Stock"
      },
      {
        "slot": "Upper Handguard",
        "item": "AKS-74 Upper Rail Handguard"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      }
    ],
    "code": "AKS-74 Assault Rifle-Warfare-6HLOBB409MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the AKS-74 on its weapon page (24 Dec 2026).",
      "CODMunity ranks AKS-74 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 12 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/aks-74"
    }
  },
  {
    "id": "df-warfare-ar-57",
    "game": "delta-force-warfare",
    "name": "AR-57",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Warfare build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Warfare build",
    "stats": [
      {
        "label": "Damage",
        "value": "30"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "41"
      },
      {
        "label": "Handling",
        "value": "58"
      },
      {
        "label": "Stability",
        "value": "40"
      },
      {
        "label": "Accuracy",
        "value": "60"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "AR57 Wave Blaster Ultra-Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Advanced Multi-Caliber Suppressor"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Tactical Device",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Stock",
        "item": "Skeleton Sniper Stock"
      },
      {
        "slot": "Optic Riser",
        "item": "Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "Mini Red Dot Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Grip Base",
        "item": "Balanced Grip Base"
      }
    ],
    "code": "AR-57 Assault Rifle-Warfare-6M7CEPS0DAVFEECAN219H",
    "why": [
      "Community Warfare build from Delta Force Builds, build #2183, posted Dec 12, 2026 by BlaCKPaNThEr.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds meta pick, so test it before using it in ranked."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #2183",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/2183"
    }
  },
  {
    "id": "df-warfare-as-val",
    "game": "delta-force-warfare",
    "name": "AS Val",
    "className": "Assault Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "28"
      },
      {
        "label": "Range",
        "value": "21 m"
      },
      {
        "label": "Control",
        "value": "43"
      },
      {
        "label": "Handling",
        "value": "62"
      },
      {
        "label": "Stability",
        "value": "51"
      },
      {
        "label": "Accuracy",
        "value": "57"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "VSS Tsunami Long Barrel Combo"
      },
      {
        "slot": "Magazine",
        "item": "Vss 45-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P. Mag Assist (Black)"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "Scorpio Rear Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "MRGS Skeleton Stock"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      }
    ],
    "code": "AS Val Assault Rifle-Warfare-6HLOAQC09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the AS Val on its weapon page (26 Sep 2025).",
      "CODMunity ranks AS Val B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 9 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/as-val"
    }
  },
  {
    "id": "df-warfare-ash-12",
    "game": "delta-force-warfare",
    "name": "ASh-12",
    "className": "Battle Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "56"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "24"
      },
      {
        "label": "Handling",
        "value": "57"
      },
      {
        "label": "Stability",
        "value": "61"
      },
      {
        "label": "Accuracy",
        "value": "43"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Barrel",
        "item": "ASh-12 Annihilator Precision Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "ASh-12 30-Round Extended Mag"
      },
      {
        "slot": "Muzzle",
        "item": "Titan Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "ASh-12 Skeleton Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Ranger Handguard Panel"
      }
    ],
    "code": "ASh-12 Battle Rifle-Warfare-6HLOB9O09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the ASh-12 on its weapon page (24 Dec 2026).",
      "CODMunity ranks ASh-12 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 8 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/ash-12"
    }
  },
  {
    "id": "df-warfare-aug",
    "game": "delta-force-warfare",
    "name": "AUG",
    "className": "Assault Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "60"
      },
      {
        "label": "Handling",
        "value": "54"
      },
      {
        "label": "Stability",
        "value": "59"
      },
      {
        "label": "Accuracy",
        "value": "53"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Angled Hand Stop"
      },
      {
        "slot": "Barrel",
        "item": "AUG Elite Bipod Long Barrel"
      },
      {
        "slot": "Cheek Pad",
        "item": "Universal Cheek Pad"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "AUG Stock Pad"
      },
      {
        "slot": "Upper Patch",
        "item": "KC Hound Handguard Panel"
      }
    ],
    "code": "AUG Assault Rifle-Warfare-6HLOB6009MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the AUG on its weapon page (24 Dec 2026).",
      "CODMunity ranks AUG B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 9 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/aug"
    }
  },
  {
    "id": "df-warfare-bizon",
    "game": "delta-force-warfare",
    "name": "Bizon",
    "className": "SMG",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "43"
      },
      {
        "label": "Handling",
        "value": "62"
      },
      {
        "label": "Stability",
        "value": "49"
      },
      {
        "label": "Accuracy",
        "value": "63"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Bizon Blade Ultra-Long Barrel"
      },
      {
        "slot": "Grip Mount",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Handguard",
        "item": "Bizon Carbon Fiber Handguard"
      },
      {
        "slot": "Magazine",
        "item": "Bizon 64-Round Helical Mag"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Heavy Tower Grip"
      },
      {
        "slot": "Right Rail",
        "item": "PERST-7 Blue Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      }
    ],
    "code": "Bizon Submachine Gun-Warfare-6HKHRB409MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the Bizon on its weapon page (24 Dec 2026).",
      "CODMunity ranks Bizon B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 10 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/bizon"
    }
  },
  {
    "id": "df-warfare-car-15",
    "game": "delta-force-warfare",
    "name": "CAR-15",
    "className": "Assault Rifle",
    "rankLabel": "A tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "A",
    "tierLabel": "CODMunity Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "27"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "50"
      },
      {
        "label": "Handling",
        "value": "58"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "53"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "AR Gabriel Long Barrel Combo"
      },
      {
        "slot": "Grip Mount",
        "item": "Stable Grip Base"
      },
      {
        "slot": "Magazine",
        "item": "M4 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Skeleton Sniper Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "CAR-15 Assault Rifle-Warfare-6HKHR6C09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the CAR-15 on its weapon page (24 Dec 2026).",
      "CODMunity ranks CAR-15 A tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 11 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/car-15"
    }
  },
  {
    "id": "df-warfare-compound-bow",
    "game": "delta-force-warfare",
    "name": "Compound Bow",
    "className": "Special Weapon",
    "rankLabel": "C tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "C",
    "tierLabel": "CODMunity Warfare C tier",
    "stats": [
      {
        "label": "Damage",
        "value": "90"
      },
      {
        "label": "Range",
        "value": "65 m"
      },
      {
        "label": "Control",
        "value": "32"
      },
      {
        "label": "Handling",
        "value": "66"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "57"
      }
    ],
    "build": [
      {
        "slot": "Bow Limb",
        "item": "Compound Bow Heavy Limb"
      },
      {
        "slot": "Bow Sight",
        "item": "Compound Bow Smart Scope"
      },
      {
        "slot": "String",
        "item": "Compound Bow Enhanced String"
      },
      {
        "slot": "Arrow Rest",
        "item": "Compound Bow Competition Arrow Rest"
      },
      {
        "slot": "Grip Piece",
        "item": "Compound Bow Balanced Grip Piece"
      },
      {
        "slot": "Stabilizer",
        "item": "Compound Bow Stable Pro Stabilizer"
      }
    ],
    "code": "Compound Bow-Warfare-6HLOD9O09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the Compound Bow on its weapon page (no page date shown).",
      "CODMunity ranks Compound Bow C tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 6 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/compound-bow"
    }
  },
  {
    "id": "df-warfare-desert-eagle",
    "game": "delta-force-warfare",
    "name": "Desert Eagle",
    "className": "Pistol",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "56"
      },
      {
        "label": "Range",
        "value": "15 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "66"
      },
      {
        "label": "Stability",
        "value": "39"
      },
      {
        "label": "Accuracy",
        "value": "71"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Desert Eagle Competition Barrel"
      },
      {
        "slot": "Left Rail",
        "item": "OLIGHT Baldr Pro R Multi-Function Flashlight"
      },
      {
        "slot": "Magazine",
        "item": "Desert Eagle 13-Round Mag"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Pistol Flash Hider"
      },
      {
        "slot": "Optic",
        "item": "OSIGHT Red Dot"
      },
      {
        "slot": "Rear Grip",
        "item": "Desert Eagle Competition Rear Grip"
      }
    ],
    "code": "Desert Eagle-Warfare-6HLODH409MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Secondary Havoc Warfare pick for the Desert Eagle on its weapon page (26 Sep 2025).",
      "CODMunity ranks Desert Eagle B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 6 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Secondary",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/desert-eagle"
    }
  },
  {
    "id": "df-warfare-fs-12",
    "game": "delta-force-warfare",
    "name": "FS-12",
    "className": "Shotgun",
    "rankLabel": "Community build",
    "roleLabel": "Community Warfare build",
    "tier": "U",
    "tierLabel": "RNKD community Warfare build",
    "stats": [
      {
        "label": "Damage",
        "value": "14"
      },
      {
        "label": "Range",
        "value": "12 m"
      },
      {
        "label": "Control",
        "value": "30"
      },
      {
        "label": "Handling",
        "value": "52"
      },
      {
        "label": "Stability",
        "value": "47"
      },
      {
        "label": "Accuracy",
        "value": "51"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "FS-12 Sword Tomb Long Barrel"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Rear Grip",
        "item": "Phantom Rear Grip"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Handguard",
        "item": "FS-12 Ergo Handguard"
      },
      {
        "slot": "Stock",
        "item": "Lightning Rail Stock"
      },
      {
        "slot": "Muzzle",
        "item": "Shotgun Vortex Choke"
      },
      {
        "slot": "Magazine",
        "item": "FS-12 Extended Drum Mag"
      }
    ],
    "why": [
      "Community Warfare build from RNKD, build #233, posted Feb 5, 2026.",
      "RNKD lists all eight attachments, but Arenyze could not decode the share code on Dec 25, 2026, so no code is shown. Add the slots by hand in the armory.",
      "This is a community build, not a TopBuilds meta pick, so test it before using it in ranked."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and add the eight slots listed above. Check the source page before spending high-tier gear; this is a community build.",
    "pairLabel": "Community source",
    "pair": "RNKD · build #233",
    "source": {
      "name": "RNKD",
      "url": "https://rnkd.gg/deltaforce/builds/233"
    }
  },
  {
    "id": "df-warfare-g17",
    "game": "delta-force-warfare",
    "name": "G17",
    "className": "Pistol",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "27"
      },
      {
        "label": "Range",
        "value": "27 m"
      },
      {
        "label": "Control",
        "value": "42"
      },
      {
        "label": "Handling",
        "value": "70"
      },
      {
        "label": "Stability",
        "value": "35"
      },
      {
        "label": "Accuracy",
        "value": "75"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "G17 Tactical Heavy Barrel"
      },
      {
        "slot": "Left Rail",
        "item": "OLIGHT Baldr Pro R Multi-Function Flashlight"
      },
      {
        "slot": "Magazine",
        "item": "G-Series Pistol 25-Round Mag"
      },
      {
        "slot": "Muzzle",
        "item": "Elite Pistol Muzzle Brake"
      },
      {
        "slot": "Optic",
        "item": "Mini Red Dot Sight"
      }
    ],
    "code": "G17-Warfare-6HLODDC09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Secondary Havoc Warfare pick for the G17 on its weapon page (26 Sep 2025).",
      "CODMunity ranks G17 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 5 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Secondary",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/g17"
    }
  },
  {
    "id": "df-warfare-g18",
    "game": "delta-force-warfare",
    "name": "G18",
    "className": "Pistol",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "23"
      },
      {
        "label": "Range",
        "value": "10 m"
      },
      {
        "label": "Control",
        "value": "30"
      },
      {
        "label": "Handling",
        "value": "62"
      },
      {
        "label": "Stability",
        "value": "43"
      },
      {
        "label": "Accuracy",
        "value": "67"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "G18 Impact Long Barrel"
      },
      {
        "slot": "Left Rail",
        "item": "OLIGHT Baldr Pro R Multi-Function Flashlight"
      },
      {
        "slot": "Magazine",
        "item": "G-Series Pistol 33-Round Mag"
      },
      {
        "slot": "Muzzle",
        "item": "Elite Pistol Muzzle Brake"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "XK Competition Rear Grip"
      }
    ],
    "code": "G18-Warfare-6HLODFS09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Secondary Havoc Warfare pick for the G18 on its weapon page (24 Dec 2026).",
      "CODMunity ranks G18 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 6 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Secondary",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/g18"
    }
  },
  {
    "id": "df-warfare-g3",
    "game": "delta-force-warfare",
    "name": "G3",
    "className": "Battle Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "39"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "32"
      },
      {
        "label": "Handling",
        "value": "51"
      },
      {
        "label": "Stability",
        "value": "62"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "G3 Enhanced Long Barrel Combo"
      },
      {
        "slot": "Magazine",
        "item": "G3 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "G3 Skeleton Foregrip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "MRGS Skeleton Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "G3 Battle Rifle-Warfare-6HLOAVC09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the G3 on its weapon page (24 Dec 2026).",
      "CODMunity ranks G3 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 10 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/g3"
    }
  },
  {
    "id": "df-warfare-m1014",
    "game": "delta-force-warfare",
    "name": "M1014",
    "className": "Shotgun",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "14"
      },
      {
        "label": "Range",
        "value": "12 m"
      },
      {
        "label": "Control",
        "value": "28"
      },
      {
        "label": "Handling",
        "value": "53"
      },
      {
        "label": "Stability",
        "value": "45"
      },
      {
        "label": "Accuracy",
        "value": "52"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Competition Hand Stop"
      },
      {
        "slot": "Barrel",
        "item": "M1014 Breakpoint Barrel"
      },
      {
        "slot": "Handguard",
        "item": "M1014 Rail Handguard"
      },
      {
        "slot": "Magazine",
        "item": "Shotgun Speedloader"
      },
      {
        "slot": "Muzzle",
        "item": "Shotgun Practical Choke"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "1014 Collapsible Stock (Folded)"
      },
      {
        "slot": "Upper Patch",
        "item": "Hornet Handguard Panel"
      }
    ],
    "code": "M1014 Shotgun-Warfare-6HLOC3O09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the M1014 on its weapon page (24 Dec 2026).",
      "CODMunity ranks M1014 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 8 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/m1014"
    }
  },
  {
    "id": "df-warfare-m14",
    "game": "delta-force-warfare",
    "name": "M14",
    "className": "Marksman Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "39"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "26"
      },
      {
        "label": "Handling",
        "value": "52"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "48"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "M14 Insight Ultra-Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "M14 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Shadow Buffer Tube Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Handguard Kit",
        "item": "M14 Adv. Frame System"
      }
    ],
    "code": "M14 Marksman Rifle-Warfare-6HLOCN009MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the M14 on its weapon page (24 Dec 2026).",
      "CODMunity ranks M14 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 10 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/m14"
    }
  },
  {
    "id": "df-warfare-m16a4",
    "game": "delta-force-warfare",
    "name": "M16A4",
    "className": "Assault Rifle",
    "rankLabel": "C tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "C",
    "tierLabel": "CODMunity Warfare C tier",
    "stats": [
      {
        "label": "Damage",
        "value": "33"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "56"
      },
      {
        "label": "Stability",
        "value": "57"
      },
      {
        "label": "Accuracy",
        "value": "54"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "AR Gabriel Long Barrel Combo"
      },
      {
        "slot": "Grip Mount",
        "item": "Stable Grip Base"
      },
      {
        "slot": "Magazine",
        "item": "M4 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Russian Accuracy 2x Scope"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "416 Light Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Ranger Handguard Panel"
      }
    ],
    "code": "M16A4 Assault Rifle-Warfare-6HLOB7C09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the M16A4 on its weapon page (24 Dec 2026).",
      "CODMunity ranks M16A4 C tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 11 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/m16a4"
    }
  },
  {
    "id": "df-warfare-m1911",
    "game": "delta-force-warfare",
    "name": "M1911",
    "className": "Pistol",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "40"
      },
      {
        "label": "Range",
        "value": "15 m"
      },
      {
        "label": "Control",
        "value": "39"
      },
      {
        "label": "Handling",
        "value": "65"
      },
      {
        "label": "Stability",
        "value": "40"
      },
      {
        "label": "Accuracy",
        "value": "67"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "M1911 Nighthawk Tactical Barrel"
      },
      {
        "slot": "Hammer",
        "item": "M1911 Nighthawk Tactical Hammer"
      },
      {
        "slot": "Left Rail",
        "item": "OLIGHT Baldr Pro R Multi-Function Flashlight"
      },
      {
        "slot": "Magazine",
        "item": "M1911 11-Round Extended Mag"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Pistol Flash Hider"
      },
      {
        "slot": "Optic",
        "item": "Mini Red Dot Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "M1911 Nighthawk Tactical Rear Grip"
      },
      {
        "slot": "Trigger",
        "item": "M1911 Nighthawk Tactical Trigger"
      }
    ],
    "code": "M1911-Warfare-6HLODC809MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Secondary Havoc Warfare pick for the M1911 on its weapon page (26 Sep 2025).",
      "CODMunity ranks M1911 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 8 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Secondary",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/m1911"
    }
  },
  {
    "id": "df-warfare-m249",
    "game": "delta-force-warfare",
    "name": "M249",
    "className": "LMG",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "30"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "44"
      },
      {
        "label": "Handling",
        "value": "47"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "48"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "M249 Rhino Long Barrel"
      },
      {
        "slot": "Handguard",
        "item": "M249 Rail Handguard"
      },
      {
        "slot": "Magazine",
        "item": "M4 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Right Rail",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Skeleton Sniper Stock"
      }
    ],
    "code": "M249 Light Machine Gun-Warfare-6HLOCAK09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the M249 on its weapon page (26 Sep 2025).",
      "CODMunity ranks M249 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 9 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/m249"
    }
  },
  {
    "id": "df-warfare-m700",
    "game": "delta-force-warfare",
    "name": "M700",
    "className": "Sniper Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "61"
      },
      {
        "label": "Range",
        "value": "150 m"
      },
      {
        "label": "Control",
        "value": "24"
      },
      {
        "label": "Handling",
        "value": "48"
      },
      {
        "label": "Stability",
        "value": "70"
      },
      {
        "label": "Accuracy",
        "value": "27"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Angled Hand Stop"
      },
      {
        "slot": "Barrel",
        "item": "M700 Stratosphere Long Barrel"
      },
      {
        "slot": "Handguard",
        "item": "M700 Adv. Frame System"
      },
      {
        "slot": "Muzzle",
        "item": "Resonant Sniper Rifle Suppressor"
      },
      {
        "slot": "Optic",
        "item": "ACOG Precision 6x Scope"
      },
      {
        "slot": "Rear Grip",
        "item": "Phantom Rear Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "M700 Sniper Rifle-Warfare-6HLOD6009MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Sniper Havoc Warfare pick for the M700 on its weapon page (24 Dec 2026).",
      "CODMunity ranks M700 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 8 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Sniper",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/m700"
    }
  },
  {
    "id": "df-warfare-m870",
    "game": "delta-force-warfare",
    "name": "M870",
    "className": "Shotgun",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "17"
      },
      {
        "label": "Range",
        "value": "12 m"
      },
      {
        "label": "Control",
        "value": "26"
      },
      {
        "label": "Handling",
        "value": "57"
      },
      {
        "label": "Stability",
        "value": "41"
      },
      {
        "label": "Accuracy",
        "value": "49"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Mini Hand Stop"
      },
      {
        "slot": "Barrel",
        "item": "M870 Extended Barrel"
      },
      {
        "slot": "Handguard",
        "item": "M870 Rail Handguard"
      },
      {
        "slot": "Magazine",
        "item": "Shotgun Speedloader"
      },
      {
        "slot": "Muzzle",
        "item": "Shotgun Practical Choke"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Shadow Buffer Tube Stock"
      }
    ],
    "code": "M870 Shotgun-Warfare-6HLOC1409MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the M870 on its weapon page (24 Dec 2026).",
      "CODMunity ranks M870 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 7 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/m870"
    }
  },
  {
    "id": "df-warfare-marlin-lever-action-rifle",
    "game": "delta-force-warfare",
    "name": "Marlin Lever-Action Rifle",
    "className": "Marksman Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "70"
      },
      {
        "label": "Range",
        "value": "30 m"
      },
      {
        "label": "Control",
        "value": "47"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "49"
      },
      {
        "label": "Accuracy",
        "value": "43"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Collapsible Bipod Grip"
      },
      {
        "slot": "Barrel",
        "item": "Marlin Hunter Barrel"
      },
      {
        "slot": "Killflash",
        "item": "Honeycomb Killflash"
      },
      {
        "slot": "Optic",
        "item": "M3 Sniper Scope"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Marlin Stable Sniper Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "KC Hound Handguard Panel"
      }
    ],
    "code": "Marlin Lever-action Rifle-Warfare-6HKHTE809MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Sniper Havoc Warfare pick for the Marlin Lever-Action Rifle on its weapon page (24 Dec 2026).",
      "CODMunity ranks Marlin Lever-Action Rifle B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 7 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Sniper",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/marlin-lever-action-rifle"
    }
  },
  {
    "id": "df-warfare-mini-14",
    "game": "delta-force-warfare",
    "name": "Mini-14",
    "className": "Marksman Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "90 m"
      },
      {
        "label": "Control",
        "value": "60"
      },
      {
        "label": "Handling",
        "value": "52"
      },
      {
        "label": "Stability",
        "value": "63"
      },
      {
        "label": "Accuracy",
        "value": "37"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Angled Hand Stop"
      },
      {
        "slot": "Barrel",
        "item": "Mini-14 Enhanced Barrel"
      },
      {
        "slot": "Handguard",
        "item": "Mini-14 Adv. Frame System"
      },
      {
        "slot": "Magazine",
        "item": "Mini-14 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Shadow Buffer Tube Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "Mini-14 Marksman Rifle-Warfare-6HLOCR009MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the Mini-14 on its weapon page (24 Dec 2026).",
      "CODMunity ranks Mini-14 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 10 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/mini-14"
    }
  },
  {
    "id": "df-warfare-mk4-submachine-gun",
    "game": "delta-force-warfare",
    "name": "MK4",
    "className": "SMG",
    "rankLabel": "A tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "A",
    "tierLabel": "CODMunity Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "46"
      },
      {
        "label": "Handling",
        "value": "60"
      },
      {
        "label": "Stability",
        "value": "51"
      },
      {
        "label": "Accuracy",
        "value": "50"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "MK4 Deep Space Chrome Barrel"
      },
      {
        "slot": "Grip Mount",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Magazine",
        "item": "MK4 48-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Hornet SMG Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "VMX Frameless Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Elite Light Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "MK4 Submachine Gun-Warfare-6ID37M409MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the MK4 on its weapon page (24 Dec 2026).",
      "CODMunity ranks MK4 A tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 11 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/mk4-submachine-gun"
    }
  },
  {
    "id": "df-warfare-mk47-assault-rifle",
    "game": "delta-force-warfare",
    "name": "MK47",
    "className": "Assault Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "42"
      },
      {
        "label": "Range",
        "value": "30 m"
      },
      {
        "label": "Control",
        "value": "35"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "50"
      },
      {
        "label": "Accuracy",
        "value": "53"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "MK47 Ember Barrel"
      },
      {
        "slot": "Magazine",
        "item": "MK47 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P. Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "Phantom Rear Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Core Rail Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Ranger Handguard Panel"
      }
    ],
    "code": "MK47 Assault Rifle-Warfare-6HKHVKC09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the MK47 on its weapon page (no page date shown).",
      "CODMunity ranks MK47 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 10 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/mk47-assault-rifle"
    }
  },
  {
    "id": "df-warfare-mp5",
    "game": "delta-force-warfare",
    "name": "MP5",
    "className": "SMG",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "30"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "53"
      },
      {
        "label": "Handling",
        "value": "66"
      },
      {
        "label": "Stability",
        "value": "45"
      },
      {
        "label": "Accuracy",
        "value": "68"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Barrel",
        "item": "MP5 Tactical Barrel Combo"
      },
      {
        "slot": "Magazine",
        "item": "MP5 50-Round Drum Mag"
      },
      {
        "slot": "Muzzle",
        "item": "Bastion Horizontal Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "MP5 Submachine Gun-Warfare-6HLOBU009MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the MP5 on its weapon page (24 Dec 2026).",
      "CODMunity ranks MP5 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 8 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/mp5"
    }
  },
  {
    "id": "df-warfare-mp7",
    "game": "delta-force-warfare",
    "name": "MP7",
    "className": "SMG",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "55"
      },
      {
        "label": "Handling",
        "value": "67"
      },
      {
        "label": "Stability",
        "value": "44"
      },
      {
        "label": "Accuracy",
        "value": "68"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "MP7 Enhanced Barrel Combo"
      },
      {
        "slot": "Magazine",
        "item": "MP7 40-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Hornet SMG Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Bastion Horizontal Compensator"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "MP7 Stable Rear Grip"
      },
      {
        "slot": "Right Rail",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "MP7 Submachine Gun-Warfare-6HLOBHK09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the MP7 on its weapon page (24 Dec 2026).",
      "CODMunity ranks MP7 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 10 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/mp7"
    }
  },
  {
    "id": "df-warfare-p90",
    "game": "delta-force-warfare",
    "name": "P90",
    "className": "SMG",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "48"
      },
      {
        "label": "Handling",
        "value": "56"
      },
      {
        "label": "Stability",
        "value": "45"
      },
      {
        "label": "Accuracy",
        "value": "60"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Competition Hand Stop"
      },
      {
        "slot": "Barrel",
        "item": "P90 Heavy Assault Long Barrel"
      },
      {
        "slot": "Cheek Pad",
        "item": "Universal Cheek Pad"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Right Rail",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "P90 Stock Pad"
      },
      {
        "slot": "Upper Patch",
        "item": "Ranger Handguard Panel"
      }
    ],
    "code": "P90 Submachine Gun-Warfare-6HLOBSS09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the P90 on its weapon page (24 Dec 2026).",
      "CODMunity ranks P90 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 8 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/p90"
    }
  },
  {
    "id": "df-warfare-pkm",
    "game": "delta-force-warfare",
    "name": "PKM",
    "className": "LMG",
    "rankLabel": "A tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "A",
    "tierLabel": "CODMunity Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "45"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "36"
      },
      {
        "label": "Handling",
        "value": "42"
      },
      {
        "label": "Stability",
        "value": "59"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "PKM Horizon Heavy Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Skeleton Foregrip"
      },
      {
        "slot": "Right Rail",
        "item": "LA-3C Green Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "MRGS Skeleton Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Ranger Handguard Panel"
      }
    ],
    "code": "PKM General Machine Gun-Warfare-6HLOCBS09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the PKM on its weapon page (24 Dec 2026).",
      "CODMunity ranks PKM A tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 8 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/pkm"
    }
  },
  {
    "id": "df-warfare-psg-1",
    "game": "delta-force-warfare",
    "name": "PSG-1",
    "className": "Marksman Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "50"
      },
      {
        "label": "Range",
        "value": "90 m"
      },
      {
        "label": "Control",
        "value": "60"
      },
      {
        "label": "Handling",
        "value": "49"
      },
      {
        "label": "Stability",
        "value": "66"
      },
      {
        "label": "Accuracy",
        "value": "34"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "G3 Guard Standard Barrel Combo"
      },
      {
        "slot": "Magazine",
        "item": "G3 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "G3 Skeleton Foregrip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "MRGS Skeleton Stock"
      },
      {
        "slot": "Trigger",
        "item": "PSG-1 Precision Trigger"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "PSG-1 Marksman Rifle-Warfare-6HLOCFK09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the PSG-1 on its weapon page (24 Dec 2026).",
      "CODMunity ranks PSG-1 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 11 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/psg-1"
    }
  },
  {
    "id": "df-warfare-ptr-32",
    "game": "delta-force-warfare",
    "name": "PTR-32",
    "className": "Assault Rifle",
    "rankLabel": "C tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "C",
    "tierLabel": "CODMunity Warfare C tier",
    "stats": [
      {
        "label": "Damage",
        "value": "36"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "32"
      },
      {
        "label": "Handling",
        "value": "56"
      },
      {
        "label": "Stability",
        "value": "57"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "G3 Enhanced Long Barrel Combo"
      },
      {
        "slot": "Magazine",
        "item": "AKM 40-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P. Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "G3 Skeleton Foregrip"
      },
      {
        "slot": "Right Rail",
        "item": "LA-3C Green Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Skeleton Sniper Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Ranger Handguard Panel"
      }
    ],
    "code": "PTR-32 Assault Rifle-Warfare-6HLOATS09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the PTR-32 on its weapon page (24 Dec 2026).",
      "CODMunity ranks PTR-32 C tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 10 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/ptr-32"
    }
  },
  {
    "id": "df-warfare-qbz95-1",
    "game": "delta-force-warfare",
    "name": "QBZ95-1",
    "className": "Assault Rifle",
    "rankLabel": "A tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "A",
    "tierLabel": "CODMunity Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "28"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "52"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "58"
      },
      {
        "label": "Accuracy",
        "value": "54"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "QBZ95-1 Longbow Barrel Combo"
      },
      {
        "slot": "Cheek Pad",
        "item": "QBZ Cheek Pad"
      },
      {
        "slot": "Handguard",
        "item": "95 Longbow Platform Kit"
      },
      {
        "slot": "Magazine",
        "item": "5.8 Newtype 60-Round Drum Mag"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "Phantom Rear Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "QBZ95-1 Assault Rifle-Warfare-6HLOBCG09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the QBZ95-1 on its weapon page (24 Dec 2026).",
      "CODMunity ranks QBZ95-1 A tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 10 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/qbz95-1"
    }
  },
  {
    "id": "df-warfare-qcq171",
    "game": "delta-force-warfare",
    "name": "QCQ171",
    "className": "SMG",
    "rankLabel": "A tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "A",
    "tierLabel": "CODMunity Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "36"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "47"
      },
      {
        "label": "Handling",
        "value": "60"
      },
      {
        "label": "Stability",
        "value": "46"
      },
      {
        "label": "Accuracy",
        "value": "58"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "QCQ171 Newtype Infiltrator Integrally Suppressed Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Newtype 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Hornet SMG Mag Assist (Black)"
      },
      {
        "slot": "Optic",
        "item": "OSIGHT Red Dot"
      },
      {
        "slot": "Rear Grip",
        "item": "Newtype Vanguard Light Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Shadow Rail Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Bolt",
        "item": "QCQ171 Newtype Stable Bolt"
      }
    ],
    "code": "QCQ171 Submachine Gun-Warfare-6HLOBGC09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the QCQ171 on its weapon page (24 Dec 2026).",
      "CODMunity ranks QCQ171 A tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 10 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/qcq171"
    }
  },
  {
    "id": "df-warfare-qsz-92g",
    "game": "delta-force-warfare",
    "name": "QSZ-92G",
    "className": "Pistol",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "27 m"
      },
      {
        "label": "Control",
        "value": "55"
      },
      {
        "label": "Handling",
        "value": "64"
      },
      {
        "label": "Stability",
        "value": "41"
      },
      {
        "label": "Accuracy",
        "value": "77"
      }
    ],
    "build": [
      {
        "slot": "Left Rail",
        "item": "OLIGHT Baldr Pro R Multi-Function Flashlight"
      },
      {
        "slot": "Muzzle",
        "item": "SMG Echo Suppressor"
      },
      {
        "slot": "Optic",
        "item": "Mini Red Dot Sight"
      }
    ],
    "code": "QSZ-92G-Warfare-6HLODJG09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Secondary Havoc Warfare pick for the QSZ-92G on its weapon page (26 Sep 2025).",
      "CODMunity ranks QSZ-92G B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 3 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Secondary",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/qsz-92g"
    }
  },
  {
    "id": "df-warfare-r93",
    "game": "delta-force-warfare",
    "name": "R93",
    "className": "Sniper Rifle",
    "rankLabel": "A tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "A",
    "tierLabel": "CODMunity Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "61"
      },
      {
        "label": "Range",
        "value": "150 m"
      },
      {
        "label": "Control",
        "value": "55"
      },
      {
        "label": "Handling",
        "value": "57"
      },
      {
        "label": "Stability",
        "value": "66"
      },
      {
        "label": "Accuracy",
        "value": "28"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "R93 Lightweight Short Barrel"
      },
      {
        "slot": "Heat Shield",
        "item": "R93 Barrel Heat Shield"
      },
      {
        "slot": "Muzzle",
        "item": "Whisper Tactical Suppressor"
      },
      {
        "slot": "Optic",
        "item": "ACOG Precision 6x Scope"
      }
    ],
    "code": "R93 Sniper Rifle-Warfare-6HLOD7809MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Sniper Havoc Warfare pick for the R93 on its weapon page (24 Dec 2026).",
      "CODMunity ranks R93 A tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 4 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Sniper",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/r93"
    }
  },
  {
    "id": "df-warfare-s12k",
    "game": "delta-force-warfare",
    "name": "S12K",
    "className": "Shotgun",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "13"
      },
      {
        "label": "Range",
        "value": "10 m"
      },
      {
        "label": "Control",
        "value": "36"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "49"
      },
      {
        "label": "Accuracy",
        "value": "48"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Competition Hand Stop"
      },
      {
        "slot": "Barrel",
        "item": "S12K Practical Short Barrel Combo"
      },
      {
        "slot": "Grip Mount",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Magazine",
        "item": "S12K 24-Round Extended Mag"
      },
      {
        "slot": "Muzzle",
        "item": "Shotgun Practical Choke"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Heavy Tower Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "AK Bolt Cover"
      },
      {
        "slot": "Upper Patch",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      }
    ],
    "code": "S12K Shotgun-Warfare-6HLOC2G09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the S12K on its weapon page (24 Dec 2026).",
      "CODMunity ranks S12K B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 10 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/s12k"
    }
  },
  {
    "id": "df-warfare-scar-h",
    "game": "delta-force-warfare",
    "name": "SCAR-H",
    "className": "Battle Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "40"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "58"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Angled Hand Stop"
      },
      {
        "slot": "Barrel",
        "item": "SCAR-H Beaver Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "SCAR-H 50-Round Drum Mag"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "Phantom Rear Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "416 Stable Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "SCAR-H Battle Rifle-Warfare-6HLOB0K09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the SCAR-H on its weapon page (24 Dec 2026).",
      "CODMunity ranks SCAR-H B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 9 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/scar-h"
    }
  },
  {
    "id": "df-warfare-sg552",
    "game": "delta-force-warfare",
    "name": "SG552",
    "className": "Assault Rifle",
    "rankLabel": "A tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "A",
    "tierLabel": "CODMunity Warfare A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "25"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "46"
      },
      {
        "label": "Handling",
        "value": "61"
      },
      {
        "label": "Stability",
        "value": "52"
      },
      {
        "label": "Accuracy",
        "value": "53"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Resonant MKII Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "SG552 Knight Heavy Barrel"
      },
      {
        "slot": "Grip Mount",
        "item": "Stable Grip Base"
      },
      {
        "slot": "Magazine",
        "item": "SG552 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "SG552 Assault Rifle-Warfare-6HLOB3G09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the SG552 on its weapon page (24 Dec 2026).",
      "CODMunity ranks SG552 A tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 11 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/sg552"
    }
  },
  {
    "id": "df-warfare-sks",
    "game": "delta-force-warfare",
    "name": "SKS",
    "className": "Marksman Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "48"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "30"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "60"
      },
      {
        "label": "Accuracy",
        "value": "38"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "SKS Instant Ultra-Long Barrel"
      },
      {
        "slot": "Grip Mount",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Magazine",
        "item": "AK762 30-Round Wooden Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P. Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Heavy Tower Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Kit",
        "item": "SKS Advanced Handguard"
      }
    ],
    "code": "SKS Marksman Rifle-Warfare-6HLOCLG09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the SKS on its weapon page (24 Dec 2026).",
      "CODMunity ranks SKS B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 12 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/sks"
    }
  },
  {
    "id": "df-warfare-sr-25",
    "game": "delta-force-warfare",
    "name": "SR-25",
    "className": "Marksman Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "50"
      },
      {
        "label": "Range",
        "value": "60 m"
      },
      {
        "label": "Control",
        "value": "56"
      },
      {
        "label": "Handling",
        "value": "56"
      },
      {
        "label": "Stability",
        "value": "59"
      },
      {
        "label": "Accuracy",
        "value": "40"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "SR-25 Zephyr Long Barrel"
      },
      {
        "slot": "Grip Mount",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Handguard",
        "item": "SR-25 Elite Handguard"
      },
      {
        "slot": "Magazine",
        "item": "SR-25 30-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Black)"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Skeleton Sniper Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Ranger Handguard Panel"
      }
    ],
    "code": "SR-25 Marksman Rifle-Warfare-6HLOCKC09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the SR-25 on its weapon page (26 Sep 2025).",
      "CODMunity ranks SR-25 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 11 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/sr-25"
    }
  },
  {
    "id": "df-warfare-sr9",
    "game": "delta-force-warfare",
    "name": "SR9",
    "className": "Marksman Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "50"
      },
      {
        "label": "Range",
        "value": "90 m"
      },
      {
        "label": "Control",
        "value": "45"
      },
      {
        "label": "Handling",
        "value": "43"
      },
      {
        "label": "Stability",
        "value": "57"
      },
      {
        "label": "Accuracy",
        "value": "31"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "K1 Elite Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "G3 Platform Marksman Barrel Combo"
      },
      {
        "slot": "Magazine",
        "item": "G3 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "XCOG Assault 3.5x Scope"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Trigger",
        "item": "PSG-1 Precision Trigger"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "SR9 Marksman Rifle-Warfare-6HLOCH009MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the SR9 on its weapon page (26 Sep 2025).",
      "CODMunity ranks SR9 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 9 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/sr9"
    }
  },
  {
    "id": "df-warfare-sv-98",
    "game": "delta-force-warfare",
    "name": "SV-98",
    "className": "Sniper Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "60"
      },
      {
        "label": "Range",
        "value": "150 m"
      },
      {
        "label": "Control",
        "value": "55"
      },
      {
        "label": "Handling",
        "value": "49"
      },
      {
        "label": "Stability",
        "value": "74"
      },
      {
        "label": "Accuracy",
        "value": "26"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "SV-98 Agile Short Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Resonant Sniper Rifle Suppressor"
      },
      {
        "slot": "Optic",
        "item": "ACOG Precision 6x Scope"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "SV-98 Sniper Rifle-Warfare-6HLOD8G09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Sniper Havoc Warfare pick for the SV-98 on its weapon page (24 Dec 2026).",
      "CODMunity ranks SV-98 B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 5 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Sniper",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/sv-98"
    }
  },
  {
    "id": "df-warfare-svd",
    "game": "delta-force-warfare",
    "name": "SVD",
    "className": "Sniper Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "56"
      },
      {
        "label": "Range",
        "value": "70 m"
      },
      {
        "label": "Control",
        "value": "42"
      },
      {
        "label": "Handling",
        "value": "48"
      },
      {
        "label": "Stability",
        "value": "67"
      },
      {
        "label": "Accuracy",
        "value": "34"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Resonant MKII Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "SVD Practical Long Barrel"
      },
      {
        "slot": "Handguard",
        "item": "SVD Rail Handguard"
      },
      {
        "slot": "Magazine",
        "item": "SVD 20-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "SVD Polymer Integral Stock"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      }
    ],
    "code": "SVD Sniper Rifle-Warfare-6HLOCOC09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the SVD on its weapon page (24 Dec 2026).",
      "CODMunity ranks SVD B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 11 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/svd"
    }
  },
  {
    "id": "df-warfare-uzi",
    "game": "delta-force-warfare",
    "name": "UZI",
    "className": "SMG",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "28"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "50"
      },
      {
        "label": "Handling",
        "value": "68"
      },
      {
        "label": "Stability",
        "value": "43"
      },
      {
        "label": "Accuracy",
        "value": "66"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Barrel",
        "item": "UZI Assault Standard Barrel"
      },
      {
        "slot": "Handguard",
        "item": "UZI Rail Handguard"
      },
      {
        "slot": "Magazine",
        "item": "UZI 45-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Hornet SMG Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Right Rail",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "416 Stable Stock"
      }
    ],
    "code": "UZI Submachine Gun-Warfare-6HLOBNK09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the UZI on its weapon page (26 Sep 2025).",
      "CODMunity ranks UZI B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 9 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/uzi"
    }
  },
  {
    "id": "df-warfare-vector",
    "game": "delta-force-warfare",
    "name": "Vector",
    "className": "SMG",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "38"
      },
      {
        "label": "Handling",
        "value": "69"
      },
      {
        "label": "Stability",
        "value": "42"
      },
      {
        "label": "Accuracy",
        "value": "52"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "Vector Longsword Ultra-Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Vector 40-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Hornet SMG Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Bastion Horizontal Compensator"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "MRGS Skeleton Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "Ranger Handguard Panel"
      }
    ],
    "code": "Vector Submachine Gun-Warfare-6HLOBOS09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the Vector on its weapon page (24 Dec 2026).",
      "CODMunity ranks Vector B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 9 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/vector"
    }
  },
  {
    "id": "df-warfare-vityaz",
    "game": "delta-force-warfare",
    "name": "Vityaz",
    "className": "SMG",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "36"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "63"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "48"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "Vityaz Beaver Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Vityaz 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Hornet SMG Mag Assist (Black)"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic",
        "item": "OSIGHT Red Dot"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Skeleton Foregrip"
      },
      {
        "slot": "Right Rail",
        "item": "PERST-7 Blue Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      },
      {
        "slot": "Upper Patch",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      }
    ],
    "code": "Vityaz Submachine Gun-Warfare-6HLOBIO09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Close Range Havoc Warfare pick for the Vityaz on its weapon page (24 Dec 2026).",
      "CODMunity ranks Vityaz B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 11 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Close Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/vityaz"
    }
  },
  {
    "id": "df-warfare-vss",
    "game": "delta-force-warfare",
    "name": "VSS",
    "className": "Marksman Rifle",
    "rankLabel": "B tier",
    "roleLabel": "CODMunity Warfare pick",
    "tier": "B",
    "tierLabel": "CODMunity Warfare B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "40"
      },
      {
        "label": "Range",
        "value": "120 m"
      },
      {
        "label": "Control",
        "value": "46"
      },
      {
        "label": "Handling",
        "value": "54"
      },
      {
        "label": "Stability",
        "value": "61"
      },
      {
        "label": "Accuracy",
        "value": "38"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Barrel",
        "item": "VSS Tsunami Long Barrel Combo"
      },
      {
        "slot": "Magazine",
        "item": "VSS 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P. Mag Assist (Black)"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Right Rail",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "VSS Elite Integral Stock"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      }
    ],
    "code": "VSS Marksman Rifle-Warfare-6HLOCPC09MFFCME3G7LT2",
    "why": [
      "CODMunity lists this as its #1 Long Range Havoc Warfare pick for the VSS on its weapon page (26 Sep 2025).",
      "CODMunity ranks VSS B tier on its Havoc Warfare tier list, updated Dec 24, 2026.",
      "The build uses 8 attachment slots and includes a share code; base stats come from DFLoadout's weapon library."
    ],
    "howTo": "Open the weapon in the armory, choose Havoc Warfare and import the code. Check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Best for",
    "pair": "Long Range",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/deltaforce/vss"
    }
  }
];

export const DELTA_FORCE_OPERATIONS_WEAPONS: Weapon[] = [
  {
    "id": "df-operations-k437",
    "game": "delta-force-operations",
    "name": "K437",
    "className": "Assault Rifle",
    "rankLabel": "S tier",
    "roleLabel": "Every operator",
    "tier": "S",
    "tierLabel": "TopBuilds Operations S tier",
    "stats": [
      {
        "label": "Damage",
        "value": "36"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "45"
      },
      {
        "label": "Handling",
        "value": "48"
      },
      {
        "label": "Stability",
        "value": "53"
      },
      {
        "label": "Accuracy",
        "value": "49"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "K437 Broken Blade Short Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Invasion Rear Grip"
      },
      {
        "slot": "Stock",
        "item": "Practical Tactical Stock"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "K437 Assault Rifle-Operations-6HJAHKG08M3TET99CEP38",
    "why": [
      "A top Operations rifle. The Lancer barrel was buffed on September 8 (Operations range and muzzle velocity +30% to +50%) and Operations limb damage cut from 0.4x to 0.3x on October 9. No Season 12 changes.",
      "The K437 has the lowest handling of all 25 rifles (48), so it is the slowest to aim and turn in its class. In return it is one of the better-controlled rifles (recoil control 45, 8th) with solid damage (36, 9th) and a fire rate of 780 rounds per minute (7th).",
      "TopBuilds ranks it S tier in Operations for Season 12 Aurora.",
      "About 389k Tekniq Alloy. The share code's attachments can differ slightly from the list."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "D-Wolf · Vyron · Nox · Tempest",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/k437/"
    }
  },
  {
    "id": "df-operations-m7",
    "game": "delta-force-operations",
    "name": "M7",
    "className": "Battle Rifle",
    "rankLabel": "S tier",
    "roleLabel": "Every operator",
    "tier": "S",
    "tierLabel": "TopBuilds Operations S tier",
    "stats": [
      {
        "label": "Damage",
        "value": "37"
      },
      {
        "label": "Range",
        "value": "50 m"
      },
      {
        "label": "Control",
        "value": "34"
      },
      {
        "label": "Handling",
        "value": "51"
      },
      {
        "label": "Stability",
        "value": "58"
      },
      {
        "label": "Accuracy",
        "value": "43"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "M7 Practical Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "M7 Lizard Short Barrel"
      },
      {
        "slot": "Handguard",
        "item": "KC Hound Handguard"
      },
      {
        "slot": "Stock",
        "item": "MRGS Skeleton Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip + Balanced Grip Base"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P.Mag Assist"
      },
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      }
    ],
    "code": "M7 Battle Rifle-Operations-6I03ITO0FSH6GRF76DG60",
    "why": [
      "A 6.8x51mm battle rifle with top-ten damage and range (37, 50 m) but some of the weakest recoil control (34) and handling (51) of 25 rifles. No Season 12 balance changes (checked December 7, 2026).",
      "The M7 deals 37 damage (8th of 25) with a listed range of 50 m (8th), a muzzle velocity of 630 m/s (2nd) and good stability (58, 5th). Its weak columns are control: recoil control 34 (22nd), handling 51 (22nd) and accuracy 43 (24th).",
      "TopBuilds ranks it S tier in Operations for Season 12 Aurora.",
      "About 325k Tekniq Alloy. The share code's attachments can differ slightly from the list."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Shepherd · Uluru · Sineva · Gizmo · N-Two",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/m7/"
    }
  },
  {
    "id": "df-operations-k416",
    "game": "delta-force-operations",
    "name": "K416",
    "className": "Assault Rifle",
    "rankLabel": "A tier",
    "roleLabel": "Every operator",
    "tier": "A",
    "tierLabel": "TopBuilds Operations A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "31"
      },
      {
        "label": "Range",
        "value": "27 m"
      },
      {
        "label": "Control",
        "value": "44"
      },
      {
        "label": "Handling",
        "value": "61"
      },
      {
        "label": "Stability",
        "value": "52"
      },
      {
        "label": "Accuracy",
        "value": "57"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Barrel",
        "item": "K416 A8 Barrel Combo"
      },
      {
        "slot": "Handguard",
        "item": "KC Hound Handguard"
      },
      {
        "slot": "Stock",
        "item": "Elite Light Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip + Balanced Grip Base"
      },
      {
        "slot": "Magazine",
        "item": "5.56x45 30-Round Polymer Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist"
      },
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      }
    ],
    "code": "K416 Assault Rifle-Warfare-6M903K802L1NQ3KFUF33E",
    "why": [
      "A steady rifle for holding lanes, and a value pick in Operations. Season 12 raised its Operations damage from 31 to 32 but shortened its damage falloff range.",
      "The K416 has the second-best handling of the 25 rifles (61) and the second-best accuracy (57), with a fast 880 rounds per minute (5th). Its listed range is the weak point: 27 m is 24th of 25.",
      "TopBuilds ranks it A tier in Operations for Season 12 Aurora.",
      "About 380k Tekniq Alloy in Operations. The share code's attachments can differ slightly from the list."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Stinger · Toxik · Vlinder · Rover",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/k416/"
    }
  },
  {
    "id": "df-operations-kc17",
    "game": "delta-force-operations",
    "name": "KC17",
    "className": "Assault Rifle",
    "rankLabel": "A tier",
    "roleLabel": "Every operator",
    "tier": "A",
    "tierLabel": "TopBuilds Operations A tier · not confirmed",
    "stats": [
      {
        "label": "Damage",
        "value": "31"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "53"
      },
      {
        "label": "Handling",
        "value": "53"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "KC17 Longsword Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "M7 Stable Rear Grip"
      },
      {
        "slot": "Stock",
        "item": "Practical Tactical Stock"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "KC17 Assault Rifle-Operations-6JSBH1G0EE3MOTPAJGN00",
    "why": [
      "A 5.45x39mm rifle with top-tier range (55 m), second-best recoil control (53) and armor penetration (48) of 25 rifles, but low handling (53). Community builds; its Season 12 change is Detonation only.",
      "The KC-17 combines a long listed range (55 m, tied for the top of 25 rifles) with the second-best recoil control (53) and the joint-second-best armor penetration (48). Its weak columns are handling (53, 21st), stability (48, 22nd) and accuracy (45, 19th).",
      "TopBuilds ranks it A tier in Operations for Season 12 Aurora. TopBuilds marks it not confirmed.",
      "About 287k Tekniq Alloy. Community build from a single source, not an official loadout. Last checked November 23, 2026. The share code's attachments can differ slightly from the list."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Toxik",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/kc17/"
    }
  },
  {
    "id": "df-operations-mcx-lt",
    "game": "delta-force-operations",
    "name": "MCX LT",
    "className": "Assault Rifle",
    "rankLabel": "A tier",
    "roleLabel": "Every operator",
    "tier": "A",
    "tierLabel": "TopBuilds Operations A tier",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "30 m"
      },
      {
        "label": "Control",
        "value": "44"
      },
      {
        "label": "Handling",
        "value": "61"
      },
      {
        "label": "Stability",
        "value": "52"
      },
      {
        "label": "Accuracy",
        "value": "57"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Magazine",
        "item": "AR 30-Round Polymer Mag"
      },
      {
        "slot": "Grip Base",
        "item": "Stable Grip Base"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Stock",
        "item": "416 Stable Stock"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "MCX LT Assault Rifle-Operations-6J2EE5O05E7GMC01NIUGE",
    "why": [
      "Stable and cheap, and a strong budget pick in Operations. Since Season 12 its gunshots are audible from 350 m instead of 500 m. The Operations Fierce Barrel's abdomen multiplier also went from 0.9x to 1.0x.",
      "The MCX-LT shares the K416's handling (61, second of 25), accuracy (57, second) and recoil control (44). It differs in the damage columns: 34 damage against 31, but only 26 armor penetration, the lowest of all 25 rifles, and 30 m of listed range against 27 m.",
      "TopBuilds ranks it A tier in Operations for Season 12 Aurora.",
      "About 228k Tekniq Alloy."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Stinger · Vlinder · Rover · Hackclaw · Raptor · Morse",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/mcx-lt/"
    }
  },
  {
    "id": "df-operations-awm",
    "game": "delta-force-operations",
    "name": "AWM",
    "className": "Sniper Rifle",
    "rankLabel": "B tier",
    "roleLabel": "Every operator",
    "tier": "B",
    "tierLabel": "TopBuilds Operations B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "100"
      },
      {
        "label": "Range",
        "value": "200 m"
      },
      {
        "label": "Control",
        "value": "20"
      },
      {
        "label": "Handling",
        "value": "44"
      },
      {
        "label": "Stability",
        "value": "74"
      },
      {
        "label": "Accuracy",
        "value": "23"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Resonant Sniper Rifle Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "AWM Skyline Long Barrel"
      },
      {
        "slot": "Bipod",
        "item": "AWM Bipod"
      },
      {
        "slot": "Kit",
        "item": "AWM M-Lok Kit"
      },
      {
        "slot": "Optic Accessory",
        "item": "Honeycomb Killflash"
      },
      {
        "slot": "Optic",
        "item": "3/7 Adjustable Scope"
      }
    ],
    "code": "AWM Sniper Rifle-Operations (Extraction Mode)-6LDCLM80COEADNI3ATJ8F",
    "why": [
      "The top bolt-action: 100 damage, 200 m range and the best stability (74) of the snipers, but the lowest armor penetration (10). The M82 also deals 100. No Season 12 balance changes (checked December 7, 2026).",
      "The AWM has the highest damage (100, tied with the M82), the longest listed range (200 m, also tied) and the fastest muzzle velocity (750 m/s) of the five snipers, plus the best stability along with the SV-98 (74).",
      "TopBuilds ranks it B tier in Operations for Season 12 Aurora.",
      "About 840k Tekniq Alloy. The share code's attachments can differ slightly from the list."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "Luna",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/awm/"
    }
  },
  {
    "id": "df-operations-m4a1",
    "game": "delta-force-operations",
    "name": "M4A1",
    "className": "Assault Rifle",
    "rankLabel": "B tier",
    "roleLabel": "Every operator",
    "tier": "B",
    "tierLabel": "TopBuilds Operations B tier",
    "stats": [
      {
        "label": "Damage",
        "value": "31"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "41"
      },
      {
        "label": "Handling",
        "value": "58"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "55"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Silent Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "AR Gabriel Long Barrel Combo"
      },
      {
        "slot": "Handguard",
        "item": "KC Hound Handguard"
      },
      {
        "slot": "Stock",
        "item": "Restricted Zone Integral Stock"
      },
      {
        "slot": "Magazine",
        "item": "M4 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist"
      },
      {
        "slot": "Foregrip",
        "item": "Folding Grip"
      },
      {
        "slot": "Optic",
        "item": "Reflex Sight"
      }
    ],
    "code": "M4A1 Assault Rifle-Operations-6IMHA0K073PLDB2QNCRF2",
    "why": [
      "Cheap, early and consistent: 5.56x45mm with good range and handling among 25 rifles, but low armor penetration (33). No Season 12 balance changes (checked December 7, 2026).",
      "The M4A1 is a mid-table rifle in almost every column: 31 damage (17th of 25), 40 m listed range (9th), 58 handling (7th) and 55 accuracy (6th). Its weak spot is armor penetration at 33, which ranks 21st.",
      "TopBuilds ranks it B tier in Operations for Season 12 Aurora.",
      "The share code's attachments can differ slightly from the list."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Operators that run it",
    "pair": "D-Wolf · Nox",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/m4a1/"
    }
  },
  {
    "id": "df-operations-an-94",
    "game": "delta-force-operations",
    "name": "AN-94",
    "className": "Assault Rifle",
    "rankLabel": "Not ranked",
    "roleLabel": "Every operator",
    "tier": "U",
    "tierLabel": "Not ranked in Operations · not confirmed, new",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "39"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "52"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "AN-94 Assault Rifle Quick Release Short Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Grip Base",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Stock",
        "item": "Cardinal Stable Stock"
      },
      {
        "slot": "Panels",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "AN-94 Assault Rifle-Operations (Extraction Mode)-6LTCFRC05E7GMC01NIUGE",
    "why": [
      "A 5.45x39mm assault rifle for Assault operators with the highest fire rate of 25 rifles (1,200/min) but low stability (48) and control (39). Both builds below are community builds.",
      "The AN-94 lists a fire rate of 1,200 rounds per minute, the highest of the 25 rifles and well above the AS Val (972) and SG552 (906). That gives about 680 calculated damage per second, roughly 45 percent above the next best rifle, the K437 (468).",
      "TopBuilds publishes no Operations tier for this weapon for Season 12 Aurora. TopBuilds marks it not confirmed, new.",
      "About 255k Tekniq Alloy. Community build from a single guide, not an official loadout. Check the attachments after importing the code. Last checked November 23, 2026."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Who can use it",
    "pair": "Warfare: Assault · Operations: Every operator",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/an-94/"
    }
  },
  {
    "id": "df-operations-ar-57",
    "game": "delta-force-operations",
    "name": "AR-57",
    "className": "Assault Rifle",
    "rankLabel": "Not ranked",
    "roleLabel": "Every operator",
    "tier": "U",
    "tierLabel": "Not ranked in Operations · not confirmed",
    "stats": [
      {
        "label": "Damage",
        "value": "30"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "41"
      },
      {
        "label": "Handling",
        "value": "58"
      },
      {
        "label": "Stability",
        "value": "40"
      },
      {
        "label": "Accuracy",
        "value": "60"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Nightingale Integrally Suppressed Combo"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Stock",
        "item": "Resonant 2 Integral Stock"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "AR-57 Assault Rifle-Operations-6KJLEV40EAVTH50L8GJUC",
    "why": [
      "A 5.7x28mm rifle with a 50-round magazine and top accuracy (60) of 25 rifles, but the lowest stability (40) and weak penetration. Season 12 raised Operations armor penetration from 31 to 32. Community build.",
      "The AR-57 has the largest magazine of the 25 rifles (50 rounds, worth 1,500 damage) and the best accuracy (60), with good handling (58, 7th) and a fast 900 rounds per minute (4th). Its gunshot sound range is 300 m, against 500 m for most rifles.",
      "TopBuilds publishes no Operations tier for this weapon for Season 12 Aurora. TopBuilds marks it not confirmed.",
      "About 486k Tekniq Alloy. Community build from a single source, not an official loadout. Last checked November 23, 2026. The share code's attachments can differ slightly from the list."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Who can use it",
    "pair": "Warfare: Assault · Operations: Every operator",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/ar-57/"
    }
  },
  {
    "id": "df-operations-m82",
    "game": "delta-force-operations",
    "name": "M82",
    "className": "Anti-materiel Rifle",
    "rankLabel": "Not ranked",
    "roleLabel": "Every operator",
    "tier": "U",
    "tierLabel": "Not ranked in Operations · not confirmed",
    "stats": [
      {
        "label": "Damage",
        "value": "100"
      },
      {
        "label": "Range",
        "value": "200 m"
      },
      {
        "label": "Control",
        "value": "10"
      },
      {
        "label": "Handling",
        "value": "20"
      },
      {
        "label": "Stability",
        "value": "66"
      },
      {
        "label": "Accuracy",
        "value": "15"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Crocodile Barrel Combo"
      },
      {
        "slot": "Foregrip",
        "item": "Folding Grip"
      },
      {
        "slot": "Stock",
        "item": "AMR-HT Hollow Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Heavy Tower Grip"
      },
      {
        "slot": "Grip Base",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Panels",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Optic",
        "item": "Recon 1.5/5 Adjustable Scope"
      }
    ],
    "code": "M82 Sniper Rifle-Operations-6JS413405E7GMC01NIUGE",
    "why": [
      "An anti-armor sniper rifle. The handling of its Crocodile Barrel Combo and AMR-HT Hollow Stock was buffed on September 8. No Season 12 balance changes.",
      "The M82 is the heaviest weapon in the whole list at 9.1 kg, with 100 damage (tied with the AWM), 200 m listed range and a gunshot sound range of 1,000 m, the largest of any gun. It is the only sniper in the list with a high fire rate (100 per minute against 35 to 56 for the bolt-actions).",
      "TopBuilds publishes no Operations tier for this weapon for Season 12 Aurora. TopBuilds marks it not confirmed.",
      "About 479k Tekniq Alloy. Community build from a single guide, not an official loadout. Check the attachments after importing the code. Last checked November 23, 2026."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Recoil control attachments matter more than range on most maps; long barrels are for open lanes. Open the weapon in the armory and import the code; check the attachments after importing, because codes can stop working after balance patches.",
    "pairLabel": "Who can use it",
    "pair": "Warfare: Recon · Operations: Every operator",
    "source": {
      "name": "TopBuilds",
      "url": "https://topbuilds.gg/delta-force/weapons/m82/"
    }
  },
  {
    "id": "df-operations-357-revolver",
    "game": "delta-force-operations",
    "name": ".357 Revolver",
    "className": "Pistol",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "56"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "34"
      },
      {
        "label": "Handling",
        "value": "62"
      },
      {
        "label": "Stability",
        "value": "43"
      },
      {
        "label": "Accuracy",
        "value": "65"
      }
    ],
    "build": [
      {
        "slot": "Rear Grip",
        "item": "Revolver Sniper Rear Grip"
      },
      {
        "slot": "Barrel",
        "item": ".357 Revolver Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Purifica Pistol Suppressor"
      },
      {
        "slot": "Optic",
        "item": "Recon 1.5/5 Adjustable Scope"
      }
    ],
    "code": ".357 Revolver-Operations-6KCK3J001NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #480, posted Jun 17, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #480",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/480"
    }
  },
  {
    "id": "df-operations-ak-12",
    "game": "delta-force-operations",
    "name": "AK-12",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "30"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "48"
      },
      {
        "label": "Handling",
        "value": "57"
      },
      {
        "label": "Stability",
        "value": "56"
      },
      {
        "label": "Accuracy",
        "value": "54"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "AK-12 Elite Bipod Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Bell Mouth Flash Hider"
      },
      {
        "slot": "Handguard",
        "item": "AK-12 Extended Tactical Handguard"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      },
      {
        "slot": "Stock",
        "item": "PT3 Sacrifice Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Stable Rear Grip"
      },
      {
        "slot": "Magazine",
        "item": "AK-12 30-Round Polymer Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Black)"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      }
    ],
    "code": "AK-12 Assault Rifle-Operations-6KP3JU801NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1222, posted Jul 25, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1222",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1222"
    }
  },
  {
    "id": "df-operations-akm",
    "game": "delta-force-operations",
    "name": "AKM",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "40"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "39"
      },
      {
        "label": "Handling",
        "value": "54"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "53"
      }
    ],
    "build": [
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P. Mag Assist (Black)"
      },
      {
        "slot": "Barrel",
        "item": "AKM Practical Standard Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "FFC Double Port Muzzle Brake"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Stable Rear Grip"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "VMX Frameless Sight"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      }
    ],
    "code": "AKM Assault Rifle-Operations (Extraction Mode)-6M4VB7S01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1185, posted Jul 23, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1185",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1185"
    }
  },
  {
    "id": "df-operations-aks-74",
    "game": "delta-force-operations",
    "name": "AKS-74",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "35"
      },
      {
        "label": "Handling",
        "value": "60"
      },
      {
        "label": "Stability",
        "value": "53"
      },
      {
        "label": "Accuracy",
        "value": "52"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Titanium Contest Muzzle Brake"
      },
      {
        "slot": "Stock",
        "item": "Cardinal Advanced Combat Stock"
      },
      {
        "slot": "Upper Rail",
        "item": "AKS-74 Upper Rail Handguard"
      },
      {
        "slot": "Handguard",
        "item": "AKS-74 Lower Rail Handguard"
      },
      {
        "slot": "Foregrip",
        "item": "Phase Combat Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Scorpio Rear Grip"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      },
      {
        "slot": "Magazine",
        "item": "AK-12 30-Round Polymer Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Green)"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "AKS-74 Assault Rifle-Operations (Extraction Mode)-6M2I51O01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #2104, posted Nov 28, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #2104",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/2104"
    }
  },
  {
    "id": "df-operations-as-val",
    "game": "delta-force-operations",
    "name": "AS Val",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "28"
      },
      {
        "label": "Range",
        "value": "21 m"
      },
      {
        "label": "Control",
        "value": "43"
      },
      {
        "label": "Handling",
        "value": "62"
      },
      {
        "label": "Stability",
        "value": "51"
      },
      {
        "label": "Accuracy",
        "value": "57"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "VSS Tsunami Long Barrel Combo"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Magazine",
        "item": "VSS 45-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P. Mag Assist (Black)"
      },
      {
        "slot": "Rear Grip",
        "item": "Scorpio Rear Grip"
      },
      {
        "slot": "Stock",
        "item": "CT Enhanced Stock"
      },
      {
        "slot": "Optic Riser",
        "item": "Multi-Purpose Tactical Riser"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "VMX Frameless Sight"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      }
    ],
    "code": "AS Val Assault Rifle-Operations-6K5F61405VS836I7GOOM4",
    "why": [
      "Community Operations build from Delta Force Builds, build #15, posted May 26, 2026 by ElBicho.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #15",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/15"
    }
  },
  {
    "id": "df-operations-ash-12",
    "game": "delta-force-operations",
    "name": "ASh-12",
    "className": "Battle Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "56"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "24"
      },
      {
        "label": "Handling",
        "value": "57"
      },
      {
        "label": "Stability",
        "value": "61"
      },
      {
        "label": "Accuracy",
        "value": "43"
      }
    ],
    "build": [
      {
        "slot": "Optic Riser",
        "item": "Multi-Purpose Tactical Riser"
      },
      {
        "slot": "Optic Riser",
        "item": "Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "OSIGHT Red Dot"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Barrel",
        "item": "HVK Binary Trigger Kit"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Magazine",
        "item": "ASh-12 Double Shot Mag"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      }
    ],
    "code": "ASh-12 Battle Rifle-Operations-6KGSMC805VS836I7GOOM4",
    "why": [
      "Community Operations build from Delta Force Builds, build #738, posted Jun 30, 2026 by ElBicho.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #738",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/738"
    }
  },
  {
    "id": "df-operations-aug",
    "game": "delta-force-operations",
    "name": "AUG",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "60"
      },
      {
        "label": "Handling",
        "value": "54"
      },
      {
        "label": "Stability",
        "value": "59"
      },
      {
        "label": "Accuracy",
        "value": "53"
      }
    ],
    "build": [
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Sand)"
      },
      {
        "slot": "Barrel",
        "item": "AUG Elite Bipod Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Advanced Multi-Caliber Suppressor"
      },
      {
        "slot": "Optic",
        "item": "M157 Fire Control System"
      },
      {
        "slot": "Killflash",
        "item": "Honeycomb Killflash"
      },
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Tactical Device",
        "item": "LA-3C Green Laser-Light Combo"
      },
      {
        "slot": "Cheek Pad",
        "item": "Universal Cheek Pad"
      }
    ],
    "code": "AUG Assault Rifle-Operations-6KE1V2000N32MBJA2VOLH",
    "why": [
      "Community Operations build from Delta Force Builds, build #552, posted Jun 21, 2026 by Sasuke.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #552",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/552"
    }
  },
  {
    "id": "df-operations-bizon",
    "game": "delta-force-operations",
    "name": "Bizon",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "43"
      },
      {
        "label": "Handling",
        "value": "62"
      },
      {
        "label": "Stability",
        "value": "49"
      },
      {
        "label": "Accuracy",
        "value": "63"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "M7 Practical Suppressor"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Heavy Tower Grip"
      },
      {
        "slot": "Stock",
        "item": "Cardinal Advanced Combat Stock"
      },
      {
        "slot": "Handguard",
        "item": "Bizon Carbon Fiber Handguard"
      }
    ],
    "code": "Bizon Submachine Gun-Operations-6KN5N1G01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1071, posted Jul 19, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1071",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1071"
    }
  },
  {
    "id": "df-operations-car-15",
    "game": "delta-force-operations",
    "name": "CAR-15",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "27"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "50"
      },
      {
        "label": "Handling",
        "value": "58"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "53"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "AR Standard Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "5.56x45 30-Round Aluminum Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Green)"
      },
      {
        "slot": "Optic",
        "item": "XRO Quick Response Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "Marksman D-2 Rear Grip"
      },
      {
        "slot": "Stock",
        "item": "Practical Tactical Stock"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "Folding Grip"
      }
    ],
    "code": "CAR-15 Assault Rifle-Operations-6KNBQPG01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1111, posted Jul 20, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1111",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1111"
    }
  },
  {
    "id": "df-operations-ci-19",
    "game": "delta-force-operations",
    "name": "CI-19",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "35"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "60"
      },
      {
        "label": "Stability",
        "value": "50"
      },
      {
        "label": "Accuracy",
        "value": "56"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Advanced Multi-Caliber Suppressor"
      },
      {
        "slot": "Foregrip",
        "item": "K1 Elite Bevel Foregrip"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Vanguard Newtype Grip"
      },
      {
        "slot": "Optic",
        "item": "M157 Fire Control System"
      }
    ],
    "code": "CI-19 Assault Rifle-Operations-6KHIH7S09KLVBAA1VJK4F",
    "why": [
      "Community Operations build from Delta Force Builds, build #797, posted Jul 2, 2026 by RealLofti.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #797",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/797"
    }
  },
  {
    "id": "df-operations-g17",
    "game": "delta-force-operations",
    "name": "G17",
    "className": "Pistol",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "27"
      },
      {
        "label": "Range",
        "value": "27 m"
      },
      {
        "label": "Control",
        "value": "42"
      },
      {
        "label": "Handling",
        "value": "70"
      },
      {
        "label": "Stability",
        "value": "35"
      },
      {
        "label": "Accuracy",
        "value": "75"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "G17 Tactical Heavy Barrel"
      },
      {
        "slot": "Optic",
        "item": "VMX Frameless Sight"
      },
      {
        "slot": "Muzzle",
        "item": "SMG Echo Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "G-Series Pistol 33-Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "XK Competition Rear Grip"
      },
      {
        "slot": "Tactical Device",
        "item": "OLIGHT Baldr Pro R Multi-Function Flashlight"
      }
    ],
    "code": "G17-Operations (Extraction Mode)-6LPK8BO01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1883, posted Nov 1, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1883",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1883"
    }
  },
  {
    "id": "df-operations-g3",
    "game": "delta-force-operations",
    "name": "G3",
    "className": "Battle Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "39"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "32"
      },
      {
        "label": "Handling",
        "value": "51"
      },
      {
        "label": "Stability",
        "value": "62"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "G3 Hurricane Short Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "M7 Practical Suppressor"
      },
      {
        "slot": "Handguard",
        "item": "G3 Short-Rail Handguard"
      },
      {
        "slot": "Foregrip",
        "item": "Folding Grip"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Stock",
        "item": "Skeleton Sniper Stock"
      },
      {
        "slot": "Magazine",
        "item": "G3 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Black)"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "VMX Frameless Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "Sentinel Stable Rear Grip"
      }
    ],
    "code": "G3 Battle Rifle-Operations-6K5FG7K05VS836I7GOOM4",
    "why": [
      "Community Operations build from Delta Force Builds, build #25, posted May 26, 2026 by ElBicho.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #25",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/25"
    }
  },
  {
    "id": "df-operations-m1014",
    "game": "delta-force-operations",
    "name": "M1014",
    "className": "Shotgun",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "RNKD community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "14"
      },
      {
        "label": "Range",
        "value": "12 m"
      },
      {
        "label": "Control",
        "value": "28"
      },
      {
        "label": "Handling",
        "value": "53"
      },
      {
        "label": "Stability",
        "value": "45"
      },
      {
        "label": "Accuracy",
        "value": "52"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "M1014 Breakpoint Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Shotgun Cannon Muzzle Brake"
      },
      {
        "slot": "Handguard",
        "item": "M1014 Rail Handguard"
      },
      {
        "slot": "Foregrip",
        "item": "CR Prism Hand Stop"
      },
      {
        "slot": "Optic",
        "item": "Holographic Sight Type II"
      },
      {
        "slot": "Stock",
        "item": "1014 Collapsible Stock (Extended)"
      }
    ],
    "code": "M1014 Shotgun-Operations-6EQAJGC02PHGPMJEC4E4L",
    "why": [
      "Community Operations build from RNKD, build #51, posted Dec 26, 2024.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "RNKD · build #51",
    "source": {
      "name": "RNKD",
      "url": "https://rnkd.gg/deltaforce/builds/51"
    }
  },
  {
    "id": "df-operations-m14",
    "game": "delta-force-operations",
    "name": "M14",
    "className": "Marksman Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "39"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "26"
      },
      {
        "label": "Handling",
        "value": "52"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "48"
      }
    ],
    "build": [
      {
        "slot": "Handguard",
        "item": "M14 Adv. Frame System"
      },
      {
        "slot": "Stock",
        "item": "UR Spec Ops Tactical Stock"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Magazine",
        "item": "M14 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Sand)"
      },
      {
        "slot": "Barrel",
        "item": "M14 Insight Ultra-Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      }
    ],
    "code": "M14 Marksman Rifle-Operations-6KCK57801NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #481, posted Jun 17, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #481",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/481"
    }
  },
  {
    "id": "df-operations-m16a4",
    "game": "delta-force-operations",
    "name": "M16A4",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "33"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "56"
      },
      {
        "label": "Stability",
        "value": "57"
      },
      {
        "label": "Accuracy",
        "value": "54"
      }
    ],
    "build": [
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Magazine",
        "item": "5.56x45 30-Round Aluminum Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "M7 Stable Rear Grip"
      },
      {
        "slot": "Stock",
        "item": "Practical Tactical Stock"
      },
      {
        "slot": "Barrel",
        "item": "AR Standard Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "Advanced Multi-Caliber Suppressor"
      },
      {
        "slot": "Foregrip",
        "item": "ZFSG Tactical Grip"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      }
    ],
    "code": "M16A4 Assault Rifle-Operations-6KP3MQS01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1223, posted Jul 25, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1223",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1223"
    }
  },
  {
    "id": "df-operations-m249",
    "game": "delta-force-operations",
    "name": "M249",
    "className": "LMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "30"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "44"
      },
      {
        "label": "Handling",
        "value": "47"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "48"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Prism Universal 2x Optic"
      },
      {
        "slot": "Magazine",
        "item": "M4 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Green)"
      },
      {
        "slot": "Barrel",
        "item": "M249 Gulf Short Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "M7 Practical Suppressor"
      },
      {
        "slot": "Rear Grip",
        "item": "M249 Metasoma Grip"
      },
      {
        "slot": "Stock",
        "item": "M249 Elite Skeleton Stock"
      },
      {
        "slot": "Handguard",
        "item": "M249 Military Rail Handguard"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Tactical Device",
        "item": "PERST-7 Blue Laser-Light Combo"
      }
    ],
    "code": "M249 Light Machine Gun-Operations (Extraction Mode)-6MAIG3S0CRBT6ULJ1UNAD",
    "why": [
      "Community Operations build from Delta Force Builds, build #2266, posted Dec 22, 2026 by SCARL3T.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #2266",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/2266"
    }
  },
  {
    "id": "df-operations-m250",
    "game": "delta-force-operations",
    "name": "M250",
    "className": "LMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "55"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "38"
      },
      {
        "label": "Stability",
        "value": "50"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Magazine",
        "item": "M250 75-Round Belt"
      },
      {
        "slot": "Stock",
        "item": "Skeleton Sniper Stock"
      },
      {
        "slot": "Barrel",
        "item": "M250 Titanium Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "M7 Practical Suppressor"
      },
      {
        "slot": "Optic Riser",
        "item": "Multi-Purpose Tactical Riser"
      },
      {
        "slot": "Optic Riser",
        "item": "Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "VMX Frameless Sight"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant MKII Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Phantom Rear Grip"
      }
    ],
    "code": "M250 General Machine Gun-Operations-6K5FSGG05VS836I7GOOM4",
    "why": [
      "Community Operations build from Delta Force Builds, build #41, posted May 26, 2026 by ElBicho.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #41",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/41"
    }
  },
  {
    "id": "df-operations-m700",
    "game": "delta-force-operations",
    "name": "M700",
    "className": "Sniper Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "61"
      },
      {
        "label": "Range",
        "value": "150 m"
      },
      {
        "label": "Control",
        "value": "24"
      },
      {
        "label": "Handling",
        "value": "48"
      },
      {
        "label": "Stability",
        "value": "70"
      },
      {
        "label": "Accuracy",
        "value": "27"
      }
    ],
    "build": [
      {
        "slot": "Handguard",
        "item": "HVK Whirlwind Frame System"
      },
      {
        "slot": "Enhanced Bolt",
        "item": "HVK Whirlwind Enhanced Gas Block"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Magazine",
        "item": "M700 HVK Lightweight Extended Mag"
      },
      {
        "slot": "Barrel",
        "item": "M700 Predator Military Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "M7 Practical Suppressor"
      },
      {
        "slot": "Optic",
        "item": "APX Hybrid Sight"
      },
      {
        "slot": "Optic",
        "item": "VMX Frameless Sight"
      }
    ],
    "code": "M700 Sniper Rifle-Operations (Extraction Mode)-6L7SKNC073PKD1M2TCICO",
    "why": [
      "Community Operations build from Delta Force Builds, build #1585, posted Sep 8, 2026 by Raven_73408.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1585",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1585"
    }
  },
  {
    "id": "df-operations-m870",
    "game": "delta-force-operations",
    "name": "M870",
    "className": "Shotgun",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Game Hub Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "17"
      },
      {
        "label": "Range",
        "value": "12 m"
      },
      {
        "label": "Control",
        "value": "26"
      },
      {
        "label": "Handling",
        "value": "57"
      },
      {
        "label": "Stability",
        "value": "41"
      },
      {
        "label": "Accuracy",
        "value": "49"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "M870 Extended Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Shotgun Vortex Choke"
      },
      {
        "slot": "Handguard",
        "item": "M870 Rail Handguard"
      },
      {
        "slot": "Foregrip",
        "item": "VFG Knight Foregrip"
      },
      {
        "slot": "Tactical Device",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Optic",
        "item": "3/7 Adjustable Scope"
      },
      {
        "slot": "Magazine",
        "item": "Shotgun Speedloader"
      },
      {
        "slot": "Stock",
        "item": "Skeleton Sniper Stock"
      }
    ],
    "code": "M870 Shotgun-Operations-6JIRD78073PI62OT9AFJ2",
    "why": [
      "Community Operations build from Delta Game Hub, build #821, read Dec 25, 2026.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Game Hub · build #821",
    "source": {
      "name": "Delta Game Hub",
      "url": "https://deltagamehub.com/en/weapons/build-codes/m870"
    }
  },
  {
    "id": "df-operations-marlin-lever-action-rifle",
    "game": "delta-force-operations",
    "name": "Marlin Lever-Action Rifle",
    "className": "Marksman Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "70"
      },
      {
        "label": "Range",
        "value": "30 m"
      },
      {
        "label": "Control",
        "value": "47"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "49"
      },
      {
        "label": "Accuracy",
        "value": "43"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "LA Rifle Pioneer Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "LA Rifle Watcher Steel Muzzle Brake"
      },
      {
        "slot": "Handguard",
        "item": "LA Rifle Pioneer Handguard"
      },
      {
        "slot": "Foregrip",
        "item": "ZFSG Tactical Grip"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Stock",
        "item": "LA Rifle Sports Stock"
      },
      {
        "slot": "Lever Action Lever",
        "item": "LA Rifle Hummingbird Lever"
      },
      {
        "slot": "Optic",
        "item": "1P-33 2/4x Scope"
      }
    ],
    "code": "Lever-Action Rifle-Operations-6KTGCHG0EDIIPH7MA6SH8",
    "why": [
      "Community Operations build from Delta Force Builds, build #1348, posted Aug 7, 2026 by Kampalas_Finest.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1348",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1348"
    }
  },
  {
    "id": "df-operations-mdr",
    "game": "delta-force-operations",
    "name": "MDR",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "41"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "58"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "54"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "MDR.308 Confronter Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Stock Pad",
        "item": "MDR.308 Recoil Pad"
      },
      {
        "slot": "Cheek Pad",
        "item": "MDR.308 Cheek Pad"
      },
      {
        "slot": "Magazine",
        "item": "MDR.308 Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Sand)"
      },
      {
        "slot": "Rear Grip",
        "item": "Phantom Rear Grip"
      },
      {
        "slot": "Optic Riser",
        "item": "Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "VMX Frameless Sight"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      }
    ],
    "code": "MDR Assault Rifle-Operations (Extraction Mode)-6LH9SE001NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1766, posted Oct 6, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1766",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1766"
    }
  },
  {
    "id": "df-operations-mini-14",
    "game": "delta-force-operations",
    "name": "Mini-14",
    "className": "Marksman Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "90 m"
      },
      {
        "label": "Control",
        "value": "60"
      },
      {
        "label": "Handling",
        "value": "52"
      },
      {
        "label": "Stability",
        "value": "63"
      },
      {
        "label": "Accuracy",
        "value": "37"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Practical Suppressor"
      },
      {
        "slot": "Handguard",
        "item": "Mini-14 Adv. Frame System"
      },
      {
        "slot": "Stock",
        "item": "Core Rail Stock"
      },
      {
        "slot": "Foregrip",
        "item": "VFG Knight Foregrip"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "OSIGHT Red Dot"
      },
      {
        "slot": "Magazine",
        "item": "Mini-14 20-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Sand)"
      }
    ],
    "code": "Mini-14 Marksman Rifle-Operations-6L0AHH001NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1413, posted Aug 16, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1413",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1413"
    }
  },
  {
    "id": "df-operations-mk4-submachine-gun",
    "game": "delta-force-operations",
    "name": "MK4",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "46"
      },
      {
        "label": "Handling",
        "value": "60"
      },
      {
        "label": "Stability",
        "value": "51"
      },
      {
        "label": "Accuracy",
        "value": "50"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "MK4 Deep Space Chrome Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Suppressor"
      },
      {
        "slot": "Handguard",
        "item": "MK4 Deep Space Handguard"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Magazine",
        "item": "MK4 48-Round Mag"
      },
      {
        "slot": "Stock",
        "item": "Practical Tactical Stock"
      },
      {
        "slot": "Optic",
        "item": "Cobra Accuracy Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "416 Practical Rear Grip"
      }
    ],
    "code": "MK4 Submachine Gun-Operations-6L02MG401NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1408, posted Aug 15, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1408",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1408"
    }
  },
  {
    "id": "df-operations-mk47-assault-rifle",
    "game": "delta-force-operations",
    "name": "MK47",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "42"
      },
      {
        "label": "Range",
        "value": "30 m"
      },
      {
        "label": "Control",
        "value": "35"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "50"
      },
      {
        "label": "Accuracy",
        "value": "53"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "MK47 Battle Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Magazine",
        "item": "AKM 40-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P. Mag Assist (Black)"
      },
      {
        "slot": "Rear Grip",
        "item": "AR Modular Rear Grip"
      },
      {
        "slot": "AR Grip Piece",
        "item": "AR Heavy Grip Piece"
      },
      {
        "slot": "Optic Riser",
        "item": "Multi-Purpose Tactical Riser"
      },
      {
        "slot": "Optic Riser",
        "item": "Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "VMX Frameless Sight"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Handguard",
        "item": "MK47 Battle Handguard"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Stock",
        "item": "Skeleton Sniper Stock"
      }
    ],
    "code": "MK47 Assault Rifle-Operations-6K5FLO405VS836I7GOOM4",
    "why": [
      "Community Operations build from Delta Force Builds, build #32, posted May 26, 2026 by ElBicho.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #32",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/32"
    }
  },
  {
    "id": "df-operations-mp5",
    "game": "delta-force-operations",
    "name": "MP5",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "30"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "53"
      },
      {
        "label": "Handling",
        "value": "66"
      },
      {
        "label": "Stability",
        "value": "45"
      },
      {
        "label": "Accuracy",
        "value": "68"
      }
    ],
    "build": [
      {
        "slot": "Mag Assist",
        "item": "Hornet SMG Mag Assist (Black)"
      },
      {
        "slot": "Stock",
        "item": "MP5 End Cap"
      },
      {
        "slot": "Barrel",
        "item": "MP5 Scout Long Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Suppressor"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Optic",
        "item": "XRO Quick Response Sight"
      }
    ],
    "code": "MP5 Submachine Gun-Operations-6KN5V1K01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1073, posted Jul 19, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1073",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1073"
    }
  },
  {
    "id": "df-operations-mp7",
    "game": "delta-force-operations",
    "name": "MP7",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "55"
      },
      {
        "label": "Handling",
        "value": "67"
      },
      {
        "label": "Stability",
        "value": "44"
      },
      {
        "label": "Accuracy",
        "value": "68"
      }
    ],
    "build": [
      {
        "slot": "Stock",
        "item": "MP7 End Cap"
      },
      {
        "slot": "Foregrip",
        "item": "Competition Hand Stop"
      },
      {
        "slot": "Barrel",
        "item": "MP7 Enhanced Barrel Combo"
      },
      {
        "slot": "Handguard",
        "item": "MP7 Tactical Extended Handguard"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Magazine",
        "item": "MP7 30-Round Mag"
      },
      {
        "slot": "Optic",
        "item": "Holographic Sight Type II"
      }
    ],
    "code": "MP7 Submachine Gun-Operations-6K6UJAC02KG3OENJ0J9TC",
    "why": [
      "Community Operations build from Delta Force Builds, build #333, posted Jun 9, 2026 by Delta_67522.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #333",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/333"
    }
  },
  {
    "id": "df-operations-p90",
    "game": "delta-force-operations",
    "name": "P90",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "48"
      },
      {
        "label": "Handling",
        "value": "56"
      },
      {
        "label": "Stability",
        "value": "45"
      },
      {
        "label": "Accuracy",
        "value": "60"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "P90 Heavy Assault Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Titanium Contest Muzzle Brake"
      },
      {
        "slot": "Handguard",
        "item": "P90 Extended Rail Handguard"
      },
      {
        "slot": "Optic",
        "item": "XCOG Assault 3.5x Scope"
      },
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Cheek Pad",
        "item": "Universal Cheek Pad"
      }
    ],
    "code": "P90 Submachine Gun-Operations-6KDTU34071999RMGVS98P",
    "why": [
      "Community Operations build from Delta Force Builds, build #531, posted Jun 21, 2026 by SwatPh7.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #531",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/531"
    }
  },
  {
    "id": "df-operations-pkm",
    "game": "delta-force-operations",
    "name": "PKM",
    "className": "LMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "45"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "36"
      },
      {
        "label": "Handling",
        "value": "42"
      },
      {
        "label": "Stability",
        "value": "59"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "PKM Trench Short Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "FFC Double Port Muzzle Brake"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Heavy Tower Grip"
      },
      {
        "slot": "Grip Base",
        "item": "Stable Grip Base"
      },
      {
        "slot": "Stock",
        "item": "CT Enhanced Stock"
      },
      {
        "slot": "Optic Riser",
        "item": "Multi-Purpose Tactical Riser"
      },
      {
        "slot": "Optic Riser",
        "item": "Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "VMX Frameless Sight"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      }
    ],
    "code": "PKM General Machine Gun-Operations-6K5FTPS05VS836I7GOOM4",
    "why": [
      "Community Operations build from Delta Force Builds, build #43, posted May 26, 2026 by ElBicho.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #43",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/43"
    }
  },
  {
    "id": "df-operations-psg-1",
    "game": "delta-force-operations",
    "name": "PSG-1",
    "className": "Marksman Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Game Hub Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "50"
      },
      {
        "label": "Range",
        "value": "90 m"
      },
      {
        "label": "Control",
        "value": "60"
      },
      {
        "label": "Handling",
        "value": "49"
      },
      {
        "label": "Stability",
        "value": "66"
      },
      {
        "label": "Accuracy",
        "value": "34"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "G3 Enhanced Long Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "Whisper Tactical Suppressor"
      },
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Tactical Device",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Ranger Handguard Panel"
      },
      {
        "slot": "Bipod",
        "item": "Practical Bipod"
      },
      {
        "slot": "Optic",
        "item": "Insight 3/7 Ballistic Sniper Scope"
      },
      {
        "slot": "Killflash",
        "item": "Honeycomb Killflash"
      },
      {
        "slot": "Magazine",
        "item": "G3 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Black)"
      },
      {
        "slot": "Rear Grip",
        "item": "G3 Rear Grip"
      },
      {
        "slot": "Trigger",
        "item": "PSG-1 Precision Trigger"
      },
      {
        "slot": "Stock",
        "item": "Skeleton Sniper Stock"
      }
    ],
    "code": "PSG-1 Marksman Rifle-Operations-6HQ43KO0FSH6GRF76DG60",
    "why": [
      "Community Operations build from Delta Game Hub, build #595, read Dec 25, 2026.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Game Hub · build #595",
    "source": {
      "name": "Delta Game Hub",
      "url": "https://deltagamehub.com/en/weapons/build-codes/psg-1"
    }
  },
  {
    "id": "df-operations-ptr-32",
    "game": "delta-force-operations",
    "name": "PTR-32",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "36"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "32"
      },
      {
        "label": "Handling",
        "value": "56"
      },
      {
        "label": "Stability",
        "value": "57"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "G3 Hurricane Short Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Suppressor"
      },
      {
        "slot": "Handguard",
        "item": "G3 Short-Rail Handguard"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "PSG-1 Rear Grip"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "OSIGHT Red Dot"
      },
      {
        "slot": "Stock",
        "item": "Practical Tactical Stock"
      }
    ],
    "code": "PTR-32 Assault Rifle-Operations-6L1CUMG01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1454, posted Aug 19, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1454",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1454"
    }
  },
  {
    "id": "df-operations-qbz95-1",
    "game": "delta-force-operations",
    "name": "QBZ95-1",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "28"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "52"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "58"
      },
      {
        "label": "Accuracy",
        "value": "54"
      }
    ],
    "build": [
      {
        "slot": "Platform Kit",
        "item": "95 Longbow Platform Kit"
      },
      {
        "slot": "Optic",
        "item": "Reflex Sight"
      },
      {
        "slot": "Barrel",
        "item": "QBZ95-1 Longbow Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "M7 Practical Suppressor"
      },
      {
        "slot": "Cheek Pad",
        "item": "QBZ Cheek Pad"
      },
      {
        "slot": "Rear Grip",
        "item": "Hurricane D-1 Rear Grip"
      },
      {
        "slot": "Foregrip",
        "item": "CR Prism Hand Stop"
      },
      {
        "slot": "Magazine",
        "item": "5.8 Newtype 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Black)"
      }
    ],
    "code": "QBZ95-1 Assault Rifle-Operations-6KF5B1O02DM5Q0JV5H79D",
    "why": [
      "Community Operations build from Delta Force Builds, build #605, posted Jun 25, 2026 by Faze_ze_gamer.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #605",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/605"
    }
  },
  {
    "id": "df-operations-qcq171",
    "game": "delta-force-operations",
    "name": "QCQ171",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "36"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "47"
      },
      {
        "label": "Handling",
        "value": "60"
      },
      {
        "label": "Stability",
        "value": "46"
      },
      {
        "label": "Accuracy",
        "value": "58"
      }
    ],
    "build": [
      {
        "slot": "Bolt",
        "item": "QCQ171 Newtype Rapid Bolt"
      },
      {
        "slot": "Magazine",
        "item": "Newtype 45-Round Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Newtype Vanguard Light Grip"
      },
      {
        "slot": "Stock",
        "item": "Practical Tactical Stock"
      },
      {
        "slot": "Barrel",
        "item": "QCQ171 Newtype Infiltrator Integrally Suppressed Barrel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      }
    ],
    "code": "QCQ171 Submachine Gun-Operations-6KV2R5401NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1387, posted Aug 12, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1387",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1387"
    }
  },
  {
    "id": "df-operations-qjb201",
    "game": "delta-force-operations",
    "name": "QJB201",
    "className": "LMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "52"
      },
      {
        "label": "Handling",
        "value": "50"
      },
      {
        "label": "Stability",
        "value": "56"
      },
      {
        "label": "Accuracy",
        "value": "50"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "QJB201 Newtype Fang Short Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Advanced Multi-Caliber Suppressor"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Gas Block",
        "item": "QJB201 Newtype Stable Gas Block"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Tactical Device",
        "item": "LA-3C Green Laser-Light Combo"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "CT Enhanced Stock"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Magazine",
        "item": "5.8 Newtype 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Sand)"
      },
      {
        "slot": "Rear Grip",
        "item": "Newtype Sword Heavy Grip"
      }
    ],
    "code": "QJB201 Light Machine Gun-Operations-6KOFFNS01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1186, posted Jul 23, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1186",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1186"
    }
  },
  {
    "id": "df-operations-r93",
    "game": "delta-force-operations",
    "name": "R93",
    "className": "Sniper Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "61"
      },
      {
        "label": "Range",
        "value": "150 m"
      },
      {
        "label": "Control",
        "value": "55"
      },
      {
        "label": "Handling",
        "value": "57"
      },
      {
        "label": "Stability",
        "value": "66"
      },
      {
        "label": "Accuracy",
        "value": "28"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "R93 Lightweight Short Barrel"
      },
      {
        "slot": "Heat Shield",
        "item": "R93 Barrel Heat Shield"
      },
      {
        "slot": "Muzzle",
        "item": "M7 Practical Suppressor"
      },
      {
        "slot": "Optic",
        "item": "3/7 Adjustable Scope"
      },
      {
        "slot": "Killflash",
        "item": "Honeycomb Killflash"
      }
    ],
    "code": "R93 Sniper Rifle-Operations-6KK4JGS073PMO0SAUO2RG",
    "why": [
      "Community Operations build from Delta Force Builds, build #955, posted Jul 10, 2026 by BuildMaker.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #955",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/955"
    }
  },
  {
    "id": "df-operations-rm277",
    "game": "delta-force-operations",
    "name": "RM277",
    "className": "Battle Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "41"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "48"
      },
      {
        "label": "Handling",
        "value": "50"
      },
      {
        "label": "Stability",
        "value": "59"
      },
      {
        "label": "Accuracy",
        "value": "50"
      }
    ],
    "build": [
      {
        "slot": "Cheek Pad",
        "item": "RM277 Cheek Pad"
      },
      {
        "slot": "Stock Pad",
        "item": "RM277 Pad"
      },
      {
        "slot": "Rear Grip",
        "item": "Invasion Rear Grip"
      },
      {
        "slot": "Optic Riser",
        "item": "Multi-Purpose Tactical Riser"
      },
      {
        "slot": "Optic Riser",
        "item": "Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "OSIGHT Red Dot"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Barrel",
        "item": "RM277 Whale Shark Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "RM277 Breaker Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "M7 6.8 45-Round Drum Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Sand)"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "Phantom Vertical Foregrip"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      }
    ],
    "code": "RM277-Operations-6KGSLLS05VS836I7GOOM4",
    "why": [
      "Community Operations build from Delta Force Builds, build #736, posted Jun 30, 2026 by ElBicho.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #736",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/736"
    }
  },
  {
    "id": "df-operations-s12k",
    "game": "delta-force-operations",
    "name": "S12K",
    "className": "Shotgun",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Game Hub Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "13"
      },
      {
        "label": "Range",
        "value": "10 m"
      },
      {
        "label": "Control",
        "value": "36"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "49"
      },
      {
        "label": "Accuracy",
        "value": "48"
      }
    ],
    "build": [
      {
        "slot": "Magazine",
        "item": "S12K 24-Round Extended Drum Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Heavy Tower Grip"
      },
      {
        "slot": "Grip Base",
        "item": "Balanced Grip Base"
      },
      {
        "slot": "Optic Riser",
        "item": "Multi-Purpose Tactical Riser"
      },
      {
        "slot": "Optic Riser",
        "item": "Micro Sight Riser"
      },
      {
        "slot": "Stock",
        "item": "AK End Cap"
      },
      {
        "slot": "Barrel",
        "item": "S12K Practical Long Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "Shotgun Vortex Choke"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Tactical Device",
        "item": "Flare Tactical Flashlight"
      }
    ],
    "code": "S12K Shotgun-Operations-6I049NO0FSH6GRF76DG60",
    "why": [
      "Community Operations build from Delta Game Hub, build #644, read Dec 25, 2026.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Game Hub · build #644",
    "source": {
      "name": "Delta Game Hub",
      "url": "https://deltagamehub.com/en/weapons/build-codes/s12k"
    }
  },
  {
    "id": "df-operations-scar-h",
    "game": "delta-force-operations",
    "name": "SCAR-H",
    "className": "Battle Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "40"
      },
      {
        "label": "Range",
        "value": "40 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "58"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "45"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "SCAR-H Beaver Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Stock",
        "item": "Skeleton Sniper Stock"
      },
      {
        "slot": "Magazine",
        "item": "SCAR-H 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Black)"
      },
      {
        "slot": "Rear Grip",
        "item": "Invasion Rear Grip"
      },
      {
        "slot": "Optic",
        "item": "Viewpoint 3x Scope"
      }
    ],
    "code": "SCAR-H Battle Rifle-Operations-6K5FMVO05VS836I7GOOM4",
    "why": [
      "Community Operations build from Delta Force Builds, build #34, posted May 26, 2026 by ElBicho.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #34",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/34"
    }
  },
  {
    "id": "df-operations-sg552",
    "game": "delta-force-operations",
    "name": "SG552",
    "className": "Assault Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "25"
      },
      {
        "label": "Range",
        "value": "35 m"
      },
      {
        "label": "Control",
        "value": "46"
      },
      {
        "label": "Handling",
        "value": "61"
      },
      {
        "label": "Stability",
        "value": "52"
      },
      {
        "label": "Accuracy",
        "value": "53"
      }
    ],
    "build": [
      {
        "slot": "Foregrip",
        "item": "Secret Order Bevel Foregrip"
      },
      {
        "slot": "Optic",
        "item": "Holographic Sight Type II"
      },
      {
        "slot": "Stock",
        "item": "Lightning Rail Stock"
      },
      {
        "slot": "Magazine",
        "item": "SG552 45-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Badger Small Mag Assist (Sand)"
      },
      {
        "slot": "Rear Grip",
        "item": "AR MOE Rear Grip"
      }
    ],
    "code": "SG552 Assault Rifle-Operations-6K81QS4073PMO0SAUO2RG",
    "why": [
      "Community Operations build from Delta Force Builds, build #940, posted Jul 9, 2026 by BuildMaker.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #940",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/940"
    }
  },
  {
    "id": "df-operations-sks",
    "game": "delta-force-operations",
    "name": "SKS",
    "className": "Marksman Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "48"
      },
      {
        "label": "Range",
        "value": "55 m"
      },
      {
        "label": "Control",
        "value": "30"
      },
      {
        "label": "Handling",
        "value": "55"
      },
      {
        "label": "Stability",
        "value": "60"
      },
      {
        "label": "Accuracy",
        "value": "38"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Bell Mouth Flash Hider"
      },
      {
        "slot": "Handguard",
        "item": "SKS Advanced Handguard"
      },
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P. Mag Assist (Sand)"
      },
      {
        "slot": "Foregrip",
        "item": "Mini Hand Stop"
      },
      {
        "slot": "Stock",
        "item": "Core Rail Stock"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Optic",
        "item": "AP5000 Reflex Sight"
      }
    ],
    "code": "SKS Marksman Rifle-Operations-6L5KASG01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1534, posted Sep 1, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1534",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1534"
    }
  },
  {
    "id": "df-operations-smg-45",
    "game": "delta-force-operations",
    "name": "SMG-45",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "35"
      },
      {
        "label": "Range",
        "value": "27 m"
      },
      {
        "label": "Control",
        "value": "52"
      },
      {
        "label": "Handling",
        "value": "70"
      },
      {
        "label": "Stability",
        "value": "41"
      },
      {
        "label": "Accuracy",
        "value": "65"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "SMG-45 Practical Heavy Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Titanium Contest Muzzle Brake"
      },
      {
        "slot": "Magazine",
        "item": "SMG-45 40-Round Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Hornet SMG Mag Assist (Sand)"
      },
      {
        "slot": "Foregrip",
        "item": "Folding Grip"
      },
      {
        "slot": "Optic",
        "item": "VMX Frameless Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "Marksman D-2 Rear Grip"
      },
      {
        "slot": "Stock",
        "item": "Invasion Core Stock"
      }
    ],
    "code": "SMG-45 Submachine Gun-Operations (Extraction Mode)-6M1JA8C0CNNT3D1QNN439",
    "why": [
      "Community Operations build from Delta Force Builds, build #2099, posted Nov 25, 2026 by blackopagent2.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #2099",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/2099"
    }
  },
  {
    "id": "df-operations-sr-25",
    "game": "delta-force-operations",
    "name": "SR-25",
    "className": "Marksman Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "50"
      },
      {
        "label": "Range",
        "value": "60 m"
      },
      {
        "label": "Control",
        "value": "56"
      },
      {
        "label": "Handling",
        "value": "56"
      },
      {
        "label": "Stability",
        "value": "59"
      },
      {
        "label": "Accuracy",
        "value": "40"
      }
    ],
    "build": [
      {
        "slot": "Stock",
        "item": "CT Enhanced Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "AR MOE Rear Grip"
      },
      {
        "slot": "Magazine",
        "item": "SR-25 20-Round Mag"
      },
      {
        "slot": "Barrel",
        "item": "SR-25 Instant Short Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Spiral Fire Flash Hider"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "RK-0 Foregrip"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Optic",
        "item": "M157 Fire Control System"
      },
      {
        "slot": "Killflash",
        "item": "Honeycomb Killflash"
      }
    ],
    "code": "SR-25 Marksman Rifle-Operations-6L1ND9K01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1470, posted Aug 20, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1470",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1470"
    }
  },
  {
    "id": "df-operations-sr-3m",
    "game": "delta-force-operations",
    "name": "SR-3M",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "36"
      },
      {
        "label": "Range",
        "value": "15 m"
      },
      {
        "label": "Control",
        "value": "45"
      },
      {
        "label": "Handling",
        "value": "63"
      },
      {
        "label": "Stability",
        "value": "43"
      },
      {
        "label": "Accuracy",
        "value": "68"
      }
    ],
    "build": [
      {
        "slot": "Stock",
        "item": "Shadow Buffer Tube Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Stable Rear Grip"
      },
      {
        "slot": "Magazine",
        "item": "VSS 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P. Mag Assist (Sand)"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Barrel",
        "item": "SR-3M Cast Steel Tactical Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Bell Mouth Flash Hider"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      }
    ],
    "code": "SR-3M Compact Assault Rifle-Operations-6KV1BA801NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1385, posted Aug 12, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1385",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1385"
    }
  },
  {
    "id": "df-operations-sr9",
    "game": "delta-force-operations",
    "name": "SR9",
    "className": "Marksman Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "50"
      },
      {
        "label": "Range",
        "value": "90 m"
      },
      {
        "label": "Control",
        "value": "45"
      },
      {
        "label": "Handling",
        "value": "43"
      },
      {
        "label": "Stability",
        "value": "57"
      },
      {
        "label": "Accuracy",
        "value": "31"
      }
    ],
    "build": [
      {
        "slot": "Stock",
        "item": "SR9 Integral Stock"
      },
      {
        "slot": "Barrel",
        "item": "G3 Guard Standard Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Suppressor"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Modular Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "CR Prism Hand Stop"
      },
      {
        "slot": "Optic",
        "item": "Reflex Sight"
      }
    ],
    "code": "SR9 Marksman Rifle-Operations-6L0ALMG01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1414, posted Aug 16, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1414",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1414"
    }
  },
  {
    "id": "df-operations-svch",
    "game": "delta-force-operations",
    "name": "SVCH",
    "className": "Marksman Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "47"
      },
      {
        "label": "Range",
        "value": "65 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "42"
      },
      {
        "label": "Stability",
        "value": "50"
      },
      {
        "label": "Accuracy",
        "value": "35"
      }
    ],
    "build": [
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant MK III Grip"
      },
      {
        "slot": "Handguard",
        "item": "SVCH Upper Receiver Handguard"
      },
      {
        "slot": "Barrel",
        "item": "SVCH Carbon Fiber Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Stock",
        "item": "416 Stable Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "SVCH Stellar Stable Grip"
      },
      {
        "slot": "Magazine",
        "item": "SVCH Extended Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Sand)"
      },
      {
        "slot": "Optic Riser",
        "item": "Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "Combat Red Dot Sight"
      }
    ],
    "code": "SVCH Marksman Rifle-Operations-6KISGBO01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #877, posted Jul 6, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #877",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/877"
    }
  },
  {
    "id": "df-operations-svd",
    "game": "delta-force-operations",
    "name": "SVD",
    "className": "Sniper Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "56"
      },
      {
        "label": "Range",
        "value": "70 m"
      },
      {
        "label": "Control",
        "value": "42"
      },
      {
        "label": "Handling",
        "value": "48"
      },
      {
        "label": "Stability",
        "value": "67"
      },
      {
        "label": "Accuracy",
        "value": "34"
      }
    ],
    "build": [
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      },
      {
        "slot": "Handguard",
        "item": "SVD Polymer Handguard"
      },
      {
        "slot": "Tactical Device",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Foregrip",
        "item": "VFG Knight Foregrip"
      },
      {
        "slot": "Optic",
        "item": "Insight 3/7 Ballistic Sniper Scope"
      },
      {
        "slot": "Killflash",
        "item": "Honeycomb Killflash"
      },
      {
        "slot": "Mag Assist",
        "item": "Grizzly Full P. Mag Assist (Black)"
      },
      {
        "slot": "Rear Grip",
        "item": "SVD Grip Adapter"
      },
      {
        "slot": "Stock",
        "item": "Lightning Rail Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Practical Rear Grip"
      },
      {
        "slot": "Barrel",
        "item": "SVD Practical Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Silent Suppressor"
      }
    ],
    "code": "SVD Sniper Rifle-Operations-6KV52IC01QC7L09QKTNI3",
    "why": [
      "Community Operations build from Delta Force Builds, build #1451, posted Aug 19, 2026 by Viper_38266.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1451",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1451"
    }
  },
  {
    "id": "df-operations-thompson",
    "game": "delta-force-operations",
    "name": "Thompson",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "18 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "67"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "60"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Handguard",
        "item": "Thompson Adv. Frame System"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "DD Python Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Shadow Buffer Tube Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Thompson Wooden Anti-Slip Rear Grip"
      },
      {
        "slot": "Magazine",
        "item": "Thompson Extended Mag"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      }
    ],
    "code": "Thompson SMG-Operations (Extraction Mode)-6L7TNUS01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1578, posted Sep 8, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1578",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1578"
    }
  },
  {
    "id": "df-operations-uzi",
    "game": "delta-force-operations",
    "name": "UZI",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "28"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "50"
      },
      {
        "label": "Handling",
        "value": "68"
      },
      {
        "label": "Stability",
        "value": "43"
      },
      {
        "label": "Accuracy",
        "value": "66"
      }
    ],
    "build": [
      {
        "slot": "Magazine",
        "item": "UZI 45-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Hornet SMG Mag Assist (Green)"
      },
      {
        "slot": "Barrel",
        "item": "UZI Quartermaster Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Suppressor"
      },
      {
        "slot": "Handguard",
        "item": "UZI Rail Handguard"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Stock",
        "item": "UZI End Cap"
      }
    ],
    "code": "UZI Submachine Gun-Operations-6KN5RHG01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1072, posted Jul 19, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1072",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1072"
    }
  },
  {
    "id": "df-operations-vector",
    "game": "delta-force-operations",
    "name": "Vector",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "38"
      },
      {
        "label": "Handling",
        "value": "69"
      },
      {
        "label": "Stability",
        "value": "42"
      },
      {
        "label": "Accuracy",
        "value": "52"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Vector Rail Barrel Combo"
      },
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Magazine",
        "item": "Vector 40-Round Extended Mag"
      },
      {
        "slot": "Stock",
        "item": "Vector Resonant Integral Stock"
      }
    ],
    "code": "Vector Submachine Gun-Operations-6L6LK0801NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1553, posted Sep 4, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1553",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1553"
    }
  },
  {
    "id": "df-operations-vityaz",
    "game": "delta-force-operations",
    "name": "Vityaz",
    "className": "SMG",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "36"
      },
      {
        "label": "Range",
        "value": "20 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "63"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "48"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sandstorm Vertical Compensator"
      },
      {
        "slot": "Handguard",
        "item": "(Discarded) Bizon Short-Rail Handguard Mk2"
      },
      {
        "slot": "Foregrip",
        "item": "X25U Angled Combat Grip"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Stock Pad",
        "item": "AK Stock Recoil Pad"
      },
      {
        "slot": "Rear Grip",
        "item": "AK Practical Rear Grip"
      }
    ],
    "code": "Vityaz Submachine Gun-Operations-6L7AM0G01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1569, posted Sep 6, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1569",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1569"
    }
  },
  {
    "id": "df-operations-vss",
    "game": "delta-force-operations",
    "name": "VSS",
    "className": "Marksman Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Builds community Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "40"
      },
      {
        "label": "Range",
        "value": "120 m"
      },
      {
        "label": "Control",
        "value": "46"
      },
      {
        "label": "Handling",
        "value": "54"
      },
      {
        "label": "Stability",
        "value": "61"
      },
      {
        "label": "Accuracy",
        "value": "38"
      }
    ],
    "build": [
      {
        "slot": "Magazine",
        "item": "VSS 30-Round Mag"
      },
      {
        "slot": "Mag Assist",
        "item": "Coyote Medium P. Mag Assist (Green)"
      },
      {
        "slot": "Charging Handle",
        "item": "ZenitCo Charging Handle Cap"
      },
      {
        "slot": "Optic Riser",
        "item": "MEO Micro Sight Riser"
      },
      {
        "slot": "Optic",
        "item": "Mini Red Dot Sight"
      },
      {
        "slot": "Rear Grip",
        "item": "VSS Elite Integral Stock"
      },
      {
        "slot": "Barrel",
        "item": "VSS Tsunami Long Barrel Combo"
      },
      {
        "slot": "Foregrip",
        "item": "Resonant Ergonomic Grip"
      },
      {
        "slot": "Tactical Device",
        "item": "PEQ-2 Red Laser-Light Combo"
      }
    ],
    "code": "VSS Marksman Rifle-Operations-6L0AP3S01NFLCIOJPMIHI",
    "why": [
      "Community Operations build from Delta Force Builds, build #1415, posted Aug 16, 2026 by LegendaryLynx.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Builds · build #1415",
    "source": {
      "name": "Delta Force Builds",
      "url": "https://deltaforcebuilds.com/build/1415"
    }
  },
  {
    "id": "df-operations-725-double-barrel-shotgun",
    "game": "delta-force-operations",
    "name": "725 Double-Barrel Shotgun",
    "className": "Shotgun",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Tools Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "17"
      },
      {
        "label": "Range",
        "value": "15 m"
      },
      {
        "label": "Control",
        "value": "25"
      },
      {
        "label": "Handling",
        "value": "50"
      },
      {
        "label": "Stability",
        "value": "48"
      },
      {
        "label": "Accuracy",
        "value": "47"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "725 Double-Barrel Shotgun Falcon Long Barrel"
      },
      {
        "slot": "Optic",
        "item": "Holographic Sight"
      },
      {
        "slot": "Handguard",
        "item": "725 Tactical Barrel Handguard"
      },
      {
        "slot": "Tactical Device",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Handguard Panel",
        "item": "Hornet Handguard Panel"
      },
      {
        "slot": "Foregrip",
        "item": "Competition Hand Stop"
      },
      {
        "slot": "Stock",
        "item": "725 Double-Barrel Shotgun Governor Short Stock"
      }
    ],
    "code": "725 Double-Barrel Shotgun-Operations-6JIRE6K073PI62OT9AFJ2",
    "why": [
      "Community Operations build from Delta Force Tools, build #823 (Close-Range, Beginner-Friendly), posted Mar 31, 2026; 159 copies at its source.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Tools · build #823",
    "source": {
      "name": "Delta Force Tools",
      "url": "https://deltaforcetools.gg/weapon-builds/823"
    }
  },
  {
    "id": "df-operations-93r",
    "game": "delta-force-operations",
    "name": "93R",
    "className": "Pistol",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Tools Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "22 m"
      },
      {
        "label": "Control",
        "value": "44"
      },
      {
        "label": "Handling",
        "value": "67"
      },
      {
        "label": "Stability",
        "value": "38"
      },
      {
        "label": "Accuracy",
        "value": "78"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "93R Long Range Ultra-Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Pistol Flash Hider"
      },
      {
        "slot": "Optic",
        "item": "XRO Quick Response Sight"
      },
      {
        "slot": "Magazine",
        "item": "93R 24-Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "M9 Bakelite Stable Rear Grip"
      }
    ],
    "code": "93R-Operations-6HS2UH40FSH6GRF76DG60",
    "why": [
      "Community Operations build from Delta Force Tools, build #618 (Beginner-Friendly, Best Value), posted Oct 16, 2025; 716 copies at its source.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Tools · build #618",
    "source": {
      "name": "Delta Force Tools",
      "url": "https://deltaforcetools.gg/weapon-builds/618"
    }
  },
  {
    "id": "df-operations-compound-bow",
    "game": "delta-force-operations",
    "name": "Compound Bow",
    "className": "Special Weapon",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "zilliongamer Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "90"
      },
      {
        "label": "Range",
        "value": "65 m"
      },
      {
        "label": "Control",
        "value": "32"
      },
      {
        "label": "Handling",
        "value": "66"
      },
      {
        "label": "Stability",
        "value": "55"
      },
      {
        "label": "Accuracy",
        "value": "57"
      }
    ],
    "build": [
      {
        "slot": "Stabilizer",
        "item": "Compound Bow Competition Balanced Stabilizer"
      },
      {
        "slot": "Grip Piece",
        "item": "Compound Bow Enhanced Grip Piece"
      },
      {
        "slot": "String",
        "item": "Compound Bow Enhanced String"
      }
    ],
    "code": "Compound Bow-Operations-6GRT4B805E7GMC01NIUGE",
    "why": [
      "Community Operations build from zilliongamer's Compound Bow guide, last updated Dec 25, 2026. It lists three attachments and a cost of 117,803 Tekniq alloy.",
      "Arenyze could not decode this code on Dec 25, 2026: it returned an unknown-or-invalid-code error for this code and for the Delta Force Tools Compound Bow code. The three attachments above are copied from the zilliongamer page, not from a decoded code.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "zilliongamer · Compound Bow Operations guide",
    "source": {
      "name": "zilliongamer",
      "url": "https://zilliongamer.com/delta-force/c/weapons/best-compound-bow-build-delta-force"
    }
  },
  {
    "id": "df-operations-desert-eagle",
    "game": "delta-force-operations",
    "name": "Desert Eagle",
    "className": "Pistol",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Tools Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "56"
      },
      {
        "label": "Range",
        "value": "15 m"
      },
      {
        "label": "Control",
        "value": "40"
      },
      {
        "label": "Handling",
        "value": "66"
      },
      {
        "label": "Stability",
        "value": "39"
      },
      {
        "label": "Accuracy",
        "value": "71"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Deagle Skeleton Competition Kit"
      },
      {
        "slot": "Muzzle",
        "item": "SMG Echo Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "Desert Eagle 13-Round Mag"
      }
    ],
    "code": "Desert Eagle-Operations-6JS2LTO073PLLBL5PBC5K",
    "why": [
      "Community Operations build from Delta Force Tools, build #946 (Close-Range, High Burst, Recommended Build), posted Apr 28, 2026; 1,267 copies at its source.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Tools · build #946",
    "source": {
      "name": "Delta Force Tools",
      "url": "https://deltaforcetools.gg/weapon-builds/946"
    }
  },
  {
    "id": "df-operations-fs-12",
    "game": "delta-force-operations",
    "name": "FS-12",
    "className": "Shotgun",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Tools Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "14"
      },
      {
        "label": "Range",
        "value": "12 m"
      },
      {
        "label": "Control",
        "value": "30"
      },
      {
        "label": "Handling",
        "value": "52"
      },
      {
        "label": "Stability",
        "value": "47"
      },
      {
        "label": "Accuracy",
        "value": "51"
      }
    ],
    "build": [
      {
        "slot": "Handguard",
        "item": "FS-12 Ergo Handguard"
      },
      {
        "slot": "Barrel",
        "item": "FS-12 Sword Tomb Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Shotgun Practical Choke"
      },
      {
        "slot": "Magazine",
        "item": "FS-12 Extended Drum Mag"
      },
      {
        "slot": "Stock",
        "item": "Shadow Rail Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "M7 Stable Rear Grip"
      }
    ],
    "code": "FS-12 Shotgun-Operations-6JIRDKG073PI62OT9AFJ2",
    "why": [
      "Community Operations build from Delta Force Tools, build #822 (Best Value, Close-Range), posted Mar 31, 2026; 595 copies at its source.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Tools · build #822",
    "source": {
      "name": "Delta Force Tools",
      "url": "https://deltaforcetools.gg/weapon-builds/822"
    }
  },
  {
    "id": "df-operations-g18",
    "game": "delta-force-operations",
    "name": "G18",
    "className": "Pistol",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Tools Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "23"
      },
      {
        "label": "Range",
        "value": "10 m"
      },
      {
        "label": "Control",
        "value": "30"
      },
      {
        "label": "Handling",
        "value": "62"
      },
      {
        "label": "Stability",
        "value": "43"
      },
      {
        "label": "Accuracy",
        "value": "67"
      }
    ],
    "build": [
      {
        "slot": "Magazine",
        "item": "G-Series Pistol 33-Round Mag"
      },
      {
        "slot": "Barrel",
        "item": "G18 Impact Long Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Practical Pistol Flash Hider"
      },
      {
        "slot": "Optic",
        "item": "OSIGHT Red Dot"
      },
      {
        "slot": "Rear Grip",
        "item": "XK Competition Rear Grip"
      }
    ],
    "code": "G18-Operations-6HS2SV80FSH6GRF76DG60",
    "why": [
      "Community Operations build from Delta Force Tools, build #616 (Beginner-Friendly, Best Value), posted Oct 16, 2025; 1,598 copies at its source.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Tools · build #616",
    "source": {
      "name": "Delta Force Tools",
      "url": "https://deltaforcetools.gg/weapon-builds/616"
    }
  },
  {
    "id": "df-operations-m1911",
    "game": "delta-force-operations",
    "name": "M1911",
    "className": "Pistol",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Tools Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "40"
      },
      {
        "label": "Range",
        "value": "15 m"
      },
      {
        "label": "Control",
        "value": "39"
      },
      {
        "label": "Handling",
        "value": "65"
      },
      {
        "label": "Stability",
        "value": "40"
      },
      {
        "label": "Accuracy",
        "value": "67"
      }
    ],
    "build": [
      {
        "slot": "Tactical Device",
        "item": "JAD Underbarrel Laser"
      },
      {
        "slot": "Barrel",
        "item": "M1911 Nighthawk Tactical Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Elite Pistol Muzzle Brake"
      },
      {
        "slot": "Optic",
        "item": "Panoramic Red Dot Sight"
      },
      {
        "slot": "Trigger",
        "item": "M1911 Nighthawk Tactical Trigger"
      },
      {
        "slot": "Hammer",
        "item": "M1911 Nighthawk Tactical Hammer"
      },
      {
        "slot": "Rear Grip",
        "item": "M1911 Nighthawk Tactical Rear Grip"
      },
      {
        "slot": "Magazine",
        "item": "M1911 11-Round Extended Mag"
      }
    ],
    "code": "M1911-Operations-6JS34N8073PLLBL5PBC5K",
    "why": [
      "Community Operations build from Delta Force Tools, build #953 (High Handling, Recommended Build, Close-Range), posted Apr 28, 2026; 244 copies at its source.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Tools · build #953",
    "source": {
      "name": "Delta Force Tools",
      "url": "https://deltaforcetools.gg/weapon-builds/953"
    }
  },
  {
    "id": "df-operations-qsz-92g",
    "game": "delta-force-operations",
    "name": "QSZ-92G",
    "className": "Pistol",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Tools Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Range",
        "value": "27 m"
      },
      {
        "label": "Control",
        "value": "55"
      },
      {
        "label": "Handling",
        "value": "64"
      },
      {
        "label": "Stability",
        "value": "41"
      },
      {
        "label": "Accuracy",
        "value": "77"
      }
    ],
    "build": [
      {
        "slot": "Tactical Device",
        "item": "JAD Underbarrel Laser"
      },
      {
        "slot": "Barrel",
        "item": "QSZ-92G Rattlesnake Tactical Barrel"
      },
      {
        "slot": "Muzzle",
        "item": "Elite Pistol Muzzle Brake"
      },
      {
        "slot": "Optic",
        "item": "XRO Quick Response Sight"
      }
    ],
    "code": "QSZ-92G-Operations-6JS2N2G073PLLBL5PBC5K",
    "why": [
      "Community Operations build from Delta Force Tools, build #947 (High Handling, Recommended Build), posted Apr 28, 2026; 281 copies at its source.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Tools · build #947",
    "source": {
      "name": "Delta Force Tools",
      "url": "https://deltaforcetools.gg/weapon-builds/947"
    }
  },
  {
    "id": "df-operations-sv-98",
    "game": "delta-force-operations",
    "name": "SV-98",
    "className": "Sniper Rifle",
    "rankLabel": "Community build",
    "roleLabel": "Community Operations build",
    "tier": "U",
    "tierLabel": "Delta Force Tools Operations build",
    "stats": [
      {
        "label": "Damage",
        "value": "60"
      },
      {
        "label": "Range",
        "value": "150 m"
      },
      {
        "label": "Control",
        "value": "55"
      },
      {
        "label": "Handling",
        "value": "49"
      },
      {
        "label": "Stability",
        "value": "74"
      },
      {
        "label": "Accuracy",
        "value": "26"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "3/7 Adjustable Scope"
      },
      {
        "slot": "Handguard Panel",
        "item": "KC Hound Handguard Panel"
      },
      {
        "slot": "Barrel",
        "item": "SV-98 Sublime Ultra-Long Barrel"
      },
      {
        "slot": "Tactical Device",
        "item": "DBAL-X2 Purple Laser-Light Combo"
      }
    ],
    "code": "SV-98 Sniper Rifle-Operations-6JJSLAG073PI62OT9AFJ2",
    "why": [
      "Community Operations build from Delta Force Tools, build #848 (Long-Range, Recommended Build), posted Apr 3, 2026; 519 copies at its source.",
      "Arenyze decoded the share code into the attachment list above on Dec 25, 2026; slots left at default are not listed.",
      "This is a community build, not a TopBuilds Operations pick, so test it before spending high-tier gear."
    ],
    "howTo": "In Operations, upgrade your ammo's penetration before spending on attachments. Open the weapon in the armory, choose Operations and import the code; check the attachments after importing, because codes can stop working after balance patches. This is a community build.",
    "pairLabel": "Community source",
    "pair": "Delta Force Tools · build #848",
    "source": {
      "name": "Delta Force Tools",
      "url": "https://deltaforcetools.gg/weapon-builds/848"
    }
  }
];

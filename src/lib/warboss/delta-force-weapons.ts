import type { Weapon } from "./types";

// TopBuilds Delta Force weapon builds, Season 12 Aurora, read Dec 25, 2026.
// One build per weapon and mode where TopBuilds publishes one. Tier grades are
// TopBuilds' own Warfare and Operations tier lists; U means TopBuilds does not
// rank the weapon in that mode. Base stats are TopBuilds' values from the
// Official Delta Force wiki (compared Dec 15, 2026). All builds include a share code.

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
  }
];

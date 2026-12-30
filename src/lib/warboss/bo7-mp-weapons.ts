import type { GameId, Weapon } from "./types";

const GAME_ID: GameId = "bo7-mp";

type RawWeapon = Omit<Weapon, "game">;

const RAW: RawWeapon[] = [
  {
    "id": "bo7-mp-swordfish-a1",
    "name": "Swordfish A1",
    "className": "Marksman Rifle",
    "rankLabel": "#1 overall",
    "roleLabel": "Versatile",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK",
        "value": "224 ms"
      },
      {
        "label": "ADS",
        "value": "293 ms"
      },
      {
        "label": "Range",
        "value": "35 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "13\" EAM Volare Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Fixus Underbarrel"
      },
      {
        "slot": "Rear Grip",
        "item": "Hawker VIC-R Grip"
      },
      {
        "slot": "Stock",
        "item": "Q-Stubb Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "MFS Penta Burst Mod"
      }
    ],
    "code": "M05-66JDL-DBUQ7-1",
    "why": [
      "CODMETAHUB lists it at #1 overall in Meta on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/swordfish-a1"
    }
  },
  {
    "id": "bo7-mp-kogot-7",
    "name": "Kogot-7",
    "className": "SMG",
    "rankLabel": "#2 overall",
    "roleLabel": "Versatile",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK",
        "value": "252 ms"
      },
      {
        "label": "ADS",
        "value": "172 ms"
      },
      {
        "label": "Range",
        "value": "37 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "13.5\" Canis-05 Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Fortune Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Remedy Light Grip"
      },
      {
        "slot": "Stock",
        "item": "EMT3 Radix Stock"
      },
      {
        "slot": "Laser",
        "item": "3mW Motion Strike Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "9x21mm Overpressured"
      }
    ],
    "code": "S10-2JD6S-1345F-I711",
    "why": [
      "CODMETAHUB lists it at #2 overall in Meta on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/kogot-7"
    }
  },
  {
    "id": "bo7-mp-fg42",
    "name": "FG42",
    "className": "Assault Rifle",
    "rankLabel": "#3 overall",
    "roleLabel": "Versatile",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK",
        "value": "193 ms"
      },
      {
        "label": "ADS",
        "value": "306 ms"
      },
      {
        "label": "Range",
        "value": "60 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "VAS 8mm Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "18\" Elapse Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Retainer Handguard"
      },
      {
        "slot": "Magazine",
        "item": "Overbook Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Tress Grip"
      },
      {
        "slot": "Stock",
        "item": "MFS Ambilateral Stock"
      },
      {
        "slot": "Laser",
        "item": "3mW Motion Strike Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "A16-3SYZL-Y7L51",
    "why": [
      "CODMETAHUB lists it at #3 overall in Meta on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/fg42"
    }
  },
  {
    "id": "bo7-mp-hawker-hx",
    "name": "Hawker HX",
    "className": "Sniper Rifle",
    "rankLabel": "#4 overall",
    "roleLabel": "Sniper",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "ADS",
        "value": "430 ms"
      },
      {
        "label": "Range",
        "value": "39 m"
      },
      {
        "label": "Velocity",
        "value": "663 m/s"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "SWF Tishina-11"
      },
      {
        "slot": "Magazine",
        "item": "Amrita Fast Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Auroral Light Grip"
      },
      {
        "slot": "Stock",
        "item": "Hawker Steadfast Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Light Bolt"
      },
      {
        "slot": "Barrel",
        "item": "MFS 25\" Voltve Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "KnitTline Focus Grip"
      }
    ],
    "code": "R05-6DALP-7BL11",
    "why": [
      "CODMETAHUB lists it at #4 overall in Meta on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/hawker-hx"
    }
  },
  {
    "id": "bo7-mp-mammoth",
    "name": "Mammoth",
    "className": "LMG",
    "rankLabel": "#5 overall",
    "roleLabel": "Versatile",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK",
        "value": "160 ms"
      },
      {
        "label": "ADS",
        "value": "409 ms"
      },
      {
        "label": "Range",
        "value": "41 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "HDR-762 Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14\" MFS Cascade Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Formative Belt Fed"
      },
      {
        "slot": "Rear Grip",
        "item": "Alliance Grip"
      },
      {
        "slot": "Stock",
        "item": "Delight Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      }
    ],
    "code": "L10-698V9-89FD1-1",
    "why": [
      "CODMETAHUB lists it at #5 overall in Meta on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/mammoth"
    }
  },
  {
    "id": "bo7-mp-vx-compact",
    "name": "VX Compact",
    "className": "Assault Rifle",
    "rankLabel": "#7 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "290 ms"
      },
      {
        "label": "ADS",
        "value": "200 ms"
      },
      {
        "label": "Range",
        "value": "53 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "15\" Bowen Elara Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "EAM Lightpath Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "MFS Impetus Fast Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Dobbins Grip"
      },
      {
        "slot": "Stock",
        "item": "Fulmen Aim Stock"
      },
      {
        "slot": "Laser",
        "item": "EMT3 Agile Laser"
      }
    ],
    "code": "A14-34I3A-5UMW1-11",
    "why": [
      "CODMETAHUB lists it at #7 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/vx-compact"
    }
  },
  {
    "id": "bo7-mp-peacekeeper-mk1",
    "name": "Peacekeeper Mk1",
    "className": "Assault Rifle",
    "rankLabel": "#9 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "280 ms"
      },
      {
        "label": "ADS",
        "value": "198 ms"
      },
      {
        "label": "Range",
        "value": "40 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "23.5\" Longbow Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Vulcan Reach Extension"
      },
      {
        "slot": "Rear Grip",
        "item": "DiveEdge-7 Grip"
      },
      {
        "slot": "Stock",
        "item": "Vagrant-93 Stock"
      },
      {
        "slot": "Laser",
        "item": "EMT3 Agile Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "A06-94III-32751",
    "why": [
      "CODMETAHUB lists it at #9 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/peacekeeper-mk1"
    }
  },
  {
    "id": "bo7-mp-tr51-para",
    "name": "TR51 Para",
    "className": "Assault Rifle",
    "rankLabel": "#10 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "204 ms"
      },
      {
        "label": "ADS",
        "value": "225 ms"
      },
      {
        "label": "Range",
        "value": "54 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Greaves Ti-762"
      },
      {
        "slot": "Barrel",
        "item": "20\" Sufferance Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Veruca Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Argos Precision Grip"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Laser",
        "item": "3mW Motion Strike Laser"
      }
    ],
    "code": "A17-B9AI3-EBSD1-1",
    "why": [
      "CODMETAHUB lists it at #10 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/tr51-para"
    }
  },
  {
    "id": "bo7-mp-ds20-mirage",
    "name": "DS20 Mirage",
    "className": "Assault Rifle",
    "rankLabel": "#12 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "288 ms"
      },
      {
        "label": "ADS",
        "value": "235 ms"
      },
      {
        "label": "Range",
        "value": "60 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "VAS 5.56 Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "20\" Rupture Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Ironhold Angled Grip"
      },
      {
        "slot": "Magazine",
        "item": "Andean Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Viceroy Grip"
      },
      {
        "slot": "Stock",
        "item": "Redwell Carrion Stock"
      },
      {
        "slot": "Laser",
        "item": "3mW Motion Strike Laser"
      }
    ],
    "code": "A05-B4145-GSL11-1",
    "why": [
      "CODMETAHUB lists it at #12 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/ds20-mirage"
    }
  },
  {
    "id": "bo7-mp-voyak-kt-3",
    "name": "Voyak KT-3",
    "className": "Assault Rifle",
    "rankLabel": "#13 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "276 ms"
      },
      {
        "label": "ADS",
        "value": "200 ms"
      },
      {
        "label": "Range",
        "value": "37 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "20\" Danko Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Force Stabilizer Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Lineguard Casket Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Pleated Grip"
      },
      {
        "slot": "Stock",
        "item": "Bowen Tread Pad"
      },
      {
        "slot": "Laser",
        "item": "3mW Motion Strike Laser"
      }
    ],
    "code": "A09-34QX7-6HVF9-11",
    "why": [
      "CODMETAHUB lists it at #13 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/voyak-kt-3"
    }
  },
  {
    "id": "bo7-mp-egrt-17",
    "name": "EGRT-17",
    "className": "Assault Rifle",
    "rankLabel": "#16 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "296 ms"
      },
      {
        "label": "ADS",
        "value": "171 ms"
      },
      {
        "label": "Range",
        "value": "31 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14.6\" LTI Verdin Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "EAM Acute Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "LTI Diode Grip"
      },
      {
        "slot": "Stock",
        "item": "EAM Tatter Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Springs"
      }
    ],
    "code": "A07-6GF78-CEJ31",
    "why": [
      "CODMETAHUB lists it at #16 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/egrt-17"
    }
  },
  {
    "id": "bo7-mp-x9-maverick",
    "name": "X9 Maverick",
    "className": "Assault Rifle",
    "rankLabel": "#26 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "259 ms"
      },
      {
        "label": "ADS",
        "value": "229 ms"
      },
      {
        "label": "Range",
        "value": "55 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Defense-H Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "19.5\" Shroud Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Daedalus Grip"
      },
      {
        "slot": "Stock",
        "item": "Strider Overstep Stock"
      },
      {
        "slot": "Laser",
        "item": "3mW Motion Strike Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "A04-34QVS-NN7BU-51",
    "why": [
      "CODMETAHUB lists it at #26 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/x9-maverick"
    }
  },
  {
    "id": "bo7-mp-m15-mod-0",
    "name": "M15 Mod 0",
    "className": "Assault Rifle",
    "rankLabel": "#27 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "312 ms"
      },
      {
        "label": "ADS",
        "value": "207 ms"
      },
      {
        "label": "Range",
        "value": "37 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Titan-R 5.56 Compensator"
      },
      {
        "slot": "Barrel",
        "item": "15\" Mirage Light Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Mayday Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Hexcut Grip"
      },
      {
        "slot": "Stock",
        "item": "Wander-3V Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "MFS 5.56 NATO FMJ"
      }
    ],
    "code": "A01-21X3B-LWIMP-I311",
    "why": [
      "CODMETAHUB lists it at #27 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/m15-mod-0"
    }
  },
  {
    "id": "bo7-mp-maddox-rfb",
    "name": "Maddox RFB",
    "className": "Assault Rifle",
    "rankLabel": "#31 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "249 ms"
      },
      {
        "label": "ADS",
        "value": "234 ms"
      },
      {
        "label": "Range",
        "value": "52 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "VAS 5.56 Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "24\" Assemblage Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "H-Lock Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Hallux Mix Grip"
      },
      {
        "slot": "Stock",
        "item": "Rout Stride Stock"
      },
      {
        "slot": "Laser",
        "item": "3mW Motion Strike Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "A11-B93JR-F8DU3-1",
    "why": [
      "CODMETAHUB lists it at #31 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/maddox-rfb"
    }
  },
  {
    "id": "bo7-mp-mxr-17",
    "name": "MXR-17",
    "className": "Assault Rifle",
    "rankLabel": "#32 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "240 ms"
      },
      {
        "label": "ADS",
        "value": "193 ms"
      },
      {
        "label": "Range",
        "value": "33 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "15\" Wraith Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Rhodes Drum Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Aria Assail Grip"
      },
      {
        "slot": "Stock",
        "item": "Gait-Lux Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      }
    ],
    "code": "A03-377S9-RBNYY-11",
    "why": [
      "CODMETAHUB lists it at #32 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/mxr-17"
    }
  },
  {
    "id": "bo7-mp-mk35-isr",
    "name": "MK35 ISR",
    "className": "Assault Rifle",
    "rankLabel": "#39 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "320 ms"
      },
      {
        "label": "ADS",
        "value": "213 ms"
      },
      {
        "label": "Range",
        "value": "39 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Barrel",
        "item": "19\" MFS Nightfall Suppressed Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Strider Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Gen-X04 Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Verdugo Brigand Grip"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Springs"
      },
      {
        "slot": "Stock",
        "item": "Bowen ST-Move Stock ADS"
      }
    ],
    "code": "A12-B19Y8-LK3Q5-1",
    "why": [
      "CODMETAHUB lists it at #39 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/mk35-isr"
    }
  },
  {
    "id": "bo7-mp-ak-27",
    "name": "AK-27",
    "className": "Assault Rifle",
    "rankLabel": "#40 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "264 ms"
      },
      {
        "label": "ADS",
        "value": "226 ms"
      },
      {
        "label": "Range",
        "value": "45 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "18.2\" Vostok Extended Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Epitaph Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Garin Advanced Grip"
      },
      {
        "slot": "Laser",
        "item": "3mW Motion Strike Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "A02-34NFB-3FXV3-51",
    "why": [
      "CODMETAHUB lists it at #40 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/ak-27"
    }
  },
  {
    "id": "bo7-mp-an-94",
    "name": "AN-94",
    "className": "Assault Rifle",
    "rankLabel": "#41 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "282 ms"
      },
      {
        "label": "ADS",
        "value": "231 ms"
      },
      {
        "label": "Range",
        "value": "56 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "18.5\" Aphelion Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Valens Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Bowen Umbral Grip"
      },
      {
        "slot": "Stock",
        "item": "Redwell Austral Stock"
      },
      {
        "slot": "Laser",
        "item": "3mW Motion Strike Laser"
      }
    ],
    "code": "A13-34QUE-HTA4F-11",
    "why": [
      "CODMETAHUB lists it at #41 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/an-94"
    }
  },
  {
    "id": "bo7-mp-sturmwolf-45",
    "name": "Sturmwolf 45",
    "className": "SMG",
    "rankLabel": "#6 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "300 ms"
      },
      {
        "label": "ADS",
        "value": "176 ms"
      },
      {
        "label": "Range",
        "value": "31 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14.8\" Perigee Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Lateral Precision Grip"
      },
      {
        "slot": "Magazine",
        "item": "MFS Tigris .40 Cal Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Selene Rover Grip"
      },
      {
        "slot": "Stock",
        "item": "Mink Stability Stock"
      },
      {
        "slot": "Laser",
        "item": "EMT3 Agile Laser"
      }
    ],
    "code": "S07-2WCMF-EPH7L-11",
    "why": [
      "CODMETAHUB lists it at #6 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/sturmwolf-45"
    }
  },
  {
    "id": "bo7-mp-vmp",
    "name": "VMP",
    "className": "SMG",
    "rankLabel": "#8 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "264 ms"
      },
      {
        "label": "ADS",
        "value": "185 ms"
      },
      {
        "label": "Range",
        "value": "32 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14.6\" Nocturnal-VI Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "MFS Tactical Command Grip"
      },
      {
        "slot": "Stock",
        "item": "Greaves Valour Pad"
      }
    ],
    "code": "S14-5FZAG-R311",
    "why": [
      "CODMETAHUB lists it at #8 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/vmp"
    }
  },
  {
    "id": "bo7-mp-ryden-45k",
    "name": "Ryden 45K",
    "className": "SMG",
    "rankLabel": "#11 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "264 ms"
      },
      {
        "label": "ADS",
        "value": "162 ms"
      },
      {
        "label": "Range",
        "value": "35 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "12\" Vienna Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Lateral Precision Grip"
      },
      {
        "slot": "Magazine",
        "item": "Torch Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Eruption Grip"
      },
      {
        "slot": "Stock",
        "item": "VAS Interlock Stock"
      },
      {
        "slot": "Laser",
        "item": "EMT3 Agile Laser"
      }
    ],
    "code": "S01-B3YPY-LQ6W1-1",
    "why": [
      "CODMETAHUB lists it at #11 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/ryden-45k"
    }
  },
  {
    "id": "bo7-mp-rk-9",
    "name": "RK-9",
    "className": "SMG",
    "rankLabel": "#18 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "118 ms"
      },
      {
        "label": "ADS",
        "value": "158 ms"
      },
      {
        "label": "Range",
        "value": "30 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Bowen .45 Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "RK-9 Calibrated Strike System"
      },
      {
        "slot": "Underbarrel",
        "item": "MFS Ironlung Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Alliance Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Raft Ready Grip"
      },
      {
        "slot": "Stock",
        "item": "Lontra Step Stock"
      },
      {
        "slot": "Laser",
        "item": "EMT3 Agile Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Enhanced Cycle System"
      }
    ],
    "code": "S02-8WK4E-ENY31",
    "why": [
      "CODMETAHUB lists it at #18 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/rk-9"
    }
  },
  {
    "id": "bo7-mp-vst",
    "name": "VST",
    "className": "SMG",
    "rankLabel": "#20 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "296 ms"
      },
      {
        "label": "ADS",
        "value": "181 ms"
      },
      {
        "label": "Range",
        "value": "32 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14\" LTI Expedition Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "LTI Coalesce Grip"
      },
      {
        "slot": "Fire Mods",
        "item": "MFS 5.56M Defense Conversion"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #20 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/vst"
    }
  },
  {
    "id": "bo7-mp-dravec-45",
    "name": "Dravec 45",
    "className": "SMG",
    "rankLabel": "#22 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "354 ms"
      },
      {
        "label": "ADS",
        "value": "175 ms"
      },
      {
        "label": "Range",
        "value": "36 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "19\" EAM Horizon Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Dravec 45 Aftermath Vertical Magazine"
      },
      {
        "slot": "Rear Grip",
        "item": "Herald-Z1 Grip"
      },
      {
        "slot": "Stock",
        "item": "Serval Q-Step Stock"
      },
      {
        "slot": "Laser",
        "item": "MFS Agile Laser Pro"
      },
      {
        "slot": "Fire Mods",
        "item": "Accelerated Recoil System"
      }
    ],
    "code": "S04-2WCL2-5PR2B-51",
    "why": [
      "CODMETAHUB lists it at #22 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/dravec-45"
    }
  },
  {
    "id": "bo7-mp-carbon-57",
    "name": "Carbon 57",
    "className": "SMG",
    "rankLabel": "#24 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "288 ms"
      },
      {
        "label": "ADS",
        "value": "216 ms"
      },
      {
        "label": "Range",
        "value": "40 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14\" Rockleigh Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Carbon 57 Fabricator Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Bombus Quick Grip"
      },
      {
        "slot": "Stock",
        "item": "Hammer Platoon Pad"
      },
      {
        "slot": "Laser",
        "item": "EMT3 Agile Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "5.7x28mm Overpressured"
      }
    ],
    "code": "S05-2JD6X-8ZYCJ-5Y11",
    "why": [
      "CODMETAHUB lists it at #24 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/carbon-57"
    }
  },
  {
    "id": "bo7-mp-razor-9mm",
    "name": "Razor 9mm",
    "className": "SMG",
    "rankLabel": "#28 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "240 ms"
      },
      {
        "label": "ADS",
        "value": "201 ms"
      },
      {
        "label": "Range",
        "value": "26 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "12\" MFS Sidewinder Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Strikeface Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Microdot Recovery Grip"
      },
      {
        "slot": "Stock",
        "item": "RWL Stability Pad"
      },
      {
        "slot": "Laser",
        "item": "EMT3 Agile Laser"
      }
    ],
    "code": "S03-2WA8B-UM1Y9-11",
    "why": [
      "CODMETAHUB lists it at #28 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/razor-9mm"
    }
  },
  {
    "id": "bo7-mp-gremlin",
    "name": "Gremlin",
    "className": "SMG",
    "rankLabel": "#29 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "224 ms"
      },
      {
        "label": "ADS",
        "value": "210 ms"
      },
      {
        "label": "Range",
        "value": "28 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "9\" MFS Cestus Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Procural Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Medallion Grip"
      },
      {
        "slot": "Stock",
        "item": "Rhapsody Stock"
      },
      {
        "slot": "Laser",
        "item": "Convergence Box Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "S16-3MC1S-7H931",
    "why": [
      "CODMETAHUB lists it at #29 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 7 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/gremlin"
    }
  },
  {
    "id": "bo7-mp-cbrs-3",
    "name": "CBRS-3",
    "className": "SMG",
    "rankLabel": "#33 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "260 ms"
      },
      {
        "label": "ADS",
        "value": "174 ms"
      },
      {
        "label": "Range",
        "value": "30 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "15\" Redwell Parlay Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Sapper Guard Handstop"
      },
      {
        "slot": "Rear Grip",
        "item": "Ante Grip"
      },
      {
        "slot": "Stock",
        "item": "Slipway Stock"
      },
      {
        "slot": "Laser",
        "item": "EMT3 Agile Laser"
      },
      {
        "slot": "Magazine",
        "item": "MFS Carrousel Fast Mag"
      }
    ],
    "code": "S15-AXQUX-5HR71-1",
    "why": [
      "CODMETAHUB lists it at #33 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/cbrs-3"
    }
  },
  {
    "id": "bo7-mp-mpc-25",
    "name": "MPC-25",
    "className": "SMG",
    "rankLabel": "#35 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "255 ms"
      },
      {
        "label": "ADS",
        "value": "180 ms"
      },
      {
        "label": "Range",
        "value": "34 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14.5\" VAS Ashe Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Sustain-25 Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Magnate Grip"
      },
      {
        "slot": "Stock",
        "item": "Medusa Stock"
      },
      {
        "slot": "Laser",
        "item": "EMT3 Agile Laser"
      }
    ],
    "code": "S06-2WA9W-1HJD9-11",
    "why": [
      "CODMETAHUB lists it at #35 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/mpc-25"
    }
  },
  {
    "id": "bo7-mp-rev-46",
    "name": "REV-46",
    "className": "SMG",
    "rankLabel": "#38 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "270 ms"
      },
      {
        "label": "ADS",
        "value": "190 ms"
      },
      {
        "label": "Range",
        "value": "33 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14.9\" Caudal Target Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Cawdor Extended Mag"
      },
      {
        "slot": "Stock",
        "item": "MFS Reforge Flip Stock"
      },
      {
        "slot": "Laser",
        "item": "EMT3 Agile Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      }
    ],
    "code": "S09-LFU14-7ZE1L-31",
    "why": [
      "CODMETAHUB lists it at #38 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/rev-46"
    }
  },
  {
    "id": "bo7-mp-mk-78",
    "name": "MK.78",
    "className": "LMG",
    "rankLabel": "#17 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "375 ms"
      },
      {
        "label": "ADS",
        "value": "361 ms"
      },
      {
        "label": "Range",
        "value": "34 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "15\" Skylance Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Trailblaze Grip"
      },
      {
        "slot": "Stock",
        "item": "Bowen Light Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Accelerated Recoil System"
      }
    ],
    "code": "L01-693E4-4HN55-1",
    "why": [
      "CODMETAHUB lists it at #17 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/mk-78"
    }
  },
  {
    "id": "bo7-mp-sokol-545",
    "name": "Sokol 545",
    "className": "LMG",
    "rankLabel": "#25 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "206 ms"
      },
      {
        "label": "ADS",
        "value": "317 ms"
      },
      {
        "label": "Range",
        "value": "31 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "15.6\" Stolos Short Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Strider Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Samarskiy Overdrive Belt"
      },
      {
        "slot": "Rear Grip",
        "item": "Pythian-VI Grip"
      },
      {
        "slot": "Stock",
        "item": "Echidna Aim Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      }
    ],
    "code": "L04-63UJ7-CQE71-1",
    "why": [
      "CODMETAHUB lists it at #25 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/sokol-545"
    }
  },
  {
    "id": "bo7-mp-xm325",
    "name": "XM325",
    "className": "LMG",
    "rankLabel": "#34 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "240 ms"
      },
      {
        "label": "ADS",
        "value": "272 ms"
      },
      {
        "label": "Range",
        "value": "38 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Greaves A-762"
      },
      {
        "slot": "Barrel",
        "item": "18\" RistRauch S-100 Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Elysian Quick Grip"
      },
      {
        "slot": "Stock",
        "item": "RX-7 Shock Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Accelerated Recoil System"
      }
    ],
    "code": "L02-698Y2-XXR35-1",
    "why": [
      "CODMETAHUB lists it at #34 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/xm325"
    }
  },
  {
    "id": "bo7-mp-m8a1",
    "name": "M8A1",
    "className": "Marksman Rifle",
    "rankLabel": "#14 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "305 ms"
      },
      {
        "label": "ADS",
        "value": "271 ms"
      },
      {
        "label": "Range",
        "value": "39 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "15\" Ascend-KS Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Sentinel Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "K&S Raze Grip"
      },
      {
        "slot": "Stock",
        "item": "K&S Impact Stock"
      },
      {
        "slot": "Laser",
        "item": "3mW Motion Strike Laser"
      }
    ],
    "code": "M01-2TTHC-4CQIF-11",
    "why": [
      "CODMETAHUB lists it at #14 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/m8a1"
    }
  },
  {
    "id": "bo7-mp-m34-novaline",
    "name": "M34 Novaline",
    "className": "Marksman Rifle",
    "rankLabel": "#19 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "241 ms"
      },
      {
        "label": "ADS",
        "value": "282 ms"
      },
      {
        "label": "Range",
        "value": "34 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14.2\" Severus Light Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Stock",
        "item": "M34 Novaline Garand Conversion"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      }
    ],
    "code": "M03-BQ8KS-TM311",
    "why": [
      "CODMETAHUB lists it at #19 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/m34-novaline"
    }
  },
  {
    "id": "bo7-mp-warden-308",
    "name": "Warden 308",
    "className": "Marksman Rifle",
    "rankLabel": "#21 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "195 ms"
      },
      {
        "label": "ADS",
        "value": "266 ms"
      },
      {
        "label": "Range",
        "value": "46 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Greaves AccuSpot 3x"
      },
      {
        "slot": "Muzzle",
        "item": "LTI-LM Brake"
      },
      {
        "slot": "Barrel",
        "item": "16.2\" Artemis-01 Barrel"
      },
      {
        "slot": "Rear Grip",
        "item": "LTI Tyrannis Grip"
      },
      {
        "slot": "Stock",
        "item": "FTAC Hybrid Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      },
      {
        "slot": "Comb",
        "item": "Static-907x Riser"
      }
    ],
    "code": "M02-QY24C-FRBQ3-1",
    "why": [
      "CODMETAHUB lists it at #21 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/warden-308"
    }
  },
  {
    "id": "bo7-mp-krs-7-62",
    "name": "KRS-7.62",
    "className": "Marksman Rifle",
    "rankLabel": "#36 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "165 ms"
      },
      {
        "label": "ADS",
        "value": "255 ms"
      },
      {
        "label": "Range",
        "value": "39 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "15\" MFS Incursion Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Verity Quick Mag"
      },
      {
        "slot": "Stock",
        "item": "Iris Stable Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Comb",
        "item": "VAS Mettle Riser"
      }
    ],
    "code": "M07-2TW4D-RJENH-11",
    "why": [
      "CODMETAHUB lists it at #36 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/krs-7-62"
    }
  },
  {
    "id": "bo7-mp-vs-recon",
    "name": "VS Recon",
    "className": "Sniper Rifle",
    "rankLabel": "#15 overall",
    "roleLabel": "Sniper",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "ADS",
        "value": "456 ms"
      },
      {
        "label": "Range",
        "value": "45 m"
      },
      {
        "label": "Velocity",
        "value": "757 m/s"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Greaves A-762"
      },
      {
        "slot": "Barrel",
        "item": "17\" RistRauch Nimbus Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "MFS R-Stop Handguard"
      },
      {
        "slot": "Magazine",
        "item": "DashLine Speed Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "R-1 Shelf Grip"
      },
      {
        "slot": "Stock",
        "item": "Stabil Heavy Pad"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Light Bolt"
      }
    ],
    "code": "R01-BMLU1-PQD11",
    "why": [
      "CODMETAHUB lists it at #15 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/vs-recon"
    }
  },
  {
    "id": "bo7-mp-shadow-sk",
    "name": "Shadow SK",
    "className": "Sniper Rifle",
    "rankLabel": "#23 overall",
    "roleLabel": "Sniper",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "ADS",
        "value": "471 ms"
      },
      {
        "label": "Range",
        "value": "44 m"
      },
      {
        "label": "Velocity",
        "value": "870 m/s"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "SWF Tishina-11"
      },
      {
        "slot": "Barrel",
        "item": "17\" Thrust Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Rapid Gulf Fast Mag II"
      },
      {
        "slot": "Rear Grip",
        "item": "E-3 Billet Skeleton Grip"
      },
      {
        "slot": "Stock",
        "item": "Friction Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "LW Trigger"
      },
      {
        "slot": "Comb",
        "item": "E-Firm Riser"
      }
    ],
    "code": "R02-BK19G-H1Y11",
    "why": [
      "CODMETAHUB lists it at #23 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/shadow-sk"
    }
  },
  {
    "id": "bo7-mp-strider-300",
    "name": "Strider 300",
    "className": "Sniper Rifle",
    "rankLabel": "#30 overall",
    "roleLabel": "Sniper",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "ADS",
        "value": "446 ms"
      },
      {
        "label": "Range",
        "value": "39 m"
      },
      {
        "label": "Velocity",
        "value": "663 m/s"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Greaves A-762"
      },
      {
        "slot": "Barrel",
        "item": "19\" Trigon Heavy Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Cornerstone-642 Guard"
      },
      {
        "slot": "Magazine",
        "item": "Carnation Fast Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Hatch Quick Grip"
      },
      {
        "slot": "Stock",
        "item": "Bowen Industrial Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Quick Bolt"
      }
    ],
    "code": "R07-BL8GW-9HQ11",
    "why": [
      "CODMETAHUB lists it at #30 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/strider-300"
    }
  },
  {
    "id": "bo7-mp-xr-3-ion",
    "name": "XR-3 Ion",
    "className": "Sniper Rifle",
    "rankLabel": "#46 overall",
    "roleLabel": "Sniper",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "ADS",
        "value": "493 ms"
      },
      {
        "label": "Range",
        "value": "51 m"
      },
      {
        "label": "Velocity",
        "value": "626 m/s"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "EAM Dyad xL"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "15\" Fringe Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Zero-S Handguard"
      },
      {
        "slot": "Rear Grip",
        "item": "L.T. Sling Grip"
      },
      {
        "slot": "Stock",
        "item": "Lethal Absorb Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Quick Charge"
      }
    ],
    "code": "R03-2GKFF-BKQU9-51",
    "why": [
      "CODMETAHUB lists it at #46 overall in D tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/xr-3-ion"
    }
  },
  {
    "id": "bo7-mp-akita",
    "name": "Akita",
    "className": "Shotgun",
    "rankLabel": "#37 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "205 ms"
      },
      {
        "label": "ADS",
        "value": "198 ms"
      },
      {
        "label": "Range",
        "value": "16 m"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Akita Full Bore-12"
      },
      {
        "slot": "Barrel",
        "item": "14\" Retriever Hunt Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Strider Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Shell Carrier Extended I"
      },
      {
        "slot": "Rear Grip",
        "item": "S-47 Response Grip"
      },
      {
        "slot": "Stock",
        "item": "MFS GD-7 Shock Stock"
      },
      {
        "slot": "Laser",
        "item": "VAS Precision Shift Laser"
      }
    ],
    "code": "C03-B94V6-51MF1-1",
    "why": [
      "CODMETAHUB lists it at #37 overall in A tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/akita"
    }
  },
  {
    "id": "bo7-mp-echo-12",
    "name": "Echo 12",
    "className": "Shotgun",
    "rankLabel": "#42 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "ADS",
        "value": "298 ms"
      },
      {
        "label": "Range",
        "value": "14 m"
      },
      {
        "label": "Velocity",
        "value": "288 m/s"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Echo Modified Choke"
      },
      {
        "slot": "Barrel",
        "item": "18\" MFS Greyhound Barrel"
      },
      {
        "slot": "Rear Grip",
        "item": "Axel Control Grip"
      },
      {
        "slot": "Stock",
        "item": "Extraction Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      }
    ],
    "code": "C02-B6FAL-EIX73-1",
    "why": [
      "CODMETAHUB lists it at #42 overall in D tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 7 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/echo-12"
    }
  },
  {
    "id": "bo7-mp-sg-12",
    "name": "SG-12",
    "className": "Shotgun",
    "rankLabel": "#44 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "ADS",
        "value": "250 ms"
      },
      {
        "label": "Range",
        "value": "16 m"
      },
      {
        "label": "Velocity",
        "value": "320 m/s"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Akita Full Bore-12"
      },
      {
        "slot": "Barrel",
        "item": "20\" Hawker Reach Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Redwell Dash Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Bowen Bighorn Drum"
      },
      {
        "slot": "Rear Grip",
        "item": "Dropzone Grip"
      },
      {
        "slot": "Stock",
        "item": "Beadline Tactical Pad"
      },
      {
        "slot": "Laser",
        "item": "MFS Pulse Fire Taclight"
      },
      {
        "slot": "Fire Mods",
        "item": "12 Gauge Dragon's Breath"
      }
    ],
    "code": "C05-2JD75-XFGC9-L111",
    "why": [
      "CODMETAHUB lists it at #44 overall in D tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 8 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/sg-12"
    }
  },
  {
    "id": "bo7-mp-m10-breacher",
    "name": "M10 Breacher",
    "className": "Shotgun",
    "rankLabel": "#45 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "ADS",
        "value": "300 ms"
      },
      {
        "label": "Range",
        "value": "16 m"
      },
      {
        "label": "Velocity",
        "value": "336 m/s"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Agency Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "19.8\" Bull Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Redwell Dash Handstop"
      },
      {
        "slot": "Stock",
        "item": "M10 Breacher Argus Lever"
      },
      {
        "slot": "Laser",
        "item": "2mW Adaptive Tactical Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Pump Guide Rod"
      }
    ],
    "code": "C01-AXMQM-1EUL1-1",
    "why": [
      "CODMETAHUB lists it at #45 overall in D tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 7 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/m10-breacher"
    }
  },
  {
    "id": "bo7-mp-1911-pistol",
    "name": "1911 Pistol",
    "className": "Pistol",
    "rankLabel": "#43 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "3.7\" Vela Short Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Sirius Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "F4-Able Grip"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      }
    ],
    "code": "P07-G2LJY-Q31",
    "why": [
      "CODMETAHUB lists it at #43 overall in D tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/1911-pistol"
    }
  },
  {
    "id": "bo7-mp-coda-9",
    "name": "CODA 9",
    "className": "Pistol",
    "rankLabel": "#47 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "6.3\" Greaves Halberd Barrel"
      },
      {
        "slot": "Magazine",
        "item": "MFS DeltaCell Bulk Mag"
      },
      {
        "slot": "Laser",
        "item": "K-Flash Target Laser"
      }
    ],
    "code": "P03-NEGUR-PFZ71-1",
    "why": [
      "CODMETAHUB lists it at #47 overall in D tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/coda-9"
    }
  },
  {
    "id": "bo7-mp-j-ger-45",
    "name": "Jäger 45",
    "className": "Pistol",
    "rankLabel": "#48 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "Goliath-X Extended+"
      },
      {
        "slot": "Rear Grip",
        "item": "VX-Shift Grip"
      },
      {
        "slot": "Laser",
        "item": "Rapid Sight Motion Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Match Grade Trigger"
      }
    ],
    "code": "P01-BJUFP-GPW11",
    "why": [
      "CODMETAHUB lists it at #48 overall in D tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/j-ger-45"
    }
  },
  {
    "id": "bo7-mp-velox-5-7",
    "name": "Velox 5.7",
    "className": "Pistol",
    "rankLabel": "#49 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Velox 5.7 Carbine Chassis"
      },
      {
        "slot": "Magazine",
        "item": "Draco Reserve Extended II"
      },
      {
        "slot": "Rear Grip",
        "item": "Perennial Grip"
      }
    ],
    "code": "P02-N6M7U-7L4J1-1",
    "why": [
      "CODMETAHUB lists it at #49 overall in D tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/velox-5-7"
    }
  },
  {
    "id": "bo7-mp-siren",
    "name": "Siren",
    "className": "Special",
    "rankLabel": "#50 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "MFS Deflection Core"
      },
      {
        "slot": "Rear Grip",
        "item": "Soma-81 Grip"
      }
    ],
    "code": "U03-6WVU5-Y11",
    "why": [
      "CODMETAHUB lists it at #50 overall in D tier on the Black Ops 7 Multiplayer board.",
      "The recommended build uses 2 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use its tool for the job it is built for and keep a primary that covers your main range.",
    "pairLabel": "Pair with",
    "pair": "A primary that covers your main range.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/siren"
    }
  },
  {
    "id": "bo7-mp-nx-ravager",
    "name": "NX Ravager",
    "className": "Special",
    "rankLabel": "#46 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "TriBolt"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #46 overall in D tier on the Black Ops 7 Multiplayer board (Dec 29, 2026 sync).",
      "The recommended build uses 1 attachment. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its tool for the job it is built for and keep a primary that covers your main range.",
    "pairLabel": "Pair with",
    "pair": "A primary that covers your main range.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/nx-ravager"
    }
  },
  {
    "id": "bo7-mp-grimhawk",
    "name": "Grimhawk",
    "className": "Special",
    "rankLabel": "#47 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "P.T. Expanse Mag"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #47 overall in D tier on the Black Ops 7 Multiplayer board (Dec 29, 2026 sync).",
      "The recommended build uses 1 attachment. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its tool for the job it is built for and keep a primary that covers your main range.",
    "pairLabel": "Pair with",
    "pair": "A primary that covers your main range.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/grimhawk"
    }
  },
  {
    "id": "bo7-mp-roc-20mm",
    "name": "Roc 20mm",
    "className": "Special",
    "rankLabel": "#17 overall",
    "roleLabel": "Sniper",
    "tier": "C",
    "tierLabel": "C tier",
    "stats": [],
    "build": [
      {
        "slot": "Rear Grip",
        "item": "Vivax Quick Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #17 overall in C tier on the Black Ops 7 Multiplayer board (Dec 29, 2026 sync).",
      "The recommended build uses 1 attachment. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its tool for the job it is built for and keep a primary that covers your main range.",
    "pairLabel": "Pair with",
    "pair": "A primary that covers your main range.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/roc-20mm"
    }
  },
  {
    "id": "bo7-mp-gdl-havoc",
    "name": "GDL Havoc",
    "className": "Special",
    "rankLabel": "#50 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "MFS Airstrike Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Aberrant Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #50 overall in D tier on the Black Ops 7 Multiplayer board (Dec 29, 2026 sync).",
      "The recommended build uses 2 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its tool for the job it is built for and keep a primary that covers your main range.",
    "pairLabel": "Pair with",
    "pair": "A primary that covers your main range.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7/gdl-havoc"
    }
  }
];

export const BO7_MP_WEAPONS: Weapon[] = RAW.map((weapon) => ({
  ...weapon,
  game: GAME_ID,
}));

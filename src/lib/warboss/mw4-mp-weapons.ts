import type { GameId, Weapon } from "./types";

const GAME_ID: GameId = "mw4-mp";

type RawWeapon = Omit<Weapon, "game">;

const RAW: RawWeapon[] = [
  {
    "id": "mw4-mp-axion",
    "name": "Axion",
    "className": "Assault Rifle",
    "rankLabel": "#1 overall",
    "roleLabel": "Versatile",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Matuzek S5-Brace"
      },
      {
        "slot": "Rear Grip",
        "item": "Matuzek Lockgrip"
      },
      {
        "slot": "Ammunition",
        "item": ".300 BLK Overpressured"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "A04-43QCD-D48EV-J911",
    "why": [
      "CODMETAHUB lists it at #1 overall in Meta on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/axion"
    }
  },
  {
    "id": "mw4-mp-vel-46",
    "name": "VEL 46",
    "className": "SMG",
    "rankLabel": "#2 overall",
    "roleLabel": "Versatile",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FSS Crackdown"
      },
      {
        "slot": "Laser",
        "item": "XRK Clutch-LS"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin Rubber Grip"
      },
      {
        "slot": "Ammunition",
        "item": "4.6x30mm Overpressured"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "S03-43QCI-L29W6-3Q11",
    "why": [
      "CODMETAHUB lists it at #2 overall in Meta on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/vel-46"
    }
  },
  {
    "id": "mw4-mp-hyeon-burst",
    "name": "Hyeon Burst",
    "className": "Assault Rifle",
    "rankLabel": "#3 overall",
    "roleLabel": "Versatile",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FSS IS40"
      },
      {
        "slot": "Barrel",
        "item": "Mugi Ingoem 559mm"
      },
      {
        "slot": "Rear Grip",
        "item": "HYN-Meipeul"
      },
      {
        "slot": "Ammunition",
        "item": "6.8x43mm Overpressured"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "A09-43QCD-D4HTW-VN11",
    "why": [
      "CODMETAHUB lists it at #3 overall in Meta on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/hyeon-burst"
    }
  },
  {
    "id": "mw4-mp-cronen-osprey",
    "name": "Cronen Osprey",
    "className": "Assault Rifle",
    "rankLabel": "#4 overall",
    "roleLabel": "Versatile",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "XRK Mil-Tac Suppressor"
      },
      {
        "slot": "Rear Grip",
        "item": "Cronen 56"
      },
      {
        "slot": "Ammunition",
        "item": "5.56 NATO Overpressured"
      },
      {
        "slot": "Magazine",
        "item": "60 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "A02-43QCD-CXJDX-MS11",
    "why": [
      "CODMETAHUB lists it at #4 overall in Meta on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/cronen-osprey"
    }
  },
  {
    "id": "mw4-mp-kg-7-vulcan",
    "name": "KG-7 Vulcan",
    "className": "Sniper",
    "rankLabel": "#5 overall",
    "roleLabel": "Sniper",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Ivanov QR600"
      },
      {
        "slot": "Barrel",
        "item": "TT Baem 12\""
      },
      {
        "slot": "Optic",
        "item": "Schlager 7x"
      },
      {
        "slot": "Stock",
        "item": "Bruen KG-7 Mk. IV"
      },
      {
        "slot": "Comb",
        "item": "TT Type 40 Comb"
      },
      {
        "slot": "Apex",
        "item": "KG-7 Drillcharge"
      }
    ],
    "code": "R04-2G9Q4-VHSZY-11",
    "why": [
      "CODMETAHUB lists it at #5 overall in Meta on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 6 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/kg-7-vulcan"
    }
  },
  {
    "id": "mw4-mp-m4",
    "name": "M4",
    "className": "Assault Rifle",
    "rankLabel": "#6 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FSS IS300"
      },
      {
        "slot": "Barrel",
        "item": "FT Cannonade 7\""
      },
      {
        "slot": "Rear Grip",
        "item": "Schlager STB Grip"
      },
      {
        "slot": "Ammunition",
        "item": "5.56 NATO Overpressured"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "A05-43QCD-D1G9C-A311",
    "why": [
      "CODMETAHUB lists it at #6 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/m4"
    }
  },
  {
    "id": "mw4-mp-iso-nightshade",
    "name": "ISO Nightshade",
    "className": "SMG",
    "rankLabel": "#7 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "XRK Herder 40"
      },
      {
        "slot": "Stock",
        "item": "Demo Kilo90 Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "ZLR Veloci Gen.2"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      },
      {
        "slot": "Apex",
        "item": "ISO Trace"
      }
    ],
    "code": "S06-3YNQ7-YB11",
    "why": [
      "CODMETAHUB lists it at #7 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 6 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/iso-nightshade"
    }
  },
  {
    "id": "mw4-mp-kastov-762",
    "name": "Kastov 762",
    "className": "Assault Rifle",
    "rankLabel": "#8 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "FJX Ghostfire 16.3\""
      },
      {
        "slot": "Rear Grip",
        "item": "Hanbit TechGrip"
      },
      {
        "slot": "Ammunition",
        "item": "7.62 Soviet Overpressured"
      },
      {
        "slot": "Magazine",
        "item": "45 Round Mag 7.62"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "A01-43QCD-CXBJ5-XS11",
    "why": [
      "CODMETAHUB lists it at #8 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/kastov-762"
    }
  },
  {
    "id": "mw4-mp-patriot-xmr",
    "name": "Patriot XMR",
    "className": "Assault Rifle",
    "rankLabel": "#9 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "EXP Undertow Gen. 2"
      },
      {
        "slot": "Rear Grip",
        "item": "EXP TR-Wrap"
      },
      {
        "slot": "Ammunition",
        "item": "7.62 NATO Overpressured"
      },
      {
        "slot": "Magazine",
        "item": "35 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      },
      {
        "slot": "Apex",
        "item": "Patriot XMR Volt"
      }
    ],
    "code": "B04-43QCD-CXHTK-HW11",
    "why": [
      "CODMETAHUB lists it at #9 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 6 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/patriot-xmr"
    }
  },
  {
    "id": "mw4-mp-type-73",
    "name": "Type 73",
    "className": "LMG",
    "rankLabel": "#10 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Ivanov QR600"
      },
      {
        "slot": "Laser",
        "item": "Schlager Visiv-5"
      },
      {
        "slot": "Optic",
        "item": "ZLR Type C"
      },
      {
        "slot": "Rear Grip",
        "item": "Assault-L9 Wood Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Renegade Grip"
      }
    ],
    "code": "L04-AXPGR-ABBD1-1",
    "why": [
      "CODMETAHUB lists it at #10 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/type-73"
    }
  },
  {
    "id": "mw4-mp-cronen-squall",
    "name": "Cronen Squall",
    "className": "Assault Rifle",
    "rankLabel": "#11 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "ZLR Cold Echo"
      },
      {
        "slot": "Optic",
        "item": "ZLR Type C"
      },
      {
        "slot": "Comb",
        "item": "Bryson N40 Comb"
      },
      {
        "slot": "Magazine",
        "item": "30 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "B03-AV1RR-21Y91-1",
    "why": [
      "CODMETAHUB lists it at #11 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/cronen-squall"
    }
  },
  {
    "id": "mw4-mp-wz-55-striga",
    "name": "WZ.55 Striga",
    "className": "SMG",
    "rankLabel": "#12 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FTAC Silent Recon"
      },
      {
        "slot": "Optic",
        "item": "ZLR Type C"
      },
      {
        "slot": "Rear Grip",
        "item": "Striga Wood Grip"
      },
      {
        "slot": "Ammunition",
        "item": "9mm Makarov Overpressured"
      },
      {
        "slot": "Magazine",
        "item": "35 Round Mag"
      }
    ],
    "code": "S04-3KA8Z-I5DIH-LH11",
    "why": [
      "CODMETAHUB lists it at #12 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/wz-55-striga"
    }
  },
  {
    "id": "mw4-mp-jak-12",
    "name": "JAK 12",
    "className": "Shotgun",
    "rankLabel": "#13 overall",
    "roleLabel": "Close Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "EXP Firelite 12"
      },
      {
        "slot": "Barrel",
        "item": "XRK Rev-1200"
      },
      {
        "slot": "Laser",
        "item": "QFL-S4.5"
      },
      {
        "slot": "Magazine",
        "item": "30 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "Mire-50 Tac Grip"
      }
    ],
    "code": "C02-8UWUE-12771",
    "why": [
      "CODMETAHUB lists it at #13 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/jak-12"
    }
  },
  {
    "id": "mw4-mp-signal-50",
    "name": "Signal 50",
    "className": "Sniper",
    "rankLabel": "#14 overall",
    "roleLabel": "Sniper",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FSS DES-Tac70"
      },
      {
        "slot": "Barrel",
        "item": "S50-SB Gen.2 22\""
      },
      {
        "slot": "Optic",
        "item": "Schlager 7x"
      },
      {
        "slot": "Stock",
        "item": "EXP T50-S Heavy"
      },
      {
        "slot": "Rear Grip",
        "item": "GL Zero Drop 6"
      }
    ],
    "code": "R02-2G9Q7-TXNBD-11",
    "why": [
      "CODMETAHUB lists it at #14 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/signal-50"
    }
  },
  {
    "id": "mw4-mp-mosin-nagant",
    "name": "Mosin-Nagant",
    "className": "Marksman Rifle",
    "rankLabel": "#15 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "330TC2 Gridlock"
      },
      {
        "slot": "Barrel",
        "item": "Mosin S762 Barrel"
      },
      {
        "slot": "Bolt",
        "item": "TV-Light 7-Bolt"
      },
      {
        "slot": "Optic",
        "item": "Cronen R808"
      },
      {
        "slot": "Stock",
        "item": "Lockwood Eagle Stock"
      }
    ],
    "code": "M03-26ES6-3P15Q-11",
    "why": [
      "CODMETAHUB lists it at #15 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/mosin-nagant"
    }
  },
  {
    "id": "mw4-mp-ppsh-41",
    "name": "PPSh-41",
    "className": "SMG",
    "rankLabel": "#16 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Haebang BAM70"
      },
      {
        "slot": "Barrel",
        "item": "Hanbit RDR-Tiger 50"
      },
      {
        "slot": "Stock",
        "item": "Hanbit Janggun-H9"
      },
      {
        "slot": "Ammunition",
        "item": "7.62 Tokarev Overpressured"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "S05-43QCD-CRP3G-ZS11",
    "why": [
      "CODMETAHUB lists it at #16 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/ppsh-41"
    }
  },
  {
    "id": "mw4-mp-oden",
    "name": "Oden",
    "className": "Assault Rifle",
    "rankLabel": "#17 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "TV Multical-77"
      },
      {
        "slot": "Comb",
        "item": "NXK-9F Comb"
      },
      {
        "slot": "Ammunition",
        "item": "12.7x55mm Overpressured"
      },
      {
        "slot": "Magazine",
        "item": "30 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "B01-43QCD-D1G9H-KB11",
    "why": [
      "CODMETAHUB lists it at #17 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/oden"
    }
  },
  {
    "id": "mw4-mp-csg-35",
    "name": "CSG-35",
    "className": "SMG",
    "rankLabel": "#18 overall",
    "roleLabel": "Close Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "EXP Forage-Hvy"
      },
      {
        "slot": "Laser",
        "item": "SZ Gen.6 PEQ"
      },
      {
        "slot": "Stock",
        "item": "RASH-90 Heavy Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin Contour-7"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Mag"
      }
    ],
    "code": "S01-3M93C-BX311",
    "why": [
      "CODMETAHUB lists it at #18 overall in A tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/csg-35"
    }
  },
  {
    "id": "mw4-mp-oris-8-6",
    "name": "Oris 8.6",
    "className": "Marksman Rifle",
    "rankLabel": "#19 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "EXP Undertow Gen. 2"
      },
      {
        "slot": "Optic",
        "item": "Cronen R808"
      },
      {
        "slot": "Stock",
        "item": "SA Dynamo-90 Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Bruen R7-TC Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "M01-26EUU-DTKKN-11",
    "why": [
      "CODMETAHUB lists it at #19 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/oris-8-6"
    }
  },
  {
    "id": "mw4-mp-krait-p68",
    "name": "Krait P68",
    "className": "Pistol",
    "rankLabel": "#20 overall",
    "roleLabel": "Close Range",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Expedite Drill L4"
      },
      {
        "slot": "Barrel",
        "item": "SA Omni 5.5\""
      },
      {
        "slot": "Rear Grip",
        "item": "MAGTAC .45"
      },
      {
        "slot": "Ammunition",
        "item": ".45 Auto Frangible"
      },
      {
        "slot": "Trigger Action",
        "item": "P68 Tapper 9"
      },
      {
        "slot": "Apex",
        "item": "Krait P68 Commando"
      }
    ],
    "code": "P03-2JD6P-8IXA9-F711",
    "why": [
      "CODMETAHUB lists it at #20 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 6 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/krait-p68"
    }
  },
  {
    "id": "mw4-mp-mar-9",
    "name": "MAR-9",
    "className": "Marksman Rifle",
    "rankLabel": "#21 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Meiko 30CAL-SP"
      },
      {
        "slot": "Laser",
        "item": "SA Laz-500"
      },
      {
        "slot": "Rear Grip",
        "item": "Schlager PLM-S9"
      },
      {
        "slot": "Magazine",
        "item": "10 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "M02-694WV-D5Y11",
    "why": [
      "CODMETAHUB lists it at #21 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/mar-9"
    }
  },
  {
    "id": "mw4-mp-han-86",
    "name": "Han 86",
    "className": "Assault Rifle",
    "rankLabel": "#22 overall",
    "roleLabel": "Close Range",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "XRK Mil-Tac Suppressor"
      },
      {
        "slot": "Laser",
        "item": "Schlager Visiv-5"
      },
      {
        "slot": "Optic",
        "item": "ZLR Type C"
      },
      {
        "slot": "Rear Grip",
        "item": "FTAC Griplord 80"
      },
      {
        "slot": "Magazine",
        "item": "45 Round Mag"
      }
    ],
    "code": "A03-AXK52-FBT31-1",
    "why": [
      "CODMETAHUB lists it at #22 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/han-86"
    }
  },
  {
    "id": "mw4-mp-finn-lmg",
    "name": "FiNN LMG",
    "className": "LMG",
    "rankLabel": "#23 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "EXP V-TAC Suppressor"
      },
      {
        "slot": "Laser",
        "item": "SZ Gen.6 PEQ"
      },
      {
        "slot": "Stock",
        "item": "EXP Bulldog-9"
      },
      {
        "slot": "Rear Grip",
        "item": "FTAC R7 Wrap"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Renegade Grip"
      }
    ],
    "code": "L03-3RHVB-TA311",
    "why": [
      "CODMETAHUB lists it at #23 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/finn-lmg"
    }
  },
  {
    "id": "mw4-mp-sang-9mm",
    "name": "SANG 9mm",
    "className": "Pistol",
    "rankLabel": "#24 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Expedite Drill L4"
      },
      {
        "slot": "Optic",
        "item": "Z-Dot 9"
      },
      {
        "slot": "Rear Grip",
        "item": "SANG Wood Grip"
      },
      {
        "slot": "Magazine",
        "item": "17 Round Mag"
      },
      {
        "slot": "Trigger Action",
        "item": "SANG Insta-F Trigger"
      },
      {
        "slot": "Apex",
        "item": "Sang Breach"
      }
    ],
    "code": "P04-AV4T9-XXJB1-1",
    "why": [
      "CODMETAHUB lists it at #24 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 6 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/sang-9mm"
    }
  },
  {
    "id": "mw4-mp-warlord",
    "name": "Warlord",
    "className": "Shotgun",
    "rankLabel": "#25 overall",
    "roleLabel": "Close Range",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Mugi Kalnal-H 12G"
      },
      {
        "slot": "Barrel",
        "item": "Mugi Chujeok-800"
      },
      {
        "slot": "Laser",
        "item": "SZ Gen.6 PEQ"
      },
      {
        "slot": "Stock",
        "item": "Mugi Tac-717 Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "DV3-Sinsok Grip"
      }
    ],
    "code": "C04-3M5W2-KH511",
    "why": [
      "CODMETAHUB lists it at #25 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/warlord"
    }
  },
  {
    "id": "mw4-mp-x-58-nyx",
    "name": "X-58 Nyx",
    "className": "SMG",
    "rankLabel": "#26 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Mugi HYU-90 228mm"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Mugi-X Wrap"
      },
      {
        "slot": "Ammunition",
        "item": "5.8x21mm Overpressured"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "S08-3K9Y5-MXR5C-1L11",
    "why": [
      "CODMETAHUB lists it at #26 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/x-58-nyx"
    }
  },
  {
    "id": "mw4-mp-rezi-12",
    "name": "Rezi 12",
    "className": "Shotgun",
    "rankLabel": "#27 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FTAC LTS-707"
      },
      {
        "slot": "Barrel",
        "item": "ZLR Rogue 90 25\""
      },
      {
        "slot": "Bolt",
        "item": "XRK Quad-80"
      },
      {
        "slot": "Stock",
        "item": "ZLR Tac12 Pro"
      },
      {
        "slot": "Rear Grip",
        "item": "XRK Bygone-39"
      }
    ],
    "code": "C03-6ZYVJ-T311",
    "why": [
      "CODMETAHUB lists it at #27 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/rezi-12"
    }
  },
  {
    "id": "mw4-mp-astaroth-57",
    "name": "Astaroth .57",
    "className": "Sniper",
    "rankLabel": "#28 overall",
    "roleLabel": "Sniper",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FSS Moodkiller"
      },
      {
        "slot": "Barrel",
        "item": "FTAC Crosswind 30\""
      },
      {
        "slot": "Optic",
        "item": "Schlager 7x"
      },
      {
        "slot": "Stock",
        "item": "Cronen Strand-BG Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "FJX S-TAC Grip"
      }
    ],
    "code": "R03-DBP8N-TUQQ1-1",
    "why": [
      "CODMETAHUB lists it at #28 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/astaroth-57"
    }
  },
  {
    "id": "mw4-mp-apoc-338",
    "name": "APOC-338",
    "className": "LMG",
    "rankLabel": "#29 overall",
    "roleLabel": "Close Range",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "TV Multical-77"
      },
      {
        "slot": "Laser",
        "item": "SZ Gen.6 PEQ"
      },
      {
        "slot": "Optic",
        "item": "ZLR Type C"
      },
      {
        "slot": "Rear Grip",
        "item": "EXP Dyna-3 Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Renegade Grip"
      }
    ],
    "code": "L02-AXQUT-ZNJD1-1",
    "why": [
      "CODMETAHUB lists it at #29 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/apoc-338"
    }
  },
  {
    "id": "mw4-mp-mojave-357",
    "name": "Mojave .357",
    "className": "Pistol",
    "rankLabel": "#30 overall",
    "roleLabel": "Close Range",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "XRK Greywolf 7.5\""
      },
      {
        "slot": "Laser",
        "item": "Corvus Aves-3"
      },
      {
        "slot": "Cylinder",
        "item": "Mojave Speed Cylinder"
      },
      {
        "slot": "Ammunition",
        "item": ".357 Magnum Snake Shot"
      },
      {
        "slot": "Trigger Action",
        "item": "M357 Heavy"
      }
    ],
    "code": "P07-43QCG-82X8M-I311",
    "why": [
      "CODMETAHUB lists it at #30 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/mojave-357"
    }
  },
  {
    "id": "mw4-mp-50-gs",
    "name": ".50 GS",
    "className": "Pistol",
    "rankLabel": "#31 overall",
    "roleLabel": "Close Range",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FTAC HVY-S50"
      },
      {
        "slot": "Laser",
        "item": "XT-100"
      },
      {
        "slot": "Rear Grip",
        "item": "TT Iron Guard Kit"
      },
      {
        "slot": "Magazine",
        "item": "14 Round Mag"
      },
      {
        "slot": "Trigger Action",
        "item": "Corio Lightning N6"
      }
    ],
    "code": "P02-E4APL-YP311",
    "why": [
      "CODMETAHUB lists it at #31 overall in D tier on the Modern Warfare 4 Multiplayer board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4/50-gs"
    }
  }
];

export const MW4_MP_WEAPONS: Weapon[] = RAW.map((weapon) => ({
  ...weapon,
  game: GAME_ID,
}));

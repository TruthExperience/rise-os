import type { GameId, Weapon } from "./types";

const GAME_ID: GameId = "mw4-dmz";

type RawWeapon = Omit<Weapon, "game">;

const RAW: RawWeapon[] = [
  {
    "id": "mw4-dmz-finn-lmg",
    "name": "FiNN LMG",
    "className": "LMG",
    "rankLabel": "#1 overall",
    "roleLabel": "Long Range",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK",
        "value": "204 ms"
      },
      {
        "label": "ADS",
        "value": "450 ms"
      },
      {
        "label": "Range",
        "value": "36 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "XRK Mil-Tac Suppressor"
      },
      {
        "slot": "Optic",
        "item": "KV Corsac Holo"
      },
      {
        "slot": "Rear Grip",
        "item": "FTAC R7 Wrap"
      },
      {
        "slot": "Magazine",
        "item": "150 Round Box Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Renegade Grip"
      }
    ],
    "code": "L03-VJYFT-FR2S1-1",
    "why": [
      "CODMETAHUB lists it at #1 overall in Meta on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/finn-lmg"
    }
  },
  {
    "id": "mw4-dmz-patriot-xmr",
    "name": "Patriot XMR",
    "className": "Assault Rifle",
    "rankLabel": "#2 overall",
    "roleLabel": "Long Range",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK",
        "value": "279 ms"
      },
      {
        "label": "ADS",
        "value": "333 ms"
      },
      {
        "label": "Range",
        "value": "37 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "EXP Undertow Gen. 2"
      },
      {
        "slot": "Optic",
        "item": "KV Corsac Holo"
      },
      {
        "slot": "Rear Grip",
        "item": "EXP TR-Wrap"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Drum Mag"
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
    "code": "B04-Y1MVA-PVJ31-1",
    "why": [
      "CODMETAHUB lists it at #2 overall in Meta on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 6 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/patriot-xmr"
    }
  },
  {
    "id": "mw4-dmz-vel-46",
    "name": "VEL 46",
    "className": "SMG",
    "rankLabel": "#3 overall",
    "roleLabel": "Close Range",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK",
        "value": "258 ms"
      },
      {
        "label": "ADS",
        "value": "275 ms"
      },
      {
        "label": "Range",
        "value": "33 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FSS Crackdown"
      },
      {
        "slot": "Optic",
        "item": "ZLR Type C"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin Rubber Grip"
      },
      {
        "slot": "Magazine",
        "item": "60 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "S03-AV24I-4UEF1-1",
    "why": [
      "CODMETAHUB lists it at #3 overall in Meta on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/vel-46"
    }
  },
  {
    "id": "mw4-dmz-wz-55-striga",
    "name": "WZ.55 Striga",
    "className": "SMG",
    "rankLabel": "#4 overall",
    "roleLabel": "Close Range",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK",
        "value": "276 ms"
      },
      {
        "label": "ADS",
        "value": "280 ms"
      },
      {
        "label": "Range",
        "value": "22 m"
      }
    ],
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
        "slot": "Stock",
        "item": "EXP Calvary II Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Striga Wood Grip"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Drum Mag"
      }
    ],
    "code": "S04-AUYBZ-5A471-1",
    "why": [
      "CODMETAHUB lists it at #4 overall in Meta on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/wz-55-striga"
    }
  },
  {
    "id": "mw4-dmz-kastov-762",
    "name": "Kastov 762",
    "className": "Assault Rifle",
    "rankLabel": "#5 overall",
    "roleLabel": "Long Range",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK",
        "value": "300 ms"
      },
      {
        "label": "ADS",
        "value": "309 ms"
      },
      {
        "label": "Range",
        "value": "33 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Gauge-12 Mono"
      },
      {
        "slot": "Laser",
        "item": "Schlager Visiv-5"
      },
      {
        "slot": "Rear Grip",
        "item": "Hanbit TechGrip"
      },
      {
        "slot": "Magazine",
        "item": "75 Round Drum Mag 7.62"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      },
      {
        "slot": "Apex",
        "item": "Kastov Arc"
      }
    ],
    "code": "A01-3PXJR-DEI11",
    "why": [
      "CODMETAHUB lists it at #5 overall in Meta on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 6 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/kastov-762"
    }
  },
  {
    "id": "mw4-dmz-axion",
    "name": "Axion",
    "className": "Assault Rifle",
    "rankLabel": "#6 overall",
    "roleLabel": "Long Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "255 ms"
      },
      {
        "label": "ADS",
        "value": "336 ms"
      },
      {
        "label": "Range",
        "value": "27 m"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Matuzek S5-Brace"
      },
      {
        "slot": "Optic",
        "item": "KV Corsac Holo"
      },
      {
        "slot": "Rear Grip",
        "item": "Matuzek Lockgrip"
      },
      {
        "slot": "Magazine",
        "item": "100 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "A04-Y1N21-B8CN1-1",
    "why": [
      "CODMETAHUB lists it at #6 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/axion"
    }
  },
  {
    "id": "mw4-dmz-m4",
    "name": "M4",
    "className": "Assault Rifle",
    "rankLabel": "#7 overall",
    "roleLabel": "Long Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "296 ms"
      },
      {
        "label": "ADS",
        "value": "305 ms"
      },
      {
        "label": "Range",
        "value": "34 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FSS IS300"
      },
      {
        "slot": "Optic",
        "item": "KV Corsac Holo"
      },
      {
        "slot": "Rear Grip",
        "item": "Schlager STB Grip"
      },
      {
        "slot": "Magazine",
        "item": "60 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "A05-Y1MY9-5QU91-1",
    "why": [
      "CODMETAHUB lists it at #7 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/m4"
    }
  },
  {
    "id": "mw4-dmz-cronen-osprey",
    "name": "Cronen Osprey",
    "className": "Assault Rifle",
    "rankLabel": "#8 overall",
    "roleLabel": "Long Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "272 ms"
      },
      {
        "label": "ADS",
        "value": "385 ms"
      },
      {
        "label": "Range",
        "value": "35 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FSS IS300"
      },
      {
        "slot": "Optic",
        "item": "KV Corsac Holo"
      },
      {
        "slot": "Rear Grip",
        "item": "Cronen 56"
      },
      {
        "slot": "Magazine",
        "item": "100 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "A02-Y1MVA-PVJ11-1",
    "why": [
      "CODMETAHUB lists it at #8 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/cronen-osprey"
    }
  },
  {
    "id": "mw4-dmz-cronen-squall",
    "name": "Cronen Squall",
    "className": "Assault Rifle",
    "rankLabel": "#9 overall",
    "roleLabel": "Long Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "267 ms"
      },
      {
        "label": "ADS",
        "value": "349 ms"
      },
      {
        "label": "Range",
        "value": "39 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Cronen Viel-68 Suppressor"
      },
      {
        "slot": "Optic",
        "item": "KV Corsac Holo"
      },
      {
        "slot": "Rear Grip",
        "item": "FSS SQ-XT2"
      },
      {
        "slot": "Magazine",
        "item": "60 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "B03-Y1N2A-QBFD1-1",
    "why": [
      "CODMETAHUB lists it at #9 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/cronen-squall"
    }
  },
  {
    "id": "mw4-dmz-ppsh-41",
    "name": "PPSh-41",
    "className": "SMG",
    "rankLabel": "#10 overall",
    "roleLabel": "Close Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "216 ms"
      },
      {
        "label": "ADS",
        "value": "298 ms"
      },
      {
        "label": "Range",
        "value": "30 m"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Hanbit Chimmuk-INTR"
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
        "slot": "Stock",
        "item": "Hanbit Janggun-H9"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "S05-AXMQF-PAXF1-1",
    "why": [
      "CODMETAHUB lists it at #10 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/ppsh-41"
    }
  },
  {
    "id": "mw4-dmz-iso-nightshade",
    "name": "ISO Nightshade",
    "className": "SMG",
    "rankLabel": "#11 overall",
    "roleLabel": "Close Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "260 ms"
      },
      {
        "label": "ADS",
        "value": "264 ms"
      },
      {
        "label": "Range",
        "value": "30 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FSS Crackdown"
      },
      {
        "slot": "Laser",
        "item": "Schlager Visiv-5"
      },
      {
        "slot": "Rear Grip",
        "item": "ZLR Veloci Gen.2"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Drum Mag"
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
    "code": "S06-3PXJR-DEH11",
    "why": [
      "CODMETAHUB lists it at #11 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 6 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/iso-nightshade"
    }
  },
  {
    "id": "mw4-dmz-oden",
    "name": "Oden",
    "className": "Assault Rifle",
    "rankLabel": "#12 overall",
    "roleLabel": "Long Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "290 ms"
      },
      {
        "label": "ADS",
        "value": "363 ms"
      },
      {
        "label": "Range",
        "value": "40 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "TV Multical-77"
      },
      {
        "slot": "Optic",
        "item": "KV Corsac Holo"
      },
      {
        "slot": "Comb",
        "item": "NXK-9F Comb"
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
    "code": "B01-Y1MY9-5QU91-1",
    "why": [
      "CODMETAHUB lists it at #12 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/oden"
    }
  },
  {
    "id": "mw4-dmz-csg-35",
    "name": "CSG-35",
    "className": "SMG",
    "rankLabel": "#13 overall",
    "roleLabel": "Close Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "250 ms"
      },
      {
        "label": "ADS",
        "value": "274 ms"
      },
      {
        "label": "Range",
        "value": "32 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "EXP Forage-Hvy"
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
      },
      {
        "slot": "Guard",
        "item": "TA Operator-6"
      }
    ],
    "code": "S01-A5QUN-U11",
    "why": [
      "CODMETAHUB lists it at #13 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/csg-35"
    }
  },
  {
    "id": "mw4-dmz-hyeon-burst",
    "name": "Hyeon Burst",
    "className": "Assault Rifle",
    "rankLabel": "#14 overall",
    "roleLabel": "Long Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "143 ms"
      },
      {
        "label": "ADS",
        "value": "292 ms"
      },
      {
        "label": "Range",
        "value": "35 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FSS IS40"
      },
      {
        "slot": "Optic",
        "item": "KV Corsac Holo"
      },
      {
        "slot": "Rear Grip",
        "item": "HYN-Meipeul"
      },
      {
        "slot": "Magazine",
        "item": "60 Round Drum Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "A09-Y1N2A-QBFD1-1",
    "why": [
      "CODMETAHUB lists it at #14 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/hyeon-burst"
    }
  },
  {
    "id": "mw4-dmz-han-86",
    "name": "Han 86",
    "className": "Assault Rifle",
    "rankLabel": "#15 overall",
    "roleLabel": "Long Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "324 ms"
      },
      {
        "label": "ADS",
        "value": "292 ms"
      },
      {
        "label": "Range",
        "value": "34 m"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "HAN 86 Silenced 413mm"
      },
      {
        "slot": "Optic",
        "item": "KV Corsac Holo"
      },
      {
        "slot": "Rear Grip",
        "item": "FTAC Griplord 80"
      },
      {
        "slot": "Magazine",
        "item": "60 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "A03-Y1MV4-FFYY1-1",
    "why": [
      "CODMETAHUB lists it at #15 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/han-86"
    }
  },
  {
    "id": "mw4-dmz-rezi-12",
    "name": "Rezi 12",
    "className": "Shotgun",
    "rankLabel": "#16 overall",
    "roleLabel": "Close Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "ADS",
        "value": "368 ms"
      },
      {
        "label": "Range",
        "value": "17 m"
      },
      {
        "label": "Velocity",
        "value": "446 m/s"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "EXP Firelite 12"
      },
      {
        "slot": "Barrel",
        "item": "ZLR Rogue 90 25\""
      },
      {
        "slot": "Laser",
        "item": "Schlager Visiv-5"
      },
      {
        "slot": "Bolt",
        "item": "XRK Quad-80"
      },
      {
        "slot": "Comb",
        "item": "LM Stock Sleeve"
      }
    ],
    "code": "C03-3SJ25-ZQ551",
    "why": [
      "CODMETAHUB lists it at #16 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/rezi-12"
    }
  },
  {
    "id": "mw4-dmz-jak-12",
    "name": "JAK 12",
    "className": "Shotgun",
    "rankLabel": "#17 overall",
    "roleLabel": "Close Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "ADS",
        "value": "403 ms"
      },
      {
        "label": "Range",
        "value": "16 m"
      },
      {
        "label": "Velocity",
        "value": "445 m/s"
      }
    ],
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
      "CODMETAHUB lists it at #17 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/jak-12"
    }
  },
  {
    "id": "mw4-dmz-warlord",
    "name": "Warlord",
    "className": "Shotgun",
    "rankLabel": "#18 overall",
    "roleLabel": "Close Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "ADS",
        "value": "365 ms"
      },
      {
        "label": "Range",
        "value": "18 m"
      },
      {
        "label": "Velocity",
        "value": "452 m/s"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Mugi Kalnal-H 12G"
      },
      {
        "slot": "Barrel",
        "item": "NK Gangta-12G"
      },
      {
        "slot": "Laser",
        "item": "SZ Gen.6 PEQ"
      },
      {
        "slot": "Bolt",
        "item": "L-Strike Bolt"
      },
      {
        "slot": "Rear Grip",
        "item": "Simpan-7 grip"
      }
    ],
    "code": "C04-3Q1DG-ZZ311",
    "why": [
      "CODMETAHUB lists it at #18 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/warlord"
    }
  },
  {
    "id": "mw4-dmz-x-58-nyx",
    "name": "X-58 Nyx",
    "className": "SMG",
    "rankLabel": "#19 overall",
    "roleLabel": "Close Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "300 ms"
      },
      {
        "label": "ADS",
        "value": "200 ms"
      },
      {
        "label": "Range",
        "value": "20 m"
      }
    ],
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
        "slot": "Magazine",
        "item": "60 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "FSS Tac90 Grip"
      }
    ],
    "code": "S08-45CR5-Y911",
    "why": [
      "CODMETAHUB lists it at #19 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/x-58-nyx"
    }
  },
  {
    "id": "mw4-dmz-signal-50",
    "name": "Signal 50",
    "className": "Sniper",
    "rankLabel": "#20 overall",
    "roleLabel": "Sniper",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "ADS",
        "value": "688 ms"
      },
      {
        "label": "Range",
        "value": "43 m"
      },
      {
        "label": "Velocity",
        "value": "835 m/s"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FSS HOC-30"
      },
      {
        "slot": "Barrel",
        "item": "MR50 Tyrant 29\""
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
    "code": "R02-2G9Q7-QSY19-11",
    "why": [
      "CODMETAHUB lists it at #20 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/signal-50"
    }
  },
  {
    "id": "mw4-dmz-mar-9",
    "name": "MAR-9",
    "className": "Marksman Rifle",
    "rankLabel": "#21 overall",
    "roleLabel": "Long Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "190 ms"
      },
      {
        "label": "ADS",
        "value": "367 ms"
      },
      {
        "label": "Range",
        "value": "37 m"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "Bruen Reaper-X"
      },
      {
        "slot": "Optic",
        "item": "Cronen R808"
      },
      {
        "slot": "Rear Grip",
        "item": "Schlager PLM-S9"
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
    "code": "M02-26ES2-TCALU-11",
    "why": [
      "CODMETAHUB lists it at #21 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/mar-9"
    }
  },
  {
    "id": "mw4-dmz-type-73",
    "name": "Type 73",
    "className": "LMG",
    "rankLabel": "#22 overall",
    "roleLabel": "Long Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "219 ms"
      },
      {
        "label": "ADS",
        "value": "474 ms"
      },
      {
        "label": "Range",
        "value": "31 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Ivanov QR600"
      },
      {
        "slot": "Optic",
        "item": "KV Corsac Holo"
      },
      {
        "slot": "Rear Grip",
        "item": "Assault-L9 Wood Grip"
      },
      {
        "slot": "Magazine",
        "item": "100 Round Box Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Renegade Grip"
      }
    ],
    "code": "L04-Y1PFI-5SVF1-1",
    "why": [
      "CODMETAHUB lists it at #22 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/type-73"
    }
  },
  {
    "id": "mw4-dmz-mosin-nagant",
    "name": "Mosin-Nagant",
    "className": "Marksman Rifle",
    "rankLabel": "#23 overall",
    "roleLabel": "Long Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "ADS",
        "value": "382 ms"
      },
      {
        "label": "Range",
        "value": "31 m"
      },
      {
        "label": "Velocity",
        "value": "700 m/s"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "330TC2 Gridlock"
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
      },
      {
        "slot": "Magazine",
        "item": "10 Round Mag"
      }
    ],
    "code": "M03-26ES6-3P4NH-11",
    "why": [
      "CODMETAHUB lists it at #23 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/mosin-nagant"
    }
  },
  {
    "id": "mw4-dmz-apoc-338",
    "name": "APOC-338",
    "className": "LMG",
    "rankLabel": "#24 overall",
    "roleLabel": "Long Range",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK",
        "value": "216 ms"
      },
      {
        "label": "ADS",
        "value": "551 ms"
      },
      {
        "label": "Range",
        "value": "33 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "EXP 450 RTL"
      },
      {
        "slot": "Barrel",
        "item": "SA Trident 24.5\""
      },
      {
        "slot": "Optic",
        "item": "Cronen R808"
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
    "code": "L02-21HGT-F9YRN-11",
    "why": [
      "CODMETAHUB lists it at #24 overall in A tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/apoc-338"
    }
  },
  {
    "id": "mw4-dmz-kg-7-vulcan",
    "name": "KG-7 Vulcan",
    "className": "Sniper",
    "rankLabel": "#25 overall",
    "roleLabel": "Sniper",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "ADS",
        "value": "606 ms"
      },
      {
        "label": "Range",
        "value": "53 m"
      },
      {
        "label": "Velocity",
        "value": "1,030 m/s"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Gauge-12 Mono"
      },
      {
        "slot": "Barrel",
        "item": "Haebang RMT762 29\""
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
    "code": "R04-2G9Q4-SD3QB-11",
    "why": [
      "CODMETAHUB lists it at #25 overall in D tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 6 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/kg-7-vulcan"
    }
  },
  {
    "id": "mw4-dmz-oris-8-6",
    "name": "Oris 8.6",
    "className": "Marksman Rifle",
    "rankLabel": "#26 overall",
    "roleLabel": "Long Range",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "ADS",
        "value": "281 ms"
      },
      {
        "label": "Range",
        "value": "32 m"
      },
      {
        "label": "Velocity",
        "value": "638 m/s"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "EXP Shadow-70 14\""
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
    "code": "M01-26EUU-C98GW-11",
    "why": [
      "CODMETAHUB lists it at #26 overall in D tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/oris-8-6"
    }
  },
  {
    "id": "mw4-dmz-astaroth-57",
    "name": "Astaroth .57",
    "className": "Sniper",
    "rankLabel": "#27 overall",
    "roleLabel": "Sniper",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "ADS",
        "value": "665 ms"
      },
      {
        "label": "Range",
        "value": "45 m"
      },
      {
        "label": "Velocity",
        "value": "870 m/s"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Usenko 900 BL-X"
      },
      {
        "slot": "Barrel",
        "item": "FTAC Harbinger 45\""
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
    "code": "R03-DBP8M-9HL91-1",
    "why": [
      "CODMETAHUB lists it at #27 overall in D tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/astaroth-57"
    }
  },
  {
    "id": "mw4-dmz-krait-p68",
    "name": "Krait P68",
    "className": "Pistol",
    "rankLabel": "#28 overall",
    "roleLabel": "Close Range",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK",
        "value": "196 ms"
      },
      {
        "label": "ADS",
        "value": "242 ms"
      },
      {
        "label": "Range",
        "value": "18 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "SFO Proto-33"
      },
      {
        "slot": "Barrel",
        "item": "Ballistarc GMA6 6\""
      },
      {
        "slot": "Rear Grip",
        "item": "MAGTAC .45"
      },
      {
        "slot": "Magazine",
        "item": "20 Round Mag"
      },
      {
        "slot": "Trigger Action",
        "item": "P68 Tapper 9"
      }
    ],
    "code": "P03-42FVP-1D11",
    "why": [
      "CODMETAHUB lists it at #28 overall in D tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/krait-p68"
    }
  },
  {
    "id": "mw4-dmz-sang-9mm",
    "name": "SANG 9mm",
    "className": "Pistol",
    "rankLabel": "#29 overall",
    "roleLabel": "Close Range",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK",
        "value": "364 ms"
      },
      {
        "label": "ADS",
        "value": "223 ms"
      },
      {
        "label": "Range",
        "value": "28 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "SFO Proto-33"
      },
      {
        "slot": "Barrel",
        "item": "TT CP-9mm Barrel"
      },
      {
        "slot": "Optic",
        "item": "Z-Dot 9"
      },
      {
        "slot": "Magazine",
        "item": "24 Round Mag"
      },
      {
        "slot": "Trigger Action",
        "item": "SANG Highmatch"
      },
      {
        "slot": "Apex",
        "item": "Sang Breach"
      }
    ],
    "code": "P04-AV364-39GU1-1",
    "why": [
      "CODMETAHUB lists it at #29 overall in D tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 6 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/sang-9mm"
    }
  },
  {
    "id": "mw4-dmz-mojave-357",
    "name": "Mojave .357",
    "className": "Pistol",
    "rankLabel": "#30 overall",
    "roleLabel": "Close Range",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK",
        "value": "475 ms"
      },
      {
        "label": "ADS",
        "value": "204 ms"
      },
      {
        "label": "Range",
        "value": "19 m"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Mojave Flash"
      },
      {
        "slot": "Barrel",
        "item": "XRK Greywolf 7.5\""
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
    "code": "P07-43QCD-L46WK-TW11",
    "why": [
      "CODMETAHUB lists it at #30 overall in D tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/mojave-357"
    }
  },
  {
    "id": "mw4-dmz-50-gs",
    "name": ".50 GS",
    "className": "Pistol",
    "rankLabel": "#31 overall",
    "roleLabel": "Close Range",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK",
        "value": "359 ms"
      },
      {
        "label": "ADS",
        "value": "248 ms"
      },
      {
        "label": "Range",
        "value": "27 m"
      }
    ],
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
        "slot": "Optic",
        "item": "FJX 708 PRO"
      },
      {
        "slot": "Rear Grip",
        "item": "TT Iron Guard Kit"
      },
      {
        "slot": "Magazine",
        "item": "25 Round Drum Mag"
      }
    ],
    "code": "P02-L3Z8M-TGC71-1",
    "why": [
      "CODMETAHUB lists it at #31 overall in D tier on the Modern Warfare 4 DMZ board.",
      "The recommended build uses 5 attachments. Copy the loadout code to apply it in game."
    ],
    "howTo": "In DMZ, clear bots with controlled bursts and save long operator fights for the range this gun covers. Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw4-dmz/50-gs"
    }
  }
];

export const MW4_DMZ_WEAPONS: Weapon[] = RAW.map((weapon) => ({
  ...weapon,
  game: GAME_ID,
}));

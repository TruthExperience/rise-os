// Modern Warfare 3 Multiplayer: 71 CODMETAHUB builds (20 A tier, 51 D tier)
// plus 48 D-tier builds from WarzoneLoadout.games, which mirrors the 119-weapon
// CODMETAHUB MW3 board. Read Dec 25, 2026.
import type { GameId, Weapon } from "./types";

const GAME_ID: GameId = "mw3-mp";

type RawWeapon = Omit<Weapon, "game">;

const RAW: RawWeapon[] = [
  {
    "id": "mw3-mp-sva-545",
    "name": "SVA 545",
    "className": "Assault Rifle",
    "rankLabel": "#1 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "SVA-5 Short"
      },
      {
        "slot": "Stock",
        "item": "Mane V6"
      },
      {
        "slot": "Rear Grip",
        "item": "Demo 650"
      },
      {
        "slot": "Underbarrel",
        "item": "FTAC MSP-98 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #1 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/sva-545"
    }
  },
  {
    "id": "mw3-mp-kar98k",
    "name": "Kar98k",
    "className": "Marksman Rifle",
    "rankLabel": "#2 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sonic Suppressor L"
      },
      {
        "slot": "Barrel",
        "item": "Bryson Carbine-S"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      },
      {
        "slot": "Comb",
        "item": "Target Sling"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #2 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/kar98k"
    }
  },
  {
    "id": "mw3-mp-hrm-9",
    "name": "HRM-9",
    "className": "SMG",
    "rankLabel": "#3 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "Folding Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "PCS-90 Assault grip"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #3 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/hrm-9"
    }
  },
  {
    "id": "mw3-mp-ram-9",
    "name": "RAM-9",
    "className": "SMG",
    "rankLabel": "#4 overall",
    "roleLabel": "Small Map",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "ultra-Light Stock Pad"
      },
      {
        "slot": "Rear Grip",
        "item": "Retort 90 Grip Tape"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #4 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/ram-9"
    }
  },
  {
    "id": "mw3-mp-rival-9",
    "name": "Rival-9",
    "className": "SMG",
    "rankLabel": "#5 overall",
    "roleLabel": "Small Map",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "Rival-FA Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Rival Vice Assault Grip"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #5 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/rival-9"
    }
  },
  {
    "id": "mw3-mp-bruen-mk9",
    "name": "Bruen Mk9",
    "className": "LMG",
    "rankLabel": "#6 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "JAK Shadow Titan Kit"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "FT Ironbar"
      },
      {
        "slot": "Rear Grip",
        "item": "Stip-40"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Heavy Support Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #6 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/bruen-mk9"
    }
  },
  {
    "id": "mw3-mp-iso-45",
    "name": "ISO 45",
    "className": "SMG",
    "rankLabel": "#7 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Demo Fade Tac"
      },
      {
        "slot": "Magazine",
        "item": "45 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #7 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/iso-45"
    }
  },
  {
    "id": "mw3-mp-renetti",
    "name": "Renetti",
    "className": "Pistol",
    "rankLabel": "#8 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "JAK Ferocity Carbine Kit"
      },
      {
        "slot": "Muzzle",
        "item": "ZEHMN35 Compensated Flash Hider"
      },
      {
        "slot": "Optic",
        "item": "Cronen INTLAS MSP-12"
      },
      {
        "slot": "Rear Grip",
        "item": "Bruen Onslaught Assault Grip"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Drum"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #8 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/renetti"
    }
  },
  {
    "id": "mw3-mp-wsp-swarm",
    "name": "WSP Swarm",
    "className": "SMG",
    "rankLabel": "#9 overall",
    "roleLabel": "Small Map",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "WSP Factory"
      },
      {
        "slot": "Rear Grip",
        "item": "Marauder Grip"
      },
      {
        "slot": "Magazine",
        "item": "100 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #9 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/wsp-swarm"
    }
  },
  {
    "id": "mw3-mp-taq-evolvere",
    "name": "TAQ Evolvere",
    "className": "LMG",
    "rankLabel": "#10 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Assault-60 Stock"
      },
      {
        "slot": "Magazine",
        "item": "50 Round 762 Belt"
      },
      {
        "slot": "Underbarrel",
        "item": "JAK Slash"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #10 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/taq-evolvere"
    }
  },
  {
    "id": "mw3-mp-vel-46",
    "name": "VEL 46",
    "className": "SMG",
    "rankLabel": "#11 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Rear Grip",
        "item": "ZLR Combat Grip"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #11 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/vel-46"
    }
  },
  {
    "id": "mw3-mp-mtz-556",
    "name": "MTZ-556",
    "className": "Assault Rifle",
    "rankLabel": "#12 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "MTZ Para Long"
      },
      {
        "slot": "Stock",
        "item": "JAK Cutthroat"
      },
      {
        "slot": "Rear Grip",
        "item": "Bruen TR-24 Assault Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #12 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/mtz-556"
    }
  },
  {
    "id": "mw3-mp-mcw",
    "name": "MCW",
    "className": "Assault Rifle",
    "rankLabel": "#13 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Second Line Mammoth Heavy"
      },
      {
        "slot": "Stock",
        "item": "JAK Cutthroat"
      },
      {
        "slot": "Rear Grip",
        "item": "RB Claw-PSL Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #13 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/mcw"
    }
  },
  {
    "id": "mw3-mp-taq-56",
    "name": "TAQ-56",
    "className": "Assault Rifle",
    "rankLabel": "#14 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Scratch 20-L Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "12\" Tacshort"
      },
      {
        "slot": "Rear Grip",
        "item": "FSS Combat Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Stock",
        "item": "TV Cardinal"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #14 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/taq-56"
    }
  },
  {
    "id": "mw3-mp-m13b",
    "name": "M13B",
    "className": "Assault Rifle",
    "rankLabel": "#15 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "M13C Factory"
      },
      {
        "slot": "Rear Grip",
        "item": "D37 Grip"
      },
      {
        "slot": "Magazine",
        "item": "45 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #15 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/m13b"
    }
  },
  {
    "id": "mw3-mp-iso-hemlock",
    "name": "ISO Hemlock",
    "className": "Assault Rifle",
    "rankLabel": "#16 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "RES-2"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin ZX Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #16 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/iso-hemlock"
    }
  },
  {
    "id": "mw3-mp-fr-avancer",
    "name": "FR Avancer",
    "className": "Assault Rifle",
    "rankLabel": "#17 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "FR Sprinter"
      },
      {
        "slot": "Rear Grip",
        "item": "SA Cation Grip"
      },
      {
        "slot": "Magazine",
        "item": "45 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Heavy Support Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #17 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/fr-avancer"
    }
  },
  {
    "id": "mw3-mp-lachmann-shroud",
    "name": "Lachmann Shroud",
    "className": "SMG",
    "rankLabel": "#18 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "JAK Decimator"
      },
      {
        "slot": "Laser",
        "item": "Kimura RYL33 Laser Light"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Heavy Support Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #18 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/lachmann-shroud"
    }
  },
  {
    "id": "mw3-mp-bp50",
    "name": "BP50",
    "className": "Assault Rifle",
    "rankLabel": "#19 overall",
    "roleLabel": "Small Map",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "JAK Revenger Kit"
      },
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Laser",
        "item": "Kimura RYL33 Laser Light"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Rear Grip",
        "item": "TRST-IV Grip Tape"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #19 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/bp50"
    }
  },
  {
    "id": "mw3-mp-lachmann-556",
    "name": "Lachmann-556",
    "className": "Assault Rifle",
    "rankLabel": "#20 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      },
      {
        "slot": "Stock",
        "item": "Lachmann S76 Factory Stock"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #20 overall in A tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/lachmann-556"
    }
  },
  {
    "id": "mw3-mp-striker",
    "name": "Striker",
    "className": "SMG",
    "rankLabel": "#21 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Striker Stubby"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin ZX Grip"
      },
      {
        "slot": "Magazine",
        "item": "48 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #21 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/striker"
    }
  },
  {
    "id": "mw3-mp-superi-46",
    "name": "Superi 46",
    "className": "SMG",
    "rankLabel": "#22 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Zulu OP3 Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "JAK Cutthroat"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #22 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/superi-46"
    }
  },
  {
    "id": "mw3-mp-static-hv",
    "name": "Static-HV",
    "className": "SMG",
    "rankLabel": "#23 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Rear Grip",
        "item": "SK24 Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Stock",
        "item": "FSS Guardian"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #23 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/static-hv"
    }
  },
  {
    "id": "mw3-mp-striker-9",
    "name": "Striker 9",
    "className": "SMG",
    "rankLabel": "#24 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Striker Stubby"
      },
      {
        "slot": "Stock",
        "item": "Striker Factory"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #24 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/striker-9"
    }
  },
  {
    "id": "mw3-mp-reclaimer-18",
    "name": "Reclaimer 18",
    "className": "Shotgun",
    "rankLabel": "#25 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Bryson Choke"
      },
      {
        "slot": "Barrel",
        "item": "Ironbrand Long Barrel"
      },
      {
        "slot": "Laser",
        "item": "Kimura RYL33 Laser Light"
      },
      {
        "slot": "Stock",
        "item": "Hinge Laf Light Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Bastion Angled Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #25 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/reclaimer-18"
    }
  },
  {
    "id": "mw3-mp-fjx-horus",
    "name": "FJX Horus",
    "className": "SMG",
    "rankLabel": "#26 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "JAK Scimitar Kit"
      },
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Laser",
        "item": "Accu-Shot 5MW Laser"
      },
      {
        "slot": "Stock",
        "item": "Ripper Light Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #26 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/fjx-horus"
    }
  },
  {
    "id": "mw3-mp-bas-b",
    "name": "Bas-B",
    "className": "Battle Rifle",
    "rankLabel": "#27 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "Bruen Flash V8 Light"
      },
      {
        "slot": "Rear Grip",
        "item": "STT88 Grip"
      },
      {
        "slot": "Magazine",
        "item": "45 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #27 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 20-40 m with controlled bursts and keep a close-range SMG as a secondary.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/bas-b"
    }
  },
  {
    "id": "mw3-mp-dtir-30-06",
    "name": "DTIR 30-06",
    "className": "Battle Rifle",
    "rankLabel": "#28 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Bruen Minuteman"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #28 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 20-40 m with controlled bursts and keep a close-range SMG as a secondary.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/dtir-30-06"
    }
  },
  {
    "id": "mw3-mp-xrk-stalker",
    "name": "XRK Stalker",
    "className": "Sniper",
    "rankLabel": "#29 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sonic Suppressor XL"
      },
      {
        "slot": "Barrel",
        "item": "Handler LKP Short"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      },
      {
        "slot": "Bolt",
        "item": "XRK Stalker Light Bolt"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #29 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/xrk-stalker"
    }
  },
  {
    "id": "mw3-mp-iso-9mm",
    "name": "ISO 9mm",
    "className": "SMG",
    "rankLabel": "#30 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "7\" Ex Raptor-V2"
      },
      {
        "slot": "Stock",
        "item": "Demo Fade Tac"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #30 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/iso-9mm"
    }
  },
  {
    "id": "mw3-mp-mors",
    "name": "MORS",
    "className": "Sniper",
    "rankLabel": "#31 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Downfall Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "Icarus Light Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "OP-980 Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "SL Skeletal Vertical Grip"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #31 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/mors"
    }
  },
  {
    "id": "mw3-mp-wsp-stinger",
    "name": "WSP Stinger",
    "className": "Pistol",
    "rankLabel": "#32 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "S-37C DL Breacher Device S"
      },
      {
        "slot": "Barrel",
        "item": "Hiss Short Light"
      },
      {
        "slot": "Laser",
        "item": "Xten Sidearm-L400"
      },
      {
        "slot": "Rear Grip",
        "item": "Akimbo WSP Stinger"
      },
      {
        "slot": "Magazine",
        "item": "32 Round Mag"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #32 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/wsp-stinger"
    }
  },
  {
    "id": "mw3-mp-fjx-imperium",
    "name": "FJX Imperium",
    "className": "Sniper",
    "rankLabel": "#34 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sonic Suppressor L"
      },
      {
        "slot": "Laser",
        "item": "Kimura RYL33 Laser Light"
      },
      {
        "slot": "Rear Grip",
        "item": "Skull-40"
      },
      {
        "slot": "Bolt",
        "item": "FJX Blast"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #34 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/fjx-imperium"
    }
  },
  {
    "id": "mw3-mp-cor-45",
    "name": "COR-45",
    "className": "Pistol",
    "rankLabel": "#35 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "XRK IP-V2 Conversion Kit"
      },
      {
        "slot": "Muzzle",
        "item": "ZEHMN35 Compensated Flash Hider"
      },
      {
        "slot": "Optic",
        "item": "Cronen Mini Pro"
      },
      {
        "slot": "Stock",
        "item": "XRK Dynamic Precision"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Drum"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #35 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/cor-45"
    }
  },
  {
    "id": "mw3-mp-pulemyot-762",
    "name": "Pulemyot 762",
    "className": "LMG",
    "rankLabel": "#36 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "JAK Annihilator Bullpup Kit"
      },
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Rear Grip",
        "item": "Nought-Z3 Grip"
      },
      {
        "slot": "Magazine",
        "item": "75 Round Belt"
      },
      {
        "slot": "Underbarrel",
        "item": "SL Skeletal Vertical Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #36 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/pulemyot-762"
    }
  },
  {
    "id": "mw3-mp-longbow",
    "name": "Longbow",
    "className": "Sniper",
    "rankLabel": "#37 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "JAK Tyrant 762 Kit"
      },
      {
        "slot": "Barrel",
        "item": "Pro-99 Long"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #37 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/longbow"
    }
  },
  {
    "id": "mw3-mp-dg-58-lsw",
    "name": "DG-58 LSW",
    "className": "LMG",
    "rankLabel": "#39 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Hardened Rubber CQC Buttplate"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      },
      {
        "slot": "Comb",
        "item": "FSS Last Stand Comb"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #39 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/dg-58-lsw"
    }
  },
  {
    "id": "mw3-mp-holger-26",
    "name": "Holger 26",
    "className": "LMG",
    "rankLabel": "#44 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Ascent Lord Stock"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #44 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/holger-26"
    }
  },
  {
    "id": "mw3-mp-raal-mg",
    "name": "RAAL MG",
    "className": "LMG",
    "rankLabel": "#45 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Demo Nimble Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Stip-40"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Belt Mag"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #45 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/raal-mg"
    }
  },
  {
    "id": "mw3-mp-carrack-300",
    "name": "Carrack .300",
    "className": "Sniper",
    "rankLabel": "#49 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Shadowstrike Suppressor L"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      },
      {
        "slot": "Rear Grip",
        "item": "TV Nought Grip"
      },
      {
        "slot": "Magazine",
        "item": "10 Round Mag"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #49 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/carrack-300"
    }
  },
  {
    "id": "mw3-mp-lockwood-680",
    "name": "Lockwood 680",
    "className": "Shotgun",
    "rankLabel": "#50 overall",
    "roleLabel": "Small Map",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Bryson Choke"
      },
      {
        "slot": "Stock",
        "item": "XTEN Tactical Match"
      },
      {
        "slot": "Rear Grip",
        "item": "FSS Ebonhawk Tactical Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Bastion Angled Grip"
      },
      {
        "slot": "Bolt",
        "item": "Express Light Bolt"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #50 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/lockwood-680"
    }
  },
  {
    "id": "mw3-mp-sa-b-50",
    "name": "SA-B 50",
    "className": "Marksman Rifle",
    "rankLabel": "#55 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sonic Suppressor L"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      },
      {
        "slot": "Stock",
        "item": "XRK Specter MOD"
      },
      {
        "slot": "Magazine",
        "item": "5 Round Mag"
      },
      {
        "slot": "Bolt",
        "item": "FSS ST87 Bolt"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #55 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/sa-b-50"
    }
  },
  {
    "id": "mw3-mp-dm56",
    "name": "DM56",
    "className": "Marksman Rifle",
    "rankLabel": "#58 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Chrios-6 Match"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Ammunition",
        "item": "5.56 NATO Low Grain"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #58 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/dm56"
    }
  },
  {
    "id": "mw3-mp-kastov-lsw",
    "name": "Kastov LSW",
    "className": "LMG",
    "rankLabel": "#59 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Broadside Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Weave-L7 Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #59 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/kastov-lsw"
    }
  },
  {
    "id": "mw3-mp-kv-broadside",
    "name": "KV Broadside",
    "className": "Shotgun",
    "rankLabel": "#60 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "JAK Jawbreaker"
      },
      {
        "slot": "Muzzle",
        "item": "Purger Brake"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Rear Grip",
        "item": "Demo-X2 Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Heavy Support Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #60 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/kv-broadside"
    }
  },
  {
    "id": "mw3-mp-rpk",
    "name": "RPK",
    "className": "LMG",
    "rankLabel": "#62 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Rear Grip",
        "item": "Demo-X2 Grip"
      },
      {
        "slot": "Magazine",
        "item": "30 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #62 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/rpk"
    }
  },
  {
    "id": "mw3-mp-bryson-800",
    "name": "Bryson 800",
    "className": "Shotgun",
    "rankLabel": "#63 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Bryson Choke"
      },
      {
        "slot": "Laser",
        "item": "Verdant Hook Cylindrical"
      },
      {
        "slot": "Stock",
        "item": "Stockless Pistol Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Bastion Angled Grip"
      },
      {
        "slot": "Guard",
        "item": "Demo X50 Tactical Pump"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #63 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/bryson-800"
    }
  },
  {
    "id": "mw3-mp-tempus-torrent",
    "name": "Tempus Torrent",
    "className": "Marksman Rifle",
    "rankLabel": "#64 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin ZX Grip"
      },
      {
        "slot": "Ammunition",
        "item": "7.62x51MM Low Grain"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #64 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/tempus-torrent"
    }
  },
  {
    "id": "mw3-mp-basilisk",
    "name": "Basilisk",
    "className": "Pistol",
    "rankLabel": "#66 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "JAK Gunslinger"
      },
      {
        "slot": "Muzzle",
        "item": "FTAC H50 Ported"
      },
      {
        "slot": "Barrel",
        "item": "FTAC Carnivora 7\""
      },
      {
        "slot": "Optic",
        "item": "Cronen Mini Pro"
      },
      {
        "slot": "Rear Grip",
        "item": "Bryson WD-85 Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #66 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/basilisk"
    }
  },
  {
    "id": "mw3-mp-torque-35",
    "name": "Torque 35",
    "className": "Launcher",
    "rankLabel": "#68 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Ammunition",
        "item": "Ripper Arrows"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #68 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 1 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at the range its class is built for and pair it with a weapon that covers the opposite range.",
    "pairLabel": "Pair with",
    "pair": "A weapon that covers the range this one cannot.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/torque-35"
    }
  },
  {
    "id": "mw3-mp-riveter",
    "name": "Riveter",
    "className": "Shotgun",
    "rankLabel": "#69 overall",
    "roleLabel": "Small Map",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Crown Breaker Choke"
      },
      {
        "slot": "Laser",
        "item": "Verdant Hook Box Laser"
      },
      {
        "slot": "Magazine",
        "item": "30 Round Mag"
      },
      {
        "slot": "Ammunition",
        "item": ".410 Gauge Ball"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Bastion Angled Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #69 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/riveter"
    }
  },
  {
    "id": "mw3-mp-haymaker",
    "name": "Haymaker",
    "className": "Shotgun",
    "rankLabel": "#70 overall",
    "roleLabel": "Small Map",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "JAK Maglift Kit"
      },
      {
        "slot": "Muzzle",
        "item": "Crown Breaker Choke"
      },
      {
        "slot": "Laser",
        "item": "Verdant Hook Box Laser"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Bastion Angled Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #70 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/haymaker"
    }
  },
  {
    "id": "mw3-mp-mx-guardian",
    "name": "MX Guardian",
    "className": "Shotgun",
    "rankLabel": "#72 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Bryson Choke"
      },
      {
        "slot": "Barrel",
        "item": "MX-G Mobile"
      },
      {
        "slot": "Laser",
        "item": "Verdant Hook Cylindrical"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Bastion Angled Grip"
      },
      {
        "slot": "Trigger Action",
        "item": "Burst-Fire Trigger"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #72 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/mx-guardian"
    }
  },
  {
    "id": "mw3-mp-expedite-12",
    "name": "Expedite 12",
    "className": "Shotgun",
    "rankLabel": "#73 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Bryson Choke"
      },
      {
        "slot": "Laser",
        "item": "Verdant Hook Cylindrical"
      },
      {
        "slot": "Stock",
        "item": "Resonance Stock Collapsed"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Bastion Angled Grip"
      },
      {
        "slot": "Bolt",
        "item": "Expedite L-Bolt"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #73 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/expedite-12"
    }
  },
  {
    "id": "mw3-mp-ebr-14",
    "name": "EBR-14",
    "className": "Marksman Rifle",
    "rankLabel": "#74 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "16\" Chrome-Lined RFX40"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      },
      {
        "slot": "Comb",
        "item": "FSS Spider Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #74 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/ebr-14"
    }
  },
  {
    "id": "mw3-mp-mtz-762",
    "name": "MTZ-762",
    "className": "Battle Rifle",
    "rankLabel": "#75 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Rear Grip",
        "item": "MTZ Factory Rear Grip"
      },
      {
        "slot": "Magazine",
        "item": "7.62x51 30 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Heavy Support Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #75 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 20-40 m with controlled bursts and keep a close-range SMG as a secondary.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/mtz-762"
    }
  },
  {
    "id": "mw3-mp-soa-subverter",
    "name": "SOA Subverter",
    "className": "Battle Rifle",
    "rankLabel": "#76 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "Telescoping Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "PCS-90 Assault grip"
      },
      {
        "slot": "Magazine",
        "item": "7.62x51 30 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #76 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 20-40 m with controlled bursts and keep a close-range SMG as a secondary.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/soa-subverter"
    }
  },
  {
    "id": "mw3-mp-tyr",
    "name": "TYR",
    "className": "Pistol",
    "rankLabel": "#79 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Conversion Kit",
        "item": "JAK Beholder Rifle Kit"
      },
      {
        "slot": "Muzzle",
        "item": "T51R Billeted Brake L"
      },
      {
        "slot": "Optic",
        "item": "Cronen INTLAS MSP-12"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      },
      {
        "slot": "Trigger Action",
        "item": "ULLR'S Fury"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #79 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/tyr"
    }
  },
  {
    "id": "mw3-mp-taq-v",
    "name": "TAQ-V",
    "className": "Battle Rifle",
    "rankLabel": "#80 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "TV Cardinal"
      },
      {
        "slot": "Rear Grip",
        "item": "FSS Combat Grip"
      },
      {
        "slot": "Magazine",
        "item": "30 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #80 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 20-40 m with controlled bursts and keep a close-range SMG as a secondary.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/taq-v"
    }
  },
  {
    "id": "mw3-mp-crossbow",
    "name": "Crossbow",
    "className": "Marksman Rifle",
    "rankLabel": "#82 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Laser",
        "item": "Kimura RYL33 Laser Light"
      },
      {
        "slot": "Optic",
        "item": "KR Minitac-40 Riser"
      },
      {
        "slot": "Stock",
        "item": "Speedtrack Echo"
      },
      {
        "slot": "Magazine",
        "item": "28-Strand Cable"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #82 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/crossbow"
    }
  },
  {
    "id": "mw3-mp-sp-x-80",
    "name": "SP-X 80",
    "className": "Sniper",
    "rankLabel": "#86 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sonic Suppressor L"
      },
      {
        "slot": "Barrel",
        "item": "18.5\" Bryson LR Factory"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      },
      {
        "slot": "Bolt",
        "item": "FSS ST87 Bolt"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #86 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/sp-x-80"
    }
  },
  {
    "id": "mw3-mp-mcpr-300",
    "name": "MCPR-300",
    "className": "Sniper",
    "rankLabel": "#87 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sonic Suppressor L"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      },
      {
        "slot": "Magazine",
        "item": "5 Round Mag"
      },
      {
        "slot": "Bolt",
        "item": "Cronen Smooth Bolt"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #87 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/mcpr-300"
    }
  },
  {
    "id": "mw3-mp-lm-s",
    "name": "LM-S",
    "className": "Marksman Rifle",
    "rankLabel": "#88 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Rear Grip",
        "item": "Lachmann TCG-10"
      },
      {
        "slot": "Ammunition",
        "item": "7.62x51MM Low Grain"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #88 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/lm-s"
    }
  },
  {
    "id": "mw3-mp-ftac-recon",
    "name": "FTAC Recon",
    "className": "Battle Rifle",
    "rankLabel": "#89 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "Corio Eagleseye 2.5x"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin ZX Grip"
      },
      {
        "slot": "Magazine",
        "item": "15 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "SL Skeletal Vertical Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #89 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 20-40 m with controlled bursts and keep a close-range SMG as a secondary.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/ftac-recon"
    }
  },
  {
    "id": "mw3-mp-cronen-squall",
    "name": "Cronen Squall",
    "className": "Battle Rifle",
    "rankLabel": "#91 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "B13 Pad"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin ZX Grip"
      },
      {
        "slot": "Magazine",
        "item": "30 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #91 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 20-40 m with controlled bursts and keep a close-range SMG as a secondary.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/cronen-squall"
    }
  },
  {
    "id": "mw3-mp-9mm-daemon",
    "name": "9mm Daemon",
    "className": "Pistol",
    "rankLabel": "#92 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Forge DX30-S"
      },
      {
        "slot": "Optic",
        "item": "Cronen INTLAS MSP-12"
      },
      {
        "slot": "Rear Grip",
        "item": "Magwell Grip"
      },
      {
        "slot": "Magazine",
        "item": "20 Round Mag"
      },
      {
        "slot": "Trigger Action",
        "item": "Rapid 30 Trigger"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #92 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/9mm-daemon"
    }
  },
  {
    "id": "mw3-mp-kv-inhibitor",
    "name": "KV Inhibitor",
    "className": "Sniper",
    "rankLabel": "#93 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Shadowstrike Suppressor L"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      },
      {
        "slot": "Magazine",
        "item": "5 Round Mag"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #93 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/kv-inhibitor"
    }
  },
  {
    "id": "mw3-mp-x12",
    "name": "X12",
    "className": "Pistol",
    "rankLabel": "#94 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Forge DX30-S"
      },
      {
        "slot": "Laser",
        "item": "KR HX-15 Laser Light"
      },
      {
        "slot": "Rear Grip",
        "item": "FTAC OL-Z Grip"
      },
      {
        "slot": "Magazine",
        "item": "24 Round Mag"
      },
      {
        "slot": "Trigger Action",
        "item": "XRK Lighting Fire"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #94 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/x12"
    }
  },
  {
    "id": "mw3-mp-ftac-siege",
    "name": "FTAC Siege",
    "className": "Pistol",
    "rankLabel": "#99 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "ZEHMN35 Compensated Flash Hider"
      },
      {
        "slot": "Optic",
        "item": "Cronen INTLAS MSP-12"
      },
      {
        "slot": "Stock",
        "item": "FTAC Folder"
      },
      {
        "slot": "Rear Grip",
        "item": "FTAC Stead"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Drum"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #99 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/ftac-siege"
    }
  },
  {
    "id": "mw3-mp-sidewinder",
    "name": "Sidewinder",
    "className": "Battle Rifle",
    "rankLabel": "#101 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Rear Grip",
        "item": "RB Borealis Grip"
      },
      {
        "slot": "Magazine",
        "item": "30 Round Drum"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Pivot Vertical Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #101 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 20-40 m with controlled bursts and keep a close-range SMG as a secondary.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/sidewinder"
    }
  },
  {
    "id": "mw3-mp-mtz-interceptor",
    "name": "MTZ Interceptor",
    "className": "Marksman Rifle",
    "rankLabel": "#104 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "Corio Eagleseye 2.5x"
      },
      {
        "slot": "Stock",
        "item": "JAK Cutthroat"
      },
      {
        "slot": "Rear Grip",
        "item": "Bruen TR-24 Assault Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #104 overall in D tier on the Modern Warfare 3 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/mw3/mtz-interceptor"
    }
  }
];

// 48 D-tier weapons filled from WarzoneLoadout.games (CODMETAHUB mirror).
const EXTRA: RawWeapon[] = [
  {
    "id": "mw3-mp-kastov-545",
    "name": "Kastov 545",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Conversion Kit",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Scratch 20-L Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Prolite TL3"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      },
      {
        "slot": "Conversion Kit",
        "item": "JAK Requiem"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Conversion Kit Multiplayer build for the Kastov 545.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 21 AR 08 A. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/kastov-545"
    }
  },
  {
    "id": "mw3-mp-tr-76-geist",
    "name": "TR-76 Geist",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "expedite grid pad"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Heavy Support Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Stip-66 Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the TR-76 Geist.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/tr-76-geist"
    }
  },
  {
    "id": "mw3-mp-m4",
    "name": "M4",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "JAK Cutthroat"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Heavy Support Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin ZX Grip"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the M4.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/m4"
    }
  },
  {
    "id": "mw3-mp-fr-5-56",
    "name": "FR 5.56",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Mathematically Optimized",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "395MM FR Minibore"
      },
      {
        "slot": "Stock",
        "item": "FR Sprinter"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Magazine",
        "item": "45 Round Mag"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Mathematically Optimized Multiplayer build for the FR 5.56.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 01 AR 06 A. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/fr-5-56"
    }
  },
  {
    "id": "mw3-mp-stg44",
    "name": "STG44",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Factory Short Barrel"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      },
      {
        "slot": "Rear Grip",
        "item": "Demo 650 Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the STG44.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/stg44"
    }
  },
  {
    "id": "mw3-mp-kastov-762",
    "name": "Kastov 762",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Conversion Kit",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Scratch 20-L Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Prolite TL3"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      },
      {
        "slot": "Conversion Kit",
        "item": "JAK Requiem"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Conversion Kit Multiplayer build for the Kastov 762.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 21 AR 03 A. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/kastov-762"
    }
  },
  {
    "id": "mw3-mp-holger-556",
    "name": "Holger 556",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Mathematically Optimized",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Cross-X Short"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "RB Addle Assault"
      },
      {
        "slot": "Underbarrel",
        "item": "SL Skeletal Vertical Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Mathematically Optimized Multiplayer build for the Holger 556.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 01 AR 03 A. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/holger-556"
    }
  },
  {
    "id": "mw3-mp-stb-556",
    "name": "STB 556",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "Kimura Seraphic Vertical Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Stip-40"
      },
      {
        "slot": "Laser",
        "item": "Kimura RYL33 Laser Light"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the STB 556.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 21 AR 05 A. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/stb-556"
    }
  },
  {
    "id": "mw3-mp-dg-56",
    "name": "DG-56",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Mathematically Optimized",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "CDG T-25 Light"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Varanus Steady Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Mathematically Optimized Multiplayer build for the DG-56.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/dg-56"
    }
  },
  {
    "id": "mw3-mp-tempus-razorback",
    "name": "Tempus Razorback",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "SL Skeletal Vertical Grip"
      },
      {
        "slot": "Magazine",
        "item": "45 Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "ERG-X1"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Tempus Razorback.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/tempus-razorback"
    }
  },
  {
    "id": "mw3-mp-m16",
    "name": "M16",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "JAK Cutthroat"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin ZX Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the M16.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 21 AR 06 A. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/m16"
    }
  },
  {
    "id": "mw3-mp-m13c",
    "name": "M13C",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Pivot Vertical Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "D37 Grip"
      },
      {
        "slot": "Ammunition",
        "item": "Blackout Low Grain Rounds"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the M13C.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/m13c"
    }
  },
  {
    "id": "mw3-mp-ram-7",
    "name": "Ram-7",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Mathematically Optimized",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "HVS 3.4 Pad"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Retort 90 Grip Tape"
      },
      {
        "slot": "Ammunition",
        "item": "5.56 Nato Low Grain"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Mathematically Optimized Multiplayer build for the Ram-7.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 01 AR 07 A. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/ram-7"
    }
  },
  {
    "id": "mw3-mp-bal-27",
    "name": "BAL-27",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Scratch 20-L Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Ardent Tac Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Channel-M Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the BAL-27.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 01 AR 09 A. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/bal-27"
    }
  },
  {
    "id": "mw3-mp-chimera",
    "name": "Chimera",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "10\" SA Phoenix"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Heavy Support Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "D37 Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Chimera.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/chimera"
    }
  },
  {
    "id": "mw3-mp-kastov-74u",
    "name": "Kastov-74U",
    "className": "Assault Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Otrezat Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Demo-X2 Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Kastov-74U.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 21 AR 07 A. Apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/kastov-74u"
    }
  },
  {
    "id": "mw3-mp-amr9",
    "name": "AMR9",
    "className": "SMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Mathematically Optimized",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "DAV15 Light Tactical"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Mag"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Mathematically Optimized Multiplayer build for the AMR9.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 02 SMG 03 A. Apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/amr9"
    }
  },
  {
    "id": "mw3-mp-wsp-9",
    "name": "WSP-9",
    "className": "SMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Mathematically Optimized",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Marauder Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Mathematically Optimized Multiplayer build for the WSP-9.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 02 SMG 04 A. Apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/wsp-9"
    }
  },
  {
    "id": "mw3-mp-lachmann-sub",
    "name": "Lachmann Sub",
    "className": "SMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Magazine",
        "item": "40 Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Lachmann TCG-10"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Lachmann Sub.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 22 SMG 03 A. Apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/lachmann-sub"
    }
  },
  {
    "id": "mw3-mp-fss-hurricane",
    "name": "FSS Hurricane",
    "className": "SMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "JAK Cutthroat"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin ZX Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the FSS Hurricane.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 22 SMG 05 A. Apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/fss-hurricane"
    }
  },
  {
    "id": "mw3-mp-vaznev-9k",
    "name": "Vaznev-9k",
    "className": "SMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "Otrezat Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Magazine",
        "item": "45 Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Demo-X2 Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Vaznev-9k.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/vaznev-9k"
    }
  },
  {
    "id": "mw3-mp-bas-p",
    "name": "Bas-P",
    "className": "SMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Magazine",
        "item": "50 Round Drum"
      },
      {
        "slot": "Rear Grip",
        "item": "D37 Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Bas-P.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/bas-p"
    }
  },
  {
    "id": "mw3-mp-fennec-45",
    "name": "Fennec 45",
    "className": "SMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Magazine",
        "item": "Fennec Mag 45"
      },
      {
        "slot": "Rear Grip",
        "item": "Fennec Stippled Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Fennec 45.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/fennec-45"
    }
  },
  {
    "id": "mw3-mp-pdsw-528",
    "name": "PDSW 528",
    "className": "SMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Hollow Extended Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Stip-40"
      },
      {
        "slot": "Laser",
        "item": "Kimura RYL33 Laser Light"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the PDSW 528.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/pdsw-528"
    }
  },
  {
    "id": "mw3-mp-mx9",
    "name": "MX9",
    "className": "SMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Magazine",
        "item": "32 Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Stip-40"
      },
      {
        "slot": "Laser",
        "item": "Kimura RYL33 Laser Light"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the MX9.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 22 SMG 02 A. Apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/mx9"
    }
  },
  {
    "id": "mw3-mp-minibak",
    "name": "Minibak",
    "className": "SMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "Otrezat Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Demo-X2 Grip"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Minibak.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 22 SMG 06 A. Apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/minibak"
    }
  },
  {
    "id": "mw3-mp-rapp-h",
    "name": "Rapp H",
    "className": "LMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "10.6\" Lachstrike"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "SL Skeletal Vertical Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Lachmann TCG-10"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Rapp H.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/rapp-h"
    }
  },
  {
    "id": "mw3-mp-taq-eradicator",
    "name": "Taq Eradicator",
    "className": "LMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Mathematically Optimized",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Stock",
        "item": "Tactique Brute"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Magazine",
        "item": "45 Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "FSS Combat Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Mathematically Optimized Multiplayer build for the Taq Eradicator.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/taq-eradicator"
    }
  },
  {
    "id": "mw3-mp-sakin-mg38",
    "name": "Sakin MG38",
    "className": "LMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "355MM HGS-55"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "SL Skeletal Vertical Grip"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Sakin MG38.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/sakin-mg38"
    }
  },
  {
    "id": "mw3-mp-556-icarus",
    "name": "556 Icarus",
    "className": "LMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Stock",
        "item": "JAK Cutthroat"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Sakin ZX Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the 556 Icarus.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/556-icarus"
    }
  },
  {
    "id": "mw3-mp-hcr-56",
    "name": "HCR 56",
    "className": "LMG",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Magazine",
        "item": "30 Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Stip-40 Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the HCR 56.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/hcr-56"
    }
  },
  {
    "id": "mw3-mp-kvd-enforcer",
    "name": "KVD Enforcer",
    "className": "Marksman Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Mathematically Optimized",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Kastovia JEK-40"
      },
      {
        "slot": "Optic",
        "item": "Corio Eagleseye 2.5x"
      },
      {
        "slot": "Underbarrel",
        "item": "Kimura Seraphic Vertical Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Broadside Factory"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Mathematically Optimized Multiplayer build for the KVD Enforcer.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/kvd-enforcer"
    }
  },
  {
    "id": "mw3-mp-mcw-6-8",
    "name": "MCW 6.8",
    "className": "Marksman Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Conversion Kit",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JAK Glassless Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "SL Skeletal Vertical Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "RB Claw-PSL Grip"
      },
      {
        "slot": "Conversion Kit",
        "item": "MCW 6.8 Full-Auto Conversion"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Conversion Kit Multiplayer build for the MCW 6.8.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/mcw-6-8"
    }
  },
  {
    "id": "mw3-mp-lockwood-mk2",
    "name": "Lockwood MK2",
    "className": "Marksman Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Conversion Kit",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Bryson Choke"
      },
      {
        "slot": "Optic",
        "item": "JAK Bullseye"
      },
      {
        "slot": "Ammunition",
        "item": ".410 Gauge Ball"
      },
      {
        "slot": "Conversion Kit",
        "item": "JAK Wardens"
      },
      {
        "slot": "Laser",
        "item": "Verdant Hook Cylindrical"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Conversion Kit Multiplayer build for the Lockwood MK2.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 26 MR 03 A. Apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/lockwood-mk2"
    }
  },
  {
    "id": "mw3-mp-taq-m",
    "name": "TAQ-M",
    "className": "Marksman Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "15.5\" Theta-X13"
      },
      {
        "slot": "Optic",
        "item": "Corio Eagleseye 2.5x"
      },
      {
        "slot": "Stock",
        "item": "TV Ballast"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the TAQ-M.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/taq-m"
    }
  },
  {
    "id": "mw3-mp-sp-r-208",
    "name": "SP-R 208",
    "className": "Marksman Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sonic Suppressor L"
      },
      {
        "slot": "Barrel",
        "item": "23.5\" Fluted R-67"
      },
      {
        "slot": "Magazine",
        "item": "7.62x51MM High Grain"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      },
      {
        "slot": "Bolt",
        "item": "FSS ST87 Bolt"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the SP-R 208.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/sp-r-208"
    }
  },
  {
    "id": "mw3-mp-la-b-330",
    "name": "LA-B 330",
    "className": "Sniper",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sonic Suppressor L"
      },
      {
        "slot": "Barrel",
        "item": "18.5\" Bryson LR Factory"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      },
      {
        "slot": "Bolt",
        "item": "FSS ST87 Bolt"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the LA-B 330.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 27 SR 03 A. Apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/la-b-330"
    }
  },
  {
    "id": "mw3-mp-signal-50",
    "name": "Signal 50",
    "className": "Sniper",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Bruen Agent 90"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      },
      {
        "slot": "Underbarrel",
        "item": "SL Skeletal Vertical Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Cronen Blockade Grip"
      },
      {
        "slot": "Laser",
        "item": "SL Razorhawk Laser Light"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Signal 50.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 27 SR 02 A. Apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/signal-50"
    }
  },
  {
    "id": "mw3-mp-katt-amr",
    "name": "KATT-AMR",
    "className": "Sniper",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Mathematically Optimized",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sonic Suppressor XL"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      },
      {
        "slot": "Stock",
        "item": "Tactical Stock Pad"
      },
      {
        "slot": "Rear Grip",
        "item": "Phantom Grip"
      },
      {
        "slot": "Bolt",
        "item": "Ephemeral Quickbolt"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Mathematically Optimized Multiplayer build for the KATT-AMR.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 07 SR 01 A. Apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/katt-amr"
    }
  },
  {
    "id": "mw3-mp-victus-xmr",
    "name": "Victus XMR",
    "className": "Sniper",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Sonic Suppressor XL"
      },
      {
        "slot": "Barrel",
        "item": "Mack 8 21.5 Short"
      },
      {
        "slot": "Optic",
        "item": "SZ Bullseye"
      },
      {
        "slot": "Stock",
        "item": "XRK Rise 50"
      },
      {
        "slot": "Laser",
        "item": "Kimura RYL33 Laser Light"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the Victus XMR.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Its short label is 27 SR 05 A. Apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/victus-xmr"
    }
  },
  {
    "id": "mw3-mp-bryson-890",
    "name": "Bryson 890",
    "className": "Shotgun",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Hipfire",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Bryson Choke"
      },
      {
        "slot": "Stock",
        "item": "Stockless Pistol Grip"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Bastion Angled Grip"
      },
      {
        "slot": "Laser",
        "item": "Verdant Hook Cylindrical"
      },
      {
        "slot": "Guard",
        "item": "Demo X50 Tactical Pump"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Hipfire Multiplayer build for the Bryson 890.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/bryson-890"
    }
  },
  {
    "id": "mw3-mp-lockwood-300",
    "name": "Lockwood 300",
    "className": "Shotgun",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Ads",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Bryson Series XII Choke"
      },
      {
        "slot": "Underbarrel",
        "item": "DR-6 Handstop"
      },
      {
        "slot": "Laser",
        "item": "Kimura RYL33 Laser Light"
      },
      {
        "slot": "TriggerAction",
        "item": "Maelstrom Dual Trigger"
      },
      {
        "slot": "Guard",
        "item": "Buck-Pro"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Ads Multiplayer build for the Lockwood 300.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/lockwood-300"
    }
  },
  {
    "id": "mw3-mp-p890",
    "name": "P890",
    "className": "Pistol",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Xten Harbinger"
      },
      {
        "slot": "Magazine",
        "item": "12 Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "FJX DVF60 Grip"
      },
      {
        "slot": "Ammunition",
        "item": ".45 Auto Low Grain Rounds"
      },
      {
        "slot": "TriggerAction",
        "item": "Bruen Express"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the P890.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/p890"
    }
  },
  {
    "id": "mw3-mp-50-gs",
    "name": ".50 GS",
    "className": "Pistol",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "EXF Fifty GS"
      },
      {
        "slot": "Barrel",
        "item": "SA Tyrant Fifty"
      },
      {
        "slot": "Magazine",
        "item": "10 Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "EXF Resistance Grip"
      },
      {
        "slot": "TriggerAction",
        "item": "SA Hare Trigger"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the .50 GS.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/50-gs"
    }
  },
  {
    "id": "mw3-mp-x13-auto",
    "name": "X13 Auto",
    "className": "Pistol",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "ZEHMN35 Compensated Flash Hider"
      },
      {
        "slot": "Barrel",
        "item": "Impact Point"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Pivot Vertical Grip"
      },
      {
        "slot": "Magazine",
        "item": "33 Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "FTAC OL-Z Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the X13 Auto.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/x13-auto"
    }
  },
  {
    "id": "mw3-mp-gs-magna",
    "name": "GS Magna",
    "className": "Pistol",
    "rankLabel": "D tier",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FTAC Fifty Comp"
      },
      {
        "slot": "Barrel",
        "item": "SA Tyrant Fifty"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Pivot Vertical Grip"
      },
      {
        "slot": "Magazine",
        "item": "13 Round Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "EXF Resistance Grip"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile Multiplayer build for the GS Magna.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/gs-magna"
    }
  },
  {
    "id": "mw3-mp-lachmann-762",
    "name": "Lachmann-762",
    "className": "Battle Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Semi-Automatic",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "Corio Eagleseye 2.5x"
      },
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Lachmann TCG-10"
      },
      {
        "slot": "Ammunition",
        "item": "7.62x51MM Low Grain"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Semi-Automatic Multiplayer build for the Lachmann-762.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Use it at 20-40 m with controlled bursts and keep a close-range SMG as a secondary.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/lachmann-762"
    }
  },
  {
    "id": "mw3-mp-so-14",
    "name": "SO-14",
    "className": "Battle Rifle",
    "rankLabel": "D tier",
    "roleLabel": "Versatile / Semi-Automatic",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quartermaster Suppressor"
      },
      {
        "slot": "Optic",
        "item": "Corio Eagleseye 2.5x"
      },
      {
        "slot": "Stock",
        "item": "FTac RTP-40 Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Bruen Pivot Vertical Grip"
      },
      {
        "slot": "Ammunition",
        "item": "7.62x51MM Low Grain"
      }
    ],
    "why": [
      "WarzoneLoadout.games mirrors CODMETAHUB's 119-weapon Modern Warfare 3 board and lists this Versatile / Semi-Automatic Multiplayer build for the SO-14.",
      "The build uses 5 attachments. WarzoneLoadout.games publishes no in-game import code. Apply the attachments by hand."
    ],
    "howTo": "Use it at 20-40 m with controlled bursts and keep a close-range SMG as a secondary.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WarzoneLoadout.games",
      "url": "https://warzoneloadout.games/mw3/so-14"
    }
  }
];

export const MW3_MP_WEAPONS: Weapon[] = [...RAW, ...EXTRA].map((weapon) => ({
  ...weapon,
  game: GAME_ID,
}));

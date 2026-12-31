import type { GameId, Weapon } from "./types";

const GAME_ID: GameId = "bo6-mp";

type RawWeapon = Omit<Weapon, "game">;

const RAW: RawWeapon[] = [
  {
    "id": "bo6-mp-amr-mod-4",
    "name": "AMR Mod 4",
    "className": "Sniper",
    "rankLabel": "#1 overall",
    "roleLabel": "Sniper",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Muzzle Brake"
      },
      {
        "slot": "Barrel",
        "item": "Gain-Twist Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Commando Grip"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Rapid Fire"
      },
      {
        "slot": "Stock Pad",
        "item": "Lightweight Pad"
      },
      {
        "slot": "Comb",
        "item": "Heavy Riser"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #1 overall in A tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/amr-mod-4"
    }
  },
  {
    "id": "bo6-mp-feng-82",
    "name": "Feng 82",
    "className": "LMG",
    "rankLabel": "#2 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Belt-Fed"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #2 overall in A tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/feng-82"
    }
  },
  {
    "id": "bo6-mp-cypher-091",
    "name": "Cypher 091",
    "className": "Assault Rifle",
    "rankLabel": "#3 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #3 overall in A tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/cypher-091"
    }
  },
  {
    "id": "bo6-mp-tr2",
    "name": "TR2",
    "className": "Marksman Rifle",
    "rankLabel": "#4 overall",
    "roleLabel": "Conversion Kit",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Compensator"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Full-Auto Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "CQB Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "TR2 CQB Auto Conversion"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #4 overall in A tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/tr2"
    }
  },
  {
    "id": "bo6-mp-ames-85",
    "name": "AMES 85",
    "className": "Assault Rifle",
    "rankLabel": "#5 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #5 overall in A tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/ames-85"
    }
  },
  {
    "id": "bo6-mp-asg-89",
    "name": "ASG-89",
    "className": "Shotgun",
    "rankLabel": "#6 overall",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Full Choke"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag II"
      },
      {
        "slot": "Rear Grip",
        "item": "CQB Grip"
      },
      {
        "slot": "Laser",
        "item": "Steady Aim Laser"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #6 overall in A tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/asg-89"
    }
  },
  {
    "id": "bo6-mp-merrick-556",
    "name": "Merrick 556",
    "className": "Assault Rifle",
    "rankLabel": "#7 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Reinforced Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Stock",
        "item": "Ergonomic Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #7 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/merrick-556"
    }
  },
  {
    "id": "bo6-mp-dresden-9mm",
    "name": "Dresden 9mm",
    "className": "SMG",
    "rankLabel": "#8 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Combat Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #8 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/dresden-9mm"
    }
  },
  {
    "id": "bo6-mp-krig-c",
    "name": "KRIG C",
    "className": "Assault Rifle",
    "rankLabel": "#9 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #9 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/krig-c"
    }
  },
  {
    "id": "bo6-mp-c9",
    "name": "C9",
    "className": "SMG",
    "rankLabel": "#10 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #10 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/c9"
    }
  },
  {
    "id": "bo6-mp-ksv",
    "name": "KSV",
    "className": "SMG",
    "rankLabel": "#11 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #11 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/ksv"
    }
  },
  {
    "id": "bo6-mp-ladra",
    "name": "Ladra",
    "className": "SMG",
    "rankLabel": "#12 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag II"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #12 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/ladra"
    }
  },
  {
    "id": "bo6-mp-ppsh-41",
    "name": "PPSh-41",
    "className": "SMG",
    "rankLabel": "#13 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "PPSh-41 Helical Magazine"
      },
      {
        "slot": "Stock",
        "item": "Ergonomic Stock"
      },
      {
        "slot": "Laser",
        "item": "Tactical Laser"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #13 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/ppsh-41"
    }
  },
  {
    "id": "bo6-mp-ffar-1",
    "name": "FFAR 1",
    "className": "Assault Rifle",
    "rankLabel": "#14 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Pad"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #14 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/ffar-1"
    }
  },
  {
    "id": "bo6-mp-as-val",
    "name": "AS VAL",
    "className": "Assault Rifle",
    "rankLabel": "#15 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Suppressed Reinforced Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag III"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #15 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/as-val"
    }
  },
  {
    "id": "bo6-mp-goblin-mk-2",
    "name": "GOBLIN MK 2",
    "className": "Assault Rifle",
    "rankLabel": "#16 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #16 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/goblin-mk-2"
    }
  },
  {
    "id": "bo6-mp-saug",
    "name": "SAUG",
    "className": "SMG",
    "rankLabel": "#17 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #17 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/saug"
    }
  },
  {
    "id": "bo6-mp-tanto-22",
    "name": "TANTO .22",
    "className": "SMG",
    "rankLabel": "#18 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #18 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/tanto-22"
    }
  },
  {
    "id": "bo6-mp-ak-74",
    "name": "AK-74",
    "className": "Assault Rifle",
    "rankLabel": "#19 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #19 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/ak-74"
    }
  },
  {
    "id": "bo6-mp-dm-10",
    "name": "DM-10",
    "className": "Marksman Rifle",
    "rankLabel": "#20 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Willis 3x"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Combat Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #20 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/dm-10"
    }
  },
  {
    "id": "bo6-mp-pu-21",
    "name": "PU-21",
    "className": "LMG",
    "rankLabel": "#21 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Fast Mag II"
      },
      {
        "slot": "Rear Grip",
        "item": "Quickdraw Grip"
      },
      {
        "slot": "Stock",
        "item": "Balanced Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #21 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/pu-21"
    }
  },
  {
    "id": "bo6-mp-gpr-91",
    "name": "GPR 91",
    "className": "Assault Rifle",
    "rankLabel": "#22 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #22 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/gpr-91"
    }
  },
  {
    "id": "bo6-mp-cr-56-amax",
    "name": "CR-56 Amax",
    "className": "Assault Rifle",
    "rankLabel": "#23 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #23 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/cr-56-amax"
    }
  },
  {
    "id": "bo6-mp-gpmg-7",
    "name": "GPMG-7",
    "className": "LMG",
    "rankLabel": "#24 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Belt-Fed"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #24 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/gpmg-7"
    }
  },
  {
    "id": "bo6-mp-jackal-pdw",
    "name": "JACKAL PDW",
    "className": "SMG",
    "rankLabel": "#25 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #25 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/jackal-pdw"
    }
  },
  {
    "id": "bo6-mp-hdr",
    "name": "HDR",
    "className": "Sniper",
    "rankLabel": "#26 overall",
    "roleLabel": "Sniper",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Gain-Twist Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Lightweight Handguard"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Commando Grip"
      },
      {
        "slot": "Stock",
        "item": "Heavy Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Rapid Fire"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #26 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/hdr"
    }
  },
  {
    "id": "bo6-mp-kompakt-92",
    "name": "KOMPAKT 92",
    "className": "SMG",
    "rankLabel": "#27 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Integrated Suppressor Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #27 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/kompakt-92"
    }
  },
  {
    "id": "bo6-mp-maelstrom",
    "name": "Maelstrom",
    "className": "Shotgun",
    "rankLabel": "#28 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag II"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "12 Gauge Slug"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #28 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/maelstrom"
    }
  },
  {
    "id": "bo6-mp-lr-7-62",
    "name": "LR 7.62",
    "className": "Sniper",
    "rankLabel": "#29 overall",
    "roleLabel": "Sniper",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Quickdraw Grip"
      },
      {
        "slot": "Stock",
        "item": "Heavy Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Rapid Fire"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #29 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/lr-7-62"
    }
  },
  {
    "id": "bo6-mp-lw3a1-frostline",
    "name": "LW3A1 Frostline",
    "className": "Sniper",
    "rankLabel": "#30 overall",
    "roleLabel": "Sniper",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Stock",
        "item": "Heavy Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Rapid Fire"
      },
      {
        "slot": "Comb",
        "item": "Commando Riser"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #30 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/lw3a1-frostline"
    }
  },
  {
    "id": "bo6-mp-model-l",
    "name": "MODEL L",
    "className": "Assault Rifle",
    "rankLabel": "#31 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #31 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/model-l"
    }
  },
  {
    "id": "bo6-mp-marine-sp",
    "name": "MARINE SP",
    "className": "Shotgun",
    "rankLabel": "#32 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Full Choke"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Stock",
        "item": "Combat Stock"
      },
      {
        "slot": "Laser",
        "item": "Steady Aim Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Rapid Fire"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #32 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/marine-sp"
    }
  },
  {
    "id": "bo6-mp-pp-919",
    "name": "PP-919",
    "className": "SMG",
    "rankLabel": "#33 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Fast Mag II"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #33 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/pp-919"
    }
  },
  {
    "id": "bo6-mp-kilo-141",
    "name": "KILO 141",
    "className": "Assault Rifle",
    "rankLabel": "#34 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Reinforced Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #34 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/kilo-141"
    }
  },
  {
    "id": "bo6-mp-svd",
    "name": "SVD",
    "className": "Sniper",
    "rankLabel": "#35 overall",
    "roleLabel": "Sniper",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Willis 3x"
      },
      {
        "slot": "Muzzle",
        "item": "Muzzle Brake"
      },
      {
        "slot": "Stock",
        "item": "Heavy Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Comb",
        "item": "Commando Riser"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #35 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/svd"
    }
  },
  {
    "id": "bo6-mp-pml-5-56",
    "name": "PML 5.56",
    "className": "LMG",
    "rankLabel": "#36 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Belt-Fed"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Combat Stock"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #36 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/pml-5-56"
    }
  },
  {
    "id": "bo6-mp-xm4",
    "name": "XM4",
    "className": "Assault Rifle",
    "rankLabel": "#37 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Reinforced Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #37 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/xm4"
    }
  },
  {
    "id": "bo6-mp-xmg",
    "name": "XMG",
    "className": "LMG",
    "rankLabel": "#38 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Belt-Fed"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #38 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/xmg"
    }
  },
  {
    "id": "bo6-mp-swat-5-56",
    "name": "SWAT 5.56",
    "className": "Marksman Rifle",
    "rankLabel": "#39 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "Full-Auto Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "SWAT 5.56 Grau Conversion"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #39 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/swat-5-56"
    }
  },
  {
    "id": "bo6-mp-essex-model-07",
    "name": "Essex Model 07",
    "className": "Marksman Rifle",
    "rankLabel": "#40 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Red Dot"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "CHF Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Handguard"
      },
      {
        "slot": "Magazine",
        "item": "Stripper Clip"
      },
      {
        "slot": "Stock",
        "item": "Cut-Off Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Rapid Fire"
      },
      {
        "slot": "Lever",
        "item": "Ergonomic Lever"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #40 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/essex-model-07"
    }
  },
  {
    "id": "bo6-mp-lc10",
    "name": "LC10",
    "className": "SMG",
    "rankLabel": "#41 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "G-Grip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #41 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/lc10"
    }
  },
  {
    "id": "bo6-mp-stryder-22",
    "name": "Stryder .22",
    "className": "Pistol",
    "rankLabel": "#42 overall",
    "roleLabel": "Conversion Kit",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator"
      },
      {
        "slot": "Rear Grip",
        "item": "CQB Grip"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Stryder .22 3-Round Burst Mod"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #42 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 4 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/stryder-22"
    }
  },
  {
    "id": "bo6-mp-abr-a1",
    "name": "ABR A1",
    "className": "Assault Rifle",
    "rankLabel": "#43 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      },
      {
        "slot": "Stock",
        "item": "Infiltrator Pad"
      },
      {
        "slot": "Laser",
        "item": "Strelok Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      },
      {
        "slot": "Comb",
        "item": "Ergonomic Riser"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #43 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/abr-a1"
    }
  },
  {
    "id": "bo6-mp-aek-973",
    "name": "AEK-973",
    "className": "Marksman Rifle",
    "rankLabel": "#44 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Fire Mods",
        "item": "Rapid Fire"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #44 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/aek-973"
    }
  },
  {
    "id": "bo6-mp-9mm-pm",
    "name": "9MM PM",
    "className": "Pistol",
    "rankLabel": "#45 overall",
    "roleLabel": "Conversion Kit",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Ported Compensator"
      },
      {
        "slot": "Barrel",
        "item": "9mm PM Skull Splitter"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #45 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/9mm-pm"
    }
  },
  {
    "id": "bo6-mp-tsarkov-7-62",
    "name": "Tsarkov 7.62",
    "className": "Marksman Rifle",
    "rankLabel": "#46 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Willis 3x"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Reinforced Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Fast Mag I"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Combat Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Springs"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #46 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 8 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/tsarkov-7-62"
    }
  },
  {
    "id": "bo6-mp-gravemark-357-revolver",
    "name": "Gravemark .357 Revolver",
    "className": "Pistol",
    "rankLabel": "#47 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Fast Mag II"
      },
      {
        "slot": "Stock",
        "item": "Akimbo Gravemark .357"
      },
      {
        "slot": "Laser",
        "item": "Steady Aim Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Rapid Fire"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #47 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/gravemark-357-revolver"
    }
  },
  {
    "id": "bo6-mp-d1-3-sector",
    "name": "D1.3 Sector",
    "className": "Special",
    "rankLabel": "#48 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Crossbar"
      },
      {
        "slot": "Stock",
        "item": "Overclocked Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #48 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 3 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its tool for the job it is built for and keep a primary that covers your main range.",
    "pairLabel": "Pair with",
    "pair": "A primary that covers your main range.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/d1-3-sector"
    }
  },
  {
    "id": "bo6-mp-sirin-9mm",
    "name": "Sirin 9mm",
    "className": "Special",
    "rankLabel": "#49 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Carry Handle Sight"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag I"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #49 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its tool for the job it is built for and keep a primary that covers your main range.",
    "pairLabel": "Pair with",
    "pair": "A primary that covers your main range.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/sirin-9mm"
    }
  },
  {
    "id": "bo6-mp-grekhova",
    "name": "Grekhova",
    "className": "Pistol",
    "rankLabel": "#50 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag III"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      },
      {
        "slot": "Stock",
        "item": "Weighted Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #50 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/grekhova"
    }
  },
  {
    "id": "bo6-mp-olympia",
    "name": "Olympia",
    "className": "Special",
    "rankLabel": "#51 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Stock",
        "item": "Cut-Off Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #51 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 1 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its tool for the job it is built for and keep a primary that covers your main range.",
    "pairLabel": "Pair with",
    "pair": "A primary that covers your main range.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/olympia"
    }
  },
  {
    "id": "bo6-mp-gs45",
    "name": "GS45",
    "className": "Pistol",
    "rankLabel": "#52 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Microflex"
      },
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Long Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag II"
      },
      {
        "slot": "Rear Grip",
        "item": "Ergonomic Grip"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #52 overall in D tier on the Black Ops 6 Multiplayer board.",
      "The recommended build uses 5 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/gs45"
    }
  },
  {
    "id": "bo6-mp-x52-resonator",
    "name": "X52 Resonator",
    "className": "Special",
    "rankLabel": "#42 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "CODMETAHUB lists it at #42 overall in D tier on the Black Ops 6 Multiplayer board (Dec 29, 2026 sync).",
      "CODMETAHUB's recommended build uses no attachments, so this sheet has no attachment list.",
      "CODMETAHUB publishes no loadout code for this board."
    ],
    "howTo": "Use its tool for the job it is built for and keep a primary that covers your main range.",
    "pairLabel": "Pair with",
    "pair": "A primary that covers your main range.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/x52-resonator"
    }
  },
  {
    "id": "bo6-mp-nail-gun",
    "name": "Nail Gun",
    "className": "Special",
    "rankLabel": "#52 overall",
    "roleLabel": "Versatile",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "CODMETAHUB lists it at #52 overall in D tier on the Black Ops 6 Multiplayer board (Dec 29, 2026 sync).",
      "CODMETAHUB's recommended build uses no attachments, so this sheet has no attachment list.",
      "CODMETAHUB publishes no loadout code for this board."
    ],
    "howTo": "Use its tool for the job it is built for and keep a primary that covers your main range.",
    "pairLabel": "Pair with",
    "pair": "A primary that covers your main range.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo6/nail-gun"
    }
  }
];

export const BO6_MP_WEAPONS: Weapon[] = RAW.map((weapon) => ({
  ...weapon,
  game: GAME_ID,
}));

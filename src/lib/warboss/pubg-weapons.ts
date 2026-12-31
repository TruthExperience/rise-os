// PUBG: Battlegrounds board.
// Source: Ethilos, guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2;
// Update 44.2 items read Dec 11, 2026). 47 table weapons: 45 recommended builds
// (1-5 slots) and 2 roster entries (P90 built-in sight only, Sawed-off no slots).
// The Repeating Crossbow (Update 44.2) is a third 0-attachment roster entry:
// Ethilos gives its rules only, not one recommended build. 48 weapons in all.
// Ethilos publishes no tier or share code. Attachments are looted in a match.
import type { GameId, Weapon } from "./types";

const GAME_ID: GameId = "pubg";
const RAW: Omit<Weapon, "game">[] = [
  {
    "id": "pubg-m416",
    "name": "M416",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "40"
      },
      {
        "label": "Fire rate",
        "value": "700 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.56"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Stock",
        "item": "Heavy Stock"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the M416 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (AR); Stock: Heavy Stock; Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-aug",
    "name": "AUG",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "40"
      },
      {
        "label": "Fire rate",
        "value": "720 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.56"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Sight",
        "item": "Holographic Sight"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the AUG in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (AR); Sight: Holographic Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-scar-l",
    "name": "SCAR-L",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "42"
      },
      {
        "label": "Fire rate",
        "value": "650 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.56"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Grip",
        "item": "Half Grip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the SCAR-L in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Grip: Half Grip; Magazine: Extended QuickDraw Mag (AR); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-g36c",
    "name": "G36C",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "41"
      },
      {
        "label": "Fire rate",
        "value": "700 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.56"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Sight",
        "item": "3x Scope"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the G36C in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (AR); Sight: 3x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-k2",
    "name": "K2",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "41"
      },
      {
        "label": "Fire rate",
        "value": "700 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.56"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the K2 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Magazine: Extended QuickDraw Mag (AR); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-m16a4",
    "name": "M16A4",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "43"
      },
      {
        "label": "Fire rate",
        "value": "770 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.56"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Stock",
        "item": "Tactical Stock"
      },
      {
        "slot": "Sight",
        "item": "4x Scope"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the M16A4 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Magazine: Extended QuickDraw Mag (AR); Stock: Tactical Stock; Sight: 4x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-mk47-mutant",
    "name": "Mk47 Mutant",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "49"
      },
      {
        "label": "Fire rate",
        "value": "930 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Sight",
        "item": "3x Scope"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the Mk47 Mutant in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (AR); Sight: 3x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-qbz",
    "name": "QBZ",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "42"
      },
      {
        "label": "Fire rate",
        "value": "650 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.56"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the QBZ in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (AR); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-ace32",
    "name": "ACE32",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "43"
      },
      {
        "label": "Fire rate",
        "value": "680 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Stock",
        "item": "Heavy Stock"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the ACE32 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (AR); Stock: Heavy Stock; Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-akm",
    "name": "AKM",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "48"
      },
      {
        "label": "Fire rate",
        "value": "600 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the AKM in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Magazine: Extended QuickDraw Mag (AR); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-beryl-m762",
    "name": "Beryl M762",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "44"
      },
      {
        "label": "Fire rate",
        "value": "700 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Grip",
        "item": "Half Grip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the Beryl M762 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Grip: Half Grip; Magazine: Extended QuickDraw Mag (AR); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-groza",
    "name": "Groza",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "47"
      },
      {
        "label": "Fire rate",
        "value": "740 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (AR/DMR)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the Groza in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (AR/DMR); Magazine: Extended QuickDraw Mag (AR); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-famas",
    "name": "FAMAS",
    "className": "Assault Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "39"
      },
      {
        "label": "Fire rate",
        "value": "900 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.56"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Sight",
        "item": "Holographic Sight"
      }
    ],
    "why": [
      "Ethilos lists this Assault Rifle build for the FAMAS in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Magazine: Extended QuickDraw Mag (AR); Sight: Holographic Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it for mid-range fights, tap or burst at longer range and keep a second gun for very close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-mk14-ebr",
    "name": "Mk14 EBR",
    "className": "DMR",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "54"
      },
      {
        "label": "Fire rate",
        "value": "400 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SR/DMR)"
      },
      {
        "slot": "Stock",
        "item": "Cheek Pad"
      },
      {
        "slot": "Sight",
        "item": "6x Scope"
      }
    ],
    "why": [
      "Ethilos lists this DMR build for the Mk14 EBR in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Magazine: Extended QuickDraw Mag (SR/DMR); Stock: Cheek Pad; Sight: 6x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it at mid to long range; tap slowly for control and keep an automatic gun for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-dragunov",
    "name": "Dragunov",
    "className": "DMR",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "53"
      },
      {
        "label": "Fire rate",
        "value": "180 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SR/DMR)"
      },
      {
        "slot": "Stock",
        "item": "Cheek Pad"
      },
      {
        "slot": "Sight",
        "item": "6x Scope"
      }
    ],
    "why": [
      "Ethilos lists this DMR build for the Dragunov in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Magazine: Extended QuickDraw Mag (SR/DMR); Stock: Cheek Pad; Sight: 6x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it at mid to long range; tap slowly for control and keep an automatic gun for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-slr",
    "name": "SLR",
    "className": "DMR",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "49"
      },
      {
        "label": "Fire rate",
        "value": "320 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SR/DMR)"
      },
      {
        "slot": "Stock",
        "item": "Cheek Pad"
      },
      {
        "slot": "Sight",
        "item": "6x Scope"
      }
    ],
    "why": [
      "Ethilos lists this DMR build for the SLR in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Magazine: Extended QuickDraw Mag (SR/DMR); Stock: Cheek Pad; Sight: 6x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it at mid to long range; tap slowly for control and keep an automatic gun for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-sks",
    "name": "SKS",
    "className": "DMR",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "47"
      },
      {
        "label": "Fire rate",
        "value": "350 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SR/DMR)"
      },
      {
        "slot": "Stock",
        "item": "Cheek Pad"
      },
      {
        "slot": "Sight",
        "item": "4x Scope"
      }
    ],
    "why": [
      "Ethilos lists this DMR build for the SKS in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (SR/DMR); Stock: Cheek Pad; Sight: 4x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it at mid to long range; tap slowly for control and keep an automatic gun for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-vss",
    "name": "VSS",
    "className": "DMR",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "45"
      },
      {
        "label": "Fire rate",
        "value": "700 rpm"
      },
      {
        "label": "Ammo",
        "value": "9mm"
      }
    ],
    "build": [
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SR/DMR)"
      },
      {
        "slot": "Stock",
        "item": "Cheek Pad"
      }
    ],
    "why": [
      "Ethilos lists this DMR build for the VSS in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Magazine: Extended QuickDraw Mag (SR/DMR); Stock: Cheek Pad.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it at mid to long range; tap slowly for control and keep an automatic gun for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-mk12",
    "name": "Mk12",
    "className": "DMR",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "43"
      },
      {
        "label": "Fire rate",
        "value": "330 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.56"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SR/DMR)"
      },
      {
        "slot": "Sight",
        "item": "6x Scope"
      }
    ],
    "why": [
      "Ethilos lists this DMR build for the Mk12 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (SR/DMR); Sight: 6x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it at mid to long range; tap slowly for control and keep an automatic gun for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-mini-14",
    "name": "Mini 14",
    "className": "DMR",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "42"
      },
      {
        "label": "Fire rate",
        "value": "330 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.56"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (AR)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SR/DMR)"
      },
      {
        "slot": "Sight",
        "item": "6x Scope"
      }
    ],
    "why": [
      "Ethilos lists this DMR build for the Mini 14 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (AR); Magazine: Extended QuickDraw Mag (SR/DMR); Sight: 6x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it at mid to long range; tap slowly for control and keep an automatic gun for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-awm",
    "name": "AWM",
    "className": "Sniper Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "105"
      },
      {
        "label": "Fire rate",
        "value": "20 rpm"
      },
      {
        "label": "Ammo",
        "value": ".300 Magnum"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (SR)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SR/DMR)"
      },
      {
        "slot": "Stock",
        "item": "Cheek Pad"
      },
      {
        "slot": "Sight",
        "item": "8x Scope"
      }
    ],
    "why": [
      "Ethilos lists this Sniper Rifle build for the AWM in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (SR); Magazine: Extended QuickDraw Mag (SR/DMR); Stock: Cheek Pad; Sight: 8x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it from cover at long range; take one careful shot and keep an SMG or AR for pushes.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-lynx-amr",
    "name": "Lynx AMR",
    "className": "Sniper Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "118"
      },
      {
        "label": "Fire rate",
        "value": "80 rpm"
      },
      {
        "label": "Ammo",
        "value": ".50 BMG"
      }
    ],
    "build": [
      {
        "slot": "Sight",
        "item": "8x Scope"
      }
    ],
    "why": [
      "Ethilos lists this Sniper Rifle build for the Lynx AMR in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Sight: 8x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it from cover at long range; take one careful shot and keep an SMG or AR for pushes.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-kar98k",
    "name": "Kar98k",
    "className": "Sniper Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "79"
      },
      {
        "label": "Fire rate",
        "value": "30 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (SR)"
      },
      {
        "slot": "Stock",
        "item": "Bullet Loops (SR)"
      },
      {
        "slot": "Sight",
        "item": "8x Scope"
      }
    ],
    "why": [
      "Ethilos lists this Sniper Rifle build for the Kar98k in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (SR); Stock: Bullet Loops (SR); Sight: 8x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it from cover at long range; take one careful shot and keep an SMG or AR for pushes.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-m24",
    "name": "M24",
    "className": "Sniper Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "75"
      },
      {
        "label": "Fire rate",
        "value": "30 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (SR)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SR/DMR)"
      },
      {
        "slot": "Stock",
        "item": "Cheek Pad"
      },
      {
        "slot": "Sight",
        "item": "8x Scope"
      }
    ],
    "why": [
      "Ethilos lists this Sniper Rifle build for the M24 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (SR); Magazine: Extended QuickDraw Mag (SR/DMR); Stock: Cheek Pad; Sight: 8x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it from cover at long range; take one careful shot and keep an SMG or AR for pushes.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-win94",
    "name": "Win94",
    "className": "Sniper Rifle",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "66"
      },
      {
        "label": "Fire rate",
        "value": "40 rpm"
      },
      {
        "label": "Ammo",
        "value": ".45 ACP"
      }
    ],
    "build": [
      {
        "slot": "Sight",
        "item": "2x Scope"
      }
    ],
    "why": [
      "Ethilos lists this Sniper Rifle build for the Win94 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Sight: 2x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it from cover at long range; take one careful shot and keep an SMG or AR for pushes.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-ump",
    "name": "UMP",
    "className": "SMG",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "42"
      },
      {
        "label": "Fire rate",
        "value": "670 rpm"
      },
      {
        "label": "Ammo",
        "value": "9mm"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (SMG)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SMG)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this SMG build for the UMP in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (SMG); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (SMG); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it inside buildings and at close range; pair it with an AR or DMR for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR or DMR for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-tommy-gun",
    "name": "Tommy Gun",
    "className": "SMG",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "40"
      },
      {
        "label": "Fire rate",
        "value": "750 rpm"
      },
      {
        "label": "Ammo",
        "value": "9mm"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (SMG)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SMG)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this SMG build for the Tommy Gun in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (SMG); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (SMG); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it inside buildings and at close range; pair it with an AR or DMR for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR or DMR for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-p90",
    "name": "P90",
    "className": "SMG",
    "rankLabel": "No attachment build",
    "roleLabel": "Battle Royale roster",
    "tier": "U",
    "tierLabel": "No attachments",
    "stats": [
      {
        "label": "Damage",
        "value": "35"
      },
      {
        "label": "Fire rate",
        "value": "1000 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.7mm"
      }
    ],
    "build": [],
    "copyExtras": [
      "Ethilos lists the P90 with a built-in Red Dot Sight and nothing else to attach."
    ],
    "why": [
      "Ethilos lists a built-in Red Dot Sight for the P90 and says there is nothing else to attach.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build.",
      "Ethilos publishes no tier or share code for this weapon."
    ],
    "howTo": "Use it inside buildings and at close range; pair it with an AR or DMR for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR or DMR for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-js9",
    "name": "JS9",
    "className": "SMG",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Fire rate",
        "value": "900 rpm"
      },
      {
        "label": "Ammo",
        "value": "9mm"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (SMG)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SMG)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this SMG build for the JS9 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (SMG); Magazine: Extended QuickDraw Mag (SMG); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it inside buildings and at close range; pair it with an AR or DMR for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR or DMR for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-mp5k",
    "name": "MP5K",
    "className": "SMG",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "32"
      },
      {
        "label": "Fire rate",
        "value": "900 rpm"
      },
      {
        "label": "Ammo",
        "value": "9mm"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (SMG)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SMG)"
      },
      {
        "slot": "Stock",
        "item": "Tactical Stock"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this SMG build for the MP5K in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (SMG); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (SMG); Stock: Tactical Stock; Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it inside buildings and at close range; pair it with an AR or DMR for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR or DMR for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-mp9",
    "name": "MP9",
    "className": "SMG",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "31"
      },
      {
        "label": "Fire rate",
        "value": "1000 rpm"
      },
      {
        "label": "Ammo",
        "value": "9mm"
      }
    ],
    "build": [
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SMG)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this SMG build for the MP9 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Magazine: Extended QuickDraw Mag (SMG); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it inside buildings and at close range; pair it with an AR or DMR for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR or DMR for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-vector",
    "name": "Vector",
    "className": "SMG",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "31"
      },
      {
        "label": "Fire rate",
        "value": "1110 rpm"
      },
      {
        "label": "Ammo",
        "value": "9mm"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator (SMG)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SMG)"
      },
      {
        "slot": "Stock",
        "item": "Tactical Stock"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this SMG build for the Vector in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Compensator (SMG); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (SMG); Stock: Tactical Stock; Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it inside buildings and at close range; pair it with an AR or DMR for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR or DMR for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-micro-uzi",
    "name": "Micro UZI",
    "className": "SMG",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "26"
      },
      {
        "label": "Fire rate",
        "value": "1260 rpm"
      },
      {
        "label": "Ammo",
        "value": "9mm"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (SMG)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SMG)"
      },
      {
        "slot": "Stock",
        "item": "Micro UZI Stock"
      }
    ],
    "why": [
      "Ethilos lists this SMG build for the Micro UZI in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (SMG); Magazine: Extended QuickDraw Mag (SMG); Stock: Micro UZI Stock.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it inside buildings and at close range; pair it with an AR or DMR for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR or DMR for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-rpd",
    "name": "RPD",
    "className": "LMG",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "43"
      },
      {
        "label": "Fire rate",
        "value": "750 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (AR)"
      },
      {
        "slot": "Stock",
        "item": "Tactical Stock"
      },
      {
        "slot": "Sight",
        "item": "3x Scope"
      }
    ],
    "why": [
      "Ethilos lists this LMG build for the RPD in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Magazine: Extended QuickDraw Mag (AR); Stock: Tactical Stock; Sight: 3x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it to hold lanes and suppress cover; go prone to control recoil and keep a lighter gun for rotations.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for rotations and close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-m249",
    "name": "M249",
    "className": "LMG",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "41"
      },
      {
        "label": "Fire rate",
        "value": "800 rpm"
      },
      {
        "label": "Ammo",
        "value": "5.56"
      }
    ],
    "build": [
      {
        "slot": "Sight",
        "item": "3x Scope"
      }
    ],
    "why": [
      "Ethilos lists this LMG build for the M249 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Sight: 3x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it to hold lanes and suppress cover; go prone to control recoil and keep a lighter gun for rotations.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for rotations and close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-mg3",
    "name": "MG3",
    "className": "LMG",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "42"
      },
      {
        "label": "Fire rate",
        "value": "990 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Sight",
        "item": "4x Scope"
      }
    ],
    "why": [
      "Ethilos lists this LMG build for the MG3 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Sight: 4x Scope.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it to hold lanes and suppress cover; go prone to control recoil and keep a lighter gun for rotations.",
    "pairLabel": "Pair with",
    "pair": "An SMG or AR for rotations and close fights.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-o12",
    "name": "O12",
    "className": "Shotgun",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "99"
      },
      {
        "label": "Fire rate",
        "value": "480 rpm"
      },
      {
        "label": "Ammo",
        "value": "12 Slug"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (AR/DMR)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SR/DMR)"
      },
      {
        "slot": "Stock",
        "item": "Tactical Stock"
      },
      {
        "slot": "Sight",
        "item": "Holographic Sight"
      }
    ],
    "why": [
      "Ethilos lists this Shotgun build for the O12 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (AR/DMR); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (SR/DMR); Stock: Tactical Stock; Sight: Holographic Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it in tight rooms and around cover; keep an AR or SMG for fights past close range.",
    "pairLabel": "Pair with",
    "pair": "An AR or SMG for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-dbs",
    "name": "DBS",
    "className": "Shotgun",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "28×9"
      },
      {
        "label": "Fire rate",
        "value": "400 rpm"
      },
      {
        "label": "Ammo",
        "value": "12 Gauge"
      }
    ],
    "build": [
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this Shotgun build for the DBS in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it in tight rooms and around cover; keep an AR or SMG for fights past close range.",
    "pairLabel": "Pair with",
    "pair": "An AR or SMG for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-s1897",
    "name": "S1897",
    "className": "Shotgun",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "26×9"
      },
      {
        "label": "Fire rate",
        "value": "80 rpm"
      },
      {
        "label": "Ammo",
        "value": "12 Gauge"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Choke"
      },
      {
        "slot": "Stock",
        "item": "Bullet Loops (shotgun)"
      }
    ],
    "why": [
      "Ethilos lists this Shotgun build for the S1897 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Choke; Stock: Bullet Loops (shotgun).",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it in tight rooms and around cover; keep an AR or SMG for fights past close range.",
    "pairLabel": "Pair with",
    "pair": "An AR or SMG for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-s686",
    "name": "S686",
    "className": "Shotgun",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "26×9"
      },
      {
        "label": "Fire rate",
        "value": "320 rpm"
      },
      {
        "label": "Ammo",
        "value": "12 Gauge"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Choke"
      },
      {
        "slot": "Stock",
        "item": "Bullet Loops (shotgun)"
      }
    ],
    "why": [
      "Ethilos lists this Shotgun build for the S686 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Choke; Stock: Bullet Loops (shotgun).",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it in tight rooms and around cover; keep an AR or SMG for fights past close range.",
    "pairLabel": "Pair with",
    "pair": "An AR or SMG for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-s12k",
    "name": "S12K",
    "className": "Shotgun",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "23×9"
      },
      {
        "label": "Fire rate",
        "value": "210 rpm"
      },
      {
        "label": "Ammo",
        "value": "12 Gauge"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Choke"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (SR/DMR)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this Shotgun build for the S12K in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Choke; Magazine: Extended QuickDraw Mag (SR/DMR); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it in tight rooms and around cover; keep an AR or SMG for fights past close range.",
    "pairLabel": "Pair with",
    "pair": "An AR or SMG for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-sawed-off",
    "name": "Sawed-off",
    "className": "Shotgun",
    "rankLabel": "No attachment build",
    "roleLabel": "Battle Royale roster",
    "tier": "U",
    "tierLabel": "No attachments",
    "stats": [
      {
        "label": "Damage",
        "value": "21×8"
      },
      {
        "label": "Fire rate",
        "value": "230 rpm"
      },
      {
        "label": "Ammo",
        "value": "12 Gauge"
      }
    ],
    "build": [],
    "copyExtras": [
      "No attachments fitted. Ethilos says the Sawed-off takes no attachments."
    ],
    "why": [
      "Ethilos says the Sawed-off takes no attachments.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build.",
      "Ethilos publishes no tier or share code for this weapon."
    ],
    "howTo": "Use it in tight rooms and around cover; keep an AR or SMG for fights past close range.",
    "pairLabel": "Pair with",
    "pair": "An AR or SMG for open ground.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-r1895",
    "name": "R1895",
    "className": "Handgun",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "64"
      },
      {
        "label": "Fire rate",
        "value": "280 rpm"
      },
      {
        "label": "Ammo",
        "value": "7.62"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (handgun)"
      }
    ],
    "why": [
      "Ethilos lists this Handgun build for the R1895 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (handgun).",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it as a backup or a fast close-range sidearm; keep your primary for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR, DMR or sniper as your primary.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-deagle",
    "name": "Deagle",
    "className": "Handgun",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "62"
      },
      {
        "label": "Fire rate",
        "value": "310 rpm"
      },
      {
        "label": "Ammo",
        "value": ".45 ACP"
      }
    ],
    "build": [
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (handgun)"
      },
      {
        "slot": "Sight",
        "item": "Red Dot Sight"
      }
    ],
    "why": [
      "Ethilos lists this Handgun build for the Deagle in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Magazine: Extended QuickDraw Mag (handgun); Sight: Red Dot Sight.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it as a backup or a fast close-range sidearm; keep your primary for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR, DMR or sniper as your primary.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-p92",
    "name": "P92",
    "className": "Handgun",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "34"
      },
      {
        "label": "Fire rate",
        "value": "570 rpm"
      },
      {
        "label": "Ammo",
        "value": "9mm"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (handgun)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (handgun)"
      }
    ],
    "why": [
      "Ethilos lists this Handgun build for the P92 in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (handgun); Magazine: Extended QuickDraw Mag (handgun).",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it as a backup or a fast close-range sidearm; keep your primary for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR, DMR or sniper as your primary.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-p18c",
    "name": "P18C",
    "className": "Handgun",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "23"
      },
      {
        "label": "Fire rate",
        "value": "1000 rpm"
      },
      {
        "label": "Ammo",
        "value": "9mm"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (handgun)"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (handgun)"
      }
    ],
    "why": [
      "Ethilos lists this Handgun build for the P18C in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (handgun); Magazine: Extended QuickDraw Mag (handgun).",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it as a backup or a fast close-range sidearm; keep your primary for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR, DMR or sniper as your primary.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-skorpion",
    "name": "Skorpion",
    "className": "Handgun",
    "rankLabel": "Ethilos PUBG build",
    "roleLabel": "Battle Royale build",
    "tier": "U",
    "tierLabel": "Ethilos PUBG build",
    "stats": [
      {
        "label": "Damage",
        "value": "22"
      },
      {
        "label": "Fire rate",
        "value": "860 rpm"
      },
      {
        "label": "Ammo",
        "value": "9mm"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor (handgun)"
      },
      {
        "slot": "Grip",
        "item": "Vertical Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Extended QuickDraw Mag (handgun)"
      },
      {
        "slot": "Stock",
        "item": "Tactical Stock"
      }
    ],
    "why": [
      "Ethilos lists this Handgun build for the Skorpion in its guide to every PUBG weapon, updated Dec 11, 2026 (patch 43.2; Update 44.2 items read Dec 11, 2026).",
      "It gives one pick for each slot this gun can take: Muzzle: Suppressor (handgun); Grip: Vertical Foregrip; Magazine: Extended QuickDraw Mag (handgun); Stock: Tactical Stock.",
      "Ethilos publishes no tier or share code for this build. PUBG attachments are found as loot during a match, so apply these picks as you find them."
    ],
    "howTo": "Use it as a backup or a fast close-range sidearm; keep your primary for open ground.",
    "pairLabel": "Pair with",
    "pair": "An AR, DMR or sniper as your primary.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  },
  {
    "id": "pubg-repeating-crossbow",
    "name": "Repeating Crossbow",
    "className": "Crossbow",
    "rankLabel": "No published build",
    "roleLabel": "Battle Royale roster",
    "tier": "U",
    "tierLabel": "No build published",
    "stats": [
      {
        "label": "Damage",
        "value": "71"
      },
      {
        "label": "Fire rate",
        "value": "80 rpm"
      },
      {
        "label": "Bullet speed",
        "value": "160 m/s"
      },
      {
        "label": "Bolts loaded",
        "value": "7"
      }
    ],
    "build": [],
    "copyExtras": [
      "No attachments fitted. Ethilos gives attachment rules only for the Repeating Crossbow, not one recommended build."
    ],
    "why": [
      "Ethilos's Update 44.2 note (read Dec 11, 2026) lists the Repeating Crossbow as a new weapon that is not yet in its 47-firearm table, so Ethilos publishes no recommended build for it.",
      "The same note gives its rules: only the Tactical Stock and scopes up to 6x, with no magazine attachments and no Heavy Stock. It loads 7 bolts and spawns on all maps.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build."
    ],
    "howTo": "Use it at close to mid range. Add a scope up to 6x and the Tactical Stock when you find them; it takes no magazine or Heavy Stock.",
    "pairLabel": "Pair with",
    "pair": "An AR or DMR for fights past its bolt range.",
    "source": {
      "name": "Ethilos",
      "url": "https://ethilos.fr/en/pubg/armes"
    }
  }
];

export const PUBG_WEAPONS: Weapon[] = RAW.map((weapon) => ({
  ...weapon,
  game: GAME_ID,
}));

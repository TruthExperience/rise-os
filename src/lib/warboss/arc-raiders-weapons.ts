// ARC Raiders board.
// Builds: coe.gg best attachments for every gun (all 26 guns, updated Dec 11,
// 2026). Tiers: CFNBoost weapon tier list, updated Dec 23, 2026. 21 guns have
// 1-4 recommended mods; Bantam, Dolabra, Equalizer, Jupiter and Rascal have no
// mod slots and show as 0-mod roster entries. No share codes.
import type { GameId, Weapon } from "./types";

const GAME_ID: GameId = "arc-raiders";
const RAW: Omit<Weapon, "game">[] = [
  {
    "id": "arc-anvil",
    "name": "Anvil",
    "className": "Hand Cannon",
    "rankLabel": "S tier",
    "roleLabel": "ARC Raiders build",
    "tier": "S",
    "tierLabel": "CFNBoost S tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Rare"
      },
      {
        "label": "Ammo",
        "value": "Heavy Ammo"
      },
      {
        "label": "Fire mode",
        "value": "single action"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Anvil in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Compensator II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Anvil in S tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it as a heavy sidearm for single shots; keep a primary for sustained fights.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or SMG for sustained fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-aphelion",
    "name": "Aphelion",
    "className": "Battle Rifle",
    "rankLabel": "A tier",
    "roleLabel": "ARC Raiders build",
    "tier": "A",
    "tierLabel": "CFNBoost A tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Legendary"
      },
      {
        "label": "Ammo",
        "value": "Energy Clip"
      },
      {
        "label": "Fire mode",
        "value": "2 round burst"
      }
    ],
    "build": [
      {
        "slot": "Underbarrel",
        "item": "Angled Grip II"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Aphelion in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Underbarrel: Angled Grip II; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Aphelion in A tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it at mid to long range with steady taps; keep an SMG or shotgun for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or assault rifle for close fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-arpeggio",
    "name": "Arpeggio",
    "className": "Assault Rifle",
    "rankLabel": "C tier",
    "roleLabel": "ARC Raiders build",
    "tier": "C",
    "tierLabel": "CFNBoost C tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Uncommon"
      },
      {
        "label": "Ammo",
        "value": "Medium Ammo"
      },
      {
        "label": "Fire mode",
        "value": "3 round burst"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator II"
      },
      {
        "slot": "Underbarrel",
        "item": "Angled Grip II"
      },
      {
        "slot": "Magazine",
        "item": "Extended Medium Mag III"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Arpeggio in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Compensator II; Underbarrel: Angled Grip II; Magazine: Extended Medium Mag III; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Arpeggio in C tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it as your main mid-range gun; control recoil with the muzzle and grip and keep a secondary for close fights.",
    "pairLabel": "Pair with",
    "pair": "A secondary gun or SMG for close fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-bantam",
    "name": "Bantam",
    "className": "Hand Cannon",
    "rankLabel": "B tier",
    "roleLabel": "No mod slots",
    "tier": "B",
    "tierLabel": "CFNBoost B tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Uncommon"
      },
      {
        "label": "Ammo",
        "value": "Heavy Ammo"
      },
      {
        "label": "Fire mode",
        "value": "double action"
      }
    ],
    "build": [],
    "copyExtras": [
      "No mod slots. coe.gg says this weapon takes no attachments."
    ],
    "why": [
      "coe.gg lists the Bantam in its all-26-guns guide and says it has no mod slots, so it takes no attachments.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a mod list.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Bantam in B tier.",
      "coe.gg publishes no share code."
    ],
    "howTo": "Use it as a heavy sidearm for single shots; keep a primary for sustained fights.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or SMG for sustained fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-bettina",
    "name": "Bettina",
    "className": "Assault Rifle",
    "rankLabel": "S tier",
    "roleLabel": "ARC Raiders build",
    "tier": "S",
    "tierLabel": "CFNBoost S tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Epic"
      },
      {
        "label": "Ammo",
        "value": "Heavy Ammo"
      },
      {
        "label": "Fire mode",
        "value": "fully automatic"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Muzzle Brake II"
      },
      {
        "slot": "Underbarrel",
        "item": "Horizontal Grip"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Bettina in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Muzzle Brake II; Underbarrel: Horizontal Grip; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Bettina in S tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it as your main mid-range gun; control recoil with the muzzle and grip and keep a secondary for close fights.",
    "pairLabel": "Pair with",
    "pair": "A secondary gun or SMG for close fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-bobcat",
    "name": "Bobcat",
    "className": "SMG",
    "rankLabel": "A tier",
    "roleLabel": "ARC Raiders build",
    "tier": "A",
    "tierLabel": "CFNBoost A tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Epic"
      },
      {
        "label": "Ammo",
        "value": "Light Ammo"
      },
      {
        "label": "Fire mode",
        "value": "fully automatic"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Muzzle Brake II"
      },
      {
        "slot": "Underbarrel",
        "item": "Horizontal Grip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Light Mag III"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Bobcat in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Muzzle Brake II; Underbarrel: Horizontal Grip; Magazine: Extended Light Mag III; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Bobcat in A tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it in close fights and inside buildings; keep a rifle or battle rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A rifle or battle rifle for open ground.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-burletta",
    "name": "Burletta",
    "className": "Pistol",
    "rankLabel": "C tier",
    "roleLabel": "ARC Raiders build",
    "tier": "C",
    "tierLabel": "CFNBoost C tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Uncommon"
      },
      {
        "label": "Ammo",
        "value": "Light Ammo"
      },
      {
        "label": "Fire mode",
        "value": "semi automatic"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator II"
      },
      {
        "slot": "Magazine",
        "item": "Extended Light Mag III"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Burletta in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Compensator II; Magazine: Extended Light Mag III.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Burletta in C tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it as a backup or fast sidearm; keep your primary for longer fights.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle, battle rifle or SMG as your primary.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-canto",
    "name": "Canto",
    "className": "SMG",
    "rankLabel": "B tier",
    "roleLabel": "ARC Raiders build",
    "tier": "B",
    "tierLabel": "CFNBoost B tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Rare"
      },
      {
        "label": "Ammo",
        "value": "Medium Ammo"
      },
      {
        "label": "Fire mode",
        "value": "fully automatic"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Muzzle Brake II"
      },
      {
        "slot": "Underbarrel",
        "item": "Horizontal Grip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Medium Mag III"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Canto in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Muzzle Brake II; Underbarrel: Horizontal Grip; Magazine: Extended Medium Mag III; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Canto in B tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it in close fights and inside buildings; keep a rifle or battle rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A rifle or battle rifle for open ground.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-dolabra",
    "name": "Dolabra",
    "className": "Shotgun",
    "rankLabel": "B tier",
    "roleLabel": "No mod slots",
    "tier": "B",
    "tierLabel": "CFNBoost B tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Legendary"
      },
      {
        "label": "Ammo",
        "value": "Energy Clip"
      },
      {
        "label": "Fire mode",
        "value": "semi automatic"
      }
    ],
    "build": [],
    "copyExtras": [
      "No mod slots. coe.gg says this weapon takes no attachments."
    ],
    "why": [
      "coe.gg lists the Dolabra in its all-26-guns guide and says it has no mod slots, so it takes no attachments.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a mod list.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Dolabra in B tier.",
      "coe.gg publishes no share code."
    ],
    "howTo": "Use it in tight spaces and doorways; keep a rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or battle rifle for open ground.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-equalizer",
    "name": "Equalizer",
    "className": "Special",
    "rankLabel": "A tier",
    "roleLabel": "No mod slots",
    "tier": "A",
    "tierLabel": "CFNBoost A tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Legendary"
      },
      {
        "label": "Ammo",
        "value": "Energy Clip"
      },
      {
        "label": "Fire mode",
        "value": "fully automatic"
      }
    ],
    "build": [],
    "copyExtras": [
      "No mod slots. coe.gg says this weapon takes no attachments."
    ],
    "why": [
      "coe.gg lists the Equalizer in its all-26-guns guide and says it has no mod slots, so it takes no attachments.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a mod list.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Equalizer in A tier.",
      "coe.gg publishes no share code."
    ],
    "howTo": "Use it for big ARC targets and break shields first; keep a normal gun for Raiders.",
    "pairLabel": "Pair with",
    "pair": "A normal gun for Raiders.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-ferro",
    "name": "Ferro",
    "className": "Battle Rifle",
    "rankLabel": "A tier",
    "roleLabel": "ARC Raiders build",
    "tier": "A",
    "tierLabel": "CFNBoost A tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Common"
      },
      {
        "label": "Ammo",
        "value": "Heavy Ammo"
      },
      {
        "label": "Fire mode",
        "value": "break action"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator II"
      },
      {
        "slot": "Underbarrel",
        "item": "Angled Grip II"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Ferro in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Compensator II; Underbarrel: Angled Grip II; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Ferro in A tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it at mid to long range with steady taps; keep an SMG or shotgun for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or assault rifle for close fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-hairpin",
    "name": "Hairpin",
    "className": "Pistol",
    "rankLabel": "C tier",
    "roleLabel": "ARC Raiders build",
    "tier": "C",
    "tierLabel": "CFNBoost C tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Common"
      },
      {
        "label": "Ammo",
        "value": "Light Ammo"
      },
      {
        "label": "Fire mode",
        "value": "slide action"
      }
    ],
    "build": [
      {
        "slot": "Magazine",
        "item": "Extended Light Mag III"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Hairpin in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Magazine: Extended Light Mag III.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Hairpin in C tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it as a backup or fast sidearm; keep your primary for longer fights.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle, battle rifle or SMG as your primary.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-hullcracker",
    "name": "Hullcracker",
    "className": "Special",
    "rankLabel": "S tier",
    "roleLabel": "ARC Raiders build",
    "tier": "S",
    "tierLabel": "CFNBoost S tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Epic"
      },
      {
        "label": "Ammo",
        "value": "Launcher Ammo"
      },
      {
        "label": "Fire mode",
        "value": "pump action"
      }
    ],
    "build": [
      {
        "slot": "Underbarrel",
        "item": "Angled Grip II"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Hullcracker in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Underbarrel: Angled Grip II; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Hullcracker in S tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it for big ARC targets and break shields first; keep a normal gun for Raiders.",
    "pairLabel": "Pair with",
    "pair": "A normal gun for Raiders.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-il-toro",
    "name": "Il Toro",
    "className": "Shotgun",
    "rankLabel": "B tier",
    "roleLabel": "ARC Raiders build",
    "tier": "B",
    "tierLabel": "CFNBoost B tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Uncommon"
      },
      {
        "label": "Ammo",
        "value": "Shotgun Ammo"
      },
      {
        "label": "Fire mode",
        "value": "pump action"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Shotgun Choke II"
      },
      {
        "slot": "Underbarrel",
        "item": "Angled Grip II"
      },
      {
        "slot": "Magazine",
        "item": "Extended Shotgun Mag III"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Il Toro in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Shotgun Choke II; Underbarrel: Angled Grip II; Magazine: Extended Shotgun Mag III; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Il Toro in B tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it in tight spaces and doorways; keep a rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or battle rifle for open ground.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-jupiter",
    "name": "Jupiter",
    "className": "Sniper Rifle",
    "rankLabel": "A tier",
    "roleLabel": "No mod slots",
    "tier": "A",
    "tierLabel": "CFNBoost A tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Legendary"
      },
      {
        "label": "Ammo",
        "value": "Energy Clip"
      },
      {
        "label": "Fire mode",
        "value": "bolt action"
      }
    ],
    "build": [],
    "copyExtras": [
      "No mod slots. coe.gg says this weapon takes no attachments."
    ],
    "why": [
      "coe.gg lists the Jupiter in its all-26-guns guide and says it has no mod slots, so it takes no attachments.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a mod list.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Jupiter in A tier.",
      "coe.gg publishes no share code."
    ],
    "howTo": "Use it from cover at long range; take careful shots and keep a close-range gun for pushes.",
    "pairLabel": "Pair with",
    "pair": "An SMG or assault rifle for close fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-kettle",
    "name": "Kettle",
    "className": "Assault Rifle",
    "rankLabel": "C tier",
    "roleLabel": "ARC Raiders build",
    "tier": "C",
    "tierLabel": "CFNBoost C tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Common"
      },
      {
        "label": "Ammo",
        "value": "Light Ammo"
      },
      {
        "label": "Fire mode",
        "value": "semi automatic"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator II"
      },
      {
        "slot": "Underbarrel",
        "item": "Angled Grip II"
      },
      {
        "slot": "Magazine",
        "item": "Extended Light Mag III"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Kettle in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Compensator II; Underbarrel: Angled Grip II; Magazine: Extended Light Mag III; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Kettle in C tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it as your main mid-range gun; control recoil with the muzzle and grip and keep a secondary for close fights.",
    "pairLabel": "Pair with",
    "pair": "A secondary gun or SMG for close fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-osprey",
    "name": "Osprey",
    "className": "Sniper Rifle",
    "rankLabel": "B tier",
    "roleLabel": "ARC Raiders build",
    "tier": "B",
    "tierLabel": "CFNBoost B tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Rare"
      },
      {
        "label": "Ammo",
        "value": "Medium Ammo"
      },
      {
        "label": "Fire mode",
        "value": "bolt action"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator II"
      },
      {
        "slot": "Underbarrel",
        "item": "Vertical Grip II"
      },
      {
        "slot": "Magazine",
        "item": "Extended Medium Mag III"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Osprey in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Compensator II; Underbarrel: Vertical Grip II; Magazine: Extended Medium Mag III; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Osprey in B tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it from cover at long range; take careful shots and keep a close-range gun for pushes.",
    "pairLabel": "Pair with",
    "pair": "An SMG or assault rifle for close fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-rascal",
    "name": "Rascal",
    "className": "Special",
    "rankLabel": "B tier",
    "roleLabel": "No mod slots",
    "tier": "B",
    "tierLabel": "CFNBoost B tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Rare"
      },
      {
        "label": "Ammo",
        "value": "Launcher Ammo"
      },
      {
        "label": "Fire mode",
        "value": "break action"
      }
    ],
    "build": [],
    "copyExtras": [
      "No mod slots. coe.gg says this weapon takes no attachments."
    ],
    "why": [
      "coe.gg lists the Rascal in its all-26-guns guide and says it has no mod slots, so it takes no attachments.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a mod list.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Rascal in B tier.",
      "coe.gg publishes no share code."
    ],
    "howTo": "Use it for big ARC targets and break shields first; keep a normal gun for Raiders.",
    "pairLabel": "Pair with",
    "pair": "A normal gun for Raiders.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-rattler",
    "name": "Rattler",
    "className": "Assault Rifle",
    "rankLabel": "B tier",
    "roleLabel": "ARC Raiders build",
    "tier": "B",
    "tierLabel": "CFNBoost B tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Common"
      },
      {
        "label": "Ammo",
        "value": "Medium Ammo"
      },
      {
        "label": "Fire mode",
        "value": "fully automatic"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Muzzle Brake II"
      },
      {
        "slot": "Underbarrel",
        "item": "Horizontal Grip"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Rattler in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Muzzle Brake II; Underbarrel: Horizontal Grip; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Rattler in B tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it as your main mid-range gun; control recoil with the muzzle and grip and keep a secondary for close fights.",
    "pairLabel": "Pair with",
    "pair": "A secondary gun or SMG for close fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-renegade",
    "name": "Renegade",
    "className": "Battle Rifle",
    "rankLabel": "A tier",
    "roleLabel": "ARC Raiders build",
    "tier": "A",
    "tierLabel": "CFNBoost A tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Rare"
      },
      {
        "label": "Ammo",
        "value": "Medium Ammo"
      },
      {
        "label": "Fire mode",
        "value": "lever action"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator II"
      },
      {
        "slot": "Magazine",
        "item": "Extended Medium Mag III"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Renegade in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Compensator II; Magazine: Extended Medium Mag III; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Renegade in A tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it at mid to long range with steady taps; keep an SMG or shotgun for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or assault rifle for close fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-stiletto",
    "name": "Stiletto",
    "className": "Battle Rifle",
    "rankLabel": "B tier",
    "roleLabel": "ARC Raiders build",
    "tier": "B",
    "tierLabel": "CFNBoost B tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Uncommon"
      },
      {
        "label": "Ammo",
        "value": "Light Ammo"
      },
      {
        "label": "Fire mode",
        "value": "semi automatic"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Compensator II"
      },
      {
        "slot": "Underbarrel",
        "item": "Angled Grip II"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Stiletto in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Compensator II; Underbarrel: Angled Grip II; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Stiletto in B tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it at mid to long range with steady taps; keep an SMG or shotgun for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or assault rifle for close fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-stitcher",
    "name": "Stitcher",
    "className": "SMG",
    "rankLabel": "B tier",
    "roleLabel": "ARC Raiders build",
    "tier": "B",
    "tierLabel": "CFNBoost B tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Common"
      },
      {
        "label": "Ammo",
        "value": "Light Ammo"
      },
      {
        "label": "Fire mode",
        "value": "fully automatic"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Muzzle Brake II"
      },
      {
        "slot": "Underbarrel",
        "item": "Horizontal Grip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Light Mag III"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Stitcher in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Muzzle Brake II; Underbarrel: Horizontal Grip; Magazine: Extended Light Mag III; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Stitcher in B tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it in close fights and inside buildings; keep a rifle or battle rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A rifle or battle rifle for open ground.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-tempest",
    "name": "Tempest",
    "className": "Assault Rifle",
    "rankLabel": "S tier",
    "roleLabel": "ARC Raiders build",
    "tier": "S",
    "tierLabel": "CFNBoost S tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Epic"
      },
      {
        "label": "Ammo",
        "value": "Medium Ammo"
      },
      {
        "label": "Fire mode",
        "value": "fully automatic"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Muzzle Brake II"
      },
      {
        "slot": "Underbarrel",
        "item": "Horizontal Grip"
      },
      {
        "slot": "Magazine",
        "item": "Extended Medium Mag III"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Tempest in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Muzzle Brake II; Underbarrel: Horizontal Grip; Magazine: Extended Medium Mag III.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Tempest in S tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it as your main mid-range gun; control recoil with the muzzle and grip and keep a secondary for close fights.",
    "pairLabel": "Pair with",
    "pair": "A secondary gun or SMG for close fights.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-torrente",
    "name": "Torrente",
    "className": "LMG",
    "rankLabel": "A tier",
    "roleLabel": "ARC Raiders build",
    "tier": "A",
    "tierLabel": "CFNBoost A tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Rare"
      },
      {
        "label": "Ammo",
        "value": "Medium Ammo"
      },
      {
        "label": "Fire mode",
        "value": "fully automatic"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Muzzle Brake II"
      },
      {
        "slot": "Magazine",
        "item": "Extended Medium Mag III"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Torrente in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Muzzle Brake II; Magazine: Extended Medium Mag III; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Torrente in A tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it to hold lanes and suppress groups; carry a lighter gun for fast fights.",
    "pairLabel": "Pair with",
    "pair": "A lighter gun for close fights and rotations.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-venator",
    "name": "Venator",
    "className": "Pistol",
    "rankLabel": "A tier",
    "roleLabel": "ARC Raiders build",
    "tier": "A",
    "tierLabel": "CFNBoost A tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Rare"
      },
      {
        "label": "Ammo",
        "value": "Medium Ammo"
      },
      {
        "label": "Fire mode",
        "value": "semi automatic"
      }
    ],
    "build": [
      {
        "slot": "Underbarrel",
        "item": "Angled Grip II"
      },
      {
        "slot": "Magazine",
        "item": "Extended Medium Mag III"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Venator in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Underbarrel: Angled Grip II; Magazine: Extended Medium Mag III.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Venator in A tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it as a backup or fast sidearm; keep your primary for longer fights.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle, battle rifle or SMG as your primary.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  },
  {
    "id": "arc-vulcano",
    "name": "Vulcano",
    "className": "Shotgun",
    "rankLabel": "A tier",
    "roleLabel": "ARC Raiders build",
    "tier": "A",
    "tierLabel": "CFNBoost A tier",
    "stats": [
      {
        "label": "Rarity",
        "value": "Epic"
      },
      {
        "label": "Ammo",
        "value": "Shotgun Ammo"
      },
      {
        "label": "Fire mode",
        "value": "semi automatic"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Shotgun Choke II"
      },
      {
        "slot": "Underbarrel",
        "item": "Angled Grip II"
      },
      {
        "slot": "Magazine",
        "item": "Extended Shotgun Mag III"
      },
      {
        "slot": "Stock",
        "item": "Stable Stock II"
      }
    ],
    "why": [
      "coe.gg lists this ARC Raiders build for the Vulcano in its guide to the best attachments for all 26 guns (updated Dec 11, 2026).",
      "It lists Muzzle: Shotgun Choke II; Underbarrel: Angled Grip II; Magazine: Extended Shotgun Mag III; Stock: Stable Stock II.",
      "CFNBoost's weapon tier list, updated Dec 23, 2026, places the Vulcano in A tier.",
      "coe.gg notes that the wiki's mod compatibility lists are not fully updated for some guns, so check each mod fits in game. coe.gg publishes no share code, so copy the slot list."
    ],
    "howTo": "Use it in tight spaces and doorways; keep a rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or battle rifle for open ground.",
    "source": {
      "name": "coe.gg",
      "url": "https://www.coe.gg/best-attachments"
    }
  }
];

export const ARC_RAIDERS_WEAPONS: Weapon[] = RAW.map((weapon) => ({
  ...weapon,
  game: GAME_ID,
}));

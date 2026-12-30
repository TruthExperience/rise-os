import type { GameId, Weapon } from "./types";

const GAME_ID: GameId = "bo7-zombies";

type RawWeapon = Omit<Weapon, "game">;

const RAW: RawWeapon[] = [
  {
    "id": "bo7-zombies-vst",
    "name": "VST",
    "className": "SMG",
    "rankLabel": "#1 overall",
    "roleLabel": "Zombies",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "271 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "350 ms"
      },
      {
        "label": "EaseScore",
        "value": "0.2/10"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Bowen X-25 IR"
      },
      {
        "slot": "Muzzle",
        "item": "Hawker Hybrid .45"
      },
      {
        "slot": "Barrel",
        "item": "11\" Ursine Barrel"
      },
      {
        "slot": "Magazine",
        "item": "MFS Glacial Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Quiver Control Grip"
      },
      {
        "slot": "Stock",
        "item": "Akimbo VST"
      },
      {
        "slot": "Laser",
        "item": "EAM ScatterLine Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "MFS 5.56M Defense Conversion"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #1 overall in Meta on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. CODMETAHUB lists N/A for the loadout code, so apply the attachments by hand."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/vst"
    }
  },
  {
    "id": "bo7-zombies-m34-novaline",
    "name": "M34 Novaline",
    "className": "Marksman Rifle",
    "rankLabel": "#2 overall",
    "roleLabel": "Zombies",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "284 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "286 ms"
      },
      {
        "label": "EaseScore",
        "value": "6.0/10"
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
        "item": "15\" Cyclops-03 Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Bowen Agile Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Bowen 762 Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Actuation-76 Grip"
      },
      {
        "slot": "Stock",
        "item": "Mil-Spec Light Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      }
    ],
    "code": "M03-2TKIF-FFL83-51",
    "why": [
      "CODMETAHUB lists it at #2 overall in Meta on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Kill from the back line and line up headshots. Keep a fast sidearm for zombies that get close.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for close defence.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/m34-novaline"
    }
  },
  {
    "id": "bo7-zombies-shadow-sk",
    "name": "Shadow SK",
    "className": "Sniper Rifle",
    "rankLabel": "#3 overall",
    "roleLabel": "Zombies",
    "tier": "S",
    "tierLabel": "Meta",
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
        "item": "17\" Thrust Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Progenitor Extended II"
      },
      {
        "slot": "Rear Grip",
        "item": "E-3 Billet Skeleton Grip"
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
        "item": "Shadow SK 12-Gauge Masterkey"
      }
    ],
    "code": "R02-C44Y3-JHKBK-11",
    "why": [
      "CODMETAHUB lists it at #3 overall in Meta on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Kill from the back line and line up headshots. Keep a fast sidearm for zombies that get close.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for close defence.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/shadow-sk"
    }
  },
  {
    "id": "bo7-zombies-mammoth",
    "name": "Mammoth",
    "className": "LMG",
    "rankLabel": "#4 overall",
    "roleLabel": "Zombies",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "294 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "294 ms"
      },
      {
        "label": "EaseScore",
        "value": "-0.4/10"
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
        "item": "15\" Grovel Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Zero Shift Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Reconfigure Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Furtive Grip"
      },
      {
        "slot": "Stock",
        "item": "Advantage Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      }
    ],
    "code": "L10-693JW-UQDY1-1",
    "why": [
      "CODMETAHUB lists it at #4 overall in Meta on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold a long lane with the trigger down and watch your ammo. Buy ammo crates and Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/mammoth"
    }
  },
  {
    "id": "bo7-zombies-sg-12",
    "name": "SG-12",
    "className": "Shotgun",
    "rankLabel": "#5 overall",
    "roleLabel": "Zombies",
    "tier": "S",
    "tierLabel": "Meta",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "18\" Crit-Strike Barrel"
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
        "item": "12 Gauge Slug"
      }
    ],
    "code": "C05-21WSX-8A6C8-NY11",
    "why": [
      "CODMETAHUB lists it at #5 overall in Meta on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Fight close and back away while firing. Aim for headshots and use Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for longer lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/sg-12"
    }
  },
  {
    "id": "bo7-zombies-warden-308",
    "name": "Warden 308",
    "className": "Marksman Rifle",
    "rankLabel": "#6 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kepler Custom WVT-08"
      },
      {
        "slot": "Muzzle",
        "item": "Lethal Tools Crown Comp"
      },
      {
        "slot": "Barrel",
        "item": "8\" Admonish Barrel"
      },
      {
        "slot": "Rear Grip",
        "item": "Scarab Grip"
      },
      {
        "slot": "Stock",
        "item": "Warden 308 Revolver Akimbo"
      },
      {
        "slot": "Laser",
        "item": "Convergence Box Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      },
      {
        "slot": "Comb",
        "item": "Warden 308 Badlands Pistol Kit"
      }
    ],
    "code": "M02-BFTE4-LWUCS-31",
    "why": [
      "CODMETAHUB lists it at #6 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Kill from the back line and line up headshots. Keep a fast sidearm for zombies that get close.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for close defence.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/warden-308"
    }
  },
  {
    "id": "bo7-zombies-m10-breacher",
    "name": "M10 Breacher",
    "className": "Shotgun",
    "rankLabel": "#7 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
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
      "CODMETAHUB lists it at #7 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 7 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Fight close and back away while firing. Aim for headshots and use Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for longer lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/m10-breacher"
    }
  },
  {
    "id": "bo7-zombies-xm325",
    "name": "XM325",
    "className": "LMG",
    "rankLabel": "#8 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "200 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "200 ms"
      },
      {
        "label": "EaseScore",
        "value": "6.2/10"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Bowen X-25 IR"
      },
      {
        "slot": "Muzzle",
        "item": "RL-7.62 Compensator"
      },
      {
        "slot": "Barrel",
        "item": "19.3\" R-556 Chief Barrel"
      },
      {
        "slot": "Rear Grip",
        "item": "Lucius-90 Grip"
      },
      {
        "slot": "Stock",
        "item": "XM325 Titan Wield"
      },
      {
        "slot": "Laser",
        "item": "MFS Motion Strike Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Accelerated Recoil System"
      }
    ],
    "code": "L02-2BK3Y-6REY5-51",
    "why": [
      "CODMETAHUB lists it at #8 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 7 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold a long lane with the trigger down and watch your ammo. Buy ammo crates and Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/xm325"
    }
  },
  {
    "id": "bo7-zombies-razor-9mm",
    "name": "Razor 9mm",
    "className": "SMG",
    "rankLabel": "#9 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "240 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "330 ms"
      },
      {
        "label": "EaseScore",
        "value": "7.1/10"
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
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Vice Grip"
      },
      {
        "slot": "Stock",
        "item": "RWL Stability Pad"
      },
      {
        "slot": "Laser",
        "item": "EMT3 Agile Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Razor 9mm Wildfire Conversion"
      }
    ],
    "code": "S03-2WA8H-RHMZ4-71",
    "why": [
      "CODMETAHUB lists it at #9 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 7 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/razor-9mm"
    }
  },
  {
    "id": "bo7-zombies-gremlin",
    "name": "Gremlin",
    "className": "SMG",
    "rankLabel": "#10 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "224 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "256 ms"
      },
      {
        "label": "EaseScore",
        "value": "4.9/10"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Redwell Shade-X Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "11\" Sinter Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Procural Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Terse Grip"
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
    "code": "S16-3MHUI-7S531",
    "why": [
      "CODMETAHUB lists it at #10 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 7 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/gremlin"
    }
  },
  {
    "id": "bo7-zombies-kogot-7",
    "name": "Kogot-7",
    "className": "SMG",
    "rankLabel": "#11 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "126 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "241 ms"
      },
      {
        "label": "EaseScore",
        "value": "-0.7/10"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "EAM Dyad xL"
      },
      {
        "slot": "Muzzle",
        "item": "Hawker Ported Comp"
      },
      {
        "slot": "Barrel",
        "item": "10.2\" TZ-IncIsor Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Vex Expanse Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Rhinebeck Grip"
      },
      {
        "slot": "Stock",
        "item": "MFS Kogot-7 Akimbo"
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
    "code": "S10-L5W86-B8JWU-31",
    "why": [
      "CODMETAHUB lists it at #11 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/kogot-7"
    }
  },
  {
    "id": "bo7-zombies-akita",
    "name": "Akita",
    "className": "Shotgun",
    "rankLabel": "#12 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Greaves AccuSpot 3x"
      },
      {
        "slot": "Muzzle",
        "item": "Fang Modified Choke"
      },
      {
        "slot": "Barrel",
        "item": "9.4\" Phobos Heavy Barrel"
      },
      {
        "slot": "Rear Grip",
        "item": "Pioneer Blaze Grip"
      },
      {
        "slot": "Stock",
        "item": "Akita Scorchlink Akimbo"
      },
      {
        "slot": "Laser",
        "item": "EAM ScatterLine Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "12 Gauge Short Slug"
      }
    ],
    "code": "C03-2JE7B-NUIMI-SY11",
    "why": [
      "CODMETAHUB lists it at #12 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 7 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Fight close and back away while firing. Aim for headshots and use Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for longer lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/akita"
    }
  },
  {
    "id": "bo7-zombies-ds20-mirage",
    "name": "DS20 Mirage",
    "className": "Assault Rifle",
    "rankLabel": "#13 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "288 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "338 ms"
      },
      {
        "label": "EaseScore",
        "value": "6.1/10"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Titan-R 5.56 Compensator"
      },
      {
        "slot": "Barrel",
        "item": "17.1\" Abdicator Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "DS20 Mirage Dual Fire Kit"
      },
      {
        "slot": "Magazine",
        "item": "Griffon Reserve Extended Ii"
      },
      {
        "slot": "Rear Grip",
        "item": "Ulysses Grip"
      },
      {
        "slot": "Stock",
        "item": "Stratagem Tight Stock"
      },
      {
        "slot": "Laser",
        "item": "Convergence Box Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      }
    ],
    "code": "A05-TTVIK-6MYFU-51",
    "why": [
      "CODMETAHUB lists it at #13 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/ds20-mirage"
    }
  },
  {
    "id": "bo7-zombies-coda-9",
    "name": "CODA 9",
    "className": "Pistol",
    "rankLabel": "#14 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "299 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "447 ms"
      },
      {
        "label": "TTK 40–80 m",
        "value": "643 ms"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Hawker Ported Comp"
      },
      {
        "slot": "Barrel",
        "item": "4.9\" Omen Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Hellgate Stick Mag"
      },
      {
        "slot": "Stock",
        "item": "Coda 9 Adaptive Discharge Mod (HipFire)"
      },
      {
        "slot": "Laser",
        "item": "Convergence Box Laser"
      }
    ],
    "code": "P03-LXRKJ-2ZB11",
    "why": [
      "CODMETAHUB lists it at #14 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 5 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Keep it as a fast backup or build it for akimbo close fights. Aim for headshots and upgrade it when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for the main horde.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/coda-9"
    }
  },
  {
    "id": "bo7-zombies-jager-45",
    "name": "Jäger 45",
    "className": "Pistol",
    "rankLabel": "#15 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "303 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "430 ms"
      },
      {
        "label": "TTK 40–80 m",
        "value": "714 ms"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Hawker Ported Comp"
      },
      {
        "slot": "Barrel",
        "item": "9.6\" MFS Vital Ace Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Goliath-X Extended+"
      },
      {
        "slot": "Stock",
        "item": "Akimbo Jäger 45"
      },
      {
        "slot": "Laser",
        "item": "Vector Sync Laser"
      }
    ],
    "code": "P01-AAEBZ-5YCNQ-11",
    "why": [
      "CODMETAHUB lists it at #15 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 5 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Keep it as a fast backup or build it for akimbo close fights. Aim for headshots and upgrade it when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for the main horde.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/jager-45"
    }
  },
  {
    "id": "bo7-zombies-sturmwolf-45",
    "name": "Sturmwolf 45",
    "className": "SMG",
    "rankLabel": "#16 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "300 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "417 ms"
      },
      {
        "label": "EaseScore",
        "value": "0.1/10"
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
        "item": "15\" Regnant Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "MFS Tigris .40 Cal Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Motley Light Grip"
      },
      {
        "slot": "Stock",
        "item": "Itinerant Light Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Spring Assembly"
      }
    ],
    "code": "S07-2W296-BEF9Y-51",
    "why": [
      "CODMETAHUB lists it at #16 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/sturmwolf-45"
    }
  },
  {
    "id": "bo7-zombies-dravec-45",
    "name": "Dravec 45",
    "className": "SMG",
    "rankLabel": "#17 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "257 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "527 ms"
      },
      {
        "label": "EaseScore",
        "value": "3.8/10"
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
        "item": "16.5\" Predator Barrel"
      },
      {
        "slot": "Magazine",
        "item": "Dravec 45 Aftermath Vertical Magazine"
      },
      {
        "slot": "Rear Grip",
        "item": "Vantix-8 Grip"
      },
      {
        "slot": "Stock",
        "item": "EAM Heritage Stock"
      },
      {
        "slot": "Laser",
        "item": "VAS Precision Shift Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Accelerated Recoil System"
      }
    ],
    "code": "S04-2WF86-Z6XZS-51",
    "why": [
      "CODMETAHUB lists it at #17 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/dravec-45"
    }
  },
  {
    "id": "bo7-zombies-carbon-57",
    "name": "Carbon 57",
    "className": "SMG",
    "rankLabel": "#18 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "288 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "430 ms"
      },
      {
        "label": "EaseScore",
        "value": "3.6/10"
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
        "item": "10.2\" EX-3 Heavy Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Carbon 57 Fabricator Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Goliath Steady Grip"
      },
      {
        "slot": "Stock",
        "item": "Graph-Aero Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Accelerated Recoil System"
      }
    ],
    "code": "S05-2W29F-6Q2XW-51",
    "why": [
      "CODMETAHUB lists it at #18 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/carbon-57"
    }
  },
  {
    "id": "bo7-zombies-ryden-45k",
    "name": "Ryden 45K",
    "className": "SMG",
    "rankLabel": "#19 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "264 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "407 ms"
      },
      {
        "label": "EaseScore",
        "value": "4.7/10"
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
        "item": "10.5\" Slim-Mod Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "EAM Lightpath Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Forward Breach Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Bounty Grip"
      },
      {
        "slot": "Stock",
        "item": "MFS Full Stock+"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      }
    ],
    "code": "S01-2W29F-6PWUQ-51",
    "why": [
      "CODMETAHUB lists it at #19 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/ryden-45k"
    }
  },
  {
    "id": "bo7-zombies-vmp",
    "name": "VMP",
    "className": "SMG",
    "rankLabel": "#20 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "264 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "401 ms"
      },
      {
        "label": "TTK 40–80 m",
        "value": "589 ms"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "FANG HoverPoint ELO"
      },
      {
        "slot": "Muzzle",
        "item": "Hawker Series 45"
      },
      {
        "slot": "Barrel",
        "item": "11.5\" Impaler Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Dapple Capacity Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "MFS Tactical Command Grip"
      },
      {
        "slot": "Stock",
        "item": "Greaves Valour Pad"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      }
    ],
    "code": "S14-2W299-6PK6S-31",
    "why": [
      "CODMETAHUB lists it at #20 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/vmp"
    }
  },
  {
    "id": "bo7-zombies-mpc-25",
    "name": "MPC-25",
    "className": "SMG",
    "rankLabel": "#21 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "349 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "535 ms"
      },
      {
        "label": "EaseScore",
        "value": "9.5/10"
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
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Coachwhip Fast Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Magnate Grip"
      },
      {
        "slot": "Stock",
        "item": "Viper Wire Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      },
      {
        "slot": "Barrel",
        "item": "8.6\" MFS Stratus-X Barrel"
      }
    ],
    "code": "S06-2W29F-6PWMF-51",
    "why": [
      "CODMETAHUB lists it at #21 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/mpc-25"
    }
  },
  {
    "id": "bo7-zombies-1911-pistol",
    "name": "1911 Pistol",
    "className": "Pistol",
    "rankLabel": "#22 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "33 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "140 ms"
      },
      {
        "label": "TTK 40–80 m",
        "value": "230 ms"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "MFS Overdrive Auto-Brake"
      },
      {
        "slot": "Magazine",
        "item": "Rigel Extended II"
      },
      {
        "slot": "Stock",
        "item": "Akimbo 1911"
      },
      {
        "slot": "Laser",
        "item": "Vector Sync Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      }
    ],
    "code": "P07-AABQ1-587VN-31",
    "why": [
      "CODMETAHUB lists it at #22 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 5 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Keep it as a fast backup or build it for akimbo close fights. Aim for headshots and upgrade it when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for the main horde.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/1911-pistol"
    }
  },
  {
    "id": "bo7-zombies-cbrs-3",
    "name": "CBRS-3",
    "className": "SMG",
    "rankLabel": "#23 overall",
    "roleLabel": "Zombies",
    "tier": "A",
    "tierLabel": "A tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "260 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "430 ms"
      },
      {
        "label": "EaseScore",
        "value": "3.7/10"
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
        "item": "13.7\" LTI Subdue Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Redwell Sprocket Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Intrepid Grip"
      },
      {
        "slot": "Stock",
        "item": "Casino Light Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Accelerated Recoil System"
      }
    ],
    "code": "S15-2W29H-ZHF3D-11",
    "why": [
      "CODMETAHUB lists it at #23 overall in A tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/cbrs-3"
    }
  },
  {
    "id": "bo7-zombies-voyak-kt-3",
    "name": "Voyak KT-3",
    "className": "Assault Rifle",
    "rankLabel": "#24 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "276 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "351 ms"
      },
      {
        "label": "EaseScore",
        "value": "3.2/10"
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
        "item": "17.6\" LTI Grav-4 Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Sapper Guard Handstop"
      },
      {
        "slot": "Magazine",
        "item": "SK-Garrison Drum"
      },
      {
        "slot": "Stock",
        "item": "Ridgeway Pad"
      },
      {
        "slot": "Laser",
        "item": "MFS Anti-Dispersion Module"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "A09-34THF-1D6MJ-51",
    "why": [
      "CODMETAHUB lists it at #24 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/voyak-kt-3"
    }
  },
  {
    "id": "bo7-zombies-rk-9",
    "name": "RK-9",
    "className": "SMG",
    "rankLabel": "#25 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "234 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "352 ms"
      },
      {
        "label": "EaseScore",
        "value": "8.9/10"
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
        "item": "11.3\" Blackstar Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "MFS Ironlung Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Ascot Drum Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Nanopulse Grip"
      },
      {
        "slot": "Stock",
        "item": "Nightfall Rapid Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Enhanced Cycle System"
      }
    ],
    "code": "S02-2W26M-MQBZN-31",
    "why": [
      "CODMETAHUB lists it at #25 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/rk-9"
    }
  },
  {
    "id": "bo7-zombies-rev-46",
    "name": "REV-46",
    "className": "SMG",
    "rankLabel": "#26 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "270 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "401 ms"
      },
      {
        "label": "EaseScore",
        "value": "4.0/10"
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
        "slot": "Underbarrel",
        "item": "Strider Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Komodo Drum Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "LTI Integrity Grip"
      },
      {
        "slot": "Stock",
        "item": "MFS Reforge Flip Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      },
      {
        "slot": "Barrel",
        "item": "Tokay Hunter Barrel"
      }
    ],
    "code": "S09-LFIE1-9CNE7-31",
    "why": [
      "CODMETAHUB lists it at #26 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/rev-46"
    }
  },
  {
    "id": "bo7-zombies-ak-27",
    "name": "AK-27",
    "className": "Assault Rifle",
    "rankLabel": "#27 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "264 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "326 ms"
      },
      {
        "label": "EaseScore",
        "value": "5.9/10"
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
        "item": "17.6\" Vandal Heavy Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Strider Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Saber Pack Heavy Drum"
      },
      {
        "slot": "Rear Grip",
        "item": "Czar Control Grip"
      },
      {
        "slot": "Stock",
        "item": "Caliban Light Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "A02-34FGE-EITVJ-51",
    "why": [
      "CODMETAHUB lists it at #27 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/ak-27"
    }
  },
  {
    "id": "bo7-zombies-m15-mod-0",
    "name": "M15 Mod 0",
    "className": "Assault Rifle",
    "rankLabel": "#28 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "200 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "200 ms"
      },
      {
        "label": "EaseScore",
        "value": "3.3/10"
      }
    ],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Caravan-H2 Grip"
      },
      {
        "slot": "Stock",
        "item": "Telescopic Stock"
      },
      {
        "slot": "Laser",
        "item": "5mw Lockstep Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "M15 Mod 0 AMR .50 Cal Kit"
      }
    ],
    "code": "A01-32TV6-58WDH-X311",
    "why": [
      "CODMETAHUB lists it at #28 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 6 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/m15-mod-0"
    }
  },
  {
    "id": "bo7-zombies-sokol-545",
    "name": "Sokol 545",
    "className": "LMG",
    "rankLabel": "#29 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "206 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "208 ms"
      },
      {
        "label": "EaseScore",
        "value": "9.1/10"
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
        "item": "18.2\" Parlous Heavy Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Envoy Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Invective Expansion Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "SWF Garrote Grip"
      },
      {
        "slot": "Stock",
        "item": "Voda Flounce Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "L04-2R4V5-9Q1DQ-51",
    "why": [
      "CODMETAHUB lists it at #29 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold a long lane with the trigger down and watch your ammo. Buy ammo crates and Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/sokol-545"
    }
  },
  {
    "id": "bo7-zombies-tr51-para",
    "name": "TR51 Para",
    "className": "Assault Rifle",
    "rankLabel": "#30 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "204 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "277 ms"
      },
      {
        "label": "TTK 40–80 m",
        "value": "444 ms"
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
        "item": "17\" VAS Orsino Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Carus Capacity Mag"
      },
      {
        "slot": "Stock",
        "item": "Talisman Light Stock"
      },
      {
        "slot": "Laser",
        "item": "5mw Lockstep Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "7.62 NATO FMJ"
      }
    ],
    "code": "A17-2JDGL-TLDDG-8F11",
    "why": [
      "CODMETAHUB lists it at #30 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/tr51-para"
    }
  },
  {
    "id": "bo7-zombies-fg42",
    "name": "FG42",
    "className": "Assault Rifle",
    "rankLabel": "#31 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "193 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "276 ms"
      },
      {
        "label": "EaseScore",
        "value": "5.5/10"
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
        "item": "16\" Bandolier Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Retainer Handguard"
      },
      {
        "slot": "Magazine",
        "item": "Debase Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Exposure Grip"
      },
      {
        "slot": "Stock",
        "item": "MFS Ambilateral Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "A16-AV4T6-T8LL5-1",
    "why": [
      "CODMETAHUB lists it at #31 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/fg42"
    }
  },
  {
    "id": "bo7-zombies-m8a1",
    "name": "M8A1",
    "className": "Marksman Rifle",
    "rankLabel": "#32 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "300 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "364 ms"
      },
      {
        "label": "EaseScore",
        "value": "14.4/10"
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
        "item": "M8A1 Autostrike-X8 Conversion"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Redline Capacity Drum"
      },
      {
        "slot": "Stock",
        "item": "VAS Barrage-01 Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "M01-2TVYV-DN7SU-51",
    "why": [
      "CODMETAHUB lists it at #32 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Kill from the back line and line up headshots. Keep a fast sidearm for zombies that get close.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for close defence.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/m8a1"
    }
  },
  {
    "id": "bo7-zombies-echo-12",
    "name": "Echo 12",
    "className": "Shotgun",
    "rankLabel": "#33 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Lethal Tools ELO"
      },
      {
        "slot": "Muzzle",
        "item": "LTI Stentorian Brake"
      },
      {
        "slot": "Barrel",
        "item": "15\" Ghostline Barrel"
      },
      {
        "slot": "Rear Grip",
        "item": "EAM Ignition Grip"
      },
      {
        "slot": "Stock",
        "item": "Greaves Stalker Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Fire Mods",
        "item": "Echo 12 Backlash Launcher Kit"
      }
    ],
    "code": "C02-B6FDR-6HPJ1-1",
    "why": [
      "CODMETAHUB lists it at #33 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 7 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Fight close and back away while firing. Aim for headshots and use Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for longer lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/echo-12"
    }
  },
  {
    "id": "bo7-zombies-peacekeeper-mk1",
    "name": "Peacekeeper Mk1",
    "className": "Assault Rifle",
    "rankLabel": "#34 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "280 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "344 ms"
      },
      {
        "label": "EaseScore",
        "value": "5.9/10"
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
        "item": "25\" EAM Heavy Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Barrage Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Kinetix-Mk 1 Grip"
      },
      {
        "slot": "Stock",
        "item": "MFS Counterforce-C1 Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "A06-34FGE-EITRS-51",
    "why": [
      "CODMETAHUB lists it at #34 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/peacekeeper-mk1"
    }
  },
  {
    "id": "bo7-zombies-mxr-17",
    "name": "MXR-17",
    "className": "Assault Rifle",
    "rankLabel": "#35 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "240 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "241 ms"
      },
      {
        "label": "EaseScore",
        "value": "1.2/10"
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
        "item": "17\" Greaves Scourge Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Rhodes Drum Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Fissure Grip"
      },
      {
        "slot": "Stock",
        "item": "Greaves Covenant Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      }
    ],
    "code": "A03-36W7E-5T5AN-51",
    "why": [
      "CODMETAHUB lists it at #35 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/mxr-17"
    }
  },
  {
    "id": "bo7-zombies-an-94",
    "name": "AN-94",
    "className": "Assault Rifle",
    "rankLabel": "#36 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "282 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "308 ms"
      },
      {
        "label": "EaseScore",
        "value": "4.2/10"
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
        "item": "15\" Benthic Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Rexford Extended II"
      },
      {
        "slot": "Rear Grip",
        "item": "Chatham Control Grip"
      },
      {
        "slot": "Stock",
        "item": "Pro-Am Mobility Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Springs"
      }
    ],
    "code": "A13-34FDP-PA5N5-51",
    "why": [
      "CODMETAHUB lists it at #36 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/an-94"
    }
  },
  {
    "id": "bo7-zombies-vs-recon",
    "name": "VS Recon",
    "className": "Sniper Rifle",
    "rankLabel": "#37 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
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
        "item": "17\" RistRauch Nimbus Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Breacher Hanguard"
      },
      {
        "slot": "Rear Grip",
        "item": "R-1 Shelf Grip"
      },
      {
        "slot": "Stock",
        "item": "Contra Light Pad"
      },
      {
        "slot": "Laser",
        "item": "5mw Lockstep Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "VS Rebound Havoc Repeater"
      }
    ],
    "code": "R01-32TQ3-F27QH-JL11",
    "why": [
      "CODMETAHUB lists it at #37 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Kill from the back line and line up headshots. Keep a fast sidearm for zombies that get close.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for close defence.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/vs-recon"
    }
  },
  {
    "id": "bo7-zombies-maddox-rfb",
    "name": "Maddox RFB",
    "className": "Assault Rifle",
    "rankLabel": "#38 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "249 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "376 ms"
      },
      {
        "label": "EaseScore",
        "value": "6.2/10"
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
        "item": "19\" Virtuous-Op Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Mandible Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "VAS Spire Grip"
      },
      {
        "slot": "Stock",
        "item": "Voltaic Light Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Spring"
      }
    ],
    "code": "A11-34FJ6-XIIAB-31",
    "why": [
      "CODMETAHUB lists it at #38 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/maddox-rfb"
    }
  },
  {
    "id": "bo7-zombies-vx-compact",
    "name": "VX Compact",
    "className": "Assault Rifle",
    "rankLabel": "#39 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "290 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "310 ms"
      },
      {
        "label": "EaseScore",
        "value": "6.7/10"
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
        "item": "13\" Promontory Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VAS Convergence Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "MFS Impetus Fast Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "LTI Bulford Grip"
      },
      {
        "slot": "Stock",
        "item": "Lactic Light Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Recoil Sync Unit"
      }
    ],
    "code": "A14-34FKM-X4A1D-51",
    "why": [
      "CODMETAHUB lists it at #39 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/vx-compact"
    }
  },
  {
    "id": "bo7-zombies-mk35-isr",
    "name": "MK35 ISR",
    "className": "Assault Rifle",
    "rankLabel": "#40 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "299 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "313 ms"
      },
      {
        "label": "EaseScore",
        "value": "4.0/10"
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
        "item": "16.5\" Greaves Bellum Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Strider Handstop"
      },
      {
        "slot": "Magazine",
        "item": "Bowen Siren Drum"
      },
      {
        "slot": "Stock",
        "item": "Courser Light Stock"
      },
      {
        "slot": "Laser",
        "item": "5mw Lockstep Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Bolt Carrier Group"
      }
    ],
    "code": "A12-34QVF-ZM3IW-31",
    "why": [
      "CODMETAHUB lists it at #40 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/mk35-isr"
    }
  },
  {
    "id": "bo7-zombies-krs-762",
    "name": "KRS-7.62",
    "className": "Marksman Rifle",
    "rankLabel": "#41 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "165 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "165 ms"
      },
      {
        "label": "TTK 40–80 m",
        "value": "185 ms"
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
        "item": "Satiate Extended Mag"
      },
      {
        "slot": "Stock",
        "item": "Epona-21 Stock"
      },
      {
        "slot": "Laser",
        "item": "1mW Instinct Laser Array"
      },
      {
        "slot": "Comb",
        "item": "Bowen Lumet Comb"
      }
    ],
    "code": "M07-2TW4J-NF3LH-11",
    "why": [
      "CODMETAHUB lists it at #41 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Kill from the back line and line up headshots. Keep a fast sidearm for zombies that get close.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for close defence.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/krs-762"
    }
  },
  {
    "id": "bo7-zombies-swordfish-a1",
    "name": "Swordfish A1",
    "className": "Marksman Rifle",
    "rankLabel": "#42 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "224 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "250 ms"
      },
      {
        "label": "TTK 40–80 m",
        "value": "374 ms"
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
        "item": "15.9\" Bowen Melville Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Modus-R Underbarrel"
      },
      {
        "slot": "Rear Grip",
        "item": "Trevally Shock Grip"
      },
      {
        "slot": "Stock",
        "item": "Adept Skiff Stock"
      },
      {
        "slot": "Laser",
        "item": "5mw Lockstep Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "MFS Penta Burst Mod"
      }
    ],
    "code": "M05-2TYMN-CFNQ1-71",
    "why": [
      "CODMETAHUB lists it at #42 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Kill from the back line and line up headshots. Keep a fast sidearm for zombies that get close.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for close defence.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/swordfish-a1"
    }
  },
  {
    "id": "bo7-zombies-mk78",
    "name": "MK.78",
    "className": "LMG",
    "rankLabel": "#43 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "408 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "485 ms"
      },
      {
        "label": "EaseScore",
        "value": "7.0/10"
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
        "slot": "Underbarrel",
        "item": "EAM Steady-90 Grip"
      },
      {
        "slot": "Magazine",
        "item": "Payload Belt Extension"
      },
      {
        "slot": "Rear Grip",
        "item": "Fleet-G2 Grip"
      },
      {
        "slot": "Stock",
        "item": "MK.78 Lightframe PDW Conversion"
      },
      {
        "slot": "Laser",
        "item": "5mW Lockstep Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Accelerated Recoil System"
      }
    ],
    "code": "L01-2RHTW-36WLQ-51",
    "why": [
      "CODMETAHUB lists it at #43 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Hold a long lane with the trigger down and watch your ammo. Buy ammo crates and Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for tight rooms.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/mk78"
    }
  },
  {
    "id": "bo7-zombies-egrt-17",
    "name": "EGRT-17",
    "className": "Assault Rifle",
    "rankLabel": "#44 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "296 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "301 ms"
      },
      {
        "label": "EaseScore",
        "value": "6.7/10"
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
        "item": "14.6\" LTI Verdin Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "Fuel Cell-X3 Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Nanite Grip"
      },
      {
        "slot": "Stock",
        "item": "Saker Speed Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Buffer Springs"
      }
    ],
    "code": "A07-34FJ3-Z3L7L-31",
    "why": [
      "CODMETAHUB lists it at #44 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/egrt-17"
    }
  },
  {
    "id": "bo7-zombies-x9-maverick",
    "name": "X9 Maverick",
    "className": "Assault Rifle",
    "rankLabel": "#45 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "242 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "427 ms"
      },
      {
        "label": "EaseScore",
        "value": "4.2/10"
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
        "slot": "Underbarrel",
        "item": "Quickstep Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated OM1 Grip"
      },
      {
        "slot": "Stock",
        "item": "Ethereal Wave Stock"
      },
      {
        "slot": "Laser",
        "item": "3mW Motion Strike Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Bolt Carrier Group"
      },
      {
        "slot": "Barrel",
        "item": "14.6\" MFS Pulse Load+ Barrel"
      }
    ],
    "code": "A04-34QVY-TDPW1-31",
    "why": [
      "CODMETAHUB lists it at #45 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Train zombies in a loop at close to mid range. Aim for headshots and buy Pack-a-Punch upgrades when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or sniper for long zombie lanes.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/x9-maverick"
    }
  },
  {
    "id": "bo7-zombies-velox-57",
    "name": "Velox 5.7",
    "className": "Pistol",
    "rankLabel": "#46 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [
      {
        "label": "TTK 0–10 m",
        "value": "328 ms"
      },
      {
        "label": "TTK 10–40 m",
        "value": "513 ms"
      },
      {
        "label": "TTK 40–80 m",
        "value": "693 ms"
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
        "slot": "Magazine",
        "item": "Draco Reserve Extended II"
      },
      {
        "slot": "Rear Grip",
        "item": "RDW-12 Fast Grip"
      },
      {
        "slot": "Fire Mods",
        "item": "Accelerated Recoil System"
      }
    ],
    "code": "P02-N6MDR-3BND5-1",
    "why": [
      "CODMETAHUB lists it at #46 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 5 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Keep it as a fast backup or build it for akimbo close fights. Aim for headshots and upgrade it when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for the main horde.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/velox-57"
    }
  },
  {
    "id": "bo7-zombies-xr-3-ion",
    "name": "XR-3 Ion",
    "className": "Sniper Rifle",
    "rankLabel": "#47 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "MFS 3x3 Compensator"
      },
      {
        "slot": "Barrel",
        "item": "15\" Fringe Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "XR-3 Ion Vulcan Minigun"
      },
      {
        "slot": "Rear Grip",
        "item": "XR-Initialize Grip"
      },
      {
        "slot": "Stock",
        "item": "Exposed-73 Stock"
      },
      {
        "slot": "Laser",
        "item": "Convergence Box Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Accelerated Recoil System"
      }
    ],
    "code": "R03-6J4M2-VVJ31",
    "why": [
      "CODMETAHUB lists it at #47 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 7 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Kill from the back line and line up headshots. Keep a fast sidearm for zombies that get close.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for close defence.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/xr-3-ion"
    }
  },
  {
    "id": "bo7-zombies-strider-300",
    "name": "Strider 300",
    "className": "Sniper Rifle",
    "rankLabel": "#48 overall",
    "roleLabel": "Zombies",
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
        "item": "17\" EAM PLYP-4 Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Bowen Huntsmen Guard"
      },
      {
        "slot": "Magazine",
        "item": "PrismaTech Extended II"
      },
      {
        "slot": "Stock",
        "item": "Hawker Vigor Stock"
      },
      {
        "slot": "Laser",
        "item": "5mw Lockstep Laser"
      },
      {
        "slot": "Fire Mods",
        "item": "Quick Bolt"
      }
    ],
    "code": "R07-2RHW8-QW6QD-11",
    "why": [
      "CODMETAHUB lists it at #48 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Kill from the back line and line up headshots. Keep a fast sidearm for zombies that get close.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for close defence.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/strider-300"
    }
  },
  {
    "id": "bo7-zombies-hawker-hx",
    "name": "Hawker HX",
    "className": "Sniper Rifle",
    "rankLabel": "#49 overall",
    "roleLabel": "Zombies",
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
        "slot": "Underbarrel",
        "item": "Hawker Mobile Grip"
      },
      {
        "slot": "Magazine",
        "item": "Tyrant-II Bulk Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Auroral Light Grip"
      },
      {
        "slot": "Stock",
        "item": "Bardo Light Stock"
      },
      {
        "slot": "Fire Mods",
        "item": "Light Bolt"
      },
      {
        "slot": "Barrel",
        "item": "MFS 25\" Voltve Barrel"
      }
    ],
    "code": "R05-2R4TK-3W9Y9-11",
    "why": [
      "CODMETAHUB lists it at #49 overall in D tier on the Black Ops 7 Zombies board (Dec 21, 2026 sync).",
      "The recommended Zombies build uses 8 attachments and matches CODMETAHUB. Copy the loadout code to apply it in game."
    ],
    "howTo": "Kill from the back line and line up headshots. Keep a fast sidearm for zombies that get close.",
    "pairLabel": "Pair with",
    "pair": "An SMG or shotgun for close defence.",
    "source": {
      "name": "CODMunity",
      "url": "https://codmunity.gg/weapon/bo7/hawker-hx"
    }
  },
  {
    "id": "bo7-zombies-grimhawk",
    "name": "Grimhawk",
    "className": "Special",
    "rankLabel": "#14 overall",
    "roleLabel": "Zombies",
    "tier": "B",
    "tierLabel": "B tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "P.T. Expanse Mag"
      },
      {
        "slot": "Optic",
        "item": "PrismaTech Affirm 2x"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #14 overall in B tier on the Black Ops 7 Zombies board (Dec 29, 2026 sync).",
      "The recommended Zombies build uses 2 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its special effect and keep a backup gun for raw damage. Aim for headshots and Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for the main horde.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7-zombies/grimhawk"
    }
  },
  {
    "id": "bo7-zombies-roc-20mm",
    "name": "Roc 20mm",
    "className": "Special",
    "rankLabel": "#28 overall",
    "roleLabel": "Zombies",
    "tier": "C",
    "tierLabel": "C tier",
    "stats": [],
    "build": [
      {
        "slot": "Rear Grip",
        "item": "Vivax Quick Grip"
      },
      {
        "slot": "Stock",
        "item": "VAS Prowler Stock"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #28 overall in C tier on the Black Ops 7 Zombies board (Dec 29, 2026 sync).",
      "The recommended Zombies build uses 2 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its special effect and keep a backup gun for raw damage. Aim for headshots and Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for the main horde.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7-zombies/roc-20mm"
    }
  },
  {
    "id": "bo7-zombies-siren",
    "name": "Siren",
    "className": "Special",
    "rankLabel": "#48 overall",
    "roleLabel": "Zombies",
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
    "why": [
      "CODMETAHUB lists it at #48 overall in D tier on the Black Ops 7 Zombies board (Dec 29, 2026 sync).",
      "The recommended Zombies build uses 2 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its special effect and keep a backup gun for raw damage. Aim for headshots and Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for the main horde.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7-zombies/siren"
    }
  },
  {
    "id": "bo7-zombies-nx-ravager",
    "name": "NX Ravager",
    "className": "Special",
    "rankLabel": "#51 overall",
    "roleLabel": "Zombies",
    "tier": "D",
    "tierLabel": "D tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "TriBolt"
      },
      {
        "slot": "Optic",
        "item": "Greaves Ultra Zoom"
      }
    ],
    "why": [
      "CODMETAHUB lists it at #51 overall in D tier on the Black Ops 7 Zombies board (Dec 29, 2026 sync).",
      "The recommended Zombies build uses 2 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its special effect and keep a backup gun for raw damage. Aim for headshots and Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for the main horde.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7-zombies/nx-ravager"
    }
  },
  {
    "id": "bo7-zombies-gdl-havoc",
    "name": "GDL Havoc",
    "className": "Special",
    "rankLabel": "#53 overall",
    "roleLabel": "Zombies",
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
      "CODMETAHUB lists it at #53 overall in D tier on the Black Ops 7 Zombies board (Dec 29, 2026 sync).",
      "The recommended Zombies build uses 2 attachments. CODMETAHUB publishes no loadout code for this sheet, so apply the attachments by hand."
    ],
    "howTo": "Use its special effect and keep a backup gun for raw damage. Aim for headshots and Pack-a-Punch when points allow.",
    "pairLabel": "Pair with",
    "pair": "An LMG or assault rifle for the main horde.",
    "source": {
      "name": "CODMETAHUB",
      "url": "https://codmetahub.com/game/bo7-zombies/gdl-havoc"
    }
  }
]

export const BO7_ZOMBIES_WEAPONS: Weapon[] = RAW.map((weapon) => ({
  ...weapon,
  game: GAME_ID,
}));

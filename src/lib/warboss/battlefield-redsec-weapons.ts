import type { GameId, Weapon } from "./types";

const GAME_ID: GameId = "battlefield-redsec";

type RawWeapon = Omit<Weapon, "game">;

const RAW: RawWeapon[] = [
  {
    "id": "battlefield-redsec-mk-24",
    "name": "MK 24",
    "className": "Assault Rifle",
    "rankLabel": "S Tier",
    "roleLabel": "Versatile rifle",
    "tier": "S",
    "tierLabel": "S Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "18\" GBR"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "25RND Fast Mag"
      },
      {
        "slot": "Ammunition",
        "item": "Hollow Point"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it S Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/mk-24"
    }
  },
  {
    "id": "battlefield-redsec-kts100-mk8",
    "name": "KTS100 MK8",
    "className": "LMG",
    "rankLabel": "S Tier",
    "roleLabel": "Long-range anchor",
    "tier": "S",
    "tierLabel": "S Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "508MM MK8"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "45RND Fast Mag"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it S Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold 25-50 m lanes and crouch or mount before long sprays. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/kts100-mk8"
    }
  },
  {
    "id": "battlefield-redsec-sgx",
    "name": "SGX",
    "className": "SMG",
    "rankLabel": "S Tier",
    "roleLabel": "Close-range pressure",
    "tier": "S",
    "tierLabel": "S Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "8\" Extended"
      },
      {
        "slot": "Underbarrel",
        "item": "Slim Angled"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Iron Sights"
      },
      {
        "slot": "Right Accessory",
        "item": "50 MW Blue"
      }
    ],
    "why": [
      "Battlefinity ranks it S Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/sgx"
    }
  },
  {
    "id": "battlefield-redsec-m2010-esr",
    "name": "M2010 ESR",
    "className": "Sniper Rifle",
    "rankLabel": "S Tier",
    "roleLabel": "Long-range overwatch",
    "tier": "S",
    "tierLabel": "S Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Sniper"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Standard Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "26\" Carbon"
      },
      {
        "slot": "Underbarrel",
        "item": "Full Angled"
      },
      {
        "slot": "Magazine",
        "item": "5RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Match Grade"
      },
      {
        "slot": "Ergonomics",
        "item": "DLC Bolt"
      },
      {
        "slot": "Scope",
        "item": "NFX 8.00X"
      },
      {
        "slot": "Left Accessory",
        "item": "Range Finder"
      }
    ],
    "why": [
      "Battlefinity ranks it S Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 8 attachments for sniper at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m2010-esr"
    }
  },
  {
    "id": "battlefield-redsec-rpk-74m",
    "name": "RPK-74M",
    "className": "LMG",
    "rankLabel": "S Tier",
    "roleLabel": "Long-range anchor",
    "tier": "S",
    "tierLabel": "S Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "590MM Factory"
      },
      {
        "slot": "Underbarrel",
        "item": "Slim Angled"
      },
      {
        "slot": "Magazine",
        "item": "30RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Synthetic Tip"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it S Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold 25-50 m lanes and crouch or mount before long sprays. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/rpk-74m"
    }
  },
  {
    "id": "battlefield-redsec-nvo-228e",
    "name": "NVO-228E",
    "className": "Assault Rifle",
    "rankLabel": "B Tier",
    "roleLabel": "Versatile rifle",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "409MM Cryogenic"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "30RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/nvo-228e"
    }
  },
  {
    "id": "battlefield-redsec-b36a4",
    "name": "B36A4",
    "className": "Assault Rifle",
    "rankLabel": "A Tier",
    "roleLabel": "Versatile rifle",
    "tier": "A",
    "tierLabel": "A Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "510MM DMR"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it A Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/b36a4"
    }
  },
  {
    "id": "battlefield-redsec-m433",
    "name": "M433",
    "className": "Assault Rifle",
    "rankLabel": "B Tier",
    "roleLabel": "Versatile rifle",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "18.9\" Prototype"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m433"
    }
  },
  {
    "id": "battlefield-redsec-tr-7",
    "name": "TR-7",
    "className": "Assault Rifle",
    "rankLabel": "C Tier",
    "roleLabel": "Versatile rifle",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Flash Comp"
      },
      {
        "slot": "Barrel",
        "item": "20\" Long"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "25RND Fast Mag"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "CCO 2.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/tr-7"
    }
  },
  {
    "id": "battlefield-redsec-sor-556-mk2",
    "name": "SOR-556 MK2",
    "className": "Assault Rifle",
    "rankLabel": "B Tier",
    "roleLabel": "Versatile rifle",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "18\" Custom"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/sor-556-mk2"
    }
  },
  {
    "id": "battlefield-redsec-ak4d",
    "name": "AK4D",
    "className": "Assault Rifle",
    "rankLabel": "C Tier",
    "roleLabel": "Versatile rifle",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "600MM DMR"
      },
      {
        "slot": "Underbarrel",
        "item": "Canted Stubby"
      },
      {
        "slot": "Magazine",
        "item": "20RND Fast Mag"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/ak4d"
    }
  },
  {
    "id": "battlefield-redsec-kord-6p67",
    "name": "KORD 6P67",
    "className": "Assault Rifle",
    "rankLabel": "A Tier",
    "roleLabel": "Versatile rifle",
    "tier": "A",
    "tierLabel": "A Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Long Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "415MM Prototype"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it A Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/kord-6p67"
    }
  },
  {
    "id": "battlefield-redsec-l85a3",
    "name": "L85A3",
    "className": "Assault Rifle",
    "rankLabel": "B Tier",
    "roleLabel": "Versatile rifle",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Long Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "646MM LSW"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/l85a3"
    }
  },
  {
    "id": "battlefield-redsec-vcr-2",
    "name": "VCR-2",
    "className": "Assault Rifle",
    "rankLabel": "C Tier",
    "roleLabel": "Versatile rifle",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "20\" Marksman"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "30RND Fast Mag"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/vcr-2"
    }
  },
  {
    "id": "battlefield-redsec-m16a4",
    "name": "M16A4",
    "className": "Assault Rifle",
    "rankLabel": "B Tier",
    "roleLabel": "Versatile rifle",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "20\" HBAR"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "30RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m16a4"
    }
  },
  {
    "id": "battlefield-redsec-ef88",
    "name": "EF88",
    "className": "Assault Rifle",
    "rankLabel": "C Tier",
    "roleLabel": "Versatile rifle",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "24\" HBAR"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the scope and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/ef88"
    }
  },
  {
    "id": "battlefield-redsec-pw7a2",
    "name": "PW7A2",
    "className": "SMG",
    "rankLabel": "B Tier",
    "roleLabel": "Close-range pressure",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "95"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Long Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "180MM Cryogenic"
      },
      {
        "slot": "Underbarrel",
        "item": "Slim Angled"
      },
      {
        "slot": "Magazine",
        "item": "40RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 5 attachments for close range at 95 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/pw7a2"
    }
  },
  {
    "id": "battlefield-redsec-pw5a3",
    "name": "PW5A3",
    "className": "SMG",
    "rankLabel": "C Tier",
    "roleLabel": "Close-range pressure",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "245MM Custom"
      },
      {
        "slot": "Underbarrel",
        "item": "Slim Angled"
      },
      {
        "slot": "Magazine",
        "item": "40RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Iron Sights"
      },
      {
        "slot": "Right Accessory",
        "item": "5 MW Green"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/pw5a3"
    }
  },
  {
    "id": "battlefield-redsec-umg-40",
    "name": "UMG-40",
    "className": "SMG",
    "rankLabel": "C Tier",
    "roleLabel": "Close-range pressure",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Long Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "305MM Custom-H"
      },
      {
        "slot": "Underbarrel",
        "item": "Slim Angled"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "CQB Sights"
      },
      {
        "slot": "Right Accessory",
        "item": "50 MW Blue"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/umg-40"
    }
  },
  {
    "id": "battlefield-redsec-usg-90",
    "name": "USG-90",
    "className": "SMG",
    "rankLabel": "A Tier",
    "roleLabel": "Close-range pressure",
    "tier": "A",
    "tierLabel": "A Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "407MM CIV-S"
      },
      {
        "slot": "Magazine",
        "item": "50RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Polymer Case"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Mini Flex 1.00x"
      },
      {
        "slot": "Right Accessory",
        "item": "120 MW Blue"
      }
    ],
    "why": [
      "Battlefinity ranks it A Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/usg-90"
    }
  },
  {
    "id": "battlefield-redsec-kv9",
    "name": "KV9",
    "className": "SMG",
    "rankLabel": "C Tier",
    "roleLabel": "Close-range pressure",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "6.5\" Extended"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "23RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Mini Flex 1.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/kv9"
    }
  },
  {
    "id": "battlefield-redsec-scw-10",
    "name": "SCW-10",
    "className": "SMG",
    "rankLabel": "B Tier",
    "roleLabel": "Close-range pressure",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Long Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "6.8\" Factory"
      },
      {
        "slot": "Magazine",
        "item": "25RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Iron Sights"
      },
      {
        "slot": "Right Accessory",
        "item": "5 MW Green"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/scw-10"
    }
  },
  {
    "id": "battlefield-redsec-sl9",
    "name": "SL9",
    "className": "SMG",
    "rankLabel": "C Tier",
    "roleLabel": "Close-range pressure",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Standard Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "9\" Factory"
      },
      {
        "slot": "Magazine",
        "item": "60RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Mini Flex 1.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 5 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/sl9"
    }
  },
  {
    "id": "battlefield-redsec-cz3a1",
    "name": "CZ3A1",
    "className": "SMG",
    "rankLabel": "A Tier",
    "roleLabel": "Close-range pressure",
    "tier": "A",
    "tierLabel": "A Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "16.2\" Cut"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "35RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Mini Flex 1.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it A Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/cz3a1"
    }
  },
  {
    "id": "battlefield-redsec-pp-19",
    "name": "PP-19",
    "className": "SMG",
    "rankLabel": "C Tier",
    "roleLabel": "Close-range pressure",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "CQB Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "367mm CIV"
      },
      {
        "slot": "Magazine",
        "item": "53RND Drum"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Iron Sights"
      },
      {
        "slot": "Right Accessory",
        "item": "5 MW Green"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/pp-19"
    }
  },
  {
    "id": "battlefield-redsec-rspr",
    "name": "RSPR",
    "className": "SMG",
    "rankLabel": "A Tier",
    "roleLabel": "Close-range pressure",
    "tier": "A",
    "tierLabel": "A Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Long Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "11\" Rifle"
      },
      {
        "slot": "Underbarrel",
        "item": "Ribbed Vertical"
      },
      {
        "slot": "Magazine",
        "item": "28RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Mini Flex 1.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it A Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/rspr"
    }
  },
  {
    "id": "battlefield-redsec-m4a1",
    "name": "M4A1",
    "className": "Carbine",
    "rankLabel": "C Tier",
    "roleLabel": "Flexible carbine",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14.5\" Carbine"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      },
      {
        "slot": "Right Accessory",
        "item": "50 MW Violet"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 15-35 m with controlled bursts and keep a longer-range primary as backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m4a1"
    }
  },
  {
    "id": "battlefield-redsec-m417-a2",
    "name": "M417 A2",
    "className": "Carbine",
    "rankLabel": "C Tier",
    "roleLabel": "Flexible carbine",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "13\" Cryogenic"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "20RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 15-35 m with controlled bursts and keep a longer-range primary as backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m417-a2"
    }
  },
  {
    "id": "battlefield-redsec-ak-205",
    "name": "AK-205",
    "className": "Carbine",
    "rankLabel": "C Tier",
    "roleLabel": "Flexible carbine",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Standard Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "314MM Cryogenic"
      },
      {
        "slot": "Underbarrel",
        "item": "Slim Handstop"
      },
      {
        "slot": "Magazine",
        "item": "40RND Fast Mag"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 15-35 m with controlled bursts and keep a longer-range primary as backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/ak-205"
    }
  },
  {
    "id": "battlefield-redsec-m277",
    "name": "M277",
    "className": "Carbine",
    "rankLabel": "C Tier",
    "roleLabel": "Flexible carbine",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Long Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "16\" Custom"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "25RND Fast Mag"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 15-35 m with controlled bursts and keep a longer-range primary as backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m277"
    }
  },
  {
    "id": "battlefield-redsec-grt-bc",
    "name": "GRT-BC",
    "className": "Carbine",
    "rankLabel": "C Tier",
    "roleLabel": "Flexible carbine",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14.5\" Alt"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 15-35 m with controlled bursts and keep a longer-range primary as backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/grt-bc"
    }
  },
  {
    "id": "battlefield-redsec-qbz-192",
    "name": "QBZ-192",
    "className": "Carbine",
    "rankLabel": "B Tier",
    "roleLabel": "Flexible carbine",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Standard Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "10.5\" Cryogenic"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "30RND Fast Mag"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 15-35 m with controlled bursts and keep a longer-range primary as backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/qbz-192"
    }
  },
  {
    "id": "battlefield-redsec-sg-553r",
    "name": "SG 553R",
    "className": "Carbine",
    "rankLabel": "C Tier",
    "roleLabel": "Flexible carbine",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "303MM LB"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 15-35 m with controlled bursts and keep a longer-range primary as backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/sg-553r"
    }
  },
  {
    "id": "battlefield-redsec-sor-300sc",
    "name": "SOR-300SC",
    "className": "Carbine",
    "rankLabel": "C Tier",
    "roleLabel": "Flexible carbine",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "9\" Cryogenic"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "30RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 15-35 m with controlled bursts and keep a longer-range primary as backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/sor-300sc"
    }
  },
  {
    "id": "battlefield-redsec-brod-3",
    "name": "Brod 3",
    "className": "Carbine",
    "rankLabel": "B Tier",
    "roleLabel": "Flexible carbine",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "14.5\" Carbine"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 15-35 m with controlled bursts and keep a longer-range primary as backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/brod-3"
    }
  },
  {
    "id": "battlefield-redsec-nsw4",
    "name": "NSW4",
    "className": "Carbine",
    "rankLabel": "B Tier",
    "roleLabel": "Flexible carbine",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "10.5\" Cryo"
      },
      {
        "slot": "Underbarrel",
        "item": "Ribbed Vertical"
      },
      {
        "slot": "Magazine",
        "item": "30RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Supersonic FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 15-35 m with controlled bursts and keep a longer-range primary as backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/nsw4"
    }
  },
  {
    "id": "battlefield-redsec-m39-emr",
    "name": "M39 EMR",
    "className": "DMR",
    "rankLabel": "C Tier",
    "roleLabel": "Mid-range marksman",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "22\" Factory"
      },
      {
        "slot": "Underbarrel",
        "item": "Stippled Stubby"
      },
      {
        "slot": "Magazine",
        "item": "15RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Match Grade"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "PVQ-31 4.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m39-emr"
    }
  },
  {
    "id": "battlefield-redsec-svk-86",
    "name": "SVK-8.6",
    "className": "DMR",
    "rankLabel": "C Tier",
    "roleLabel": "Mid-range marksman",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "560MM Factory"
      },
      {
        "slot": "Underbarrel",
        "item": "Stippled Stubby"
      },
      {
        "slot": "Magazine",
        "item": "10RND Fast Mag"
      },
      {
        "slot": "Ammunition",
        "item": "Match Grade"
      },
      {
        "slot": "Scope",
        "item": "PVQ-31 4.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/svk-86"
    }
  },
  {
    "id": "battlefield-redsec-lmr27",
    "name": "LMR27",
    "className": "DMR",
    "rankLabel": "D Tier",
    "roleLabel": "Mid-range marksman",
    "tier": "D",
    "tierLabel": "D Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "24\" Extended"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "15RND Fast Mag"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "PVQ-31 4.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it D Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/lmr27"
    }
  },
  {
    "id": "battlefield-redsec-svdm",
    "name": "SVDM",
    "className": "DMR",
    "rankLabel": "A Tier",
    "roleLabel": "Mid-range marksman",
    "tier": "A",
    "tierLabel": "A Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "620MM Classic"
      },
      {
        "slot": "Magazine",
        "item": "20RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Match Grade"
      },
      {
        "slot": "Scope",
        "item": "PVQ-31 4.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it A Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 5 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/svdm"
    }
  },
  {
    "id": "battlefield-redsec-grt-cps",
    "name": "GRT-CPS",
    "className": "DMR",
    "rankLabel": "C Tier",
    "roleLabel": "Mid-range marksman",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "20\" Factory"
      },
      {
        "slot": "Underbarrel",
        "item": "Ribbed Vertical"
      },
      {
        "slot": "Magazine",
        "item": "20RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Synthetic Tip"
      },
      {
        "slot": "Scope",
        "item": "PVQ-31 4.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/grt-cps"
    }
  },
  {
    "id": "battlefield-redsec-vssm",
    "name": "VSSM",
    "className": "DMR",
    "rankLabel": "B Tier",
    "roleLabel": "Mid-range marksman",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "200MM ASM"
      },
      {
        "slot": "Underbarrel",
        "item": "Folding Stubby"
      },
      {
        "slot": "Magazine",
        "item": "20RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Tungsten Core"
      },
      {
        "slot": "Ergonomics",
        "item": "Folding Stock"
      },
      {
        "slot": "Scope",
        "item": "Mini Flex 1.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/vssm"
    }
  },
  {
    "id": "battlefield-redsec-mk1-mod-0",
    "name": "Mk1 Mod 0",
    "className": "DMR",
    "rankLabel": "A Tier",
    "roleLabel": "Mid-range marksman",
    "tier": "A",
    "tierLabel": "A Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "20\" Factory"
      },
      {
        "slot": "Underbarrel",
        "item": "Slim Angled"
      },
      {
        "slot": "Magazine",
        "item": "15RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "PVQ-31 4.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it A Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/mk1-mod-0"
    }
  },
  {
    "id": "battlefield-redsec-sv-98",
    "name": "SV-98",
    "className": "Sniper Rifle",
    "rankLabel": "B Tier",
    "roleLabel": "Long-range overwatch",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Sniper"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Standard Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "730MM 3LR"
      },
      {
        "slot": "Underbarrel",
        "item": "Full Angled"
      },
      {
        "slot": "Magazine",
        "item": "10RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Match Grade"
      },
      {
        "slot": "Ergonomics",
        "item": "DLC Bolt"
      },
      {
        "slot": "Scope",
        "item": "NFX 8.00X"
      },
      {
        "slot": "Left Accessory",
        "item": "Range Finder"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 8 attachments for sniper at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/sv-98"
    }
  },
  {
    "id": "battlefield-redsec-psr",
    "name": "PSR",
    "className": "Sniper Rifle",
    "rankLabel": "C Tier",
    "roleLabel": "Long-range overwatch",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Sniper"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Standard Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "27\" MK22"
      },
      {
        "slot": "Underbarrel",
        "item": "Full Angled"
      },
      {
        "slot": "Magazine",
        "item": "7RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Match Grade"
      },
      {
        "slot": "Ergonomics",
        "item": "DLC Bolt"
      },
      {
        "slot": "Scope",
        "item": "NFX 8.00X"
      },
      {
        "slot": "Left Accessory",
        "item": "Range Finder"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 8 attachments for sniper at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/psr"
    }
  },
  {
    "id": "battlefield-redsec-mini-scout",
    "name": "Mini Scout",
    "className": "Sniper Rifle",
    "rankLabel": "C Tier",
    "roleLabel": "Long-range overwatch",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Sniper"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "18\" Extended"
      },
      {
        "slot": "Underbarrel",
        "item": "Full Angled"
      },
      {
        "slot": "Magazine",
        "item": "10RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Frangible"
      },
      {
        "slot": "Optic Accessory",
        "item": "Anti-Glare Coating"
      },
      {
        "slot": "Scope",
        "item": "S-VPS 6.00X"
      },
      {
        "slot": "Left Accessory",
        "item": "Range Finder"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 8 attachments for sniper at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/mini-scout"
    }
  },
  {
    "id": "battlefield-redsec-l115",
    "name": "L115",
    "className": "Sniper Rifle",
    "rankLabel": "C Tier",
    "roleLabel": "Long-range overwatch",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Sniper"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Standard Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "32\" Custom"
      },
      {
        "slot": "Underbarrel",
        "item": "Full Angled"
      },
      {
        "slot": "Magazine",
        "item": "5RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Match Grade"
      },
      {
        "slot": "Ergonomics",
        "item": "DLC Bolt"
      },
      {
        "slot": "Scope",
        "item": "NFX 8.00X"
      },
      {
        "slot": "Left Accessory",
        "item": "Range Finder"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 8 attachments for sniper at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/l115"
    }
  },
  {
    "id": "battlefield-redsec-interdictor",
    "name": "Interdictor",
    "className": "Sniper Rifle",
    "rankLabel": "C Tier",
    "roleLabel": "Long-range overwatch",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Sniper"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Long Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "32\" Custom"
      },
      {
        "slot": "Underbarrel",
        "item": "Full Angled"
      },
      {
        "slot": "Magazine",
        "item": "7RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Match Grade"
      },
      {
        "slot": "Optic Accessory",
        "item": "Anti-Glare Coating"
      },
      {
        "slot": "Ergonomics",
        "item": "Improved Mag Catch"
      },
      {
        "slot": "Scope",
        "item": "NFX 8.00X"
      },
      {
        "slot": "Left Accessory",
        "item": "Range Finder"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 9 attachments for sniper at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/interdictor"
    }
  },
  {
    "id": "battlefield-redsec-elr-40",
    "name": "ELR-40",
    "className": "Sniper Rifle",
    "rankLabel": "A Tier",
    "roleLabel": "Long-range overwatch",
    "tier": "A",
    "tierLabel": "A Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Sniper"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "CQB Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "29\" Full"
      },
      {
        "slot": "Underbarrel",
        "item": "Slim Angled"
      },
      {
        "slot": "Magazine",
        "item": "Single Shot"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Optic Accessory",
        "item": "Anti-Glare Coating"
      },
      {
        "slot": "Ergonomics",
        "item": "Improved Mag Catch"
      },
      {
        "slot": "Scope",
        "item": "1P86 LPVO"
      }
    ],
    "why": [
      "Battlefinity ranks it A Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 8 attachments for sniper at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/elr-40"
    }
  },
  {
    "id": "battlefield-redsec-l110",
    "name": "L110",
    "className": "LMG",
    "rankLabel": "B Tier",
    "roleLabel": "Long-range anchor",
    "tier": "B",
    "tierLabel": "B Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "465MM LB"
      },
      {
        "slot": "Underbarrel",
        "item": "Canted Stubby"
      },
      {
        "slot": "Magazine",
        "item": "100RND Belt Pouch"
      },
      {
        "slot": "Ammunition",
        "item": "Hollow Point"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it B Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold 25-50 m lanes and crouch or mount before long sprays. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/l110"
    }
  },
  {
    "id": "battlefield-redsec-drs-iar",
    "name": "DRS-IAR",
    "className": "LMG",
    "rankLabel": "A Tier",
    "roleLabel": "Long-range anchor",
    "tier": "A",
    "tierLabel": "A Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "20\" SDM-R"
      },
      {
        "slot": "Underbarrel",
        "item": "6H64 Vertical"
      },
      {
        "slot": "Magazine",
        "item": "36RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it A Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold 25-50 m lanes and crouch or mount before long sprays. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/drs-iar"
    }
  },
  {
    "id": "battlefield-redsec-m60",
    "name": "M/60",
    "className": "LMG",
    "rankLabel": "D Tier",
    "roleLabel": "Long-range anchor",
    "tier": "D",
    "tierLabel": "D Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "22\" E3 Long"
      },
      {
        "slot": "Underbarrel",
        "item": "Canted Stubby"
      },
      {
        "slot": "Magazine",
        "item": "50RND Loose Belt"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      },
      {
        "slot": "Right Accessory",
        "item": "50 MW Violet"
      }
    ],
    "why": [
      "Battlefinity ranks it D Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold 25-50 m lanes and crouch or mount before long sprays. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m60"
    }
  },
  {
    "id": "battlefield-redsec-rpkm",
    "name": "RPKM",
    "className": "LMG",
    "rankLabel": "C Tier",
    "roleLabel": "Long-range anchor",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "590MM Factory"
      },
      {
        "slot": "Underbarrel",
        "item": "Canted Stubby"
      },
      {
        "slot": "Magazine",
        "item": "40RND Fast Mag"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold 25-50 m lanes and crouch or mount before long sprays. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/rpkm"
    }
  },
  {
    "id": "battlefield-redsec-m123k",
    "name": "M123K",
    "className": "LMG",
    "rankLabel": "C Tier",
    "roleLabel": "Long-range anchor",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "612MM VMW"
      },
      {
        "slot": "Underbarrel",
        "item": "Ribbed Stubby"
      },
      {
        "slot": "Magazine",
        "item": "100RND Belt Pouch"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      },
      {
        "slot": "Right Accessory",
        "item": "50 MW Violet"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold 25-50 m lanes and crouch or mount before long sprays. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m123k"
    }
  },
  {
    "id": "battlefield-redsec-m250",
    "name": "M250",
    "className": "LMG",
    "rankLabel": "C Tier",
    "roleLabel": "Long-range anchor",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "556MM Prototype"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "50RND Belt Pouch"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Rail Cover"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold 25-50 m lanes and crouch or mount before long sprays. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m250"
    }
  },
  {
    "id": "battlefield-redsec-m240l",
    "name": "M240L",
    "className": "LMG",
    "rankLabel": "C Tier",
    "roleLabel": "Long-range anchor",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "24\" Bravo"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "75RND Belt Box"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold 25-50 m lanes and crouch or mount before long sprays. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m240l"
    }
  },
  {
    "id": "battlefield-redsec-m121-a2",
    "name": "M121 A2",
    "className": "LMG",
    "rankLabel": "C Tier",
    "roleLabel": "Long-range anchor",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "660MM VMW"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "50RND Belt Pouch"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold 25-50 m lanes and crouch or mount before long sprays. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m121-a2"
    }
  },
  {
    "id": "battlefield-redsec-z84m",
    "name": "Z84M",
    "className": "LMG",
    "rankLabel": "A Tier",
    "roleLabel": "Long-range anchor",
    "tier": "A",
    "tierLabel": "A Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Long Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "603mm Factory"
      },
      {
        "slot": "Underbarrel",
        "item": "Classic Vertical"
      },
      {
        "slot": "Magazine",
        "item": "100RND Canvas Pouch"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Baker 3.00x"
      }
    ],
    "why": [
      "Battlefinity ranks it A Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for long range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Hold 25-50 m lanes and crouch or mount before long sprays. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/z84m"
    }
  },
  {
    "id": "battlefield-redsec-p18",
    "name": "P18",
    "className": "Pistol",
    "rankLabel": "D Tier",
    "roleLabel": "Close-range sidearm",
    "tier": "D",
    "tierLabel": "D Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Starting Pistol"
      },
      {
        "label": "Point cost",
        "value": "60"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Standard Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "3.9\" Factory"
      },
      {
        "slot": "Magazine",
        "item": "17RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Top Accessory",
        "item": "5 MW Green"
      },
      {
        "slot": "Scope",
        "item": "RO-S 1.25X"
      }
    ],
    "why": [
      "Battlefinity ranks it D Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for starting pistol at 60 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/p18"
    }
  },
  {
    "id": "battlefield-redsec-es-57",
    "name": "ES 5.7",
    "className": "Pistol",
    "rankLabel": "D Tier",
    "roleLabel": "Close-range sidearm",
    "tier": "D",
    "tierLabel": "D Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Starting Pistol"
      },
      {
        "label": "Point cost",
        "value": "60"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Standard Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "122MM Factory"
      },
      {
        "slot": "Magazine",
        "item": "20RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Synthetic Tip"
      },
      {
        "slot": "Scope",
        "item": "Iron Sights"
      }
    ],
    "why": [
      "Battlefinity ranks it D Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 5 attachments for starting pistol at 60 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/es-57"
    }
  },
  {
    "id": "battlefield-redsec-m44",
    "name": "M44",
    "className": "Pistol",
    "rankLabel": "D Tier",
    "roleLabel": "Close-range sidearm",
    "tier": "D",
    "tierLabel": "D Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Starting Pistol"
      },
      {
        "label": "Point cost",
        "value": "50"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "5.12\" Compact"
      },
      {
        "slot": "Magazine",
        "item": "6RND Speedloader"
      },
      {
        "slot": "Ammunition",
        "item": "Hollow Point"
      }
    ],
    "why": [
      "Battlefinity ranks it D Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 3 attachments for starting pistol at 50 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m44"
    }
  },
  {
    "id": "battlefield-redsec-m45a1",
    "name": "M45A1",
    "className": "Pistol",
    "rankLabel": "D Tier",
    "roleLabel": "Close-range sidearm",
    "tier": "D",
    "tierLabel": "D Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Starting Pistol"
      },
      {
        "label": "Point cost",
        "value": "60"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Single-Port Brake"
      },
      {
        "slot": "Barrel",
        "item": "5\" Factory"
      },
      {
        "slot": "Magazine",
        "item": "11RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Ergonomics",
        "item": "Improved Mag Catch"
      },
      {
        "slot": "Scope",
        "item": "Iron Sights"
      }
    ],
    "why": [
      "Battlefinity ranks it D Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for starting pistol at 60 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m45a1"
    }
  },
  {
    "id": "battlefield-redsec-ggh-22",
    "name": "GGH-22",
    "className": "Pistol",
    "rankLabel": "D Tier",
    "roleLabel": "Close-range sidearm",
    "tier": "D",
    "tierLabel": "D Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Starting Pistol"
      },
      {
        "label": "Point cost",
        "value": "60"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Standard Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "114MM Factory"
      },
      {
        "slot": "Magazine",
        "item": "15RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Hollow Point"
      },
      {
        "slot": "Scope",
        "item": "Iron Sights"
      },
      {
        "slot": "Left Accessory",
        "item": "Taclight - Aimed"
      }
    ],
    "why": [
      "Battlefinity ranks it D Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 6 attachments for starting pistol at 60 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/ggh-22"
    }
  },
  {
    "id": "battlefield-redsec-m357-trait",
    "name": "M357 Trait",
    "className": "Pistol",
    "rankLabel": "C Tier",
    "roleLabel": "Close-range sidearm",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Starting Pistol"
      },
      {
        "label": "Point cost",
        "value": "55"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "5\" Factory"
      },
      {
        "slot": "Underbarrel",
        "item": "50 MW Green"
      },
      {
        "slot": "Magazine",
        "item": "8RND Moon Clip"
      },
      {
        "slot": "Ergonomics",
        "item": "Speed Holster"
      },
      {
        "slot": "Scope",
        "item": "MINI FLEX 1.00X"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 5 attachments for starting pistol at 55 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m357-trait"
    }
  },
  {
    "id": "battlefield-redsec-vz-61",
    "name": "VZ. 61",
    "className": "Pistol",
    "rankLabel": "C Tier",
    "roleLabel": "Close-range sidearm",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Starting Pistol"
      },
      {
        "label": "Point cost",
        "value": "60"
      }
    ],
    "build": [
      {
        "slot": "Barrel",
        "item": "115mm Factory"
      },
      {
        "slot": "Magazine",
        "item": "20RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "FMJ"
      },
      {
        "slot": "Scope",
        "item": "Iron Sights"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 4 attachments for starting pistol at 60 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/vz-61"
    }
  },
  {
    "id": "battlefield-redsec-m87a1",
    "name": "M87A1",
    "className": "Shotgun",
    "rankLabel": "C Tier",
    "roleLabel": "CQB breacher",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "CQB Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "20\" Factory"
      },
      {
        "slot": "Underbarrel",
        "item": "Slim Handstop"
      },
      {
        "slot": "Magazine",
        "item": "7 Shell Tube"
      },
      {
        "slot": "Ammunition",
        "item": "#00 Buckshot"
      },
      {
        "slot": "Scope",
        "item": "Iron Sights"
      },
      {
        "slot": "Right Accessory",
        "item": "5 MW Green"
      },
      {
        "slot": "Left Accessory",
        "item": "Taclight - Aimed"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 8 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Pair it with a rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m87a1"
    }
  },
  {
    "id": "battlefield-redsec-m1014",
    "name": "M1014",
    "className": "Shotgun",
    "rankLabel": "C Tier",
    "roleLabel": "CQB breacher",
    "tier": "C",
    "tierLabel": "C Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "CQB Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "18.5\" Factory"
      },
      {
        "slot": "Underbarrel",
        "item": "Slim Handstop"
      },
      {
        "slot": "Magazine",
        "item": "6 Shell Tube"
      },
      {
        "slot": "Ammunition",
        "item": "#00 Buckshot"
      },
      {
        "slot": "Scope",
        "item": "Iron Sights"
      },
      {
        "slot": "Right Accessory",
        "item": "5 MW Green"
      },
      {
        "slot": "Left Accessory",
        "item": "Taclight - Aimed"
      }
    ],
    "why": [
      "Battlefinity ranks it C Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 8 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Pair it with a rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/m1014"
    }
  },
  {
    "id": "battlefield-redsec-185ks-k",
    "name": "18.5KS-K",
    "className": "Shotgun",
    "rankLabel": "D Tier",
    "roleLabel": "CQB breacher",
    "tier": "D",
    "tierLabel": "D Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Lightened Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "430MM Factory"
      },
      {
        "slot": "Magazine",
        "item": "8RND Magazine"
      },
      {
        "slot": "Ammunition",
        "item": "Slugs"
      },
      {
        "slot": "Ergonomics",
        "item": "Aftermarket Buffer"
      },
      {
        "slot": "Scope",
        "item": "2PRO 1.25X"
      },
      {
        "slot": "Left Accessory",
        "item": "Taclight - Aimed"
      }
    ],
    "why": [
      "Battlefinity ranks it D Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Pair it with a rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/185ks-k"
    }
  },
  {
    "id": "battlefield-redsec-db-12",
    "name": "DB-12",
    "className": "Shotgun",
    "rankLabel": "D Tier",
    "roleLabel": "CQB breacher",
    "tier": "D",
    "tierLabel": "D Tier",
    "stats": [
      {
        "label": "REDSEC role",
        "value": "Close Range"
      },
      {
        "label": "Point cost",
        "value": "100"
      }
    ],
    "build": [
      {
        "slot": "Muzzle",
        "item": "CQB Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "18.9\" Factory"
      },
      {
        "slot": "Underbarrel",
        "item": "Slim Handstop"
      },
      {
        "slot": "Magazine",
        "item": "7 Shell Dual Tubes"
      },
      {
        "slot": "Ammunition",
        "item": "#00 Buckshot"
      },
      {
        "slot": "Scope",
        "item": "2PRO 1.25X"
      },
      {
        "slot": "Right Accessory",
        "item": "5 MW Green"
      }
    ],
    "why": [
      "Battlefinity ranks it D Tier on its Battlefield 6 REDSEC board.",
      "The top REDSEC build uses 7 attachments for close range at 100 points. Battlefinity does not publish a share code for this build, so copy the attachment list."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Pair it with a rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper rifle.",
    "source": {
      "name": "Battlefinity",
      "url": "https://battlefinity.gg/weapon/BF6/db-12"
    }
  }
];

export const BATTLEFIELD_REDSEC_WEAPONS: Weapon[] = RAW.map((weapon) => ({
  ...weapon,
  game: GAME_ID,
}));

import type { GameId, Weapon } from "./types";

const MP_GAME: GameId = "codm-mp";
const DMZ_GAME: GameId = "codm-dmz";

type RawWeapon = Omit<Weapon, "game">;

// BestLoadout CODM loadouts, read Dec 25, 2026. Standard (non-BR) builds only,
// one per weapon: highest published tier, then newest page date. BestLoadout
// publishes no import codes for CODM.
const RAW: RawWeapon[] = [
  {
    "id": "codm-ak117",
    "name": "AK117",
    "className": "Assault Rifle",
    "rankLabel": "S tier",
    "roleLabel": "Versatile",
    "tier": "S",
    "tierLabel": "BestLoadout S tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "MIP Light Flash Guard"
      },
      {
        "slot": "Barrel",
        "item": "OWC Marksman"
      },
      {
        "slot": "Optic",
        "item": "Bowen Pixel Reflex"
      },
      {
        "slot": "Stock",
        "item": "RTC Steady Stock"
      },
      {
        "slot": "Magazine",
        "item": "48 Round Extended Mag"
      }
    ],
    "why": [
      "BestLoadout gives this Assault Rifle loadout a TIER-S badge on its page dated Dec 6, 2026.",
      "It is BestLoadout's standard CODM build for the AK117, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/ak117-assault-rifle"
    }
  },
  {
    "id": "codm-bal-27",
    "name": "BAL-27",
    "className": "Assault Rifle",
    "rankLabel": "S tier",
    "roleLabel": "Midrange",
    "tier": "S",
    "tierLabel": "BestLoadout S tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Gauge-9 Mono"
      },
      {
        "slot": "Barrel",
        "item": "Crown-H3 Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Chewk Angled Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Tidal Tac Grip"
      },
      {
        "slot": "Magazine",
        "item": "60 Round Reload"
      }
    ],
    "why": [
      "BestLoadout gives this Assault Rifle loadout a TIER-S badge on its page dated Dec 23, 2026.",
      "It is BestLoadout's standard CODM build for the BAL-27, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/bal-27-loadout-midrange-for-cod-mobile"
    }
  },
  {
    "id": "codm-bp50",
    "name": "BP50",
    "className": "Assault Rifle",
    "rankLabel": "A tier",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "BestLoadout A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Maxim Silencer"
      },
      {
        "slot": "Barrel",
        "item": "LEROY 438mm Rapid"
      },
      {
        "slot": "Stock",
        "item": "LEROY Custom"
      },
      {
        "slot": "Rear Grip",
        "item": "Stippled Grip"
      },
      {
        "slot": "Magazine",
        "item": ".30 Russian Short 60 Round Drums"
      }
    ],
    "why": [
      "BestLoadout gives this Assault Rifle loadout a TIER-A badge on its page dated Dec 13, 2026.",
      "It is BestLoadout's standard CODM build for the BP50, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/bp50-new-version-for-cod-mobile-season-11"
    }
  },
  {
    "id": "codm-iso-hemlock",
    "name": "ISO Hemlock",
    "className": "Assault Rifle",
    "rankLabel": "A tier",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "BestLoadout A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Polarfire-S"
      },
      {
        "slot": "Barrel",
        "item": "Fielder-T50"
      },
      {
        "slot": "Stock",
        "item": "ISO Stockless MOD"
      },
      {
        "slot": "Laser",
        "item": "Corio LAZ-44 V3"
      },
      {
        "slot": "Magazine",
        "item": "45 Round Mags"
      }
    ],
    "why": [
      "BestLoadout gives this Assault Rifle loadout a TIER-A badge on its page dated Dec 17, 2026.",
      "It is BestLoadout's standard CODM build for the ISO Hemlock, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/iso-hemlock-new-loadout-for-cod-mobile"
    }
  },
  {
    "id": "codm-m4",
    "name": "M4",
    "className": "Assault Rifle",
    "rankLabel": "A tier",
    "roleLabel": "Versatile",
    "tier": "A",
    "tierLabel": "BestLoadout A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "OWC Marksman"
      },
      {
        "slot": "Optic",
        "item": "Red Dot Sight 1"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      }
    ],
    "why": [
      "BestLoadout gives this Assault Rifle loadout a TIER-A badge on its page dated Nov 25, 2026.",
      "It is BestLoadout's standard CODM build for the M4, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/m4-top-loadout-m4-for-cod-mobile-season-10"
    }
  },
  {
    "id": "codm-grav",
    "name": "GRAV",
    "className": "Assault Rifle",
    "rankLabel": "B tier",
    "roleLabel": "Midrange",
    "tier": "B",
    "tierLabel": "BestLoadout B tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Agency Suppressor"
      },
      {
        "slot": "Optic",
        "item": "Classic Red Dot Sight"
      },
      {
        "slot": "Underbarrel",
        "item": "Foregrip"
      },
      {
        "slot": "Magazine",
        "item": "50 RND"
      }
    ],
    "why": [
      "BestLoadout gives this Assault Rifle loadout a TIER-B badge on its page dated Dec 13, 2026.",
      "It is BestLoadout's standard CODM build for the GRAV, using 4 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/grav-loadout-midrange-for-cod-mobile-season-11"
    }
  },
  {
    "id": "codm-ak-47",
    "name": "AK-47",
    "className": "Assault Rifle",
    "rankLabel": "Untiered",
    "roleLabel": "Versatile",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "OWC Ranger"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      },
      {
        "slot": "Magazine",
        "item": "5.45 Caliber Ammo"
      }
    ],
    "why": [
      "BestLoadout lists this Assault Rifle loadout on a page dated Dec 11, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the AK-47, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/ak-47-top-10-loadout-cod-mobile-post-patch-season-11-by-bobbyplays"
    }
  },
  {
    "id": "codm-kilo-141",
    "name": "Kilo 141",
    "className": "Assault Rifle",
    "rankLabel": "Untiered",
    "roleLabel": "Versatile",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      },
      {
        "slot": "Magazine",
        "item": "Large Extended Mag"
      }
    ],
    "why": [
      "BestLoadout lists this Assault Rifle loadout on a page dated Nov 12, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the Kilo 141, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/kilo-141-loadout-season-10-cod-mobile-multiplayer"
    }
  },
  {
    "id": "codm-maddox",
    "name": "Maddox",
    "className": "Assault Rifle",
    "rankLabel": "Untiered",
    "roleLabel": "Versatile",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Reinforced Heavy Barrel"
      },
      {
        "slot": "Stock",
        "item": "YKM Combat Stock"
      },
      {
        "slot": "Laser",
        "item": "Aim Assist Laser"
      },
      {
        "slot": "Rear Grip",
        "item": "Task Force Grip"
      },
      {
        "slot": "Magazine",
        "item": "Fast Extended Mag A"
      }
    ],
    "why": [
      "BestLoadout lists this Assault Rifle loadout on a page dated Nov 11, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the Maddox, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/maddox-rfb-maddox-loadout-with-aim-assist-laser-cod-mobile-season-9"
    }
  },
  {
    "id": "codm-peacekeeper-mk2",
    "name": "Peacekeeper MK2",
    "className": "Assault Rifle",
    "rankLabel": "Untiered",
    "roleLabel": "Versatile",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Agency Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Taskforce Barrel"
      },
      {
        "slot": "Stock",
        "item": "Agile Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Firm Grip Tape"
      },
      {
        "slot": "Magazine",
        "item": "Double Stack Mag"
      }
    ],
    "why": [
      "BestLoadout lists this Assault Rifle loadout on a page dated Nov 12, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the Peacekeeper MK2, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/peacekeeper-mk1-peacekeeper-loadout-season-10-cod-mobile-multiplayer"
    }
  },
  {
    "id": "codm-sks",
    "name": "SKS",
    "className": "Assault Rifle",
    "rankLabel": "Untiered",
    "roleLabel": "Midrange",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MIP Extended Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "MIP Stalker Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag A"
      },
      {
        "slot": "Fire Mods",
        "item": "PERK - Disable"
      }
    ],
    "why": [
      "BestLoadout lists this Assault Rifle loadout on a page dated Dec 23, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the SKS, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/sks-top-midrange-loadout-meta-for-cod-mobile"
    }
  },
  {
    "id": "codm-xm4",
    "name": "XM4",
    "className": "Assault Rifle",
    "rankLabel": "Untiered",
    "roleLabel": "Midrange",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Agency Suppressor"
      },
      {
        "slot": "Stock",
        "item": "SAS Combat Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Serpent Wrap"
      },
      {
        "slot": "Magazine",
        "item": "SALVO 45 Rnd Fast Mag"
      }
    ],
    "why": [
      "BestLoadout lists this Assault Rifle loadout on a page dated Dec 13, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the XM4, using 4 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun for tight rooms.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/ar/xm4-loadout-midrange-for-cod-mobile-season-11"
    }
  },
  {
    "id": "codm-fss-hurricane",
    "name": "FSS Hurricane",
    "className": "SMG",
    "rankLabel": "S tier",
    "roleLabel": "Close Range",
    "tier": "S",
    "tierLabel": "BestLoadout S tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Polarfire-S"
      },
      {
        "slot": "Stock",
        "item": "Demo QuIcksilver Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Merc Foregrip"
      },
      {
        "slot": "Fire Mods",
        "item": "Sleight of Hand"
      }
    ],
    "why": [
      "BestLoadout gives this SMG loadout a TIER-S badge on its page dated Dec 17, 2026.",
      "It is BestLoadout's standard CODM build for the FSS Hurricane, using 4 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Take close fights around objectives and hardpoints. Back off to reload and let an AR cover the lane past 25 m.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or sniper for lanes past 25 m.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/smg/fss-huricane-fss-hurricane-new-meta-loadout-for-cod-mobile"
    }
  },
  {
    "id": "codm-static-hv",
    "name": "Static HV",
    "className": "SMG",
    "rankLabel": "S tier",
    "roleLabel": "Close Range",
    "tier": "S",
    "tierLabel": "BestLoadout S tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Polarfire-S"
      },
      {
        "slot": "Barrel",
        "item": "Garrote-8 Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Chewk Angled Grip"
      },
      {
        "slot": "Laser",
        "item": "Kimura RYL33 Laser Light"
      },
      {
        "slot": "Rear Grip",
        "item": "SK24 Grip"
      }
    ],
    "why": [
      "BestLoadout gives this SMG loadout a TIER-S badge on its page dated Dec 23, 2026.",
      "It is BestLoadout's standard CODM build for the Static HV, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Take close fights around objectives and hardpoints. Back off to reload and let an AR cover the lane past 25 m.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or sniper for lanes past 25 m.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/smg/static-hv-loadout-close-range-for-cod-mobile"
    }
  },
  {
    "id": "codm-switchblade-x9",
    "name": "Switchblade X9",
    "className": "SMG",
    "rankLabel": "S tier",
    "roleLabel": "Close Range",
    "tier": "S",
    "tierLabel": "BestLoadout S tier",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MIP Extended Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "OWC Skeleton Stock"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag A"
      }
    ],
    "why": [
      "BestLoadout gives this SMG loadout a TIER-S badge on its page dated Dec 23, 2026.",
      "It is BestLoadout's standard CODM build for the Switchblade X9, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Take close fights around objectives and hardpoints. Back off to reload and let an AR cover the lane past 25 m.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or sniper for lanes past 25 m.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/smg/switchblade-x9-loadout-close-range-for-cod-mobile"
    }
  },
  {
    "id": "codm-fennec",
    "name": "Fennec",
    "className": "SMG",
    "rankLabel": "A tier",
    "roleLabel": "Close Range",
    "tier": "A",
    "tierLabel": "BestLoadout A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Operator Foregrip"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      },
      {
        "slot": "Magazine",
        "item": "Extended Mag A"
      }
    ],
    "why": [
      "BestLoadout gives this SMG loadout a TIER-A badge on its page dated Nov 11, 2026.",
      "It is BestLoadout's standard CODM build for the Fennec, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Take close fights around objectives and hardpoints. Back off to reload and let an AR cover the lane past 25 m.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or sniper for lanes past 25 m.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/smg/fennec-loadout-for-cod-mobile-max-movement-and-accuracy"
    }
  },
  {
    "id": "codm-uss-9",
    "name": "USS 9",
    "className": "SMG",
    "rankLabel": "Untiered",
    "roleLabel": "Close Range",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "FSS Carbine PRO"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      },
      {
        "slot": "Magazine",
        "item": ".41 AE 32-Round Mags"
      }
    ],
    "why": [
      "BestLoadout lists this SMG loadout on a page dated Dec 23, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the USS 9, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Take close fights around objectives and hardpoints. Back off to reload and let an AR cover the lane past 25 m.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or sniper for lanes past 25 m.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/smg/uss9-uss-9-new-loadout-top-meta-for-cod-mobile"
    }
  },
  {
    "id": "codm-vmp",
    "name": "VMP",
    "className": "SMG",
    "rankLabel": "Untiered",
    "roleLabel": "Close Range",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Heavy Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "VX Pineapple Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Phoenix Grip Set"
      },
      {
        "slot": "Magazine",
        "item": "Fast Extended Mag"
      },
      {
        "slot": "Fire Mods",
        "item": "Rapid Fire"
      }
    ],
    "why": [
      "BestLoadout lists this SMG loadout on a page dated Dec 11, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the VMP, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Take close fights around objectives and hardpoints. Back off to reload and let an AR cover the lane past 25 m.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or sniper for lanes past 25 m.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/smg/vmp-top-10-loadout-cod-mobile-post-patch-season-11-by-bobbyplays"
    }
  },
  {
    "id": "codm-hades",
    "name": "Hades",
    "className": "LMG",
    "rankLabel": "S tier",
    "roleLabel": "Midrange",
    "tier": "S",
    "tierLabel": "BestLoadout S tier",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Long-Range Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Crossbar"
      },
      {
        "slot": "Laser",
        "item": "AIM Assist Laser"
      },
      {
        "slot": "Rear Grip",
        "item": "Non-slip Foregrip"
      },
      {
        "slot": "Fire Mods",
        "item": "PERK - Disable"
      }
    ],
    "why": [
      "BestLoadout gives this LMG loadout a TIER-S badge on its page dated Dec 11, 2026.",
      "It is BestLoadout's standard CODM build for the Hades, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold a lane, pre-fire common push routes and reload behind cover. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "An SMG for pushing into buildings.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/lmg/hades-new-loadout-midrange-for-call-of-duty-mobile"
    }
  },
  {
    "id": "codm-dp27",
    "name": "DP27",
    "className": "LMG",
    "rankLabel": "Untiered",
    "roleLabel": "Midrange",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Recoil Booster"
      },
      {
        "slot": "Barrel",
        "item": "Kovalevskaya 604mm"
      },
      {
        "slot": "Stock",
        "item": "ZAC S2M"
      },
      {
        "slot": "Rear Grip",
        "item": "Granular Grip"
      },
      {
        "slot": "Magazine",
        "item": ".30-06 63 Round Pans"
      }
    ],
    "why": [
      "BestLoadout lists this LMG loadout on a page dated Dec 23, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the DP27, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold a lane, pre-fire common push routes and reload behind cover. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "An SMG for pushing into buildings.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/lmg/dp27-best-loadout-meta-for-cod-mobile"
    }
  },
  {
    "id": "codm-type-63",
    "name": "Type 63",
    "className": "LMG",
    "rankLabel": "Untiered",
    "roleLabel": "Midrange",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Stock",
        "item": "Bandit Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Spetsnaz Ergonomic Grip"
      },
      {
        "slot": "Rear Grip",
        "item": "Firm Grip Tape"
      },
      {
        "slot": "Magazine",
        "item": "30 RND"
      }
    ],
    "why": [
      "BestLoadout lists this LMG loadout on a page dated Dec 23, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the Type 63, using 4 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold a lane, pre-fire common push routes and reload behind cover. Keep an SMG for building pushes.",
    "pairLabel": "Pair with",
    "pair": "An SMG for pushing into buildings.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/lmg/type-63-top-loadout-meta-for-cod-mobile"
    }
  },
  {
    "id": "codm-3-line-rifle",
    "name": "3-Line Rifle",
    "className": "Sniper",
    "rankLabel": "Untiered",
    "roleLabel": "Long Range",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "MK.2 Stabilizer"
      },
      {
        "slot": "Barrel",
        "item": "Kovalevskaya 820mm R1MN"
      },
      {
        "slot": "Stock",
        "item": "Empress Marksman"
      },
      {
        "slot": "Underbarrel",
        "item": "SMLE Pistol Grip"
      },
      {
        "slot": "Magazine",
        "item": ".30-06 20 Round Mags"
      }
    ],
    "why": [
      "BestLoadout lists this Sniper loadout on a page dated Jul 1, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the 3-Line Rifle, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold long sightlines, fire from cover and move after each shot. Keep an SMG or fast AR for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or fast AR for close fights and cover moves.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/sniper/3-line-3-line-loadout-cod-mobile"
    }
  },
  {
    "id": "codm-lw3-tundra",
    "name": "LW3-Tundra",
    "className": "Sniper",
    "rankLabel": "Untiered",
    "roleLabel": "Long Range",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Stock",
        "item": "Bandit Steady Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Serpent Wrap"
      },
      {
        "slot": "Magazine",
        "item": "7 RND"
      },
      {
        "slot": "Fire Mods",
        "item": "FMJ"
      }
    ],
    "why": [
      "BestLoadout lists this Sniper loadout on a page dated Nov 15, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the LW3-Tundra, using 4 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold long sightlines, fire from cover and move after each shot. Keep an SMG or fast AR for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or fast AR for close fights and cover moves.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/sniper/lw3-tundra-top-loadout-sniper-season-10-cod-mobile-by-iferg"
    }
  },
  {
    "id": "codm-signal-50",
    "name": "Signal 50",
    "className": "Sniper",
    "rankLabel": "Untiered",
    "roleLabel": "Long Range",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Underbarrel",
        "item": "Paracord Grip"
      },
      {
        "slot": "Laser",
        "item": "1mW Quick Fire Laser"
      },
      {
        "slot": "Rear Grip",
        "item": "SA Finesse Grip"
      },
      {
        "slot": "Magazine",
        "item": "7 Round Mags"
      },
      {
        "slot": "Fire Mods",
        "item": "FMJ"
      }
    ],
    "why": [
      "BestLoadout lists this Sniper loadout on a page dated Nov 13, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the Signal 50, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Hold long sightlines, fire from cover and move after each shot. Keep an SMG or fast AR for close fights.",
    "pairLabel": "Pair with",
    "pair": "An SMG or fast AR for close fights and cover moves.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/sniper/signal-50-top-loadout-with-fmj"
    }
  },
  {
    "id": "codm-by-15",
    "name": "BY-15",
    "className": "Shotgun",
    "rankLabel": "S tier",
    "roleLabel": "Close Range",
    "tier": "S",
    "tierLabel": "BestLoadout S tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Marauder Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "RTC Extended Light Barrel"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      },
      {
        "slot": "Magazine",
        "item": "500gr Slug"
      }
    ],
    "why": [
      "BestLoadout gives this Shotgun loadout a TIER-S badge on its page dated Dec 23, 2026.",
      "It is BestLoadout's standard CODM build for the BY-15, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Push tight routes and corners, and stay behind cover until you are inside pellet range. Let an AR or SMG cover the lanes.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or SMG for fights past 15 m.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/shotgun/by-15-shotgun-loadout-top-meta-for-cod-mobile"
    }
  },
  {
    "id": "codm-krm-262",
    "name": "KRM-262",
    "className": "Shotgun",
    "rankLabel": "A tier",
    "roleLabel": "Midrange",
    "tier": "A",
    "tierLabel": "BestLoadout A tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Marauder Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "RTC Light Extended Barrel"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Laser",
        "item": "MIP Laser 5MW"
      },
      {
        "slot": "Fire Mods",
        "item": "Speed Up Kill"
      }
    ],
    "why": [
      "BestLoadout gives this Shotgun loadout a TIER-A badge on its page dated Dec 23, 2026.",
      "It is BestLoadout's standard CODM build for the KRM-262, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Push tight routes and corners, and stay behind cover until you are inside pellet range. Let an AR or SMG cover the lanes.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or SMG for fights past 15 m.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/shotgun/krm-262-top-loadout-midrange-with-no-stock-for-cod-mobile"
    }
  },
  {
    "id": "codm-hs0405",
    "name": "HS0405",
    "className": "Shotgun",
    "rankLabel": "Untiered",
    "roleLabel": "Close Range",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Choke"
      },
      {
        "slot": "Barrel",
        "item": "RTC Extended Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      },
      {
        "slot": "Fire Mods",
        "item": "Speed Up Kill"
      }
    ],
    "why": [
      "BestLoadout lists this Shotgun loadout on a page dated Dec 11, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the HS0405, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Push tight routes and corners, and stay behind cover until you are inside pellet range. Let an AR or SMG cover the lanes.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or SMG for fights past 15 m.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/shotgun/hs0405-top-loadout-world-championship-cod-mobile-2026-hs0405"
    }
  },
  {
    "id": "codm-j358",
    "name": "J358",
    "className": "Pistol",
    "rankLabel": "Untiered",
    "roleLabel": "Sidearm",
    "tier": "U",
    "tierLabel": "No tier published",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "MIP Light Flash Guard"
      },
      {
        "slot": "Barrel",
        "item": "J358 Long"
      },
      {
        "slot": "Laser",
        "item": "RTC Laser 1mW"
      },
      {
        "slot": "Rear Grip",
        "item": "Hammer Grip"
      },
      {
        "slot": "Magazine",
        "item": "Stopping Power Reload"
      }
    ],
    "why": [
      "BestLoadout lists this Pistol loadout on a page dated Jul 1, 2026, with no tier badge.",
      "It is BestLoadout's standard CODM build for the J358, using 5 attachments. No import code is published, so copy the slot list."
    ],
    "howTo": "Use it as a backup when your primary is empty or you need to move faster. Swap back to your primary for any fight past close range.",
    "pairLabel": "Pair with",
    "pair": "A primary rifle or SMG as your main gun.",
    "source": {
      "name": "BestLoadout",
      "url": "https://bestloadout.com/mobile/loadouts/pistol/j358-j358-cod-mobile-loadout"
    }
  }
];

const DMZ_LINE: Record<string, string> = {
  "Assault Rifle": "Use it as your mid-range gun for bots and operators.",
  SMG: "Use it for close fights inside buildings and around loot points.",
  LMG: "Use it to hold a lane while your squad loots.",
  Sniper: "Use it to watch long sightlines while your squad loots.",
  Shotgun: "Use it for tight rooms and loot buildings.",
  Pistol: "Use it as a backup when your primary runs dry.",
};

const DMZ_WHY =
  "DMZ: Recon uses the CODM Gunsmith system, so this standard CODM build can go into your pre-battle kit. BestLoadout does not publish a DMZ: Recon-tagged build for this weapon.";

const DMZ_KIT =
  "Bring armor, plates, ammo and a backpack; use the safe slot for your best find and extract before your squad wipes.";

export const CODM_MP_WEAPONS: Weapon[] = RAW.map((weapon) => ({
  ...weapon,
  id: weapon.id.replace("codm-", "codm-mp-"),
  game: MP_GAME,
}));

export const CODM_DMZ_WEAPONS: Weapon[] = RAW.map((weapon) => ({
  ...weapon,
  id: weapon.id.replace("codm-", "codm-dmz-"),
  game: DMZ_GAME,
  why: [...weapon.why, DMZ_WHY],
  howTo: `${DMZ_LINE[weapon.className] ?? "Use it as your main gun."} ${DMZ_KIT}`,
}));

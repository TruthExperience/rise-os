// Call of Duty: Mobile Multiplayer and DMZ: Recon boards.
// 28 BestLoadout standard builds (read Dec 25, 2026) plus 96 more weapons from
// SmithBase player-ranked Gunsmith builds (updated December 2026, with codes).
// Full live roster union: 124 weapons on each board. DMZ: Recon reuses the same
// Gunsmith builds because neither source publishes DMZ-tagged builds.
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

// 96 more CODM weapons from SmithBase player-ranked Gunsmith builds (Dec 2026).
// Each lists the top clean build, 4-5 attachments and the in-game gunsmith code.
const EXTRA: RawWeapon[] = [
  {
    "id": "codm-50-gs",
    "name": ".50 GS",
    "className": "Pistol",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range sidearm",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MP Esterded Lgit Barel"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Underbarrel",
        "item": "Lightweight Trigger"
      },
      {
        "slot": "Ammo",
        "item": "Extended Mag A"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": ".50 GS-2A6C7A8A9A",
    "why": [
      "SmithBase players rank this as the top .50 GS Gunsmith build (2 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code .50 GS-2A6C7A8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/50-gs"
    }
  },
  {
    "id": "codm-agr-556",
    "name": "AGR 556",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MIP Extended Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "RTC Steady Stock"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Ammo",
        "item": "Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "AGR 556-2B4C6C8A9A",
    "why": [
      "SmithBase players rank this as the top AGR 556 Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code AGR 556-2B4C6C8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/agr-556"
    }
  },
  {
    "id": "codm-arctic-50",
    "name": "Arctic .50",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Assassin Shart"
      },
      {
        "slot": "Stock",
        "item": "OWC Skeleton Stock"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Ammo",
        "item": "MIP Stopping Power Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "Stippled Grip Tape"
      }
    ],
    "code": "Arctic .50-2A4B5A8C9C",
    "why": [
      "SmithBase players rank this as the top Arctic .50 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Arctic .50-2A4B5A8C9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/arctic-50"
    }
  },
  {
    "id": "codm-argus",
    "name": "Argus",
    "className": "Shotgun",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "CQB breacher",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Choke"
      },
      {
        "slot": "Barrel",
        "item": "Dutlaw Barrel"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Laser",
        "item": "MIP Laser 5mW"
      },
      {
        "slot": "Ammo",
        "item": "Fast Extended Mag"
      }
    ],
    "code": "Argus-1D2C4A6B8A",
    "why": [
      "SmithBase players rank this as the top Argus Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Argus-1D2C4A6B8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/argus"
    }
  },
  {
    "id": "codm-as-val",
    "name": "AS VAL",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MIP Quick Response Barrel"
      },
      {
        "slot": "Stock",
        "item": "RTC Steady Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "Large Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "AS VAL-2B4C7D8A9A",
    "why": [
      "SmithBase players rank this as the top AS VAL Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code AS VAL-2B4C7D8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/as-val"
    }
  },
  {
    "id": "codm-asm10",
    "name": "ASM10",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Branson"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Ammo",
        "item": "33 Round Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "ASM10-1C2D4A8A9A",
    "why": [
      "SmithBase players rank this as the top ASM10 Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code ASM10-1C2D4A8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/asm10"
    }
  },
  {
    "id": "codm-bk57",
    "name": "BK57",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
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
        "slot": "Ammo",
        "item": "7.62 40 Round Reload"
      }
    ],
    "code": "BK57-1C2B4C6C8C",
    "why": [
      "SmithBase players rank this as the top BK57 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code BK57-1C2B4C6C8C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/bk57"
    }
  },
  {
    "id": "codm-bruen-mk9",
    "name": "Bruen MK9",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "XRK Summit 26.8\""
      },
      {
        "slot": "Optic",
        "item": "Red Dot Sight"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Ammo",
        "item": "200 Round Belt"
      }
    ],
    "code": "Bruen MK9-1A2C3C4A8A",
    "why": [
      "SmithBase players rank this as the top Bruen MK9 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Bruen MK9-1A2C3C4A8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/bruen-mk9"
    }
  },
  {
    "id": "codm-cbr4",
    "name": "CBR4",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "MIP Extended Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "YKM Light Stock"
      },
      {
        "slot": "Perk",
        "item": "Sleight of Hand"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      }
    ],
    "code": "CBR4-1C2A4A5B6C",
    "why": [
      "SmithBase players rank this as the top CBR4 Gunsmith build (2 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code CBR4-1C2A4A5B6C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/cbr4"
    }
  },
  {
    "id": "codm-chicom",
    "name": "Chicom",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Stock",
        "item": "YKM Light Stock"
      },
      {
        "slot": "Laser",
        "item": "RTC Laser 1mW"
      },
      {
        "slot": "Ammo",
        "item": "45 Round Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "Chicom-1A4A6A8A9A",
    "why": [
      "SmithBase players rank this as the top Chicom Gunsmith build (5 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Chicom-1A4A6A8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/chicom"
    }
  },
  {
    "id": "codm-chopper",
    "name": "Chopper",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Chopper Infantry"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Underbarrel",
        "item": "Heavy Handle"
      },
      {
        "slot": "Ammo",
        "item": "50 Round Reload"
      }
    ],
    "code": "Chopper-1C2B5A7G8B",
    "why": [
      "SmithBase players rank this as the top Chopper Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Chopper-1C2B5A7G8B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/chopper"
    }
  },
  {
    "id": "codm-cordite",
    "name": "Cordite",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MIP Extended Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "YKM Light Stock"
      },
      {
        "slot": "Perk",
        "item": "Disable"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "Cordite-2A4A5E8C9A",
    "why": [
      "SmithBase players rank this as the top Cordite Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Cordite-2A4A5E8C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/cordite"
    }
  },
  {
    "id": "codm-cr-56-amax",
    "name": "CR-56 AMAX",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MIP Custom Lang"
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
        "slot": "Ammo",
        "item": "Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "CR-56 AMAX-2C4A6C8A9A",
    "why": [
      "SmithBase players rank this as the top CR-56 AMAX Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code CR-56 AMAX-2C4A6C8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/cr-56-amax"
    }
  },
  {
    "id": "codm-cronen-squall",
    "name": "Cronen Squall",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Gauge-9 Mono"
      },
      {
        "slot": "Barrel",
        "item": "SB6.8 16\""
      },
      {
        "slot": "Stock",
        "item": "B13 Pad"
      },
      {
        "slot": "Underbarrel",
        "item": "Commando Grip"
      },
      {
        "slot": "Ammo",
        "item": "50 Round Mags"
      }
    ],
    "code": "Cronen Squall-1I2B4A7A8A",
    "why": [
      "SmithBase players rank this as the top Cronen Squall Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Cronen Squall-1I2B4A7A8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/cronen-squall"
    }
  },
  {
    "id": "codm-crossbow",
    "name": "Crossbow",
    "className": "Marksman Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Mid-range marksman",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "4X Tactical Scope"
      },
      {
        "slot": "Stock",
        "item": "Archer Stock"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      }
    ],
    "code": "Crossbow-1B2C3D4B6B",
    "why": [
      "SmithBase players rank this as the top Crossbow Gunsmith build (0 likes, updated December 2026).",
      "The build uses 3 attachments. It lists the in-game gunsmith code Crossbow-1B2C3D4B6B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/crossbow"
    }
  },
  {
    "id": "codm-cx-9",
    "name": "CX-9",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "CX-38E"
      },
      {
        "slot": "Stock",
        "item": "CX-FR"
      },
      {
        "slot": "Ammo",
        "item": "50 Round Drums"
      },
      {
        "slot": "Rear Grip",
        "item": "CX-9 Ace Grip"
      }
    ],
    "code": "CX-9-1A2B4A8B9A",
    "why": [
      "SmithBase players rank this as the top CX-9 Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code CX-9-1A2B4A8B9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/cx-9"
    }
  },
  {
    "id": "codm-dingo",
    "name": "Dingo",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Steel Rain Seppressar"
      },
      {
        "slot": "Barrel",
        "item": "Steel Rain Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Steel Rain Faregrip"
      },
      {
        "slot": "Ammo",
        "item": "Steel Rain Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Steel Rain Quickdraw"
      }
    ],
    "code": "Dingo-1C2C7F8C9C",
    "why": [
      "SmithBase players rank this as the top Dingo Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Dingo-1C2C7F8C9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/dingo"
    }
  },
  {
    "id": "codm-dl-q33",
    "name": "DL Q33",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "OWC Light Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "MIP Light"
      },
      {
        "slot": "Stock",
        "item": "OWC Skeleton Stock"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Ammo",
        "item": "Extended Mag A"
      }
    ],
    "code": "DL Q33-1B2A4B5A8A",
    "why": [
      "SmithBase players rank this as the top DL Q33 Gunsmith build (3 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code DL Q33-1B2A4B5A8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/dl-q33"
    }
  },
  {
    "id": "codm-dr-h",
    "name": "DR-H",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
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
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Ammo",
        "item": "25 Round OTM Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "DR-H-1C2C5A8C9A",
    "why": [
      "SmithBase players rank this as the top DR-H Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code DR-H-1C2C5A8C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/dr-h"
    }
  },
  {
    "id": "codm-echo",
    "name": "Echo",
    "className": "Shotgun",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "CQB breacher",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Choke"
      },
      {
        "slot": "Barrel",
        "item": "MIP Extended Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Ammo",
        "item": "Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "Echo-1F2B4A8A9A",
    "why": [
      "SmithBase players rank this as the top Echo Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Echo-1F2B4A8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/echo"
    }
  },
  {
    "id": "codm-einhorn-revolving",
    "name": "Einhorn Revolving",
    "className": "Shotgun",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "CQB breacher",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Short"
      },
      {
        "slot": "Optic",
        "item": "4X Tactical Scope"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "M1915 Steady"
      },
      {
        "slot": "Ammo",
        "item": "16 Gauge 7 Round Cylinder"
      }
    ],
    "code": "Einhorn Revolving-2A3Q4B6E7C",
    "why": [
      "SmithBase players rank this as the top Einhorn Revolving Gunsmith build (3 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Einhorn Revolving-2A3Q4B6E7C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/einhorn-revolving"
    }
  },
  {
    "id": "codm-em2",
    "name": "EM2",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Agency Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "25.8\" Task Force"
      },
      {
        "slot": "Optic",
        "item": "Classic Red Dot Sight"
      },
      {
        "slot": "Stock",
        "item": "YKM Light Stock"
      },
      {
        "slot": "Ammo",
        "item": "40 Round Extended Mag"
      }
    ],
    "code": "EM2-1B2C3A4A8B",
    "why": [
      "SmithBase players rank this as the top EM2 Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code EM2-1B2C3A4A8B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/em2"
    }
  },
  {
    "id": "codm-ffar-1",
    "name": "FFAR 1",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Agency Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "20.3\" Takedown"
      },
      {
        "slot": "Underbarrel",
        "item": "BO Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "SALVO 45 Rnd Fast Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Serpent Wrap"
      }
    ],
    "code": "FFAR 1-1B2E7C8E9E",
    "why": [
      "SmithBase players rank this as the top FFAR 1 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code FFAR 1-1B2E7C8E9E, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/ffar-1"
    }
  },
  {
    "id": "codm-fr-556",
    "name": "FR .556",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "OWC Ranger"
      },
      {
        "slot": "Stock",
        "item": "YKM Light Stock"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Ammo",
        "item": "Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "FR .556-2C4A6C8A9A",
    "why": [
      "SmithBase players rank this as the top FR .556 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code FR .556-2C4A6C8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/fr-556"
    }
  },
  {
    "id": "codm-gks",
    "name": "GKS",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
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
        "slot": "Stock",
        "item": "YKM Light Stock"
      },
      {
        "slot": "Ammo",
        "item": "32 Round Fast Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "GKS-1C2B4A8C9A",
    "why": [
      "SmithBase players rank this as the top GKS Gunsmith build (22 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code GKS-1C2B4A8C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/gks"
    }
  },
  {
    "id": "codm-grau-5-56",
    "name": "Grau 5.56",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Tempus 26.4\" Archangel"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Ammo",
        "item": "90 Round Mags"
      },
      {
        "slot": "Rear Grip",
        "item": "Cronen Sniper Elite"
      }
    ],
    "code": "Grau 5.56-1C2D4A8A9A",
    "why": [
      "SmithBase players rank this as the top Grau 5.56 Gunsmith build (3 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Grau 5.56-1C2D4A8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/grau-5-56"
    }
  },
  {
    "id": "codm-groza",
    "name": "Groza",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Agency Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "16.5\" CMV Mil-Spec"
      },
      {
        "slot": "Stock",
        "item": "Spetsnaz PKM Stock"
      },
      {
        "slot": "Ammo",
        "item": "Spetsnaz 50 Rnd Drum"
      },
      {
        "slot": "Rear Grip",
        "item": "Firm Grip Tape"
      }
    ],
    "code": "Groza-1B2E4F8B9C",
    "why": [
      "SmithBase players rank this as the top Groza Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Groza-1B2E4F8B9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/groza"
    }
  },
  {
    "id": "codm-hbra3",
    "name": "HBRa3",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Stock",
        "item": "Thunderhalt Sling"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Ammo",
        "item": "Fast Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Stippled Grip Tape"
      }
    ],
    "code": "HBRa3-1C4E6C8B9C",
    "why": [
      "SmithBase players rank this as the top HBRa3 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code HBRa3-1C4E6C8B9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/hbra3"
    }
  },
  {
    "id": "codm-hdr",
    "name": "HDR",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "OWC Light Suppressor"
      },
      {
        "slot": "Stock",
        "item": "FTAC Stalker-Scout"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Underbarrel",
        "item": "Bipad"
      },
      {
        "slot": "Ammo",
        "item": "Round Mags"
      }
    ],
    "code": "HDR-1B4A5A7A8A",
    "why": [
      "SmithBase players rank this as the top HDR Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code HDR-1B4A5A7A8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/hdr"
    }
  },
  {
    "id": "codm-hg-40",
    "name": "HG 40",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "YKM Integral Suppressor"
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
        "slot": "Ammo",
        "item": "32 Round Fast Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "HG 40-2C4A6C8B9A",
    "why": [
      "SmithBase players rank this as the top HG 40 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code HG 40-2C4A6C8B9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/hg-40"
    }
  },
  {
    "id": "codm-holger-26",
    "name": "Holger 26",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Perk",
        "item": "Disable"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "Holger 26-1A4A5D6C8A",
    "why": [
      "SmithBase players rank this as the top Holger 26 Gunsmith build (2 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Holger 26-1A4A5D6C8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/holger-26"
    }
  },
  {
    "id": "codm-hs2126",
    "name": "HS2126",
    "className": "Shotgun",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "CQB breacher",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Choke"
      },
      {
        "slot": "Barrel",
        "item": "YKM Heavy Barrel"
      },
      {
        "slot": "Laser",
        "item": "MIP Laser 5mW"
      },
      {
        "slot": "Ammo",
        "item": "FF Birdshaot"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "HS2126-1F2C6B8C9A",
    "why": [
      "SmithBase players rank this as the top HS2126 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code HS2126-1F2C6B8C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/hs2126"
    }
  },
  {
    "id": "codm-hvk-30",
    "name": "HVK-30",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "MIP Light"
      },
      {
        "slot": "Stock",
        "item": "YKM Light Stock"
      },
      {
        "slot": "Ammo",
        "item": "Large Caliber Ammo"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "HVK-30-1C2A4A8C9A",
    "why": [
      "SmithBase players rank this as the top HVK-30 Gunsmith build (6 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code HVK-30-1C2A4A8C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/hvk-30"
    }
  },
  {
    "id": "codm-icr-1",
    "name": "ICR-1",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suparessor"
      },
      {
        "slot": "Barrel",
        "item": "OWC Marksman"
      },
      {
        "slot": "Stock",
        "item": "TO"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Ammo",
        "item": "MacroMag IFS"
      }
    ],
    "code": "ICR-1-1C2B5A8D9A",
    "why": [
      "SmithBase players rank this as the top ICR-1 Gunsmith build (2 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code ICR-1-1C2B5A8D9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/icr-1"
    }
  },
  {
    "id": "codm-iso",
    "name": "ISO",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "FSS Revolution"
      },
      {
        "slot": "Optic",
        "item": "Classic Red Dot Sight"
      },
      {
        "slot": "Stock",
        "item": "ISD Collapsible"
      },
      {
        "slot": "Ammo",
        "item": "50 Round Drums"
      }
    ],
    "code": "ISO-1C2C3A4A8B",
    "why": [
      "SmithBase players rank this as the top ISO Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code ISO-1C2C3A4A8B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/iso"
    }
  },
  {
    "id": "codm-kilo-bolt-action",
    "name": "Kilo Bolt-Action",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "OWC Light Supp esse"
      },
      {
        "slot": "Stock",
        "item": "YKM Combat Stock"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Ammo",
        "item": "Stun. Pear Re gaz"
      },
      {
        "slot": "Rear Grip",
        "item": "Stippled Grip Tape"
      }
    ],
    "code": "Kilo Bolt-Action-1B4B5A8B9C",
    "why": [
      "SmithBase players rank this as the top Kilo Bolt-Action Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Kilo Bolt-Action-1B4B5A8B9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/kilo-bolt-action"
    }
  },
  {
    "id": "codm-kn-44",
    "name": "KN-44",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Man:lithic S.pg-esscr"
      },
      {
        "slot": "Barrel",
        "item": "OWC Ranger"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Ammo",
        "item": "44 Rzunc Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "KN-44-1C2B4A8A9A",
    "why": [
      "SmithBase players rank this as the top KN-44 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code KN-44-1C2B4A8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/kn-44"
    }
  },
  {
    "id": "codm-koshka",
    "name": "Koshka",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MIP Light Barrel (Short)"
      },
      {
        "slot": "Stock",
        "item": "Maohility Stock"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser"
      },
      {
        "slot": "Ammo",
        "item": "Armor Piercer Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Stippled Grip Tape"
      }
    ],
    "code": "Koshka-2D4A6A8C9C",
    "why": [
      "SmithBase players rank this as the top Koshka Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Koshka-2D4A6A8C9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/koshka"
    }
  },
  {
    "id": "codm-krig-6",
    "name": "Krig 6",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Agency Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "OWC Marksman"
      },
      {
        "slot": "Stock",
        "item": "Agile Stock"
      },
      {
        "slot": "Ammo",
        "item": "Large Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Firm Grip Tape"
      }
    ],
    "code": "Krig 6-1A2B4F8B9C",
    "why": [
      "SmithBase players rank this as the top Krig 6 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Krig 6-1A2B4F8B9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/krig-6"
    }
  },
  {
    "id": "codm-ksp-45",
    "name": "KSP 45",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Agency Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "10.5\" Taskforce Barrel"
      },
      {
        "slot": "Stock",
        "item": "Light Weight Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Striker Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "42 Round Extended Mag"
      }
    ],
    "code": "KSP 45-1B2A4B7B8A",
    "why": [
      "SmithBase players rank this as the top KSP 45 Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code KSP 45-1B2A4B7B8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/ksp-45"
    }
  },
  {
    "id": "codm-l-car-9",
    "name": "L-CAR 9",
    "className": "Pistol",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range sidearm",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Agency Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "OWC Ranger"
      },
      {
        "slot": "Stock",
        "item": "Marathon Stock"
      },
      {
        "slot": "Laser",
        "item": "SmW Cembat Laser"
      },
      {
        "slot": "Ammo",
        "item": "Extended Mag"
      }
    ],
    "code": "L-CAR 9-1B2G4B6B8A",
    "why": [
      "SmithBase players rank this as the top L-CAR 9 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code L-CAR 9-1B2G4B6B8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/l-car-9"
    }
  },
  {
    "id": "codm-lachmann-556",
    "name": "Lachmann-556",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Polarfire-S"
      },
      {
        "slot": "Barrel",
        "item": "SLach-12 Barrel"
      },
      {
        "slot": "Stock",
        "item": "BLachmann S76 Factory Stock"
      },
      {
        "slot": "Ammo",
        "item": "50 Round Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "S-Grip Zero"
      }
    ],
    "code": "Lachmann-556-1C2E4C8C9A",
    "why": [
      "SmithBase players rank this as the top Lachmann-556 Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Lachmann-556-1C2E4C8C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/lachmann-556"
    }
  },
  {
    "id": "codm-lag-53",
    "name": "LAG 53",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "13.0\"0SW Para"
      },
      {
        "slot": "Stock",
        "item": "FSS Close Quarters Stock"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Ammo",
        "item": "24 Round Mags"
      }
    ],
    "code": "LAG 53-1A2C4C5A8A",
    "why": [
      "SmithBase players rank this as the top LAG 53 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code LAG 53-1A2C4C5A8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/lag-53"
    }
  },
  {
    "id": "codm-lapa",
    "name": "LAPA",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Agency Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "10.2\" Ranger"
      },
      {
        "slot": "Underbarrel",
        "item": "Striker Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "Vandal Speed Loader"
      },
      {
        "slot": "Rear Grip",
        "item": "Firm Grip Tape"
      }
    ],
    "code": "LAPA-1B2D7B8D9C",
    "why": [
      "SmithBase players rank this as the top LAPA Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code LAPA-1B2D7B8D9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/lapa"
    }
  },
  {
    "id": "codm-lc10",
    "name": "LC10",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "13.5\" Task Force"
      },
      {
        "slot": "Stock",
        "item": "EEE"
      },
      {
        "slot": "Underbarrel",
        "item": "Field Agent Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "45 Round Mags"
      }
    ],
    "code": "LC10-1C2F7I8A9B",
    "why": [
      "SmithBase players rank this as the top LC10 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code LC10-1C2F7I8A9B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/lc10"
    }
  },
  {
    "id": "codm-lk24",
    "name": "LK24",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Man:lithic S_pg-esscr"
      },
      {
        "slot": "Barrel",
        "item": "OWC Marksman"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Ammo",
        "item": "50 Rzunc Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "LK24-1C2B4A8B9A",
    "why": [
      "SmithBase players rank this as the top LK24 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code LK24-1C2B4A8B9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/lk24"
    }
  },
  {
    "id": "codm-lm-s",
    "name": "LM-S",
    "className": "Marksman Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Mid-range marksman",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Kastovia 0X90"
      },
      {
        "slot": "Optic",
        "item": "OF105 ReHex Sight"
      },
      {
        "slot": "Stock",
        "item": "FT Mabile Stock"
      },
      {
        "slot": "Ammo",
        "item": "20 Round Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "LMKE4 Grip"
      }
    ],
    "code": "LM-S-1C3J4D8B9C",
    "why": [
      "SmithBase players rank this as the top LM-S Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code LM-S-1C3J4D8B9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/lm-s"
    }
  },
  {
    "id": "codm-locus",
    "name": "Locus",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "YKM Lightweight Short"
      },
      {
        "slot": "Stock",
        "item": "OWC Skeleton Stock"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Ammo",
        "item": "OWC Stopping Power Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "Stippled Grip Tape"
      }
    ],
    "code": "Locus-2A4B5A8C9C",
    "why": [
      "SmithBase players rank this as the top Locus Gunsmith build (8 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Locus-2A4B5A8C9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/locus"
    }
  },
  {
    "id": "codm-m1-garand",
    "name": "M1 Garand",
    "className": "Marksman Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Mid-range marksman",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "MX Silencer"
      },
      {
        "slot": "Barrel",
        "item": "COOPER 21\" Shrouded"
      },
      {
        "slot": "Stock",
        "item": "CGC 62 Padded"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Ammo",
        "item": "SAKURA 16 Round Orums"
      }
    ],
    "code": "M1 Garand-1E2C4C5A7D",
    "why": [
      "SmithBase players rank this as the top M1 Garand Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code M1 Garand-1E2C4C5A7D, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/m1-garand"
    }
  },
  {
    "id": "codm-m13",
    "name": "M13",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "RTC Mini Barrel"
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
        "slot": "Ammo",
        "item": ".300 RTC Double Stack 40 Round"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "M13-2A4A6C8D9A",
    "why": [
      "SmithBase players rank this as the top M13 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code M13-2A4A6C8D9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/m13"
    }
  },
  {
    "id": "codm-m16",
    "name": "M16",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "MIP Light Barrel (Short)"
      },
      {
        "slot": "Optic",
        "item": "Classic Red Dot Sight"
      },
      {
        "slot": "Perk",
        "item": "Wild Fire"
      },
      {
        "slot": "Ammo",
        "item": "39 Round Extended Mag"
      }
    ],
    "code": "M16-1C2A3A5I8A",
    "why": [
      "SmithBase players rank this as the top M16 Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code M16-1C2A3A5I8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/m16"
    }
  },
  {
    "id": "codm-m21-ebr",
    "name": "M21 EBR",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "RTC Compensator"
      },
      {
        "slot": "Barrel",
        "item": "MIP Extended Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "MIP Strike Stock"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Ammo",
        "item": "20 Round Reload"
      }
    ],
    "code": "M21 EBR-1D2B4D5A8B",
    "why": [
      "SmithBase players rank this as the top M21 EBR Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code M21 EBR-1D2B4D5A8B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/m21-ebr"
    }
  },
  {
    "id": "codm-m4lmg",
    "name": "M4LMG",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Man:lithic S.pg-esscr"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Perk",
        "item": "Sleight of Hand"
      },
      {
        "slot": "Underbarrel",
        "item": "Tactical Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "M4LMG-1C4A5B7D9A",
    "why": [
      "SmithBase players rank this as the top M4LMG Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code M4LMG-1C4A5B7D9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/m4lmg"
    }
  },
  {
    "id": "codm-mac-10",
    "name": "MAC-10",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Agency Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Task Force Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Striker Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "STANAG 53 Round Extended Relcad"
      },
      {
        "slot": "Rear Grip",
        "item": "Sturdy Grip Tape"
      }
    ],
    "code": "MAC-10-1B2A7B8B9B",
    "why": [
      "SmithBase players rank this as the top MAC-10 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code MAC-10-1B2A7B8B9B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/mac-10"
    }
  },
  {
    "id": "codm-machine-pistol",
    "name": "Machine Pistol",
    "className": "Pistol",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range sidearm",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "F8 Stabilizer"
      },
      {
        "slot": "Barrel",
        "item": "VOD 35MM Short"
      },
      {
        "slot": "Ammo",
        "item": "CINENRZ ADE)"
      },
      {
        "slot": "Trigger Action",
        "item": "Rapid Action"
      },
      {
        "slot": "Rear Grip",
        "item": "Taped Grip"
      }
    ],
    "code": "Machine Pistol-1A2B7D8A9C",
    "why": [
      "SmithBase players rank this as the top Machine Pistol Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Machine Pistol-1A2B7D8A9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/machine-pistol"
    }
  },
  {
    "id": "codm-man-o-war",
    "name": "Man-O-War",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "MIP Light Barrel (Short)"
      },
      {
        "slot": "Optic",
        "item": "Classic Red Dot Sight"
      },
      {
        "slot": "Stock",
        "item": "YKM Combat Stock"
      },
      {
        "slot": "Ammo",
        "item": "Thermite Ammo"
      }
    ],
    "code": "Man-O-War-1A2A3A4B8C",
    "why": [
      "SmithBase players rank this as the top Man-O-War Gunsmith build (2 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Man-O-War-1A2A3A4B8C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/man-o-war"
    }
  },
  {
    "id": "codm-mg-82",
    "name": "MG 82",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "17.1\" Match Grade"
      },
      {
        "slot": "Stock",
        "item": "Bandit Steady Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Striker Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "125 Round Speed"
      },
      {
        "slot": "Rear Grip",
        "item": "Airborne Elastic Wrap"
      }
    ],
    "code": "MG 82-2E4D7B8D9F",
    "why": [
      "SmithBase players rank this as the top MG 82 Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code MG 82-2E4D7B8D9F, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/mg-82"
    }
  },
  {
    "id": "codm-mg42",
    "name": "MG42",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Maxim Silencer"
      },
      {
        "slot": "Stock",
        "item": "KRAUSNICK S91 Padded"
      },
      {
        "slot": "Underbarrel",
        "item": "Carver Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "Ante-matenal 125 Round"
      },
      {
        "slot": "Rear Grip",
        "item": "Granular Grip"
      }
    ],
    "code": "MG42-1F4C7A8C9A",
    "why": [
      "SmithBase players rank this as the top MG42 Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code MG42-1F4C7A8C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/mg42"
    }
  },
  {
    "id": "codm-mk2",
    "name": "MK2",
    "className": "Marksman Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Mid-range marksman",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "18.0 Sport Barrel"
      },
      {
        "slot": "Optic",
        "item": "THESE Ju ch"
      },
      {
        "slot": "Stock",
        "item": "MIP Sport Stock"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Rubberized Grip Tape"
      }
    ],
    "code": "MK2-2A4A6A8A9B",
    "why": [
      "SmithBase players rank this as the top MK2 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code MK2-2A4A6A8A9B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/mk2"
    }
  },
  {
    "id": "codm-msmc",
    "name": "MSMC",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Manzlithic S_pg-esscr"
      },
      {
        "slot": "Barrel",
        "item": "OWC Marksman"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Ammo",
        "item": "40 R-unc Extended Maz"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "MSMC-1C2C4A8A9A",
    "why": [
      "SmithBase players rank this as the top MSMC Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code MSMC-1C2C4A8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/msmc"
    }
  },
  {
    "id": "codm-mw11",
    "name": "MW11",
    "className": "Pistol",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range sidearm",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "MIP Light Flash Guard"
      },
      {
        "slot": "Barrel",
        "item": "45 Tac Long"
      },
      {
        "slot": "Ammo",
        "item": "20 Round Reload"
      },
      {
        "slot": "Trigger Action",
        "item": "Lightweight Trigger"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "MW11-1E2B7A8B9A",
    "why": [
      "SmithBase players rank this as the top MW11 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code MW11-1E2B7A8B9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/mw11"
    }
  },
  {
    "id": "codm-mx9",
    "name": "MX9",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Built-In Silence Barrel"
      },
      {
        "slot": "Stock",
        "item": "Agile Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Infiltrator Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "Large Caliber Ammo"
      },
      {
        "slot": "Rear Grip",
        "item": "Firm Grip Tape"
      }
    ],
    "code": "MX9-2B4D7B8B9C",
    "why": [
      "SmithBase players rank this as the top MX9 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code MX9-2B4D7B8B9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/mx9"
    }
  },
  {
    "id": "codm-na-45",
    "name": "NA-45",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MIP Custom Light"
      },
      {
        "slot": "Optic",
        "item": "Tactical Scope"
      },
      {
        "slot": "Stock",
        "item": "RTC Steady Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Light Trigger"
      },
      {
        "slot": "Ammo",
        "item": "High Explosive Ammo"
      }
    ],
    "code": "NA-45-2A3B4C7G8C",
    "why": [
      "SmithBase players rank this as the top NA-45 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code NA-45-2A3B4C7G8C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/na-45"
    }
  },
  {
    "id": "codm-oden",
    "name": "Oden",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Stock",
        "item": "YKM Light Stock"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Underbarrel",
        "item": "Operator Foregrip"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "Oden-1D4A5A7C9A",
    "why": [
      "SmithBase players rank this as the top Oden Gunsmith build (5 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Oden-1D4A5A7C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/oden"
    }
  },
  {
    "id": "codm-ots-8",
    "name": "OTs 9",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "Task Farce"
      },
      {
        "slot": "Stock",
        "item": "Agile Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Field Agent Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "25 Rnd Speed Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Firm Grip Tape"
      }
    ],
    "code": "OTs 9-2C4F7F8D9C",
    "why": [
      "SmithBase players rank this as the top OTs 9 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code OTs 9-2C4F7F8D9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/ots-8"
    }
  },
  {
    "id": "codm-outlaw",
    "name": "Outlaw",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MIP Memorial Cowboy"
      },
      {
        "slot": "Stock",
        "item": "MIP Strike Stock"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Ammo",
        "item": "Round Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "Stippled Grip Tape"
      }
    ],
    "code": "Outlaw-2A4A5A8A9C",
    "why": [
      "SmithBase players rank this as the top Outlaw Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Outlaw-2A4A5A8A9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/outlaw"
    }
  },
  {
    "id": "codm-pdw-57",
    "name": "PDW-57",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "MIP Extended Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "YKM Light Stock"
      },
      {
        "slot": "Perk",
        "item": "Disable"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "PDW-57-1C2A4A5E7A",
    "why": [
      "SmithBase players rank this as the top PDW-57 Gunsmith build (5 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code PDW-57-1C2A4A5E7A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/pdw-57"
    }
  },
  {
    "id": "codm-pharo",
    "name": "Pharo",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "MIP Light Flash Guard"
      },
      {
        "slot": "Barrel",
        "item": "MIP Light Barrel (Short)"
      },
      {
        "slot": "Stock",
        "item": "MIP Strike Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "Underbarrel Stun Gun"
      },
      {
        "slot": "Ammo",
        "item": "Fast Reload"
      }
    ],
    "code": "Pharo-1E2B4C7G8B",
    "why": [
      "SmithBase's #2 Pharo build is the first clean listing (0 likes, updated December 2026); the #1 listing has garbled attachment text, so Warboss uses #2.",
      "The build uses 5 attachments. It lists the in-game gunsmith code Pharo-1E2B4C7G8B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/pharo"
    }
  },
  {
    "id": "codm-pkm",
    "name": "PKM",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Stock",
        "item": "YKM Light Stock"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Ammo",
        "item": "Large Extended Mag"
      }
    ],
    "code": "PKM-1A4B5A6C8B",
    "why": [
      "SmithBase players rank this as the top PKM Gunsmith build (2 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code PKM-1A4B5A6C8B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/pkm"
    }
  },
  {
    "id": "codm-pp19-bizon",
    "name": "PP19 Bizon",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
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
      }
    ],
    "code": "PP19 Bizon-1C2B4A8C9A",
    "why": [
      "SmithBase players rank this as the top PP19 Bizon Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code PP19 Bizon-1C2B4A8C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/pp19-bizon"
    }
  },
  {
    "id": "codm-ppsh-41",
    "name": "PPSh-41",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "MIP Light Flash Guard"
      },
      {
        "slot": "Barrel",
        "item": "Guerrilla” Light Short"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Laser",
        "item": "RTC Laser 1mW"
      },
      {
        "slot": "Underbarrel",
        "item": "Tough Faregrip"
      }
    ],
    "code": "PPSh-41-1E2B4A6A7B",
    "why": [
      "SmithBase players rank this as the top PPSh-41 Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code PPSh-41-1E2B4A6A7B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/ppsh-41"
    }
  },
  {
    "id": "codm-qq9",
    "name": "QQ9",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "RTC Recon Tac Long"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Ammo",
        "item": "10mm 30 Round Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "QQ9-1C2C4A8C9A",
    "why": [
      "SmithBase players rank this as the top QQ9 Gunsmith build (9 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code QQ9-1C2C4A8C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/qq9"
    }
  },
  {
    "id": "codm-qxr",
    "name": "QXR",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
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
        "slot": "Perk",
        "item": "Enhanced Bolt"
      },
      {
        "slot": "Ammo",
        "item": "Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Rubberized Grip Tape"
      }
    ],
    "code": "QXR-1C2C5I8A9B",
    "why": [
      "SmithBase players rank this as the top QXR Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code QXR-1C2C5I8A9B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/qxr"
    }
  },
  {
    "id": "codm-r9-0",
    "name": "R9-0",
    "className": "Shotgun",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "CQB breacher",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Choke"
      },
      {
        "slot": "Barrel",
        "item": "MIP Extended Light Barrel"
      },
      {
        "slot": "Laser",
        "item": "RTC Laser 1mW"
      },
      {
        "slot": "Ammo",
        "item": "MFT Heavy Smoothbore"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "R9-0-1G2B6A8A9A",
    "why": [
      "SmithBase players rank this as the top R9-0 Gunsmith build (3 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code R9-0-1G2B6A8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/r9-0"
    }
  },
  {
    "id": "codm-raal-mg",
    "name": "RAAL MG",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "26.0\" RAAL ArcForge"
      },
      {
        "slot": "Optic",
        "item": "RTC 4.4X Tactical Scope"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "150 Round Belt"
      }
    ],
    "code": "RAAL MG-2A3R5A7A8A",
    "why": [
      "SmithBase players rank this as the top RAAL MG Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code RAAL MG-2A3R5A7A8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/raal-mg"
    }
  },
  {
    "id": "codm-ram-7",
    "name": "RAM-7",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "FORGE TAC Eclipse"
      },
      {
        "slot": "Stock",
        "item": "FTAC Balance"
      },
      {
        "slot": "Ammo",
        "item": "50 Round Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "RAM-7-1A2B4A8A9A",
    "why": [
      "SmithBase players rank this as the top RAM-7 Gunsmith build (2 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code RAM-7-1A2B4A8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/ram-7"
    }
  },
  {
    "id": "codm-razorback",
    "name": "Razorback",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Stock",
        "item": "YKM Light Stock"
      },
      {
        "slot": "Underbarrel",
        "item": "OWC Faregrip"
      },
      {
        "slot": "Ammo",
        "item": "Extended Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "Razorback-1A4A7C8A9A",
    "why": [
      "SmithBase players rank this as the top Razorback Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Razorback-1A4A7C8A9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/razorback"
    }
  },
  {
    "id": "codm-renetti",
    "name": "Renetti",
    "className": "Pistol",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range sidearm",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "MIP Light Flash Guard"
      },
      {
        "slot": "Barrel",
        "item": "OWC Ranger"
      },
      {
        "slot": "Stock",
        "item": "Folding Stack"
      },
      {
        "slot": "Laser",
        "item": "RTC Laser 1mW"
      }
    ],
    "code": "Renetti-1E2C4A6A7A",
    "why": [
      "SmithBase players rank this as the top Renetti Gunsmith build (6 likes, updated December 2026).",
      "The build uses 4 attachments. It lists the in-game gunsmith code Renetti-1E2C4A6A7A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Use it as a backup inside 15 m or as a fast secondary while you move.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/renetti"
    }
  },
  {
    "id": "codm-rpd",
    "name": "RPD",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Cooling Compressor Barrel"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "RPD-1C2D5A6C9A",
    "why": [
      "SmithBase players rank this as the top RPD Gunsmith build (6 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code RPD-1C2D5A6C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/rpd"
    }
  },
  {
    "id": "codm-rus-79u",
    "name": "RUS-79U",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "OWC Marksman"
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
        "slot": "Ammo",
        "item": "32 Round Fast Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "RUS-79U-2B4A6C8C9A",
    "why": [
      "SmithBase players rank this as the top RUS-79U Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code RUS-79U-2B4A6C8C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/rus-79u"
    }
  },
  {
    "id": "codm-rytec-amr",
    "name": "Rytec AMR",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MIP Light Barrel (Short)"
      },
      {
        "slot": "Stock",
        "item": "OWC Skeleton Stock"
      },
      {
        "slot": "Perk",
        "item": "Full Ammo"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Stippled Grip Tape"
      }
    ],
    "code": "Rytec AMR-2A4B5D6A9C",
    "why": [
      "SmithBase players rank this as the top Rytec AMR Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Rytec AMR-2A4B5D6A9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/rytec-amr"
    }
  },
  {
    "id": "codm-s0-14",
    "name": "SO-14",
    "className": "Marksman Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Mid-range marksman",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Polarfire-S"
      },
      {
        "slot": "Barrel",
        "item": "16\" Chrame-lined RFX4Q Barrel"
      },
      {
        "slot": "Stock",
        "item": "SO R55 Adaptor"
      },
      {
        "slot": "Perk",
        "item": "Wild Fire"
      },
      {
        "slot": "Ammo",
        "item": "50 Round Drums"
      }
    ],
    "code": "S0-14-1C2D4B5H8B",
    "why": [
      "SmithBase players rank this as the top SO-14 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code S0-14-1C2D4B5H8B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Use it at 30-60 m with tap fire. Keep an SMG or sidearm for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/s0-14"
    }
  },
  {
    "id": "codm-s36",
    "name": "S36",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "MIF Extended Light Ba re"
      },
      {
        "slot": "Stock",
        "item": "YKM Combat Stock"
      },
      {
        "slot": "Ammo",
        "item": "110 Round Belt"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "S36-1A2B4B8A9B",
    "why": [
      "SmithBase players rank this as the top S36 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code S36-1A2B4B8A9B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/s36"
    }
  },
  {
    "id": "codm-sten",
    "name": "Sten",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Maxim Silencer"
      },
      {
        "slot": "Barrel",
        "item": "SA 65mm Rapid"
      },
      {
        "slot": "Perk",
        "item": "Sleight of Hand"
      },
      {
        "slot": "Underbarrel",
        "item": "Carver Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "7.62 Gorenko 32 Round Mags"
      }
    ],
    "code": "Sten-1F2E5S8B4T7B",
    "why": [
      "SmithBase players rank this as the top Sten Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Sten-1F2E5S8B4T7B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/sten"
    }
  },
  {
    "id": "codm-striker",
    "name": "Striker",
    "className": "Shotgun",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "CQB breacher",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Choke"
      },
      {
        "slot": "Barrel",
        "item": "RIC Retractable Barrel"
      },
      {
        "slot": "Perk",
        "item": "Sleight of Hand"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Ammo",
        "item": "Fast Reload Reload Case"
      }
    ],
    "code": "Striker-1F2C5A6C8B",
    "why": [
      "SmithBase players rank this as the top Striker Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Striker-1F2C5A6C8B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/striker"
    }
  },
  {
    "id": "codm-striker-45",
    "name": "Striker 45",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "300mm Poly Barrel"
      },
      {
        "slot": "Stock",
        "item": "FSS Guardian"
      },
      {
        "slot": "Underbarrel",
        "item": "Ranger Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "45 Round Mags"
      }
    ],
    "code": "Striker 45-1A2B4C7D8A",
    "why": [
      "SmithBase players rank this as the top Striker 45 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Striker 45-1A2B4C7D8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/striker-45"
    }
  },
  {
    "id": "codm-svd",
    "name": "SVD",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "MIP Light Flash Guard"
      },
      {
        "slot": "Barrel",
        "item": "RTC 660mm Heavy"
      },
      {
        "slot": "Optic",
        "item": "4X Tactical Scope"
      },
      {
        "slot": "Stock",
        "item": "RTC Steady Stock"
      },
      {
        "slot": "Ammo",
        "item": "40 Round Extended Mag"
      }
    ],
    "code": "SVD-1E2B3E4C8B",
    "why": [
      "SmithBase players rank this as the top SVD Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code SVD-1E2B3E4C8B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/svd"
    }
  },
  {
    "id": "codm-swordfish",
    "name": "Swordfish",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Optic",
        "item": "JE ag"
      },
      {
        "slot": "Stock",
        "item": "RTC Steady Stock"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "Swordfish-1A4C6C8C9A",
    "why": [
      "SmithBase players rank this as the top Swordfish Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Swordfish-1A4C6C8C9A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/swordfish"
    }
  },
  {
    "id": "codm-tec-9",
    "name": "TEC-9",
    "className": "SMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range pressure",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Burst Fire Repeater"
      },
      {
        "slot": "Barrel",
        "item": "Task Force"
      },
      {
        "slot": "Underbarrel",
        "item": "Field Agent Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "STANAG Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Airborne Elastic Wrap"
      }
    ],
    "code": "TEC-9-1G2F7F8B9F",
    "why": [
      "SmithBase players rank this as the top TEC-9 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code TEC-9-1G2F7F8B9F, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play buildings and tight corners inside 25 m. Pair it with a long-range rifle for open ground.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/tec-9"
    }
  },
  {
    "id": "codm-type-19",
    "name": "Type 19",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Tactical Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "Accurate/Supportive Long Barrel"
      },
      {
        "slot": "Underbarrel",
        "item": "Merc Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "Ws Fast Reload Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Polymer Grip"
      }
    ],
    "code": "Type 19-1A2A7B8B9C",
    "why": [
      "SmithBase players rank this as the top Type 19 Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Type 19-1A2A7B8B9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/type-19"
    }
  },
  {
    "id": "codm-type-25",
    "name": "Type 25",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Monolithic Suppressor"
      },
      {
        "slot": "Barrel",
        "item": "MIP Extended Light Barrel"
      },
      {
        "slot": "Stock",
        "item": "RTC Steady Stock"
      },
      {
        "slot": "Ammo",
        "item": "Stopping Power Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "Type 25-1C2C4C8A9E",
    "why": [
      "SmithBase players rank this as the top Type 25 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Type 25-1C2C4C8A9E, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/type-25"
    }
  },
  {
    "id": "codm-ul736",
    "name": "UL736",
    "className": "LMG",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range anchor",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "WLW Silencer Barrel"
      },
      {
        "slot": "Optic",
        "item": "Classic Red Dot Sight"
      },
      {
        "slot": "Perk",
        "item": "FMJ"
      },
      {
        "slot": "Ammo",
        "item": "60 Round Reload"
      },
      {
        "slot": "Rear Grip",
        "item": "Granulated Grip Tape"
      }
    ],
    "code": "UL736-2D3A5A8A9B",
    "why": [
      "SmithBase players rank this as the top UL736 Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code UL736-2D3A5A8A9B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold 25-50 m lanes, crouch or mount before long sprays, and keep a close-range backup for pushes.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/ul736"
    }
  },
  {
    "id": "codm-vargo-s",
    "name": "Vargo-S",
    "className": "Assault Rifle",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Versatile rifle",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Quicksilver Silencer"
      },
      {
        "slot": "Barrel",
        "item": "NAZARYAN 336MM AG"
      },
      {
        "slot": "Stock",
        "item": "MIRZOYAN Custom SK2"
      },
      {
        "slot": "Underbarrel",
        "item": "Carver Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "7.62X54MMR 60 Round Drums"
      }
    ],
    "code": "Vargo-S-1D2C4E7A8B",
    "why": [
      "SmithBase players rank this as the top Vargo-S Gunsmith build (1 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Vargo-S-1D2C4E7A8B, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Play it at 20-40 m. Hold angles with the optic and burst at longer range.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/vargo-s"
    }
  },
  {
    "id": "codm-vlk-rogue",
    "name": "VLK Rogue",
    "className": "Shotgun",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "CQB breacher",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "FORGE TAC Marauder"
      },
      {
        "slot": "Barrel",
        "item": "Revalt"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Ammo",
        "item": "12 Round Mags"
      },
      {
        "slot": "Trigger Action",
        "item": "XRK ReliaGrip"
      }
    ],
    "code": "VLK Rogue-1C2B4A7B8A",
    "why": [
      "SmithBase players rank this as the top VLK Rogue Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code VLK Rogue-1C2B4A7B8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Stay inside 10 m and pre-aim doors. Do not take open sightlines.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/vlk-rogue"
    }
  },
  {
    "id": "codm-xpr-50",
    "name": "XPR-50",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "RTC Compensator"
      },
      {
        "slot": "Barrel",
        "item": "RTC Lightweight"
      },
      {
        "slot": "Stock",
        "item": "No Stock"
      },
      {
        "slot": "Perk",
        "item": "Sleight of Hand"
      },
      {
        "slot": "Ammo",
        "item": "OWC Stopping Power Reload"
      }
    ],
    "code": "XPR-50-1D2B4A5B8C",
    "why": [
      "SmithBase players rank this as the top XPR-50 Gunsmith build (3 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code XPR-50-1D2B4A5B8C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/xpr-50"
    }
  },
  {
    "id": "codm-zrg-20mm",
    "name": "ZRG 20mm",
    "className": "Sniper",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Long-range overwatch",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Barrel",
        "item": "MIP Light Barrel (Short)"
      },
      {
        "slot": "Stock",
        "item": "YKM Combat Stock"
      },
      {
        "slot": "Laser",
        "item": "OWC Laser - Tactical"
      },
      {
        "slot": "Ammo",
        "item": "Armor Piercer Mag"
      },
      {
        "slot": "Rear Grip",
        "item": "Stippled Grip Tape"
      }
    ],
    "code": "ZRG 20mm-2A4B6A8C9C",
    "why": [
      "SmithBase players rank this as the top ZRG 20mm Gunsmith build (0 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code ZRG 20mm-2A4B6A8C9C, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Hold long sightlines, fire, then reposition. Keep an SMG for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/zrg-20mm"
    }
  }
];

const DMZ_LINE: Record<string, string> = {
  "Assault Rifle": "Use it as your mid-range gun for bots and operators.",
  SMG: "Use it for close fights inside buildings and around loot points.",
  LMG: "Use it to hold a lane while your squad loots.",
  Sniper: "Use it to watch long sightlines while your squad loots.",
  "Marksman Rifle": "Use it to pick off bots and operators at mid range while your squad moves.",
  Shotgun: "Use it for tight rooms and loot buildings.",
  Pistol: "Use it as a backup when your primary runs dry.",
  Launcher: "Use it on vehicles and grouped targets; keep a rifle for infantry.",
};

const DMZ_WHY =
  "DMZ: Recon uses the CODM Gunsmith system, so this standard CODM build can go into your pre-battle kit. The build source does not publish a DMZ: Recon-tagged build for this weapon.";

const DMZ_KIT =
  "Bring armor, plates, ammo and a backpack; use the safe slot for your best find and extract before your squad wipes.";

const ALL_RAW: RawWeapon[] = [...RAW, ...EXTRA];

export const CODM_MP_WEAPONS: Weapon[] = ALL_RAW.map((weapon) => ({
  ...weapon,
  id: weapon.id.replace("codm-", "codm-mp-"),
  game: MP_GAME,
}));

export const CODM_DMZ_WEAPONS: Weapon[] = ALL_RAW.map((weapon) => ({
  ...weapon,
  id: weapon.id.replace("codm-", "codm-dmz-"),
  game: DMZ_GAME,
  why: [...weapon.why, DMZ_WHY],
  howTo: `${DMZ_LINE[weapon.className] ?? "Use it as your main gun."} ${DMZ_KIT}`,
}));

// Call of Duty: Mobile Multiplayer and DMZ: Recon boards.
// 28 BestLoadout standard builds (read Dec 25, 2026), 96 SmithBase
// player-ranked Gunsmith builds (updated December 2026, with codes), 1
// zilliongamer build (MX Guardian, updated Dec 29, 2026) and 4 roster entries
// with no current published build (PickOrBan roster, checked Dec 30, 2026).
// Full live roster: 130 weapons on Multiplayer and 131 on DMZ: Recon, which
// adds the MicroMG 9mm (DMZ: Recon only). DMZ: Recon reuses the same Gunsmith
// builds because neither source publishes DMZ-tagged builds.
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
    "id": "codm-shorty",
    "name": "Shorty",
    "className": "Pistol",
    "rankLabel": "Top SmithBase build",
    "roleLabel": "Close-range sidearm",
    "tier": "U",
    "tierLabel": "SmithBase player pick",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Marauder Suppressor"
      },
      {
        "slot": "Stock",
        "item": "RTC Steady Stock"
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
        "slot": "Guard",
        "item": "OWC Stable"
      }
    ],
    "code": "Shorty-1C4C5A6C8A",
    "why": [
      "SmithBase players rank this as the top Shorty Gunsmith build (3 likes, updated December 2026).",
      "The build uses 5 attachments. It lists the in-game gunsmith code Shorty-1C4C5A6C8A, which you can paste in the Gunsmith attachment-code box, or you can apply the slots by hand.",
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U."
    ],
    "howTo": "Use it as a backup inside 10 m, or as a fast secondary while you move. Keep your primary for fights past close range.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "SmithBase",
      "url": "https://smithbase.bobbyplays.com/gunsmith/shorty"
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
    "id": "codm-mx-guardian",
    "name": "MX Guardian",
    "className": "Shotgun",
    "rankLabel": "zilliongamer build",
    "roleLabel": "Close Range",
    "tier": "U",
    "tierLabel": "zilliongamer build",
    "stats": [],
    "build": [
      {
        "slot": "Attachment",
        "item": "SA MX-50"
      },
      {
        "slot": "Attachment",
        "item": "MX-G Mobile"
      },
      {
        "slot": "Attachment",
        "item": "Rustler Pad"
      },
      {
        "slot": "Attachment",
        "item": "RTC Laser 1mW"
      },
      {
        "slot": "Attachment",
        "item": "HEX-40 Grip"
      }
    ],
    "why": [
      "zilliongamer publishes this MX Guardian loadout for Call of Duty: Mobile (page updated Dec 29, 2026), using 5 attachments.",
      "zilliongamer publishes no tier or gunsmith code for this loadout, so copy the slot list. Its page does not label attachment slots, so Warboss marks each slot as Attachment.",
      "The page lists each attachment with its effect: SA MX-50 (Silenced, +15% Damage Range), MX-G Mobile (+3% Movement Speed, +15% Damage Range, -12% Hipfire Bullet Spread), Rustler Pad (-25% Hit Flinch), RTC Laser 1mW (-10% Hipfire Bullet Spread) and HEX-40 Grip (-8% Horizontal and Vertical Recoil, -6% Hipfire Bullet Spread)."
    ],
    "howTo": "Use it in tight rooms and around hard cover. Keep a medium-range rifle for open lanes.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or SMG for fights past 15 m.",
    "source": {
      "name": "zilliongamer",
      "url": "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-cod-mobile-mx-guardian-loadout"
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

const ROSTER_ONLY: RawWeapon[] = [
  {
    "id": "codm-dobvra",
    "name": "Dobvra",
    "className": "Pistol",
    "rankLabel": "No published build",
    "roleLabel": "No published build",
    "tier": "U",
    "tierLabel": "No build published",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "No current reviewed source publishes a Multiplayer Gunsmith build for the Dobvra. Warboss checked BestLoadout, SmithBase and zilliongamer on Dec 30, 2026.",
      "PickOrBan's live CODM weapon list lists the Dobvra as a Pistol from Season 4, 2023.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build."
    ],
    "howTo": "No current published Gunsmith build is available for the Dobvra yet. Recheck the CODM sources listed below after the next season.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "PickOrBan",
      "url": "https://pickorban.com/games/codm/weapons"
    }
  },
  {
    "id": "codm-nail-gun",
    "name": "Nail Gun",
    "className": "Pistol",
    "rankLabel": "No published build",
    "roleLabel": "No published build",
    "tier": "U",
    "tierLabel": "No build published",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "No current reviewed source publishes a Multiplayer Gunsmith build for the Nail Gun. Warboss checked BestLoadout, SmithBase and zilliongamer on Dec 30, 2026.",
      "PickOrBan's live CODM weapon list lists the Nail Gun as a Pistol from Season 10, 2023.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build."
    ],
    "howTo": "No current published Gunsmith build is available for the Nail Gun yet. Recheck the CODM sources listed below after the next season.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "PickOrBan",
      "url": "https://pickorban.com/games/codm/weapons"
    }
  },
  {
    "id": "codm-jak-12",
    "name": "JAK-12",
    "className": "Shotgun",
    "rankLabel": "No published build",
    "roleLabel": "No published build",
    "tier": "U",
    "tierLabel": "No build published",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "No current reviewed source publishes a Multiplayer Gunsmith build for the JAK-12. Warboss checked BestLoadout, SmithBase and zilliongamer on Dec 30, 2026.",
      "PickOrBan's live CODM weapon list lists the JAK-12 as a Shotgun from Season 2, 2022.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build."
    ],
    "howTo": "No current published Gunsmith build is available for the JAK-12 yet. Recheck the CODM sources listed below after the next season.",
    "pairLabel": "Pair with",
    "pair": "An assault rifle or SMG for fights past 15 m.",
    "source": {
      "name": "PickOrBan",
      "url": "https://pickorban.com/games/codm/weapons"
    }
  },
  {
    "id": "codm-sp-r-208",
    "name": "SP-R 208",
    "className": "Marksman Rifle",
    "rankLabel": "No published build",
    "roleLabel": "No published build",
    "tier": "U",
    "tierLabel": "No build published",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "No current reviewed source publishes a Multiplayer Gunsmith build for the SP-R 208. Warboss checked BestLoadout, SmithBase and zilliongamer on Dec 30, 2026.",
      "PickOrBan's live CODM weapon list lists the SP-R 208 as a Marksman Rifle from Season 2, 2021.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build."
    ],
    "howTo": "No current published Gunsmith build is available for the SP-R 208 yet. Recheck the CODM sources listed below after the next season.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "PickOrBan",
      "url": "https://pickorban.com/games/codm/weapons"
    }
  }
];

const DMZ_ONLY: RawWeapon[] = [
  {
    "id": "codm-micromg-9mm",
    "name": "MicroMG 9mm",
    "className": "SMG",
    "rankLabel": "No published build",
    "roleLabel": "No published build",
    "tier": "U",
    "tierLabel": "No build published",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "No current reviewed source publishes a Multiplayer Gunsmith build for the MicroMG 9mm. Warboss checked BestLoadout, SmithBase and zilliongamer on Dec 30, 2026.",
      "PickOrBan's live CODM weapon list lists the MicroMG 9mm as a SMG from Season 5, 2026. PickOrBan marks it DMZ: Recon only.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build."
    ],
    "howTo": "No current published Gunsmith build is available for the MicroMG 9mm yet. PickOrBan lists it for DMZ: Recon only. Recheck the CODM sources listed below after the next season.",
    "pairLabel": "Pair with",
    "pair": "A long-range AR, LMG or sniper.",
    "source": {
      "name": "PickOrBan",
      "url": "https://pickorban.com/games/codm/weapons"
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

const DMZ_WHY_EMPTY =
  "DMZ: Recon uses the CODM Gunsmith system, but this weapon has no current published Gunsmith build in the reviewed CODM sources yet.";

const DMZ_KIT =
  "Bring armor, plates, ammo and a backpack; use the safe slot for your best find and extract before your squad wipes.";

const ALL_RAW: RawWeapon[] = [...RAW, ...EXTRA, ...ROSTER_ONLY];
const DMZ_ALL: RawWeapon[] = [...ALL_RAW, ...DMZ_ONLY];

export const CODM_MP_WEAPONS: Weapon[] = ALL_RAW.map((weapon) => ({
  ...weapon,
  id: weapon.id.replace("codm-", "codm-mp-"),
  game: MP_GAME,
}));

export const CODM_DMZ_WEAPONS: Weapon[] = DMZ_ALL.map((weapon) => ({
  ...weapon,
  id: weapon.id.replace("codm-", "codm-dmz-"),
  game: DMZ_GAME,
  why: [...weapon.why, weapon.build.length > 0 ? DMZ_WHY : DMZ_WHY_EMPTY],
  howTo: `${DMZ_LINE[weapon.className] ?? "Use it as your main gun."} ${DMZ_KIT}`,
}));

// CODM Battle Royale board.
// No single site publishes Battle Royale builds for all 130 CODM weapons.
// 55 weapons use current 2026 BR builds: BestLoadout 15, SmithBase 18,
// zilliongamer 14, MobileMatters 6, KeyGold 1 and Esports Guides 1. Source
// priority is BestLoadout > SmithBase > zilliongamer > MobileMatters; SO-14,
// MG 82 and DP27 use zilliongamer's own BR-labelled sets instead of
// SmithBase's garbled SO-14. KeyGold and Esports Guides fill Fennec and
// Holger 26. The other 75 are roster entries with 0 attachments. Older
// 2021-2024 BR-labelled pages found on codsito and other sites are not shown
// because they are out of date and often lack slot labels. No Multiplayer
// build is copied onto this board.
const BR_GAME: GameId = "codm-br";

type BrSlot = [slot: string, item: string];

type BrSpec = {
  source:
    | "BestLoadout"
    | "SmithBase"
    | "zilliongamer"
    | "MobileMatters"
    | "KeyGold"
    | "EsportsGuides";
  url: string;
  build: BrSlot[];
  dateLabel?: string;
  tier?: "S" | "A" | "B";
  role?: string;
  code?: string;
  author?: string;
  likes?: number;
  brNote?: string;
  slotNote?: string;
};

const BR_BUILD_SPECS: Record<string, BrSpec> = {
  "3-line-rifle": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/xOPHJvCOVm4pdYYOUV0t",
    code: "3-Line Rifle-1C2F5F7E8A",
    author: "@solace",
    likes: 0,
    build: [
      ["Muzzle", "Leopard Brake"],
      ["Barrel", "270MM VOZ CARBINE"],
      ["Underbarrel", "M1941 Handstop"],
      ["Ammo", "7.62X54MMR 5 ROUND FAST MAGS"],
    ],
  },
  "agr-556": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/EwiMKuyDf9iLAZm0JyzV",
    code: "AGR 556-1E5F6A7B8C",
    author: "@lojakk",
    likes: 0,
    build: [
      ["Muzzle", "MIP Light Flash Guard"],
      ["Perk", "Wild Hip Fire"],
      ["Laser", "RTC Laser 1mW"],
      ["Underbarrel", "Merc Foregrip"],
      ["Ammo", "60 Round 5.56mm Reload"],
    ],
  },
  "ak-47": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/ar/ak-47-loadout-for-cod-mobile-br-by-deepanshucodyt",
    dateLabel: "Dec 18, 2026",
    build: [
      ["Barrel", "Grip Barrel"],
      ["Stock", "MIP Strike Stock"],
      ["Laser", "OWC Laser - Tactical"],
      ["Rear Grip", "Granulated Grip Tape"],
      ["Magazine", "5.45 Caliber Ammo"],
    ],
  },
  "ak117": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/ar/ak117-top-2-best-loadout-midrange-for-cod-mobile-br",
    dateLabel: "Nov 19, 2026",
    tier: "S",
    role: "Midrange",
    code: "AK117-1G2C6C7D8B",
    build: [
      ["Muzzle", "MIP Light Muzzle Brake"],
      ["Barrel", "OWC Marksman"],
      ["Underbarrel", "Ranger Foregrip"],
      ["Laser", "OWC Laser - Tactical"],
      ["Magazine", "48 Round Extended Mag"],
    ],
  },
  "as-val": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/as-val-stats-attachment-skin",
    dateLabel: "Dec 24, 2026",
    build: [
      ["Barrel", "MIP 200mm Mid-Range Barrel"],
      ["Optic", "3x Tactical Scope 1"],
      ["Stock", "OWC Ranger Stock"],
      ["Underbarrel", "Piranha Foregrip"],
      ["Ammo", "Large Extended Mag B"],
    ],
  },
  "asm10": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/jPEPyCafjkaOh9iKDDd6",
    code: "ASM10-1D2D3L7D8B",
    author: "@lojakk",
    likes: 2,
    build: [
      ["Muzzle", "OWC Light Compensator"],
      ["Barrel", "Branson"],
      ["Optic", "Tactical Scope"],
      ["Underbarrel", "Ranger Foregrip"],
      ["Rear Grip", "Rubberized Grip Tape"],
    ],
  },
  "bal-27": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/ar/bal-27-best-loadout-midrange-for-cod-mobile-br",
    dateLabel: "Nov 19, 2026",
    tier: "S",
    role: "Midrange",
    code: "BAL-27-1J2C4C7R8A",
    build: [
      ["Muzzle", "Quartermaster Suppressor"],
      ["Barrel", "Crown-H3 Barrel"],
      ["Stock", "Sandbar Heavy Stock"],
      ["Underbarrel", "Bruen Warrior Grip"],
      ["Magazine", "60 Round Reload"],
    ],
  },
  "bk57": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-bk57-gunsmith-loadout-attachments-in-cod-mobile",
    dateLabel: "Dec 25, 2026",
    build: [
      ["Barrel", "MIP Extended Light Barrel"],
      ["Stock", "OWC Skeleton Stock"],
      ["Laser", "OWC Laser - Tactical"],
      ["Rear Grip", "Granulated Grip Tape"],
      ["Ammo", "40 Round Fast Reload"],
    ],
  },
  "bp50": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/vI2Q5qj7I5Y4ZgMnlg9p",
    code: "BP50-1D2A4C6C8B",
    author: "@solace",
    likes: 0,
    build: [
      ["Muzzle", "Maxim Silencer"],
      ["Barrel", "MAES 538MM Kort"],
      ["Stock", "DESMET NOM 11S"],
      ["Laser", "Aim Assist Laser"],
      ["Ammo", "30 Russian Short 60 Round Drums"],
    ],
  },
  "by-15": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/shotgun/by-15-shotgun-loadout-for-br-cod-mobile",
    dateLabel: "Oct 28, 2026",
    tier: "S",
    code: "BY15-1C2A4A6B9A",
    build: [
      ["Muzzle", "Marauder Suppressor"],
      ["Barrel", "RTC Extended Light Barrel"],
      ["Stock", "No Stock"],
      ["Laser", "MIP Laser 5mW"],
      ["Rear Grip", "Granulated Grip Tape"],
    ],
  },
  "cbr4": {
    source: "MobileMatters",
    url: "https://mobilematters.gg/cod-mobile/cbr4-loadout-best",
    dateLabel: "Oct 25, 2026",
    build: [
      ["Muzzle", "Monolithic Suppressor"],
      ["Optic", "Tactical Scope"],
      ["Barrel", "QWC Marksman"],
      ["Laser", "QWC Laser - Tactical"],
      ["Rear Grip", "Stippled Grip Tape"],
    ],
  },
  "chicom": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/1famY9GGiLt6AqptKJI9",
    code: "Chicom-1C2B6A7B8C",
    author: "@jzroc",
    likes: 0,
    build: [
      ["Muzzle", "Monolithic Suppressor"],
      ["Barrel", "OWC Marksman"],
      ["Laser", "RTC Laser 1mW"],
      ["Underbarrel", "Merc Foregrip"],
      ["Rear Grip", "Stippled Grip Tape"],
    ],
  },
  "cordite": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/xRbhzCuvPROjhXlpc0Qt",
    code: "Cordite-1E5F6A7A8H",
    author: "@lojakk",
    likes: 0,
    build: [
      ["Muzzle", "MIP Light Flash Guard"],
      ["Perk", "Wild Hip Fire"],
      ["Laser", "RTC Laser 1mW"],
      ["Underbarrel", "Merc Foregrip"],
      ["Ammo", "40 Round Extended Mag"],
    ],
  },
  "cronen-squall": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/6ZMPRsvyKXju65YWmedw",
    code: "Cronen Squall-1C2C4E5H8B",
    author: "@mao",
    likes: 0,
    build: [
      ["Muzzle", "Polarfire-S"],
      ["Barrel", "HRG.8 Barrel"],
      ["Stock", "Demo Flak Comb"],
      ["Perk", "Semi-Automatic Fire"],
      ["Ammo", "50 Round Drums"],
    ],
  },
  "dl-q33": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/sniper/dlq33-loadout-sniper-cod-mobile-br",
    dateLabel: "Oct 28, 2026",
    tier: "A",
    code: "DL Q33-2A4A5A6A8A",
    build: [
      ["Barrel", "MIP Light"],
      ["Stock", "YKM Combat Stock"],
      ["Laser", "OWC Laser Tactical"],
      ["Magazine", "Extended Mag A"],
      ["Fire Mods", "FMJ"],
    ],
  },
  "dp27": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/dp27-cod-mobile-loadout",
    dateLabel: "Dec 25, 2026",
    brNote: "zilliongamer's DP27 page lists an Alternate DP27 Attachments set that it says is built specifically for Battle Royale (page dated Dec 25, 2026), so Warboss uses that set.",
    slotNote: "The alternate set has no slot labels, so Warboss marks each slot as Attachment.",
    build: [
      ["Attachment", "Quicksilver Silencer"],
      ["Attachment", "KDVALEVSKAYA 604 MM"],
      ["Attachment", "EMPRESS VZV"],
      ["Attachment", "7.62x54MMR 50 Round Fast Bolts"],
      ["Attachment", "Taped Grip"],
    ],
  },
  "dr-h": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-dr-h-gunsmith-loadout-attachments-in-cod-mobile",
    dateLabel: "Dec 25, 2026",
    build: [
      ["Muzzle", "Monolithic Suppressor"],
      ["Barrel", "OWC Ranger"],
      ["Underbarrel", "Strike Foregrip"],
      ["Ammo", "25 Round OTM Mag"],
      ["Rear Grip", "Stippled Grip Tape"],
    ],
  },
  "em2": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/O4hHD2KtMLdZJlmzA24u",
    code: "EM2-1E3L4C7G9C",
    author: "@lojakk",
    likes: 0,
    build: [
      ["Muzzle", "SOCOM Eliminator"],
      ["Optic", "Tactical Scope"],
      ["Stock", "Agile Stock"],
      ["Underbarrel", "Field Agent Foregrip"],
      ["Rear Grip", "Firm Grip Tape"],
    ],
  },
  "fennec": {
    source: "KeyGold",
    url: "https://keygold.gg/blog/detail/cod-mobile-best-loadout",
    dateLabel: "Sep 15, 2026",
    slotNote: "KeyGold's Battle Royale table lists five attachments separated by slashes without slot labels, so Warboss marks each slot as Attachment.",
    build: [
      ["Attachment", "Monolithic Suppressor"],
      ["Attachment", "MIP Extended Light Barrel"],
      ["Attachment", "MIP Laser 5mW"],
      ["Attachment", "Extended Mag A"],
      ["Attachment", "Stippled Grip Tape"],
    ],
  },
  "grau-5-56": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/707mBVYRhSxUmlBZ5NhJ",
    code: "Grau 5.56-1E2D6C7D8A",
    author: "@solace",
    likes: 0,
    build: [
      ["Muzzle", "MIP Light Flash Guard"],
      ["Barrel", "Tempus 26.4\" Archangel"],
      ["Laser", "OWC Laser - Tactical"],
      ["Underbarrel", "Ranger Foregrip"],
      ["Ammo", "50 Round Mags"],
    ],
  },
  "grav": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/ar/grav-loadout-with-extended-barrel-for-br-cod-mobile-season-9",
    dateLabel: "Oct 30, 2026",
    tier: "B",
    code: "Grav-2A4A5B8A9B",
    build: [
      ["Stock", "Tactical Stock"],
      ["Rear Grip", "Dropshot Handle"],
      ["Magazine", "50 RND"],
      ["Fire Mods", "Sleight of Hand"],
    ],
  },
  "hades": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/lmg/hades-top-1-best-loadout-midrange-for-cod-mobile-br",
    dateLabel: "Nov 19, 2026",
    tier: "S",
    role: "Midrange",
    code: "Hades-1F2B5E6C7A",
    build: [
      ["Muzzle", "RTC Muzzle Brake"],
      ["Barrel", "Rapid Fire Barrel"],
      ["Underbarrel", "Crossbar"],
      ["Laser", "AIM Assist Laser"],
      ["Fire Mods", "PERK - Disable"],
    ],
  },
  "hdr": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/rb54dc0VrwMXKPOcvXxp",
    code: "HDR-2A4D5A7A8A",
    author: "@dushyantkumardas",
    likes: 0,
    build: [
      ["Barrel", "26.9\" HOR Pro"],
      ["Stock", "FTAC Champian"],
      ["Perk", "FMJ"],
      ["Underbarrel", "Bipod"],
      ["Ammo", "Round Mags"],
    ],
  },
  "hg-40": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-hg-40-gunsmith-loadout-attachments-in-cod-mobile",
    dateLabel: "Dec 25, 2026",
    build: [
      ["Barrel", "YKM Integral Suppressor"],
      ["Laser", "OWC Laser - Tactical"],
      ["Underbarrel", "Strike Foregrip"],
      ["Ammo", "40 Round Fast Reload"],
      ["Rear Grip", "Stippled Grip Tape"],
    ],
  },
  "holger-26": {
    source: "EsportsGuides",
    url: "https://esportsguides.co.uk/2026/07/30/call-of-duty-mobile-holger-26-loadout",
    dateLabel: "Jul 30, 2026",
    build: [
      ["Muzzle", "Monolithic Suppressor"],
      ["Barrel", "OWC Marksman"],
      ["Stock", "No Stock"],
      ["Laser", "OWC Laser - Tactical"],
      ["Rear Grip", "Granulated Grip Tape"],
    ],
  },
  "hs0405": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/SymqzKimRRYSIBRnt1Uf",
    code: "HS0405-1F2A4A8B9C",
    author: "@papichulo",
    likes: 0,
    build: [
      ["Muzzle", "Choke"],
      ["Barrel", "RTC Extended Light Barrel"],
      ["Stock", "No Stock"],
      ["Laser", "MIP Laser 5mW"],
      ["Rear Grip", "Stippled Grip Tape"],
    ],
  },
  "hvk-30": {
    source: "MobileMatters",
    url: "https://mobilematters.gg/cod-mobile/hvk-30-loadout-best",
    dateLabel: "Oct 25, 2026",
    build: [
      ["Muzzle", "Monolithic Suppressor"],
      ["Barrel", "QWC Marksman"],
      ["Optic", "Tactical Scope"],
      ["Stock", "YKM Combat Stock"],
      ["Ammunition", "49 Round Extended Mag"],
    ],
  },
  "icr-1": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-icr-1-gunsmith-loadout-attachments-in-cod-mobile",
    dateLabel: "Dec 24, 2026",
    build: [
      ["Muzzle", "OWC Light Compensator"],
      ["Barrel", "OWC Marksman"],
      ["Laser", "OWC Laser - Tactical"],
      ["Ammo", "40 Round Fast Reload"],
      ["Rear Grip", "Rubberized Grip Tape"],
    ],
  },
  "iso-hemlock": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/ar/iso-hemlock-best-loadout-cod-mobile-br",
    dateLabel: "Nov 19, 2026",
    tier: "A",
    code: "ISO Hemlock-1C2E3U7O8A",
    build: [
      ["Muzzle", "Polarfire-S"],
      ["Barrel", "Fielder-T50"],
      ["Optic", "Schlager 3.4X"],
      ["Underbarrel", "Bruen Warrior Grip"],
      ["Magazine", "45 Round Mags"],
    ],
  },
  "kilo-141": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/ar/kilo-141-new-best-loadout-for-cod-mobile-br",
    dateLabel: "Nov 19, 2026",
    code: "Kilo 141-1C2B6C7D8B",
    build: [
      ["Muzzle", "Monolithic Suppressor"],
      ["Barrel", "OWC Marksman"],
      ["Underbarrel", "Ranger Foregrip"],
      ["Laser", "OWC Laser - Tactical"],
      ["Magazine", "Large Extended Mag"],
    ],
  },
  "kn-44": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-kn-44-gunsmith-loadout-attachments-in-cod-mobile",
    dateLabel: "Dec 24, 2026",
    build: [
      ["Muzzle", "OWC Light Compensator"],
      ["Barrel", "OWC Marksman"],
      ["Laser", "OWC Laser - Tactical"],
      ["Underbarrel", "Strike Foregrip"],
      ["Rear Grip", "Granulated Grip Tape"],
    ],
  },
  "krig-6": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/zfwdnGW5ogYEayUhY4h2",
    code: "Krig 6-1A2B6C7D8B",
    author: "@solace",
    likes: 0,
    build: [
      ["Muzzle", "Agency Suppressor"],
      ["Barrel", "OWC Marksman"],
      ["Laser", "Aim Assist Laser"],
      ["Underbarrel", "BO Foregrip"],
      ["Ammo", "Large Extended Mag B"],
    ],
  },
  "lachmann-556": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/ar/lachmann-556-loadout-with-optic-cod-mobile-br",
    dateLabel: "Oct 28, 2026",
    tier: "A",
    role: "Long-Range",
    code: "Lachmann-556-1C2A3A6C7O",
    build: [
      ["Barrel", "15.9\" Lachmann RAPP Barrel"],
      ["Laser", "Corio LAZ-44 V3"],
      ["Muzzle", "Polarfire-S"],
      ["Optic", "Classic Red Dot Sight"],
      ["Underbarrel", "Bruen Warrior Grip"],
    ],
  },
  "lag-53": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/FSMXZ4mWWD1IMSjyNhWl",
    code: "LAG 53-1C2B3A8B9B",
    author: "@d...",
    likes: 0,
    build: [
      ["Muzzle", "Monolithic Suppressor"],
      ["Barrel", "XRK Marksman"],
      ["Optic", "Classic Red Dot Sight"],
      ["Ammo", "50 Round Mags"],
      ["Rear Grip", "Stippled Grip Tape"],
    ],
  },
  "lk24": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-lk24-gunsmith-loadout-attachments-in-cod-mobile",
    dateLabel: "Dec 25, 2026",
    build: [
      ["Barrel", "OWC Marksman"],
      ["Stock", "No Stock"],
      ["Laser", "OWC Laser - Tactical"],
      ["Ammo", "40 Round Extended Mag"],
      ["Rear Grip", "Granulated Grip Tape"],
    ],
  },
  "lm-s": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/Qj9WYW3OjZZcGWjsq0ab",
    code: "LM-S-1B2A4A8A9C",
    author: "@saucyszn",
    likes: 0,
    build: [
      ["Muzzle", "Polarfire-S"],
      ["Barrel", "Meer-76 449mm Factory"],
      ["Stock", "RAPP-762 Factory"],
      ["Ammo", "15 Round Reload"],
      ["Rear Grip", "LMKG4 Grip"],
    ],
  },
  "m13": {
    source: "MobileMatters",
    url: "https://mobilematters.gg/cod-mobile/m13-loadout-best",
    dateLabel: "Oct 25, 2026",
    build: [
      ["Muzzle", "RTC Light Muzzle Brake"],
      ["Optic", "3X Tactical Scope 1"],
      ["Laser", "QWC Laser - Tactical"],
      ["Underbarrel", "Merc Foregrip"],
      ["Ammunition", ".300 RTC Double Stack 40 Round"],
    ],
  },
  "m4": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/ar/m4-top-loadout-cod-mobile-battle-royale-post-patch-season-11-by-deepanshucodyt",
    dateLabel: "Dec 11, 2026",
    tier: "A",
    build: [
      ["Muzzle", "MIP Light Flash Guard"],
      ["Barrel", "OWC Marksman"],
      ["Underbarrel", "Ranger Foregrip"],
      ["Laser", "OWC Laser - Tactical"],
      ["Magazine", "40 Round Extended Mag"],
    ],
  },
  "mac-10": {
    source: "MobileMatters",
    url: "https://mobilematters.gg/cod-mobile/mac-10-loadout-best",
    dateLabel: "Oct 25, 2026",
    build: [
      ["Muzzle", "Agency Suppressor"],
      ["Barrel", "6.1\" Reinforced Barrel"],
      ["Laser", "5mW Combat Laser"],
      ["Underbarrel", "Field Agent Foregrip"],
      ["Rear Grip", "STANAG 53 Round Extended Reload"],
    ],
  },
  "man-o-war": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-man-o-war-gunsmith-loadout-attachments-in-cod-mobile",
    dateLabel: "Dec 24, 2026",
    build: [
      ["Barrel", "OWC Ranger"],
      ["Stock", "MIP Strike Stock"],
      ["Laser", "OWC Laser - Tactical"],
      ["Underbarrel", "Strike Foregrip"],
      ["Ammo", "30 Round Extended Mag"],
    ],
  },
  "mg-82": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-cod-mobile-mg-82-loadout",
    dateLabel: "Dec 24, 2026",
    slotNote: "zilliongamer's Battle Royale table gives attachment names and effects without slot labels, so Warboss marks each slot as Attachment.",
    build: [
      ["Attachment", "Agency Suppressor"],
      ["Attachment", "17.1\" Match Grade"],
      ["Attachment", "Bandit Steady Stock"],
      ["Attachment", "Fast Mag"],
      ["Attachment", "Field Tape"],
    ],
  },
  "mg42": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/aKgScaUpe9eUgysJ2FIx",
    code: "MG42-1A2A4D7A9A",
    author: "@solace",
    likes: 0,
    build: [
      ["Muzzle", "MK. 2 Stabilizer"],
      ["Barrel", "VOD G82MM 31M"],
      ["Stock", "VDD 64M"],
      ["Underbarrel", "Carver Foregrip"],
      ["Rear Grip", "Granular Grip"],
    ],
  },
  "oden": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/ar/oden-best-loadout-midrange-for-cod-mobile-br",
    dateLabel: "Nov 19, 2026",
    tier: "A",
    role: "Midrange",
    code: "Oden-1D2C6C7D8D",
    build: [
      ["Muzzle", "Monolithic Suppressor"],
      ["Barrel", "OWC Marksman"],
      ["Underbarrel", "Ranger Foregrip"],
      ["Laser", "OWC Laser - Tactical"],
      ["Magazine", "Large Extended Mag B"],
    ],
  },
  "peacekeeper-mk2": {
    source: "MobileMatters",
    url: "https://mobilematters.gg/cod-mobile/mk2-loadout-best",
    dateLabel: "Oct 25, 2026",
    build: [
      ["Barrel", "Long-Range Barrel"],
      ["Optic", "Tactical Scope"],
      ["Underbarrel", "Field Agent Foregrip"],
      ["Ammunition", "Large Extended Mag A"],
      ["Rear Grip", "Firm Grip Tape"],
    ],
  },
  "ppsh-41": {
    source: "MobileMatters",
    url: "https://mobilematters.gg/cod-mobile/ppsh-41-loadout-best",
    dateLabel: "Oct 25, 2026",
    build: [
      ["Muzzle", "QWC Light Compensator"],
      ["Optic", "Holographic Sight 3"],
      ["Stock", "RTC Steady Stock"],
      ["Underbarrel", "Focused Foregrip"],
      ["Perk", "Sleight of Hand"],
    ],
  },
  "qq9": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/FGdwklGA8QzeYqYtXW4Q",
    code: "QQ9-1E2C5F6B8A",
    author: "@solace",
    likes: 0,
    build: [
      ["Muzzle", "MIP Light Flash Guard"],
      ["Barrel", "RTC Recon Tac Long"],
      ["Perk", "Wild Hip Fire"],
      ["Laser", "MIP Laser 5mW"],
      ["Ammo", "45 Round Extended Mag"],
    ],
  },
  "raal-mg": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/ljxAHL9ra59hDGe3jrNF",
    code: "RAAL MG-1D2B3D7A9C",
    author: "@lojakk",
    likes: 0,
    build: [
      ["Muzzle", "Compensator"],
      ["Barrel", "32.0\" RAAL Line Breaker"],
      ["Optic", "4X Tactical Scope"],
      ["Underbarrel", "Ranger Foregrip"],
      ["Rear Grip", "Rubberized Grip Tape"],
    ],
  },
  "razorback": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-razorback-gunsmith-loadout-attachments-in-cod-mobile",
    dateLabel: "Dec 24, 2026",
    build: [
      ["Muzzle", "Monolithic Suppressor"],
      ["Barrel", "OWC Marksman"],
      ["Stock", "MIP Strike Stock"],
      ["Underbarrel", "Ranger Foregrip"],
      ["Rear Grip", "Stippled Grip Tape"],
    ],
  },
  "rus-79u": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-rus-79u-gunsmith-loadout-attachments-in-cod-mobile",
    dateLabel: "Dec 24, 2026",
    build: [
      ["Barrel", "YKM Integral Suppressor Light"],
      ["Laser", "OWC Laser - Tactical"],
      ["Underbarrel", "Strike Foregrip"],
      ["Rear Grip", "Stippled Grip Tape"],
      ["Ammo", "50 Round Extended Mag"],
    ],
  },
  "s0-14": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/so-14-cod-mobile-loadout",
    dateLabel: "Dec 24, 2026",
    brNote: "zilliongamer's SO-14 page has no Battle Royale heading; its Semi Auto loadout text says it was built specifically for Battle Royale (page dated Dec 24, 2026), so Warboss uses that set.",
    slotNote: "The page has no slot labels; Warboss takes each slot from the page's effect text (Equip this muzzle, barrel, Optic, stock and perk).",
    build: [
      ["Muzzle", "Polarfire-S"],
      ["Barrel", "18\" T300 Barrel"],
      ["Optic", "HMW-20 Optic"],
      ["Stock", "5GN Tactical Cheek Rest"],
      ["Perk", "Disable"],
    ],
  },
  "signal-50": {
    source: "SmithBase",
    url: "https://smithbase.bobbyplays.com/p/sdlSTAf5Ci5AMA1meLFC",
    code: "Signal 50-1L2C4A8A9A",
    author: "@saubhagya",
    likes: 0,
    build: [
      ["Muzzle", "Bruen L40 Kobra"],
      ["Barrel", "23.5\" SA Fifty-H7"],
      ["Stock", "FSS Echo Stock"],
      ["Ammo", "7 Round Mags"],
      ["Rear Grip", "Stalwart Grip"],
    ],
  },
  "static-hv": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/smg/static-hv-best-loadout-close-range-for-cod-mobile-br",
    dateLabel: "Nov 19, 2026",
    tier: "S",
    role: "Close Range",
    code: "Static-HV-1J2B4B5I7O",
    build: [
      ["Muzzle", "Quatermaster Suppressor"],
      ["Barrel", "Garrote-8 Long Barrel"],
      ["Stock", "SL Tac Hive V.4 Stock"],
      ["Underbarrel", "OP-X9 Foregrip"],
      ["Fire Mods", "Akimbo"],
    ],
  },
  "striker": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/shotgun/striker-best-shotgun-close-range-for-cod-mobile-br",
    dateLabel: "Nov 19, 2026",
    tier: "B",
    role: "Close Range",
    code: "Striker-1F2D5D6B8A",
    build: [
      ["Muzzle", "Choke"],
      ["Barrel", "OWC Marksman"],
      ["Laser", "MIP Laser 5MW"],
      ["Magazine", "16 Round Extended Reload Case"],
      ["Fire Mods", "Disable (Perk)"],
    ],
  },
  "switchblade-x9": {
    source: "BestLoadout",
    url: "https://bestloadout.com/mobile/loadouts/smg/switchblade-x9-top-meta-tier-s-loadout-close-range-for-cod-mobile-br",
    dateLabel: "Oct 28, 2026",
    tier: "S",
    role: "Close Range",
    code: "Switchblade X9-1C2C6C7C9B",
    build: [
      ["Muzzle", "Monolithic Suppressor"],
      ["Barrel", "MIP Extended Light Barrel"],
      ["Underbarrel", "Ranger Foregrip"],
      ["Laser", "OWC Laser - Tactical"],
      ["Rear Grip", "Rubberized Grip Tape"],
    ],
  },
  "type-25": {
    source: "zilliongamer",
    url: "https://zilliongamer.com/call-of-duty-mobile/c/weapon-guide/best-type-25-gunsmith-loadout-attachments-in-cod-mobile",
    dateLabel: "Dec 24, 2026",
    build: [
      ["Barrel", "MIP Extended Light Barrel"],
      ["Stock", "RTC Steady Stock"],
      ["Laser", "OWC Laser - Tactical"],
      ["Underbarrel", "Ranger Foregrip"],
      ["Ammo", "46 Round Extended Mag"],
    ],
  },
};

const BR_HOWTO: Record<string, string> = {
  "Assault Rifle":
    "Use it as your mid-range gun in Battle Royale: hold 20-40 m lanes, pre-aim common corners and burst at range. Keep an SMG or shotgun for tight rooms.",
  SMG: "Use it to clear buildings and win close fights. Stay in cover until you are within 15 m, and keep an AR for open ground.",
  LMG: "Use it to hold a lane and suppress enemy cover while your squad moves. Carry a fast SMG for close fights and reload behind cover.",
  Sniper:
    "Use it from high ground or hard cover to watch long sightlines. Scope in only when you have cover, and keep a close-range gun for pushes.",
  Shotgun:
    "Use it for tight rooms and stair fights. Move between cover, and keep an AR for open ground.",
  "Marksman Rifle":
    "Use it at mid to long range to pick off targets with semi-auto shots. Keep a fast SMG or AR for close fights.",
  Pistol:
    "Use it as a backup when your primary runs dry, or as a fast secondary while you move.",
  Launcher:
    "Use it on vehicles and grouped targets; keep a rifle for infantry.",
};

const BR_PAIR: Record<string, string> = {
  "Assault Rifle": "A close-range SMG or shotgun for tight rooms.",
  SMG: "A mid-range AR or LMG for open ground.",
  LMG: "A fast SMG for close fights.",
  Sniper: "A close-range SMG or AR for pushes.",
  Shotgun: "A mid-range AR or LMG for open ground.",
  "Marksman Rifle": "A fast SMG or AR for close fights.",
  Pistol: "A long-range AR, LMG or sniper.",
  Launcher: "A rifle for infantry.",
};

function brMeta(
  spec: BrSpec,
): Pick<RawWeapon, "rankLabel" | "roleLabel" | "tier" | "tierLabel"> {
  if (spec.source === "BestLoadout") {
    if (spec.tier) {
      return {
        rankLabel: `${spec.tier} tier`,
        roleLabel: spec.role ?? "Battle Royale build",
        tier: spec.tier,
        tierLabel: `BestLoadout BR ${spec.tier} tier`,
      };
    }
    return {
      rankLabel: "BestLoadout BR build",
      roleLabel: spec.role ?? "Battle Royale build",
      tier: "U",
      tierLabel: "No BR tier published",
    };
  }
  if (spec.source === "SmithBase") {
    return {
      rankLabel: "SmithBase BR pick",
      roleLabel: "Battle Royale build",
      tier: "U",
      tierLabel: "SmithBase BR player pick",
    };
  }
  if (spec.source === "zilliongamer") {
    return {
      rankLabel: "zilliongamer BR build",
      roleLabel: "Battle Royale build",
      tier: "U",
      tierLabel: "zilliongamer BR build",
    };
  }
  if (spec.source === "KeyGold") {
    return {
      rankLabel: "KeyGold BR build",
      roleLabel: "Battle Royale build",
      tier: "U",
      tierLabel: "KeyGold BR build",
    };
  }
  if (spec.source === "EsportsGuides") {
    return {
      rankLabel: "Esports Guides BR build",
      roleLabel: "Battle Royale build",
      tier: "U",
      tierLabel: "Esports Guides BR build",
    };
  }
  return {
    rankLabel: "MobileMatters BR build",
    roleLabel: "Battle Royale build",
    tier: "U",
    tierLabel: "MobileMatters BR build",
  };
}

function brWhy(weapon: RawWeapon, spec: BrSpec): string[] {
  const n = spec.build.length;
  if (spec.source === "BestLoadout") {
    const first = spec.tier
      ? `BestLoadout gives this ${weapon.className} Battle Royale loadout a TIER-${spec.tier} badge on its page dated ${spec.dateLabel}.`
      : `BestLoadout lists this ${weapon.className} Battle Royale loadout on a page dated ${spec.dateLabel}, with no tier badge.`;
    const codeLine = spec.code
      ? `It lists the in-game loadout code ${spec.code}, which you can paste in the Gunsmith attachment-code box.`
      : "BestLoadout lists No Code on this page, so copy the slot list.";
    return [
      first,
      `It is BestLoadout's Battle Royale build for the ${weapon.name}, using ${n} attachments. ${codeLine}`,
      "Warboss uses only the Battle Royale page here; the separate BestLoadout standard CODM build is not copied onto this board.",
    ];
  }
  if (spec.source === "SmithBase") {
    const by = spec.author ? ` by ${spec.author}` : "";
    return [
      `SmithBase lists this as the #1 Battle Royale ${weapon.name} build${by} (${spec.likes ?? 0} likes, updated December 2026).`,
      `The build uses ${n} attachments and lists the in-game gunsmith code ${spec.code}, which you can paste in the Gunsmith attachment-code box or apply by hand.`,
      "SmithBase publishes player-ranked builds, not an S/A/B tier, so this sheet shows U. Attachment names are copied as SmithBase shows them.",
    ];
  }
  if (spec.source === "zilliongamer") {
    return [
      spec.brNote ??
        `zilliongamer publishes this ${weapon.className} Battle Royale loadout on a page dated ${spec.dateLabel}, using ${n} attachments.`,
      spec.slotNote ??
        "Slot labels are copied as zilliongamer lists them.",
      "zilliongamer publishes no gunsmith code for this loadout, so copy the slot list. It publishes no S/A/B tier for individual builds, so this sheet shows U.",
    ];
  }
  if (spec.source === "KeyGold") {
    return [
      `KeyGold lists this ${weapon.name} loadout in its Recommended BR builds table (published May 7, 2026; last updated Sep 15, 2026), so Warboss treats it as a Battle Royale build.`,
      spec.slotNote ?? "KeyGold lists five attachments separated by slashes.",
      "KeyGold publishes no gunsmith code or S/A/B tier for this BR build, so copy the slot list and this sheet shows U.",
    ];
  }
  if (spec.source === "EsportsGuides") {
    return [
      `Esports Guides publishes this ${weapon.className} Battle Royale loadout in its Season 6 LMG guide dated ${spec.dateLabel}, using ${n} labelled slots.`,
      "Esports Guides publishes no gunsmith code for this loadout, so copy the slot list.",
      "Esports Guides publishes no S/A/B tier for individual builds, so this sheet shows U. Its guide names the Chopper as an alternative but gives no full Chopper build.",
    ];
  }
  return [
    `MobileMatters publishes this ${weapon.className} Battle Royale loadout in its Season 9 guide dated ${spec.dateLabel}, using ${n} labelled attachments.`,
    "MobileMatters publishes no gunsmith code for this loadout, so copy the slot list.",
    "MobileMatters publishes no S/A/B tier for individual builds, so this sheet shows U.",
  ];
}

const BR_BUILT: Weapon[] = ALL_RAW.flatMap((weapon) => {
  const key = weapon.id.replace("codm-", "");
  const spec = BR_BUILD_SPECS[key];
  if (!spec) return [];
  return [
    {
      id: `codm-br-${key}`,
      game: BR_GAME,
      name: weapon.name,
      className: weapon.className,
      ...brMeta(spec),
      stats: [],
      build: spec.build.map(([slot, item]) => ({ slot, item })),
      ...(spec.code ? { code: spec.code } : {}),
      why: brWhy(weapon, spec),
      howTo: BR_HOWTO[weapon.className] ?? "Use it as your main gun in Battle Royale.",
      pairLabel: "Pair with",
      pair: BR_PAIR[weapon.className] ?? "A gun that covers your main range.",
      source: { name: spec.source, url: spec.url },
    },
  ];
});

const BR_ROSTER: Weapon[] = ALL_RAW.filter(
  (weapon) => !BR_BUILD_SPECS[weapon.id.replace("codm-", "")],
).map((weapon) => ({
  id: weapon.id.replace("codm-", "codm-br-"),
  game: BR_GAME,
  name: weapon.name,
  className: weapon.className,
  rankLabel: "No published BR build",
  roleLabel: "No published build",
  tier: "U",
  tierLabel: "No BR build published",
  stats: [],
  build: [],
  copyExtras: ["No attachments fitted. This sheet is a roster entry, not a build."],
  why: [
    `No current reviewed source publishes a Battle Royale attachment build for the ${weapon.name}. Warboss checked BestLoadout, SmithBase, zilliongamer, MobileMatters, KeyGold, Esports Guides, ReviByte and PickOrBan for 2026 BR builds on Dec 26-30, 2026.`,
    `The live CODM roster lists the ${weapon.name} as a ${weapon.className}; the linked page is its CODM source and has no current Battle Royale build. Older 2021-2024 BR pages, such as codsito's 2022-2023 Spanish pages, are not shown because they are out of date and often lack slot labels.`,
    "This sheet is a roster entry with 0 attachments, so Warboss does not copy a Multiplayer build or invent one.",
  ],
  howTo: `No current published Battle Royale build is available for the ${weapon.name} yet. Recheck the BR sources listed below after the next patch.`,
  pairLabel: "Pair with",
  pair: BR_PAIR[weapon.className] ?? "A gun that covers your main range.",
  source: weapon.source,
}));

const BR_TIER_ORDER: Record<string, number> = {
  S: 0,
  A: 1,
  B: 2,
  C: 3,
  D: 4,
  U: 5,
};
BR_BUILT.sort(
  (a, b) =>
    BR_TIER_ORDER[a.tier] - BR_TIER_ORDER[b.tier] ||
    a.name.localeCompare(b.name),
);
BR_ROSTER.sort((a, b) => a.name.localeCompare(b.name));

export const CODM_BR_WEAPONS: Weapon[] = [...BR_BUILT, ...BR_ROSTER];


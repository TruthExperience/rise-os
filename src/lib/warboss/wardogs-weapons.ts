import type { Weapon } from "./types";

// DontLag WARDOGS loadouts, Season 3, updated Dec 10, 2026.
// DontLag lists 38 weapons: 4 META (S tier) and 12 A tier have full builds.
// The other 22 weapons (14 B, 5 C and 3 D tier) say "No build for this weapon
// in this mode yet.", so they have no sheet here. DontLag publishes no share
// codes; Copy build adds the kit, cost and unlock levels where listed.

export const WARDOGS_WEAPONS: Weapon[] = [
  {
    "id": "wardogs-m4",
    "game": "wardogs",
    "name": "M4",
    "className": "Assault Rifle",
    "rankLabel": "#1 META",
    "roleLabel": "All-round · Assault kit",
    "tier": "S",
    "tierLabel": "DontLag META tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kobra Reflex"
      },
      {
        "slot": "Underbarrel",
        "item": "AFG Angled Foregrip"
      },
      {
        "slot": "Muzzle",
        "item": "RC-556 Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "STANAG 30 Rnd Magazine"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M67 Frag Grenade ($200); Sidearm — GGX 17 ($200); Class kit — Assault: bandages, Halligan Bar for breaching.",
      "Loadout cost: About $4,700 (rifle, sidearm, armour, frag; attachments and medical extra).",
      "Attachment unlocks: Kobra Reflex (WARDOG Lv 4), AFG Angled Foregrip (Medic Lv 11), RC-556 Suppressor (Assault Lv 24), STANAG 30 Rnd Magazine (Assault Lv 3)."
    ],
    "why": [
      "The default pick for most fights: cheap enough to rebuy, quick enough to win close to mid range and light enough to keep moving.",
      "Fastest fire rate of the assault rifles and the lightest",
      "Predictable recoil with a red dot and an angled foregrip",
      "Mid-priced, so a death does not wreck the budget",
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M67 Frag Grenade ($200); Sidearm — GGX 17 ($200); Class kit — Assault: bandages, Halligan Bar for breaching.",
      "Watch out: does less damage per shot than the FAL and TCX-SPR; needs Assault level 28 to unlock."
    ],
    "howTo": "DontLag lists it for all-round with the Assault kit. Loadout cost: About $4,700 (rifle, sidearm, armour, frag; attachments and medical extra). Attachment unlocks: Kobra Reflex (WARDOG Lv 4), AFG Angled Foregrip (Medic Lv 11), RC-556 Suppressor (Assault Lv 24), STANAG 30 Rnd Magazine (Assault Lv 3). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Assault: bandages, Halligan Bar for breaching",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/m4"
    }
  },
  {
    "id": "wardogs-bmr-308",
    "game": "wardogs",
    "name": "BMR-308",
    "className": "Marksman Rifle",
    "rankLabel": "#2 META",
    "roleLabel": "Mid to long range · Recon kit",
    "tier": "S",
    "tierLabel": "DontLag META tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "4x Combat Prism Scope with Reflex"
      },
      {
        "slot": "Underbarrel",
        "item": "AFG Angled Foregrip"
      },
      {
        "slot": "Muzzle",
        "item": "BMR-308 Flash Hider"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Recon: Binoculars ($180).",
      "Loadout cost: About $7,500 (rifle, sidearm, armour, frag, binoculars; attachments extra).",
      "Attachment unlocks: 4x Combat Prism Scope with Reflex (Support Lv 21), AFG Angled Foregrip (Medic Lv 11), BMR-308 Flash Hider (Recon Lv 24)."
    ],
    "why": [
      "A precise answer to long-range fights, but treat the price as a commitment.",
      "Heavy damage per shot with tight semi-auto accuracy; patch 0.3.3 put DMR damage back to Season 1 values, so it needs fewer body shots at every armour level",
      "Best handling of the marksman class",
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Recon: Binoculars ($180).",
      "Watch out: very expensive at $6,250; gives up the fast fire rate of the rifles."
    ],
    "howTo": "DontLag lists it for mid to long range with the Recon kit. Loadout cost: About $7,500 (rifle, sidearm, armour, frag, binoculars; attachments extra). Attachment unlocks: 4x Combat Prism Scope with Reflex (Support Lv 21), AFG Angled Foregrip (Medic Lv 11), BMR-308 Flash Hider (Recon Lv 24). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Recon: Binoculars ($180)",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/bmr-308"
    }
  },
  {
    "id": "wardogs-t-21",
    "game": "wardogs",
    "name": "T-21",
    "className": "Assault Rifle",
    "rankLabel": "#3 META",
    "roleLabel": "Budget all-round · Assault kit",
    "tier": "S",
    "tierLabel": "DontLag META tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kobra Reflex"
      },
      {
        "slot": "Underbarrel",
        "item": "AFG Angled Foregrip"
      },
      {
        "slot": "Muzzle",
        "item": "RC-556 Suppressor"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Assault: bandages.",
      "Loadout cost: About $2,250 (rifle, sidearm, armour, frag; attachments and medical extra).",
      "Attachment unlocks: Kobra Reflex (WARDOG Lv 4), AFG Angled Foregrip (Medic Lv 11), RC-556 Suppressor (Assault Lv 24)."
    ],
    "why": [
      "A strong value pick: you keep more cash for armour, medical items and rebuys than with a premium rifle.",
      "Cheapest full-auto rifle, so you can rebuy it all match",
      "Forgiving recoil and a high fire rate for the price",
      "Unlocks at Assault level 3",
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Assault: bandages.",
      "Watch out: level 1 armour only soaks a little damage; fewer proven attachment options than the M4 early on."
    ],
    "howTo": "DontLag lists it for budget all-round with the Assault kit. Loadout cost: About $2,250 (rifle, sidearm, armour, frag; attachments and medical extra). Attachment unlocks: Kobra Reflex (WARDOG Lv 4), AFG Angled Foregrip (Medic Lv 11), RC-556 Suppressor (Assault Lv 24). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Assault: bandages",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/t-21"
    }
  },
  {
    "id": "wardogs-pkm",
    "game": "wardogs",
    "name": "PKM",
    "className": "LMG",
    "rankLabel": "#4 META",
    "roleLabel": "Suppression / holding · Support kit",
    "tier": "S",
    "tierLabel": "DontLag META tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kobra Reflex"
      },
      {
        "slot": "Underbarrel",
        "item": "PKM Bipod"
      },
      {
        "slot": "Muzzle",
        "item": "Hexagon 762 Suppressor"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M18 Smoke Grenade ($100); Sidearm — GGX 17 ($200); Class kit — Support: Wrench ($180) and Small Hammer ($100) for repairs and building.",
      "Loadout cost: About $5,700 (LMG, sidearm, armour, smoke, class tools; attachments extra).",
      "Attachment unlocks: Kobra Reflex (WARDOG Lv 4), PKM Bipod (Support Lv 15), Hexagon 762 Suppressor (Recon Lv 15)."
    ],
    "why": [
      "Set up behind cover or a window and let the box do the work; it is a holding gun, not a rush weapon. The PKM Bipod is not in the 0.3.3 bipod recoil buff list.",
      "Highest DPS of the LMGs measured in Season 2, with a 100-round box",
      "The bipod makes recoil easy to control when deployed, and it now unlocks together with the gun at Support level 15",
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M18 Smoke Grenade ($100); Sidearm — GGX 17 ($200); Class kit — Support: Wrench ($180) and Small Hammer ($100) for repairs and building.",
      "Watch out: clumsy when moving or flanking and heavy at 7.5 kg; costs $3,600 per purchase (cut from $4,100 in patch 0.31)."
    ],
    "howTo": "DontLag lists it for suppression / holding with the Support kit. Loadout cost: About $5,700 (LMG, sidearm, armour, smoke, class tools; attachments extra). Attachment unlocks: Kobra Reflex (WARDOG Lv 4), PKM Bipod (Support Lv 15), Hexagon 762 Suppressor (Recon Lv 15). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Support: Wrench ($180) and Small Hammer ($100) for repairs and building",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/pkm"
    }
  },
  {
    "id": "wardogs-tcx-spr",
    "game": "wardogs",
    "name": "TCX-SPR",
    "className": "Assault Rifle",
    "rankLabel": "#1 A tier",
    "roleLabel": "Close to mid range · Assault kit",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kobra Reflex"
      },
      {
        "slot": "Underbarrel",
        "item": "AFG Angled Foregrip"
      },
      {
        "slot": "Muzzle",
        "item": "SRD762TI-QD Suppressor"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M67 Frag Grenade ($200); Sidearm — GGX 17 ($200); Class kit — Assault: bandages.",
      "Loadout cost: About $5,100 (rifle, sidearm, armour, frag; attachments and medical extra).",
      "Attachment unlocks: Kobra Reflex (WARDOG Lv 4), AFG Angled Foregrip (Medic Lv 11), SRD762TI-QD Suppressor (Assault Lv 40)."
    ],
    "why": [
      "A strong alternative to the M4 once unlocked; the suppressor helps keep you off enemy radar.",
      "Highest rifle DPS in the Season 2 measurements, and Season 3 reduced its recoil and drift",
      "Cheaper than the FAL with similar damage per shot",
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M67 Frag Grenade ($200); Sidearm — GGX 17 ($200); Class kit — Assault: bandages.",
      "Watch out: newer weapon with fewer proven builds, and its suppressor unlocks only at level 40; smaller 28-round magazine than the 5.56 rifles with extended mags."
    ],
    "howTo": "DontLag lists it for close to mid range with the Assault kit. Loadout cost: About $5,100 (rifle, sidearm, armour, frag; attachments and medical extra). Attachment unlocks: Kobra Reflex (WARDOG Lv 4), AFG Angled Foregrip (Medic Lv 11), SRD762TI-QD Suppressor (Assault Lv 40). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Assault: bandages",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/tcx-spr"
    }
  },
  {
    "id": "wardogs-galil",
    "game": "wardogs",
    "name": "Galil",
    "className": "Assault Rifle",
    "rankLabel": "#2 A tier",
    "roleLabel": "Mid range, early unlock · Assault kit",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kobra Reflex"
      },
      {
        "slot": "Underbarrel",
        "item": "CQR Tactical Front Rail Grip"
      },
      {
        "slot": "Muzzle",
        "item": "Hexagon Brake"
      },
      {
        "slot": "Magazine",
        "item": "Galil 35 Rnd Magazine"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Assault: bandages.",
      "Loadout cost: About $3,050 (rifle, sidearm, armour, frag; attachments and medical extra).",
      "Attachment unlocks: Kobra Reflex (WARDOG Lv 4), CQR Tactical Front Rail Grip (Assault Lv 14), Hexagon Brake (Assault Lv 5), Galil 35 Rnd Magazine (Assault Lv 10)."
    ],
    "why": [
      "A stepping stone between the T-21 and the M4 that is worth using while you level the Assault track.",
      "Unlocks early at Assault level 10 and takes many attachments",
      "Large 35-round magazine",
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Assault: bandages.",
      "Watch out: lower fire rate than the M4 and T-21; outclassed by the M4 once you reach level 28."
    ],
    "howTo": "DontLag lists it for mid range, early unlock with the Assault kit. Loadout cost: About $3,050 (rifle, sidearm, armour, frag; attachments and medical extra). Attachment unlocks: Kobra Reflex (WARDOG Lv 4), CQR Tactical Front Rail Grip (Assault Lv 14), Hexagon Brake (Assault Lv 5), Galil 35 Rnd Magazine (Assault Lv 10). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Assault: bandages",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/galil"
    }
  },
  {
    "id": "wardogs-mp5",
    "game": "wardogs",
    "name": "MP5",
    "className": "SMG",
    "rankLabel": "#3 A tier",
    "roleLabel": "Close range · Medic kit",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Holographic Sight"
      },
      {
        "slot": "Underbarrel",
        "item": "AFG Angled Foregrip"
      },
      {
        "slot": "Muzzle",
        "item": "QD-5 Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "MP5 30 Rnd Magazine"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M18 Smoke Grenade ($100); Sidearm — Judge ($250); Class kit — Medic: Field Resuscitator ($425).",
      "Loadout cost: About $3,200 (SMG, sidearm, armour, smoke, class item; attachments extra).",
      "Attachment unlocks: Holographic Sight (Medic Lv 6), AFG Angled Foregrip (Medic Lv 11), QD-5 Suppressor (Medic Lv 13), MP5 30 Rnd Magazine (Medic Lv 8)."
    ],
    "why": [
      "The easiest SMG to pair with the Medic role, since its best attachments unlock on the same track.",
      "Controllable close-range SMG with a good fire rate",
      "Its best attachments unlock on the Medic track, so it is quick to build",
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M18 Smoke Grenade ($100); Sidearm — Judge ($250); Class kit — Medic: Field Resuscitator ($425).",
      "Watch out: loses damage and accuracy at range; season 2 made its recoil pattern more horizontal."
    ],
    "howTo": "DontLag lists it for close range with the Medic kit. Loadout cost: About $3,200 (SMG, sidearm, armour, smoke, class item; attachments extra). Attachment unlocks: Holographic Sight (Medic Lv 6), AFG Angled Foregrip (Medic Lv 11), QD-5 Suppressor (Medic Lv 13), MP5 30 Rnd Magazine (Medic Lv 8). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Medic: Field Resuscitator ($425)",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/mp5"
    }
  },
  {
    "id": "wardogs-super-45",
    "game": "wardogs",
    "name": "Super-45",
    "className": "SMG",
    "rankLabel": "#4 A tier",
    "roleLabel": "Close quarters · Medic kit",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kobra Reflex"
      },
      {
        "slot": "Underbarrel",
        "item": "AFG Angled Foregrip"
      },
      {
        "slot": "Muzzle",
        "item": "Ghost Lite Muzzle Brake"
      },
      {
        "slot": "Magazine",
        "item": "Super-45 30 Rnd Magazine"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M18 Smoke Grenade ($100); Sidearm — GGX 17 ($200); Class kit — Medic: Field Resuscitator ($425).",
      "Loadout cost: About $7,800 (SMG, sidearm, armour, smoke, class item; attachments extra).",
      "Attachment unlocks: Kobra Reflex (WARDOG Lv 4), AFG Angled Foregrip (Medic Lv 11), Ghost Lite Muzzle Brake (Medic Lv 40), Super-45 30 Rnd Magazine (Medic Lv 43)."
    ],
    "why": [
      "Use it for building fights and zone pushes; fight inside 30 m or swap to a rifle.",
      "Highest DPS of any SMG in the Season 2 measurements",
      "Brake and grip tame the high fire rate",
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M18 Smoke Grenade ($100); Sidearm — GGX 17 ($200); Class kit — Medic: Field Resuscitator ($425).",
      "Watch out: damage falls off beyond about 50 m after season 2; expensive for a weapon that only wins up close."
    ],
    "howTo": "DontLag lists it for close quarters with the Medic kit. Loadout cost: About $7,800 (SMG, sidearm, armour, smoke, class item; attachments extra). Attachment unlocks: Kobra Reflex (WARDOG Lv 4), AFG Angled Foregrip (Medic Lv 11), Ghost Lite Muzzle Brake (Medic Lv 40), Super-45 30 Rnd Magazine (Medic Lv 43). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Medic: Field Resuscitator ($425)",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/super-45"
    }
  },
  {
    "id": "wardogs-m249-saw",
    "game": "wardogs",
    "name": "M249 SAW",
    "className": "LMG",
    "rankLabel": "#5 A tier",
    "roleLabel": "Suppression, mobile · Support kit",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kobra Reflex"
      },
      {
        "slot": "Underbarrel",
        "item": "M249 Bipod"
      },
      {
        "slot": "Muzzle",
        "item": "RC-556 Suppressor"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M18 Smoke Grenade ($100); Sidearm — Judge ($250); Class kit — Support: Wrench ($180) and Small Hammer ($100).",
      "Loadout cost: About $4,900 (LMG, sidearm, armour, smoke, class tools; attachments extra).",
      "Attachment unlocks: Kobra Reflex (WARDOG Lv 4), M249 Bipod (Support Lv 20), RC-556 Suppressor (Assault Lv 24)."
    ],
    "why": [
      "A budget LMG that suppresses the zone and keeps the team moving without the PKM price.",
      "Cheaper than the PKM ($2,800 against $3,600) with a faster fire rate than most rifles",
      "Big magazine for sustained suppression, and patch 0.3.3 cut the recoil of a deployed M249 Bipod, which now unlocks with the gun at Support level 20",
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M18 Smoke Grenade ($100); Sidearm — Judge ($250); Class kit — Support: Wrench ($180) and Small Hammer ($100).",
      "Watch out: less damage per hit than the PKM; heavy at 7.5 kg."
    ],
    "howTo": "DontLag lists it for suppression, mobile with the Support kit. Loadout cost: About $4,900 (LMG, sidearm, armour, smoke, class tools; attachments extra). Attachment unlocks: Kobra Reflex (WARDOG Lv 4), M249 Bipod (Support Lv 20), RC-556 Suppressor (Assault Lv 24). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Support: Wrench ($180) and Small Hammer ($100)",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/m249-saw"
    }
  },
  {
    "id": "wardogs-fal",
    "game": "wardogs",
    "name": "FAL",
    "className": "Assault Rifle",
    "rankLabel": "#6 A tier",
    "roleLabel": "Long range rifle · Assault kit",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "2.5x Combat Optic"
      },
      {
        "slot": "Underbarrel",
        "item": "AFG Angled Foregrip"
      },
      {
        "slot": "Muzzle",
        "item": "AR Multi-Caliber Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "FAL 20 Rnd Magazine"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M67 Frag Grenade ($200); Sidearm — M1911 ($300); Class kit — Assault: bandages.",
      "Loadout cost: About $8,000 (rifle, sidearm, armour, frag; attachments and medical extra).",
      "Attachment unlocks: 2.5x Combat Optic (Assault Lv 17), AFG Angled Foregrip (Medic Lv 11), AR Multi-Caliber Suppressor (Assault Lv 29), FAL 20 Rnd Magazine (Assault Lv 35)."
    ],
    "why": [
      "Only worth buying once you can afford a few deaths; it wins gunfights at range, but its price pushes players back to the M4.",
      "Highest damage per shot of any assault rifle, even after the Season 2 .308 reduction",
      "Good reach in open terrain with a mid-magnification optic",
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M67 Frag Grenade ($200); Sidearm — M1911 ($300); Class kit — Assault: bandages.",
      "Watch out: most expensive assault rifle, so losing it hurts; slower fire rate than the M4 and T-21."
    ],
    "howTo": "DontLag lists it for long range rifle with the Assault kit. Loadout cost: About $8,000 (rifle, sidearm, armour, frag; attachments and medical extra). Attachment unlocks: 2.5x Combat Optic (Assault Lv 17), AFG Angled Foregrip (Medic Lv 11), AR Multi-Caliber Suppressor (Assault Lv 29), FAL 20 Rnd Magazine (Assault Lv 35). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Assault: bandages",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/fal"
    }
  },
  {
    "id": "wardogs-svd",
    "game": "wardogs",
    "name": "SVD",
    "className": "Marksman Rifle",
    "rankLabel": "#7 A tier",
    "roleLabel": "Mid to long range, budget DMR · Recon kit",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "6-10x Scope MOA"
      },
      {
        "slot": "Underbarrel",
        "item": "SVD Bipod"
      },
      {
        "slot": "Muzzle",
        "item": "Hexagon 762 Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "SVD 10 RND Magazine"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Recon: Binoculars ($180).",
      "Loadout cost: About $6,000 (rifle, sidearm, armour, frag, binoculars; attachments extra).",
      "Attachment unlocks: 6-10x Scope MOA (Recon Lv 19), SVD Bipod (Unlock level not confirmed), Hexagon 762 Suppressor (Recon Lv 15), SVD 10 RND Magazine (Recon Lv 17)."
    ],
    "why": [
      "The cheapest way into serious marksman play: more reach than the SKS, and the 0.3.3 damage and bipod changes move it up a tier.",
      "Unlocks at Recon level 12 for $4,800, well under the BMR-308 and M14",
      "Patch 0.3.3 put DMR damage back to Season 1 values and cut the recoil of a deployed SVD Bipod",
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Recon: Binoculars ($180).",
      "Watch out: only 5 rounds in the base magazine, so reloads come often; the SVD Bipod unlock level is not confirmed."
    ],
    "howTo": "DontLag lists it for mid to long range, budget DMR with the Recon kit. Loadout cost: About $6,000 (rifle, sidearm, armour, frag, binoculars; attachments extra). Attachment unlocks: 6-10x Scope MOA (Recon Lv 19), SVD Bipod (Unlock level not confirmed), Hexagon 762 Suppressor (Recon Lv 15), SVD 10 RND Magazine (Recon Lv 17). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Recon: Binoculars ($180)",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/svd"
    }
  },
  {
    "id": "wardogs-m14",
    "game": "wardogs",
    "name": "M14",
    "className": "Marksman Rifle",
    "rankLabel": "#8 A tier",
    "roleLabel": "Long range, holding lanes · Recon kit",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Leatherwood ART II Scope"
      },
      {
        "slot": "Underbarrel",
        "item": "M14 Bipod"
      },
      {
        "slot": "Muzzle",
        "item": ".30 Cal SS Phosphate Muzzle Brake"
      },
      {
        "slot": "Magazine",
        "item": "M14 20 RND Magazine"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Recon: Binoculars ($180).",
      "Loadout cost: About $8,600 (rifle, sidearm, armour, frag, binoculars; attachments extra).",
      "Attachment unlocks: Leatherwood ART II Scope (Recon Lv 27), M14 Bipod (Recon Lv 29), .30 Cal SS Phosphate Muzzle Brake (Recon Lv 37), M14 20 RND Magazine (Recon Lv 31)."
    ],
    "why": [
      "Set up on a bipod and hold a lane. The .30 Cal Steel Black Flash Hider (Recon Lv 42) is an alternative muzzle later on.",
      "Patch 0.3.3 put DMR damage back to Season 1 values and cut the recoil of a deployed M14 Bipod",
      "A 20-round magazine unlocks at Recon level 31",
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Recon: Binoculars ($180).",
      "Watch out: costs $7,400 and needs Recon level 25 to unlock; its best attachments are spread over Recon levels 27 to 37."
    ],
    "howTo": "DontLag lists it for long range, holding lanes with the Recon kit. Loadout cost: About $8,600 (rifle, sidearm, armour, frag, binoculars; attachments extra). Attachment unlocks: Leatherwood ART II Scope (Recon Lv 27), M14 Bipod (Recon Lv 29), .30 Cal SS Phosphate Muzzle Brake (Recon Lv 37), M14 20 RND Magazine (Recon Lv 31). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Recon: Binoculars ($180)",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/m14"
    }
  },
  {
    "id": "wardogs-evo-3-ultra",
    "game": "wardogs",
    "name": "Evo-3 Ultra",
    "className": "LMG",
    "rankLabel": "#9 A tier",
    "roleLabel": "Heavy suppression, .308 LMG · Support kit",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "4x Combat Prism Scope with Reflex"
      },
      {
        "slot": "Underbarrel",
        "item": "Evolys Bipod"
      },
      {
        "slot": "Muzzle",
        "item": "SL7i-BL Suppressor"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M18 Smoke Grenade ($100); Sidearm — Judge ($250); Class kit — Support: Wrench ($180) and Small Hammer ($100).",
      "Loadout cost: About $9,400 (LMG, sidearm, armour, smoke, class tools; attachments extra).",
      "Attachment unlocks: 4x Combat Prism Scope with Reflex (Support Lv 21), Evolys Bipod (Support Lv 30), SL7i-BL Suppressor (Support Lv 40)."
    ],
    "why": [
      "The lighter LMG option: fewer rounds than the PKM and M249, but the 0.3.3 recoil cut on the gun and its bipod makes it far easier to keep on target.",
      "Patch 0.3.3 lowered its base recoil: the developers now pitch it as the lighter, lower-recoil LMG",
      "The Evolys Bipod now unlocks with the gun at Support level 30 and its deployed recoil was cut too",
      "Full kit: Armour — Level 2 Helmet and Level 2 Armor ($1,500); Throwables — M18 Smoke Grenade ($100); Sidearm — Judge ($250); Class kit — Support: Wrench ($180) and Small Hammer ($100).",
      "Watch out: costs $7,250 and needs Support level 30; a 50-round box runs dry sooner than the 100-round PKM and M249."
    ],
    "howTo": "DontLag lists it for heavy suppression, .308 LMG with the Support kit. Loadout cost: About $9,400 (LMG, sidearm, armour, smoke, class tools; attachments extra). Attachment unlocks: 4x Combat Prism Scope with Reflex (Support Lv 21), Evolys Bipod (Support Lv 30), SL7i-BL Suppressor (Support Lv 40). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Support: Wrench ($180) and Small Hammer ($100)",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/evo-3-ultra"
    }
  },
  {
    "id": "wardogs-sks",
    "game": "wardogs",
    "name": "SKS",
    "className": "Marksman Rifle",
    "rankLabel": "#10 A tier",
    "roleLabel": "Budget marksman · Recon kit",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Underbarrel",
        "item": "SKS Bipod"
      },
      {
        "slot": "Muzzle",
        "item": "Hexagon 762 Suppressor"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Recon: Binoculars ($180).",
      "Loadout cost: About $3,700 (rifle, sidearm, armour, frag, binoculars; attachments extra).",
      "Attachment unlocks: SKS Bipod (Recon Lv 7), Hexagon 762 Suppressor (Recon Lv 15)."
    ],
    "why": [
      "Our pick for the first Recon gun; the suppressor and bipod are the only attachments you need.",
      "Cheap, accurate and easy to unlock at Recon level 5; patch 0.3.3 put DMR damage back to Season 1 values and cut the recoil of a deployed SKS Bipod",
      "Stays useful long after you can afford the BMR-308",
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Recon: Binoculars ($180).",
      "Watch out: no optic slot, so you shoot with iron sights; slow fire rate."
    ],
    "howTo": "DontLag lists it for budget marksman with the Recon kit. Loadout cost: About $3,700 (rifle, sidearm, armour, frag, binoculars; attachments extra). Attachment unlocks: SKS Bipod (Recon Lv 7), Hexagon 762 Suppressor (Recon Lv 15). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Recon: Binoculars ($180)",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/sks"
    }
  },
  {
    "id": "wardogs-m500",
    "game": "wardogs",
    "name": "M500",
    "className": "Shotgun",
    "rankLabel": "#11 A tier",
    "roleLabel": "Close range, buildings · Support kit",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Underbarrel",
        "item": "AFG Angled Foregrip"
      },
      {
        "slot": "Muzzle",
        "item": "Improved Cylinder Choke"
      }
    ],
    "copyExtras": [
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Support: Wrench ($180) and Small Hammer ($100).",
      "Loadout cost: About $2,500 (shotgun, sidearm, armour, frag, class tools; attachments extra).",
      "Attachment unlocks: AFG Angled Foregrip (Medic Lv 11), Improved Cylinder Choke (Support Lv 13)."
    ],
    "why": [
      "Pair it with a plan to swap to a rifle: win the room, then pick a rifle when the fight opens up.",
      "Very high damage per shot in rooms and trenches",
      "Slugs now scale with armour tier",
      "Full kit: Armour — Level 1 Helmet and Level 1 Armor ($600); Throwables — M67 Frag Grenade ($200); Sidearm — Judge ($250); Class kit — Support: Wrench ($180) and Small Hammer ($100).",
      "Watch out: slow pump action punishes misses; poor outside close range."
    ],
    "howTo": "DontLag lists it for close range, buildings with the Support kit. Loadout cost: About $2,500 (shotgun, sidearm, armour, frag, class tools; attachments extra). Attachment unlocks: AFG Angled Foregrip (Medic Lv 11), Improved Cylinder Choke (Support Lv 13). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Role kit",
    "pair": "Support: Wrench ($180) and Small Hammer ($100)",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/m500"
    }
  },
  {
    "id": "wardogs-ggx-18",
    "game": "wardogs",
    "name": "GGX 18",
    "className": "Pistol",
    "rankLabel": "#12 A tier",
    "roleLabel": "Sidearm, close range",
    "tier": "A",
    "tierLabel": "DontLag A tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Mini Reflex Sight"
      },
      {
        "slot": "Muzzle",
        "item": "Ballista Brake"
      }
    ],
    "copyExtras": [
      "Loadout cost: $1,000 for the pistol; add it to any primary.",
      "Attachment unlocks: Mini Reflex Sight (Default), Ballista Brake (Medic Lv 12)."
    ],
    "why": [
      "A strong late secondary for finishing wounded players, but it takes a long time to reach.",
      "Highest fire rate of all weapons at 1,150 rpm",
      "Strong in point-blank fights as a switch weapon",
      "Watch out: needs WARDOG level 85; does low damage per shot, so it drains the magazine fast."
    ],
    "howTo": "DontLag lists it for sidearm, close range. Loadout cost: $1,000 for the pistol; add it to any primary. Attachment unlocks: Mini Reflex Sight (Default), Ballista Brake (Medic Lv 12). DontLag marks the sheet up to date for Season 3.",
    "pairLabel": "Sidearm",
    "pair": "Add it to any primary.",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/ggx-18"
    }
  }
];

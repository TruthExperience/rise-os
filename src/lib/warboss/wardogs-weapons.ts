import type { Weapon } from "./types";

// DontLag WARDOGS loadouts, Season 3, updated Dec 10, 2026: 16 builds for the
// 4 META (S) and 12 A-tier weapons.
// The other 22 weapons (14 B, 5 C, 3 D tier) say "No build for this weapon in
// this mode yet." on DontLag. They are filled here from other named sources:
// WARDOGS Tracker (14 sheets), WARDOGS Tools (AMR 50), WARDOGS Hub
// (Bushmaster M17S), MetaBot (Mosin Nagant), WardogsXP (PP-19 Bizon) and
// DontLag's own weapon page for MP43. MAAWS, MGL-40, MP43, Judge and
// 9K333 Verba have no published attachment build on any reviewed site, so
// their sheets show 0 attachments and say so. No WARDOGS source publishes
// share codes; Copy build adds the extra source notes where listed.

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
  },
  {
    "id": "wardogs-ak74",
    "game": "wardogs",
    "name": "AK74",
    "className": "Assault Rifle",
    "rankLabel": "#1 B tier",
    "roleLabel": "Community build · WARDOGS Tracker",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "Kobra Reflex"
      },
      {
        "slot": "Muzzle",
        "item": "Ballista Brake"
      },
      {
        "slot": "Magazine",
        "item": "AK74 30 RND Magazine"
      },
      {
        "slot": "Underbarrel",
        "item": "Angled Tactical Foregrip"
      }
    ],
    "copyExtras": [
      "Source loadout: \"Standard AK Assault loadout\" on WARDOGS Tracker (made 30 Oct 2026)."
    ],
    "why": [
      "DontLag lists AK74 in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this build in the \"Standard AK Assault loadout\" loadout (made 30 Oct 2026): Optic: Kobra Reflex, Muzzle: Ballista Brake, Magazine: AK74 30 RND Magazine, Underbarrel: Angled Tactical Foregrip.",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Play it at 20-40 m with controlled bursts and keep a close-range backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmvuhrnew0hg91p7dl53iyhhz"
    }
  },
  {
    "id": "wardogs-a-91",
    "game": "wardogs",
    "name": "A-91",
    "className": "Assault Rifle",
    "rankLabel": "#2 B tier",
    "roleLabel": "Community build · WARDOGS Tracker",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "STANAG 20 RND Magazine"
      },
      {
        "slot": "Ammo",
        "item": "5.56mm Standard (FMJ)"
      }
    ],
    "copyExtras": [
      "Source loadout: \"Combat Medic #1\" on WARDOGS Tracker (made 27 Sept 2026)."
    ],
    "why": [
      "DontLag lists A-91 in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this build in the \"Combat Medic #1\" loadout (made 27 Sept 2026): Magazine: STANAG 20 RND Magazine, Ammo: 5.56mm Standard (FMJ).",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Play it at 20-40 m with controlled bursts and keep a close-range backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmujquz7q0004101qxvtrevks"
    }
  },
  {
    "id": "wardogs-kh-2002",
    "game": "wardogs",
    "name": "KH-2002",
    "className": "Assault Rifle",
    "rankLabel": "#4 B tier",
    "roleLabel": "Community build · WARDOGS Tracker",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "STANAG 20 RND Magazine"
      },
      {
        "slot": "Ammo",
        "item": "5.56mm Armor Piercing (AP)"
      }
    ],
    "copyExtras": [
      "Source loadout: \"MY STARTER LOADOUT\" on WARDOGS Tracker (made 7 Oct 2026)."
    ],
    "why": [
      "DontLag lists KH-2002 in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this build in the \"MY STARTER LOADOUT\" loadout (made 7 Oct 2026): Magazine: STANAG 20 RND Magazine, Ammo: 5.56mm Armor Piercing (AP).",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Play it at 20-40 m with controlled bursts and keep a close-range backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmuyk59f6000312kw0hm3pe6b"
    }
  },
  {
    "id": "wardogs-amp-9",
    "game": "wardogs",
    "name": "AMP-9",
    "className": "SMG",
    "rankLabel": "#5 B tier",
    "roleLabel": "Community build · WARDOGS Tracker",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "CQ-2x Prism Combat Scope"
      },
      {
        "slot": "Muzzle",
        "item": "AMP-9 9x19 Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "AMP-9 30 RND Magazine"
      },
      {
        "slot": "Underbarrel",
        "item": "Rubberized Ergonomic Foregrip"
      },
      {
        "slot": "Ammo",
        "item": "9mm Flesh Damage (HP)"
      }
    ],
    "copyExtras": [
      "Source loadout: \"MP9\" on WARDOGS Tracker (made 31 Oct 2026)."
    ],
    "why": [
      "DontLag lists AMP-9 in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this build in the \"MP9\" loadout (made 31 Oct 2026): Optic: CQ-2x Prism Combat Scope, Muzzle: AMP-9 9x19 Suppressor, Magazine: AMP-9 30 RND Magazine, Underbarrel: Rubberized Ergonomic Foregrip, Ammo: 9mm Flesh Damage (HP).",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Play tight corners and buildings inside 25 m. Pair it with a long-range rifle.",
    "pairLabel": "Pair with",
    "pair": "A long-range rifle or LMG.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmvw7r6gm0n3v6m099irxdkj5"
    }
  },
  {
    "id": "wardogs-pp-19-vityaz",
    "game": "wardogs",
    "name": "PP-19 Vityaz",
    "className": "SMG",
    "rankLabel": "#6 B tier",
    "roleLabel": "Community build · WARDOGS Tracker",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "OKP 7 Reflex"
      },
      {
        "slot": "Muzzle",
        "item": "SG Multi-Caliber Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "PP-19 50 RND Vityaz Drum Magazine"
      },
      {
        "slot": "Ammo",
        "item": "9mm Standard (FMJ)"
      }
    ],
    "copyExtras": [
      "Source loadout: \"Wheel of Fortune\" on WARDOGS Tracker (made 14 Oct 2026)."
    ],
    "why": [
      "DontLag lists PP-19 Vityaz in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this build in the \"Wheel of Fortune\" loadout (made 14 Oct 2026): Optic: OKP 7 Reflex, Muzzle: SG Multi-Caliber Suppressor, Magazine: PP-19 50 RND Vityaz Drum Magazine, Ammo: 9mm Standard (FMJ).",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Play tight corners and buildings inside 25 m. Pair it with a long-range rifle.",
    "pairLabel": "Pair with",
    "pair": "A long-range rifle or LMG.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmv88eg47004gpd25sglvkdyh"
    }
  },
  {
    "id": "wardogs-sv98",
    "game": "wardogs",
    "name": "SV98",
    "className": "Sniper Rifle",
    "rankLabel": "#8 B tier",
    "roleLabel": "Community build · WARDOGS Tracker",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "3x-6x LPVO Short Dot"
      },
      {
        "slot": "Muzzle",
        "item": "Hexagon 762 Suppressor"
      },
      {
        "slot": "Magazine",
        "item": "SV98 10 RND Magazine"
      },
      {
        "slot": "Ammo",
        "item": "7.62x54mm Flesh Damage (HP)"
      }
    ],
    "copyExtras": [
      "Source loadout: \"Recon/Medic\" on WARDOGS Tracker (made 9 Oct 2026)."
    ],
    "why": [
      "DontLag lists SV98 in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this build in the \"Recon/Medic\" loadout (made 9 Oct 2026): Optic: 3x-6x LPVO Short Dot, Muzzle: Hexagon 762 Suppressor, Magazine: SV98 10 RND Magazine, Ammo: 7.62x54mm Flesh Damage (HP).",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition with a backup for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmv0j86xw000j119mqwrxhklh"
    }
  },
  {
    "id": "wardogs-mk22",
    "game": "wardogs",
    "name": "MK22",
    "className": "Sniper Rifle",
    "rankLabel": "#9 B tier",
    "roleLabel": "Community build · WARDOGS Tracker",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "6x Precision Rifle Scope"
      },
      {
        "slot": "Muzzle",
        "item": "Constrictor Brake"
      },
      {
        "slot": "Magazine",
        "item": "MK22 5 RND Magazine"
      },
      {
        "slot": "Ammo",
        "item": ".308 Win Standard (FMJ)"
      }
    ],
    "copyExtras": [
      "Source loadout: \"Poop Edition\" on WARDOGS Tracker (made 7 Dec 2026)."
    ],
    "why": [
      "DontLag lists MK22 in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this build in the \"Poop Edition\" loadout (made 7 Dec 2026): Optic: 6x Precision Rifle Scope, Muzzle: Constrictor Brake, Magazine: MK22 5 RND Magazine, Ammo: .308 Win Standard (FMJ).",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition with a backup for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmxcke3mqb1exqwnhoqa8difr"
    }
  },
  {
    "id": "wardogs-compound-bow",
    "game": "wardogs",
    "name": "Compound Bow",
    "className": "Special",
    "rankLabel": "#13 B tier",
    "roleLabel": "Community build · WARDOGS Tracker",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Ammo",
        "item": "Broadhead Arrow"
      }
    ],
    "copyExtras": [
      "Source loadout: \"max load\" on WARDOGS Tracker (made 28 Sept 2026)."
    ],
    "why": [
      "DontLag lists Compound Bow in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this build in the \"max load\" loadout (made 28 Sept 2026): Ammo: Broadhead Arrow.",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Use the Compound Bow at close to mid range and keep a sidearm for emergencies.",
    "pairLabel": "Pair with",
    "pair": "A primary or sidearm that covers your main range.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmulsj4jq0006ff5znucvuu5c"
    }
  },
  {
    "id": "wardogs-scout-rifle-td",
    "game": "wardogs",
    "name": "Scout Rifle TD",
    "className": "Sniper Rifle",
    "rankLabel": "#20 D tier",
    "roleLabel": "Community build · WARDOGS Tracker",
    "tier": "D",
    "tierLabel": "DontLag D tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "3x Tactical Prism Scope"
      },
      {
        "slot": "Muzzle",
        "item": "STRELIX Suppressor"
      },
      {
        "slot": "Ammo",
        "item": "5.56mm Standard (FMJ) (T)"
      }
    ],
    "copyExtras": [
      "Source loadout: \"Wheel of Fortune\" on WARDOGS Tracker (made 9 Oct 2026)."
    ],
    "why": [
      "DontLag lists Scout Rifle TD in its D tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this build in the \"Wheel of Fortune\" loadout (made 9 Oct 2026): Optic: 3x Tactical Prism Scope, Muzzle: STRELIX Suppressor, Ammo: 5.56mm Standard (FMJ) (T).",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition with a backup for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmv1mc3dw000xgaiuwqo95qlk"
    }
  },
  {
    "id": "wardogs-deagle",
    "game": "wardogs",
    "name": "Deagle",
    "className": "Pistol",
    "rankLabel": "#14 B tier",
    "roleLabel": "Sidearm build · WARDOGS Tracker",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Ammo",
        "item": "50AE Standard (FMJ)"
      }
    ],
    "copyExtras": [
      "Sidearm build from \"Poop Edition\" on WARDOGS Tracker (made 7 Dec 2026)."
    ],
    "why": [
      "DontLag lists Deagle in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this Deagle build as the sidearm in the \"Poop Edition\" loadout (made 7 Dec 2026): Ammo: 50AE Standard (FMJ).",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Use it as a sidearm inside 15 m or when your primary runs dry.",
    "pairLabel": "Pair with",
    "pair": "A primary rifle that covers mid to long range.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmxcke3mqb1exqwnhoqa8difr"
    }
  },
  {
    "id": "wardogs-rpg-7",
    "game": "wardogs",
    "name": "RPG-7",
    "className": "Launcher",
    "rankLabel": "#1 C tier",
    "roleLabel": "Sidearm build · WARDOGS Tracker",
    "tier": "C",
    "tierLabel": "DontLag C tier",
    "stats": [],
    "build": [
      {
        "slot": "Ammo",
        "item": "93mm"
      }
    ],
    "copyExtras": [
      "Sidearm build from \"max load\" on WARDOGS Tracker (made 28 Sept 2026)."
    ],
    "why": [
      "DontLag lists RPG-7 in its C tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this RPG-7 build as the sidearm in the \"max load\" loadout (made 28 Sept 2026): Ammo: 93mm.",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Use it on vehicles and grouped targets; keep a rifle for infantry fights.",
    "pairLabel": "Pair with",
    "pair": "A rifle that covers your main range.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmulsj4jq0006ff5znucvuu5c"
    }
  },
  {
    "id": "wardogs-ggx-17",
    "game": "wardogs",
    "name": "GGX 17",
    "className": "Pistol",
    "rankLabel": "#2 D tier",
    "roleLabel": "Sidearm build · WARDOGS Tracker",
    "tier": "D",
    "tierLabel": "DontLag D tier",
    "stats": [],
    "build": [
      {
        "slot": "Muzzle",
        "item": "Dual Port Brake"
      },
      {
        "slot": "Magazine",
        "item": "Glock 17 Extended Magazine"
      },
      {
        "slot": "Ammo",
        "item": "9mm Armor Piercing (AP)"
      }
    ],
    "copyExtras": [
      "Sidearm build from \"MY STARTER LOADOUT\" on WARDOGS Tracker (made 7 Oct 2026)."
    ],
    "why": [
      "DontLag lists GGX 17 in its D tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this GGX 17 build as the sidearm in the \"MY STARTER LOADOUT\" loadout (made 7 Oct 2026): Muzzle: Dual Port Brake, Magazine: Glock 17 Extended Magazine, Ammo: 9mm Armor Piercing (AP).",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Use it as a sidearm inside 15 m or when your primary runs dry.",
    "pairLabel": "Pair with",
    "pair": "A primary rifle that covers mid to long range.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmuyk59f6000312kw0hm3pe6b"
    }
  },
  {
    "id": "wardogs-m1911",
    "game": "wardogs",
    "name": "M1911",
    "className": "Pistol",
    "rankLabel": "#3 D tier",
    "roleLabel": "Sidearm build · WARDOGS Tracker",
    "tier": "D",
    "tierLabel": "DontLag D tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "M1911 7 RND Magazine"
      },
      {
        "slot": "Ammo",
        "item": ".45 ACP Standard (FMJ)"
      }
    ],
    "copyExtras": [
      "Sidearm build from \"Sniper\" on WARDOGS Tracker (made 4 Oct 2026)."
    ],
    "why": [
      "DontLag lists M1911 in its D tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker lists this M1911 build as the sidearm in the \"Sniper\" loadout (made 4 Oct 2026): Magazine: M1911 7 RND Magazine, Ammo: .45 ACP Standard (FMJ).",
      "WARDOGS Tracker publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Use it as a sidearm inside 15 m or when your primary runs dry.",
    "pairLabel": "Pair with",
    "pair": "A primary rifle that covers mid to long range.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmuu4byr0000iyr4fv5s5alb4"
    }
  },
  {
    "id": "wardogs-pp-19-bizon",
    "game": "wardogs",
    "name": "PP-19 Bizon",
    "className": "SMG",
    "rankLabel": "#7 B tier",
    "roleLabel": "Official pick · WardogsXP",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "PP-19 Bizon 53 RND Magazine"
      }
    ],
    "copyExtras": [
      "Kit cost: $10,340 (WardogsXP).",
      "WardogsXP official pick published Oct 13, 2026; updated Dec 25, 2026."
    ],
    "why": [
      "DontLag lists PP-19 Bizon in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WardogsXP's official \"MH-6 pilot\" pick (published Oct 13, 2026; updated Dec 25, 2026) runs the PP-19 Bizon with its 53 RND Magazine; the kit costs $10,340.",
      "The source lists one attachment for the rifle. WardogsXP publishes no share code, so apply it by hand."
    ],
    "howTo": "Play tight corners and buildings inside 25 m. Pair it with a long-range rifle.",
    "pairLabel": "Pair with",
    "pair": "A long-range rifle or LMG.",
    "source": {
      "name": "WardogsXP",
      "url": "https://wardogsxp.gg/en/loadouts/j9g6auvl-mh-6-pilot"
    }
  },
  {
    "id": "wardogs-amr-50",
    "game": "wardogs",
    "name": "AMR 50",
    "className": "Sniper Rifle",
    "rankLabel": "#10 B tier",
    "roleLabel": "Community kit · WARDOGS Tools",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "AMR 50 10 RND Magazine"
      },
      {
        "slot": "Optic",
        "item": "Frontier 2.5x-10x Precision Scope"
      },
      {
        "slot": "Muzzle",
        "item": "GOL Multi-Caliber Suppressor"
      },
      {
        "slot": "Underbarrel",
        "item": "Pro Tilt Bipod"
      }
    ],
    "copyExtras": [
      "Kit cost: $100,880 (WARDOGS Tools).",
      "Community loadout \"100k kit\" by Parpaing on WARDOGS Tools (2 net votes)."
    ],
    "why": [
      "DontLag lists AMR 50 in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tools community loadout \"100k kit\" (2 net votes, kit $100,880) fits these 4 attachments on the AMR 50.",
      "WARDOGS Tools publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition with a backup for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WARDOGS Tools",
      "url": "https://wardogs.tools/loadouts/j4n9t4v28e"
    }
  },
  {
    "id": "wardogs-bushmaster-m17s",
    "game": "wardogs",
    "name": "Bushmaster M17S",
    "className": "Assault Rifle",
    "rankLabel": "#3 B tier",
    "roleLabel": "Community build · WARDOGS Hub",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [
      {
        "slot": "Magazine",
        "item": "STANAG 20 RND Magazine"
      }
    ],
    "copyExtras": [
      "Published loadout cost: $830 (WARDOGS Hub).",
      "Community build \"Basic Kit by Lynxx\" on WARDOGS Hub."
    ],
    "why": [
      "DontLag lists Bushmaster M17S in its B tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Hub community build \"Basic Kit by Lynxx\" fits a STANAG 20 RND Magazine on the Bushmaster M17S ($830 kit).",
      "WARDOGS Tracker and WARDOGS Hub also note the vendor card says \"Unable to equip attachments\", so this sheet lists only the fitted magazine."
    ],
    "howTo": "Play it at 20-40 m with controlled bursts and keep a close-range backup.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "WARDOGS Hub",
      "url": "https://wardogshub.gg/loadouts/hub/9df2e62050/"
    }
  },
  {
    "id": "wardogs-mosin-nagant",
    "game": "wardogs",
    "name": "Mosin Nagant",
    "className": "Sniper Rifle",
    "rankLabel": "#2 C tier",
    "roleLabel": "Top build · MetaBot",
    "tier": "C",
    "tierLabel": "DontLag C tier",
    "stats": [],
    "build": [
      {
        "slot": "Optic",
        "item": "PU 91/30 Scope"
      },
      {
        "slot": "Muzzle",
        "item": "Hexagon 762 Suppressor"
      }
    ],
    "copyExtras": [
      "Source: MetaBot top-rated Mosin Nagant build.",
      "MetaBot lists Recon Lv 15 as the unlock needed."
    ],
    "why": [
      "DontLag lists Mosin Nagant in its C tier but says \"No build for this weapon in this mode yet.\"",
      "MetaBot's top-rated Mosin Nagant build uses the PU 91/30 Scope (Optic) and Hexagon 762 Suppressor (Muzzle).",
      "MetaBot publishes no share code, so apply the slots by hand."
    ],
    "howTo": "Hold long sightlines, fire, then reposition with a backup for close fights.",
    "pairLabel": "Pair with",
    "pair": "A close-range SMG or shotgun.",
    "source": {
      "name": "MetaBot",
      "url": "https://metabot.gg/en/wardogs/weapons/mosin-nagant"
    }
  },
  {
    "id": "wardogs-maaws",
    "game": "wardogs",
    "name": "MAAWS",
    "className": "Launcher",
    "rankLabel": "#11 B tier",
    "roleLabel": "No published build",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "DontLag lists MAAWS in its B tier but says \"No build for this weapon in this mode yet.\"",
      "No reviewed source publishes an attachment build for the MAAWS. WARDOGS Tracker and WARDOGS Hub list compatible parts and ammo only, and WARDOGS Tools lists compatible slots only.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build."
    ],
    "howTo": "No published attachment build is available for the MAAWS yet. Use it as a launcher in its role and recheck the source after the next patch.",
    "pairLabel": "Pair with",
    "pair": "A rifle that covers your main range.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/weapons/maaws"
    }
  },
  {
    "id": "wardogs-mgl-40",
    "game": "wardogs",
    "name": "MGL-40",
    "className": "Launcher",
    "rankLabel": "#12 B tier",
    "roleLabel": "No published build",
    "tier": "B",
    "tierLabel": "DontLag B tier",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "DontLag lists MGL-40 in its B tier but says \"No build for this weapon in this mode yet.\"",
      "No reviewed source publishes an attachment build for the MGL-40. WARDOGS Tracker and WARDOGS Hub list compatible parts and ammo only, and WARDOGS Tools lists compatible slots only.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build."
    ],
    "howTo": "No published attachment build is available for the MGL-40 yet. Use it as a launcher in its role and recheck the source after the next patch.",
    "pairLabel": "Pair with",
    "pair": "A rifle that covers your main range.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/weapons/mgl-40"
    }
  },
  {
    "id": "wardogs-mp43",
    "game": "wardogs",
    "name": "MP43",
    "className": "Shotgun",
    "rankLabel": "#3 C tier",
    "roleLabel": "No published build",
    "tier": "C",
    "tierLabel": "DontLag C tier",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "DontLag lists MP43 in its C tier but says \"No build for this weapon in this mode yet.\"",
      "No reviewed source publishes an attachment build for the MP43. WARDOGS Tracker and WARDOGS Hub list no slots for it, and WARDOGS Tools lists a stock build only.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build."
    ],
    "howTo": "No published attachment build is available for the MP43 yet. Use it as a shotgun in its role and recheck the source after the next patch.",
    "pairLabel": "Pair with",
    "pair": "A mid-range rifle or SMG.",
    "source": {
      "name": "DontLag",
      "url": "https://dontlag.com/games/wardogs/loadouts/mp43"
    }
  },
  {
    "id": "wardogs-judge",
    "game": "wardogs",
    "name": "Judge",
    "className": "Pistol",
    "rankLabel": "#4 C tier",
    "roleLabel": "No published build",
    "tier": "C",
    "tierLabel": "DontLag C tier",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "DontLag lists Judge in its C tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker's \"Wheel of Fortune\" loadout carries the Judge as its sidearm with no attachments fitted; no reviewed source publishes a Judge attachment build.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build."
    ],
    "howTo": "No published attachment build is available for the Judge yet. Use it as a pistol in its role and recheck the source after the next patch.",
    "pairLabel": "Pair with",
    "pair": "A primary rifle that covers mid to long range.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmv1mc3dw000xgaiuwqo95qlk"
    }
  },
  {
    "id": "wardogs-9k333-verba",
    "game": "wardogs",
    "name": "9K333 Verba",
    "className": "Launcher",
    "rankLabel": "#5 C tier",
    "roleLabel": "No published build",
    "tier": "C",
    "tierLabel": "DontLag C tier",
    "stats": [],
    "build": [],
    "copyExtras": [
      "No attachments fitted. This sheet is a roster entry, not a build."
    ],
    "why": [
      "DontLag lists 9K333 Verba in its C tier but says \"No build for this weapon in this mode yet.\"",
      "WARDOGS Tracker's \"123\" loadout uses the 9K333 Verba with no attachments fitted; no reviewed source publishes a 9K333 Verba attachment build.",
      "This sheet is a roster entry with 0 attachments, so Warboss does not invent a build."
    ],
    "howTo": "No published attachment build is available for the 9K333 Verba yet. Use it as a launcher in its role and recheck the source after the next patch.",
    "pairLabel": "Pair with",
    "pair": "A rifle that covers your main range.",
    "source": {
      "name": "WARDOGS Tracker",
      "url": "https://wardogstracker.gg/loadouts/cmxxso5ik14g9140zt409rder"
    }
  }
];

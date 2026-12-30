import type { CampaignCollectible, CampaignGame } from "./types";

const FOLLOWING_ORDERS_COLLECTIBLES: CampaignCollectible[] = [
  {
    name: "Note 1",
    type: "Note",
    location: "First house. Kitchen, in the first cabinet on the left.",
  },
  {
    name: "Note 2",
    type: "Note",
    location: "First house. Room to the right. Shoot the lock on the lockbox.",
  },
  {
    name: "Note 3",
    type: "Note",
    location: "Third house. Second bedroom, in a cabinet.",
  },
  {
    name: "Note 4",
    type: "Note",
    location:
      "Third house. Open the cellar door, make the woman leave the hole, then drop in. On a shelf inside.",
    note: "If you let the woman hide, you miss this note.",
  },
];

const ESCAPE_COLLECTIBLES: CampaignCollectible[] = [
  {
    name: "Note 63",
    type: "Note",
    location: "Very beginning of the mission. In the first door on the left.",
  },
  {
    name: "Note 64",
    type: "Note",
    location:
      "Guard station you must pass. It appears soon after you kill the first guard. You cannot miss it.",
  },
];

const STRANDED_COLLECTIBLES: CampaignCollectible[] = [
  {
    name: "Note 5",
    type: "Note",
    location:
      "Container next to the tower in front of you at the start.",
    note: "The same container opens with code 0024 and holds supplies.",
  },
  {
    name: "Note 6",
    type: "Note",
    location: "Climb the tower to the platform with two supplies.",
  },
  {
    name: "Note 7",
    type: "Note",
    location: "Climb up from Note 6 to the next platform.",
  },
  {
    name: "Yellow Supply Crate 1",
    type: "Yellow Supply Crate",
    location: "Climb up from Note 6 to the next platform. It sits beside Note 7.",
  },
  {
    name: "Note 8",
    type: "Note",
    location: "House with the blue roof. Inside on a table.",
  },
  {
    name: "Note 9",
    type: "Note",
    location: "Building next to the blue-roof house.",
  },
  {
    name: "Note 10",
    type: "Note",
    location: "Little garage west of Notes 8 and 9. On the ground on the left side.",
  },
  {
    name: "Note 11",
    type: "Note",
    location:
      "Climb down the ladder opposite Note 10. In front of the gate that holds Crate 2.",
  },
  {
    name: "Note 12",
    type: "Note",
    location:
      "Crawl through the hole to the right of the gate. Follow the arrows to the cell. It is before you drop down to Crate 2.",
  },
  {
    name: "Yellow Supply Crate 2",
    type: "Yellow Supply Crate",
    location:
      "Behind the gate at the bottom of the ladder opposite Note 10. Note 12 is on the crawl path before the drop to it.",
  },
  {
    name: "Note 13",
    type: "Note",
    location:
      "Southwest of Notes 11 and 12. Guarded command post. Inside the building with the red and white sign.",
  },
  {
    name: "Yellow Supply Crate 3",
    type: "Yellow Supply Crate",
    location:
      "Southwest of Notes 11 and 12. Guarded command post. Inside the building with the red and white sign, beside Note 13.",
  },
  {
    name: "Note 14",
    type: "Note",
    location: "West of Crate 3. Bunker. Above the keypad.",
  },
  {
    name: "Note 15",
    type: "Note",
    location:
      "Inside the bunker west of Crate 3. Open the keypad with code 0008 and drop down.",
  },
  {
    name: "Yellow Supply Crate 4",
    type: "Yellow Supply Crate",
    location: "Inside the bunker west of Crate 3. Drop down after using the keypad.",
    code: "0008",
  },
  {
    name: "Note 16",
    type: "Note",
    location: "South end of the map. Guarded command post. Inside the main building.",
  },
  {
    name: "Yellow Supply Crate 5",
    type: "Yellow Supply Crate",
    location:
      "South end of the map. Guarded command post. Inside the main building, beside Note 16.",
  },
  {
    name: "Note 17",
    type: "Note",
    location:
      "About 200 meters above Crate 5. Big statue and structure next to it. Climb the structure to the top.",
  },
  {
    name: "Note 18",
    type: "Note",
    location: "Under a bridge northeast of Note 17.",
  },
  {
    name: "Yellow Supply Crate 6",
    type: "Yellow Supply Crate",
    location: "Above Note 18. Guarded command post. Inside the grey building.",
  },
  {
    name: "Note 19",
    type: "Note",
    location: "Southeast of the command post with Crate 6. Inside on a table.",
  },
  {
    name: "Note 20",
    type: "Note",
    location:
      "South of Note 19. Little school. Enter from the front, first door on the left, on the desk.",
  },
  {
    name: "Note 21",
    type: "Note",
    location:
      "Leave the school and turn left. Outside the village, on the outside of the container.",
  },
  {
    name: "Yellow Supply Crate 7",
    type: "Yellow Supply Crate",
    location:
      "Leave the school and turn left. Leave the village and walk to the container right outside it. Use code 0078 on the container.",
    code: "0078",
  },
  {
    name: "Yellow Supply Crate 8",
    type: "Yellow Supply Crate",
    location:
      "Leave the container, turn left, and cross the bridge. Turn right to the big water tank and climb up.",
  },
  {
    name: "Yellow Supply Crate 9",
    type: "Yellow Supply Crate",
    location:
      "On the train that passes the water tank. Jump on it when it comes by again.",
  },
  {
    name: "Yellow Supply Crate 10",
    type: "Yellow Supply Crate",
    location:
      "At the entrance of the bunker. The bunker is one of the three main objectives.",
  },
  {
    name: "Note 22",
    type: "Note",
    location:
      "Climb down the ladder near Crate 10. Inside the pump control room, the first door your teammate opens. Straight forward on a table.",
  },
  {
    name: "Note 23",
    type: "Note",
    location:
      "Further down the bunker, at the submarine. After you turn on the power, go through the metal door. Pull the yellow cart to the right side and climb on it.",
  },
  {
    name: "Note 24",
    type: "Note",
    location:
      "After Note 23, move forward to the submarine, turn left, and go to the end. Through the door, on a table.",
  },
  {
    name: "Note 25",
    type: "Note",
    location:
      "After Note 24, drop into the flooded room and go through the left door (needs three explosives on your first visit). Follow the path, swim, go up the stairs, then through the door. On the table to your left.",
  },
  {
    name: "Note 26",
    type: "Note",
    location: "Northeast of the bunker. One of two train wagons.",
  },
  {
    name: "Note 27",
    type: "Note",
    location: "Northeast of the bunker. The other train wagon.",
  },
  {
    name: "Yellow Supply Crate 11",
    type: "Yellow Supply Crate",
    location:
      "Directly north of Notes 26 and 27. Guarded outpost. Inside the building behind the tower.",
  },
  {
    name: "Yellow Supply Crate 12",
    type: "Yellow Supply Crate",
    location:
      "From Crate 11, follow the street north to another guarded outpost. Inside the building next to the tower.",
  },
  {
    name: "Yellow Supply Crate 13",
    type: "Yellow Supply Crate",
    location:
      "Below the Jamming Station on the northeast part of the map. Inside the middle building with the Korean sign.",
  },
  {
    name: "Note 28",
    type: "Note",
    location:
      "Right before the stairs to the Jamming Station. Do not turn right up the stairs. Pick up the note in front of you.",
  },
  {
    name: "Note 29",
    type: "Note",
    location:
      "Inside the Jamming Station. Bottom floor of the blue building on your right at the entrance.",
  },
  {
    name: "Note 30",
    type: "Note",
    location:
      "On some barrels on the helipad on the left side of the Jamming Station.",
  },
  {
    name: "Note 31",
    type: "Note",
    location: "Main building of the Jamming Station. Right at the entrance.",
  },
  {
    name: "Note 32",
    type: "Note",
    location:
      "From Note 31, go through the door and upstairs in front of you. Turn left and go to the end.",
  },
  {
    name: "Note 33",
    type: "Note",
    location:
      "Same building. Go back downstairs and turn right. On a table.",
  },
  {
    name: "Yellow Supply Crate 14",
    type: "Yellow Supply Crate",
    location: "Through the door near Note 33. Climb the first ladder to the tower.",
  },
  {
    name: "Yellow Supply Crate 15",
    type: "Yellow Supply Crate",
    location:
      "Guarded outpost on the northeast part of the map, on the west side of the Jamming Station. Inside the right building.",
  },
  {
    name: "Note 34",
    type: "Note",
    location:
      "Guarded outpost on the northeast part of the map, on the west side of the Jamming Station. Inside the right building, near Crate 15.",
  },
  {
    name: "Note 35",
    type: "Note",
    location: "Southeast of the previous outpost. On the outside of the container.",
  },
  {
    name: "Yellow Supply Crate 16",
    type: "Yellow Supply Crate",
    location: "Southeast of the previous outpost. Use code 8609 on the container.",
    code: "8609",
  },
  {
    name: "Note 36",
    type: "Note",
    location:
      "From Note 35, leave the container, move forward, and turn left. Another container holds the note.",
  },
  {
    name: "Note 37",
    type: "Note",
    location: "West of Note 36. Search the body below the statue.",
  },
  {
    name: "Note 38",
    type: "Note",
    location:
      "Southwest of Note 37. Enter the house next to the large black smoke column. In the bedroom.",
  },
  {
    name: "Note 39",
    type: "Note",
    location:
      "From Note 38, leave the house and move forward to the yellow house with the destroyed roof. Enter through the roof. Drop down; the note is directly below.",
  },
  {
    name: "Yellow Supply Crate 17",
    type: "Yellow Supply Crate",
    location:
      "In the yellow house with the destroyed roof, in the next room after Note 39.",
  },
  {
    name: "Note 40",
    type: "Note",
    location: "On a container just north of Base Camp.",
  },
  {
    name: "Yellow Supply Crate 18",
    type: "Yellow Supply Crate",
    location: "On a container just north of Base Camp. Use code 0600 on the keypad.",
    code: "0600",
  },
  {
    name: "Note 41",
    type: "Note",
    location:
      "From Note 40, go to the main road west, then head north. Broken-down house on the right. Inside.",
  },
  {
    name: "Note 42",
    type: "Note",
    location:
      "From Note 41, go outside and head straight forward. Swim through the sea past the submarine. A statue is on your left; the note is in the small building ahead.",
  },
  {
    name: "Note 43",
    type: "Note",
    location:
      "Northwest of Note 42, at a crossing on the main road. On the outside of the container.",
  },
  {
    name: "Note 44",
    type: "Note",
    location:
      "Northwest of Note 42, at a crossing on the main road. On the outside of the container, beside Note 43.",
  },
  {
    name: "Yellow Supply Crate 19",
    type: "Yellow Supply Crate",
    location:
      "At the crossing on the main road northwest of Note 42. Use code 1234 on the container.",
    code: "1234",
  },
  {
    name: "Note 45",
    type: "Note",
    location:
      "From Crate 19, leave the container and turn left. On top of the sign. Climb the pipes on the right side of the sign.",
  },
  {
    name: "Yellow Supply Crate 20",
    type: "Yellow Supply Crate",
    location:
      "From Note 45, follow the street through the sign to a guarded outpost. Turn left. The container is blocked by wooden crates; destroy them with a grenade.",
  },
  {
    name: "Note 46",
    type: "Note",
    location:
      "Go back to Notes 43 and 44. Head north on the main street to a bunker on your right. The note is next to the keypad.",
  },
  {
    name: "Note 47",
    type: "Note",
    location:
      "Same bunker north of Notes 43 and 44. Use code 0330 on the keypad and drop down.",
    code: "0330",
  },
  {
    name: "Note 48",
    type: "Note",
    location:
      "Northern part of the lake. Little island with a container next to a watchtower. On the outside of the container.",
  },
  {
    name: "Yellow Supply Crate 21",
    type: "Yellow Supply Crate",
    location:
      "Little island with a container next to a watchtower in the northern part of the lake. Use code 6789 on the keypad.",
    code: "6789",
  },
  {
    name: "Note 49",
    type: "Note",
    location:
      "Guarded outpost south of Crate 21. In the green building near the scaffolding.",
  },
  {
    name: "Note 50",
    type: "Note",
    location:
      "On the elevator of the scaffolding at the guarded outpost south of Crate 21.",
  },
  {
    name: "Yellow Supply Crate 22",
    type: "Yellow Supply Crate",
    location:
      "Guarded outpost south of Crate 21. Climb the scaffolding stairs, jump to the broken elevator, climb up, jump back to the scaffolding, and climb to the crate.",
  },
  {
    name: "Note 51",
    type: "Note",
    location:
      "North of Notes 49 and 50. Single house. Next to the bathroom on a table.",
  },
  {
    name: "Note 52",
    type: "Note",
    location:
      "From Note 51, turn right. On a table in the corridor of the same house.",
  },
  {
    name: "Yellow Supply Crate 23",
    type: "Yellow Supply Crate",
    location:
      "Fast travel to the outpost on the northeast side of the map. The crate is on the back of a moving truck. If the truck does not spawn, fast travel away and back.",
  },
  {
    name: "Yellow Supply Crate 24",
    type: "Yellow Supply Crate",
    location:
      "Last guarded outpost, in the northern part of the map, in the middle. Inside the building opposite the watchtower.",
  },
  {
    name: "Note 53",
    type: "Note",
    location: "Northeast of the SAM site. Two buildings. In the smaller building.",
  },
  {
    name: "Note 54",
    type: "Note",
    location:
      "In the bigger building northeast of the SAM site. Full of tripmines. In the small room.",
  },
  {
    name: "Yellow Supply Crate 25",
    type: "Yellow Supply Crate",
    location:
      "In the bigger room of the bigger building northeast of the SAM site. Beware of tripmines.",
  },
  {
    name: "Note 55",
    type: "Note",
    location:
      "At the SAM site. In the first house on the left when you enter.",
  },
  {
    name: "Note 56",
    type: "Note",
    location:
      "At the SAM site. On a concrete block at the end, near the big statue.",
  },
  {
    name: "Yellow Supply Crate 26",
    type: "Yellow Supply Crate",
    location: "At the SAM site. Right next to the big statue.",
  },
  {
    name: "Note 57",
    type: "Note",
    location:
      "At the SAM site. Above Crate 26, right next to the big statue.",
  },
  {
    name: "Note 58",
    type: "Note",
    location:
      "Base Camp upgrade station. Unlock by fully upgrading and repairing your equipment (195 Supplies total).",
  },
  {
    name: "Note 59",
    type: "Note",
    location:
      "Base Camp upgrade station. Unlock by fully upgrading and repairing your equipment (195 Supplies total).",
  },
  {
    name: "Note 60",
    type: "Note",
    location:
      "Base Camp upgrade station. Unlock by fully upgrading and repairing your equipment (195 Supplies total).",
  },
  {
    name: "Note 61",
    type: "Note",
    location:
      "Base Camp upgrade station. Unlock by fully upgrading and repairing your equipment (195 Supplies total).",
  },
  {
    name: "Note 62",
    type: "Note",
    location:
      "Base Camp upgrade station. Unlock by fully upgrading and repairing your equipment (195 Supplies total).",
  },
  // STRANDED_COLLECTIBLES_END
];

export const CAMPAIGN_MW4: CampaignGame = {
  id: "mw4",
  title: "Call of Duty: Modern Warfare 4",
  shortName: "Modern Warfare 4",
  accent: "#7FD1FF",
  subtitle: "16 missions · 90 collectibles",
  length: "About 8 hours for the story; 15+ hours to 100% (PowerPyx roadmap).",
  overview:
    "Modern Warfare 4 has 16 campaign missions. The story moves between a North Korean invasion of Hajin, Captain Price and Valeria's hunt for Makarov and The Archer, and a joint ROK and US Marine counterattack. Mission 10, Stranded, is an open map that holds most of the collectibles. Mission 3 and Mission 13 hold the rest.",
  difficulty: [
    "Recruit, Regular, Hardened and Veteran: the base difficulty levels. Some trophies need Hardened, Veteran or higher.",
    "Realism: unlocks after you beat the campaign on any difficulty. It plays like Veteran with no HUD and friendly fire on. Beating every mission on Realism earns Was it worth it?",
    "YOLO: unlocks after you beat the campaign on Realism. You have one life for all 16 missions. A death resets the run to the start.",
  ],
  collectibleSummary:
    "There are 90 collectibles: 64 Notes and 26 Yellow Supply Crates. Mission 3 Following Orders has Notes 1-4. Mission 10 Stranded has Notes 5-62 and all 26 crates. Mission 13 Escape has Notes 63-64. You need 50 Notes for Noteworthy, all four Following Orders notes for No Stone Unturned, and all 26 crates for Time to Crate. Bonus contraband in Following Orders and Gaz's dog tags in Escape are tracked by other trophies, not by the 90 total.",
  collectibleTotals: [
    { label: "Notes", count: 64 },
    { label: "Yellow Supply Crates", count: 26 },
  ],
  sources: [
    {
      name: "IGN",
      url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Walkthrough",
      note: "Full walkthrough for all 16 missions, mission order, descriptions and difficulty options.",
    },
    {
      name: "PowerPyx collectibles",
      url: "https://www.powerpyx.com/call-of-duty-modern-warfare-4-2026-collectibles-guide/",
      note: "Locations for all 64 Notes and 26 Yellow Supply Crates, with keypad codes.",
    },
    {
      name: "PowerPyx roadmap",
      url: "https://www.powerpyx.com/call-of-duty-modern-warfare-4-2026-trophy-guide-roadmap/",
      note: "Length, difficulty, Realism and YOLO rules, and trophy tips.",
    },
  ],
  missions: [
    {
      id: "mw4-01-mayhem",
      number: 1,
      name: "Mayhem",
      kind: "mission",
      summary:
        "A joint ROK and US Marine patrol moves through Hajin City as an attack breaks out.",
      steps: [
        {
          heading: "Help Dunn",
          body: "Follow Pvt. Dunn through the convenience store. Head to the counter and pay the clerk.",
        },
        {
          heading: "Follow squad",
          body: "Take your weapon outside. Follow your squad through the streets as missiles hit the city. Enter the Netshin Wolves store to reach shelter.",
        },
        {
          heading: "Cross the stadium",
          body: "Follow Lt. West across the baseball field to meet Charlie Platoon. Enemies drop in by parachute. Use the dropped crates as cover and watch your armor plates.",
        },
        {
          heading: "Regroup at the restaurant",
          body: "Push through the stands with West. Go inside a building with him and take ammo and armor plates from the supply cache.",
        },
        {
          heading: "Avoid the patrols",
          body: "Go prone or crouch when an enemy patrol passes. If a patrol sees you, the mission ends.",
        },
        {
          heading: "Find the vehicle origin",
          body: "Leave by the back door and follow the street. Go prone when a convoy passes, then hide between cars in the parking garage. Stay inside the mission area.",
        },
        {
          heading: "Defend the fuel truck",
          body: "Follow the tunnel and clear the enemies in the garage. Defend your squad as they push the fuel truck downhill. Take the RPG on the left and blow up the truck.",
        },
      ],
      tips: [
        "Skeet Shooting trophy: kill 10 paratroopers before they land in one go. Lower your FOV to 60 and set your primary weapon to single fire (PowerPyx).",
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Mayhem_Walkthrough",
      },
    },
    {
      id: "mw4-02-out-in-the-cold",
      number: 2,
      name: "Out in the Cold",
      kind: "mission",
      summary:
        "Price returns as a lone agent in New York. He follows Milena at a night club and then hunts Makarov.",
      steps: [
        {
          heading: "Follow Milena",
          body: "Follow Milena through the Nox night club and up the stairs on the left. Lose her and the mission ends. Use the objective button to show her marker.",
        },
        {
          heading: "Pass the VIP area",
          body: "Deal with the drunk at the stairs and open the rope gate. Counter the bouncer and take his earpiece. Follow Milena through the crowd and take down the guard who can spot you.",
        },
        {
          heading: "Reach Makarov",
          body: "Fight the two guards at the bar and call the elevator. Take out the guards inside and take a handgun.",
        },
        {
          heading: "Fight through the club",
          body: "Clear the security team after the elevator. Do not shoot civilians. Pick up a VEL 46 SMG from an enemy. Push through the flower screen room and the forest screen room.",
        },
        {
          heading: "Enter the kitchen",
          body: "Go through the back hallway after the forest room. Do not shoot the civilian near the vending machine. Clear the kitchen and exit through the door on the left.",
        },
        {
          heading: "Chase Makarov",
          body: "Fight through the alley and watch the catwalk above. Climb the ladders and tackle Makarov before he boards the helicopter. Follow the rooftop chase and time your jumps, ducks and slides.",
        },
        {
          heading: "Defeat Makarov",
          body: "Climb the crane and hit Makarov. Slide down the ramp and follow him to the street. Block his knife attacks and strike when he is open.",
        },
      ],
      tips: [
        "Safety's On trophy: reach the kitchen on Hardened or harder with 4 bottles. Do not fire your gun. Use the bottles and takedowns on all 5 enemies (PowerPyx).",
        "Can't touch this trophy: set the difficulty to Veteran or higher before the alley fight. Finish the fight without getting hit. Reload the checkpoint if you take a hit (PowerPyx).",
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Out_in_the_Cold_Walkthrough",
      },
    },
    {
      id: "mw4-03-following-orders",
      number: 3,
      name: "Following Orders",
      kind: "mission",
      summary:
        "You play as a North Korean soldier. Your squad searches a village for a defector. The mission holds Notes 1-4.",
      steps: [
        {
          heading: "Search the first house",
          body: "Search the first house for items to question the resident. Check the bathroom cabinet, the bedroom cabinet and the kitchen cabinet. Open the locked box for the Medicine.",
        },
        {
          heading: "Question the resident",
          body: "Use the items you found to question the hostage. Follow your squad outside when he talks.",
        },
        {
          heading: "Catch the defector",
          body: "Enter the house with blue trim on the left. Go through the two doors on the left. Block the defector's knife attack and subdue him.",
        },
        {
          heading: "Clear the third house",
          body: "Enter the third house with Ko. Find the key in the cabinet, then open the trap door in the kitchen. Make the woman leave the hole to get Note 4, then drop in.",
        },
        {
          heading: "Regroup with Ko and Ri",
          body: "Return outside. Ri orders you to hang the defector or refuse. Either choice ends with Ri burning the village.",
        },
      ],
      tips: [
        "No Harm Done trophy: in the first house, do not hurt the civilians. Tell the wife 'Please join your husband' and 'I will not ask again'. Then answer 'Ask about South Korean medicine' and 'Give up the defector. Now.' (PowerPyx).",
        "No Stone Unturned trophy: collect all 7 items in this mission: the 3 contraband items (MP3 player in the bathroom cabinet, Western novel in the bedroom cabinet, Medicine in the locked box) and Notes 1-4 (PowerPyx).",
        "To get Note 4, make the woman leave the trap door. Tell her the defector is caught, or grab her twice (PowerPyx).",
      ],
      collectibles: FOLLOWING_ORDERS_COLLECTIBLES,
      collectibleNote:
        "4 Notes in this mission. The 3 contraband items are not part of the 90 collectibles.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Following_Orders_Walkthrough",
      },
    },
    {
      id: "mw4-04-hired-gun",
      number: 4,
      name: "Hired Gun",
      kind: "mission",
      summary:
        "Price and Valeria smuggle a package through a train yard and a shipyard while Shadow Company hunts them.",
      steps: [
        {
          heading: "Leave the train",
          body: "Use the civilians as shields to get off the train. Fight Shadow Company in the train yard and try not to shoot civilians. Use vehicles as cover.",
        },
        {
          heading: "Cross the train yard",
          body: "Take grenades and weapons from the truck on the right at the tracks. Cross the moving trains and use them as cover. Restock from the next supply truck.",
        },
        {
          heading: "Get through the shipyard",
          body: "Pass through the warehouse to the next train section. Use frags on the grouped enemies. Take armor plates and the Rezi 12 shotgun from the next supply truck.",
        },
        {
          heading: "Use the high ground",
          body: "Climb the shipping containers and take out enemies and attack dogs from above. If a dog grabs you, knife it and follow the prompt. Resupply at the far side and drop into the next train area.",
        },
        {
          heading: "Reach the maintenance building",
          body: "Move left and clear the enemies on the catwalk. Graves arrives in a helicopter and fires an RPG. Stay in cover and push to the maintenance building. Clear the enemies inside, including the ones who use smoke.",
        },
        {
          heading: "Destroy the helicopter",
          body: "Meet Valeria's men on the far side of the maintenance building. Swap the shotgun for the grenade launcher. Climb the stairs to the rotating train platform. Use cover, lead your shots, and let Valeria restock your grenades. A few hits bring the helicopter down.",
        },
        {
          heading: "Kill Graves",
          body: "Graves climbs out in Juggernaut armor. Fight him from cover until he falls. When the prompt appears, shoot him at once. If you wait, he takes your gun and kills you.",
        },
      ],
      tips: [
        "Bullet Train trophy: kill 50 enemies while you stand on a train car. Stay on the cars as you move through the mission (PowerPyx).",
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Hired_Gun_Walkthrough",
      },
    },
    {
      id: "mw4-05-losing-ground",
      number: 5,
      name: "Losing Ground",
      kind: "mission",
      summary:
        "The squad from Mayhem fights through Hajin City as the North Korean invasion grows.",
      steps: [
        {
          heading: "Reach the cafe",
          body: "Move through the streets of Hajin with Pvt. Park. Look for enemies by their red goggles. Fight to the cafe on the left and resupply inside. Take the HAN 86 with an underbarrel grenade launcher.",
        },
        {
          heading: "Hold the cafe",
          body: "Hold the cafe until every enemy wave is dead. Do not leave the cafe or the mission ends. Do not shoot civilians. Cover the friendly squad as they enter the cafe.",
        },
        {
          heading: "Reach the bridge",
          body: "Exit the cafe on the left and clear the enemies on the high ground. Climb the stairs and cross the bridge after the friendly mortars hit.",
        },
        {
          heading: "Use the mortar",
          body: "Get in the truck and use the mortar launcher. Hit the enemies on the hill, the right street and the rooftop. Then destroy the BMP in the middle of the street.",
        },
        {
          heading: "Hold the bridge",
          body: "A helicopter destroys the mortar truck. Jump off and move onto the burning bridge. Sprint into the bus on the left as it falls. Cross the collapsing bridge, avoid falling cars and debris, and join your squad at the end.",
        },
      ],
      tips: [
        "Raining Thunder trophy: kill 15 enemies with 3 mortar rounds in a row. Aim at enemy groups with 5 kills per round (PowerPyx).",
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Losing_Ground_Walkthrough",
      },
    },
    {
      id: "mw4-06-traffic",
      number: 6,
      name: "Traffic",
      kind: "mission",
      summary:
        "Price and Valeria fight a car chase through Paris to keep the package safe.",
      steps: [
        {
          heading: "Protect the cargo van",
          body: "Stick your head out of the window and shoot enemies in cars as Gordo drives the cargo van. Pull back in for cover, reloads and armor plates. Do not shoot civilians. Watch for enemies on motorcycles.",
        },
        {
          heading: "Fight in the tunnel",
          body: "When the chase ends in the tunnel, fight on foot. Avoid the oncoming traffic. Help Valeria clear the enemy armored truck, then take the driver's seat.",
        },
        {
          heading: "Drive the van",
          body: "Drive out of the tunnel through Paris. Valeria handles enemy fire. Bikers attack in the park area. Keep driving through the mall and the alley.",
        },
        {
          heading: "Follow Valeria",
          body: "After the van crashes, follow Valeria on foot. Two vans arrive with enemies, some with riot shields. Stun the shield enemies with a flashbang or shoot their feet. Resupply at the vans.",
        },
        {
          heading: "Hold the courtyard",
          body: "Follow Valeria into the courtyard and use cars as cover when two vans arrive. Ask Valeria for flashbangs when you run out. Survive the two armored trucks with turrets until the yellow van rams them.",
        },
        {
          heading: "Escape the cartel",
          body: "Get in the van and use C4 on the enemy cars. Do not catch civilian cars in the blast, and do not explode it too close. Destroy the two armored trucks to finish the mission.",
        },
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Traffic_Walkthrough",
      },
    },
    {
      id: "mw4-07-gone-dark",
      number: 7,
      name: "Gone Dark",
      kind: "mission",
      summary:
        "Price and Valeria chase The Archer in Mumbai. Gaz and Ghost raid a high-rise at the same time.",
      steps: [
        {
          heading: "Follow Valeria",
          body: "Follow Valeria through the streets and apartments of Mumbai. Ignore the armored enemies where you can. Jump between buildings and time your sprints. Do not slow down while the helicopter follows you.",
        },
        {
          heading: "Use the EMP",
          body: "Inside the building, stay prone to avoid the helicopter fire. Crawl to the weapon, slide it to Valeria, and let her activate the EMP.",
        },
        {
          heading: "Switch to Gaz",
          body: "Play as Gaz with Ghost in the helicopter. Use night vision goggles and clear the enemies on the roof as the helicopter circles. After it lands, go to the edge and rappel down. Use the suppressed weapon on the way.",
        },
        {
          heading: "Clear the apartments",
          body: "Follow Ghost into the building on the left. Clear the enemies and follow him through the kitchen and bar. Go down the stairwell with Ghost. Split left to search for Price. Clear the apartments and regroup with Ghost.",
        },
        {
          heading: "Clear the bottom floor",
          body: "Go down the stairs and clear the hallway. In the piano room, kill the four cartel members. Shoot the enemy through the door, then turn right and clear the rest.",
        },
        {
          heading: "Stop Ghost",
          body: "Play as Price after the cutscene. Go through the plastic-wrapped corridor. When Ghost ambushes you, parry his blows and tackle him out of the window. Block and parry in the knife fight, then takedown. Pull the pin on Ghost's flashbang and tackle Gaz. Block during the 2-on-1 until the cutscene.",
        },
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Gone_Dark_Walkthrough",
      },
    },
    {
      id: "mw4-08-assassins",
      number: 8,
      name: "Assassins",
      kind: "mission",
      summary:
        "One day before the invasion, you play as Supreme Leader Ri. You sneak out of the palace with Ko and Shin.",
      steps: [
        {
          heading: "Stay with your guards",
          body: "Follow your bodyguard Shin through the building. When enemies close in, go prone and slide under the planters. Wait for Ko.",
        },
        {
          heading: "Cross the display room",
          body: "Follow Ko and Shin through the double doors. You have no weapon, so crouch low and stay close. Follow Ko's stop and go orders. Climb out of the open window at the end.",
        },
        {
          heading: "Follow Ko",
          body: "Climb along the windowsill outside and avoid the red lasers. Enter the building through the window on the far side. Follow Ko and Shin to the security room and take cover while your guards clear it.",
        },
        {
          heading: "Take the radio and follow Shin",
          body: "Take the earpiece from the desk. Ko gives you a knife. Follow Shin, stab the guard on the left when he prompts you, and let him clear the right side. Shin dies here.",
        },
        {
          heading: "Get past the library",
          body: "Stay crouched in the library. Follow Ko's directions to the back right stairwell. The door code is 5523. Take a gun and fight your way out if you want.",
        },
        {
          heading: "Get through the kitchen",
          body: "Follow the hallway to the kitchen. Take the glass bottles and throwing knives. Clear the two guards, then the next three. Use bottles to distract them. The next door code is 7632.",
        },
        {
          heading: "Cross the gardens",
          body: "Go left through the gate. Sneak through the maze garden to the statue and avoid the red lasers and flashlights. Stay low. Swim through the pond to the gazebo. Takedown the sniper, or stay hidden if you want the Pacifist trophy. The bunker door code is 9103. Slide down the ladder and go to the safe room to end the mission.",
        },
      ],
      tips: [
        "Revenge trophy: play on Hardened or harder and kill every enemy after Shin dies. At the bunker code 9103, do not touch the ladder. Turn around, go prone and kill the last wave of four enemies (PowerPyx).",
        "Pacifist trophy: kill only one enemy. This is the guard you knife when Shin dies. Use the codes 5523, 7632 and 9103, stay hidden in the garden, and go to the bunker (PowerPyx).",
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Assassins_Walkthrough",
      },
    },
    {
      id: "mw4-09-survivors",
      number: 9,
      name: "Survivors",
      kind: "mission",
      summary:
        "Sierra-1 survives a crash in enemy territory and carries Pvt. Cho to safety.",
      steps: [
        {
          heading: "Follow Kal",
          body: "After the crash, follow your squad down the ravine.",
        },
        {
          heading: "Avoid the patrols",
          body: "Go prone and stay still when enemies approach. When they leave, follow Kal toward the red lights.",
        },
        {
          heading: "Carry Cho",
          body: "When Pvt. Cho goes down, wait for the helicopter spotlight to pass, then pick him up. Follow the squad and talk to Cho as you carry him.",
        },
        {
          heading: "Reach the building",
          body: "Continue up the path to the destroyed building on the hill. Take the stairs down and drop Cho off to safety.",
        },
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Survivors_Walkthrough",
      },
    },
    {
      id: "mw4-10-stranded",
      number: 10,
      name: "Stranded",
      kind: "mission",
      summary:
        "An open-map mission behind enemy lines. You destroy a SAM site, get explosives from a bunker and shut down a Jamming Station. It holds 84 of the game's 90 collectibles.",
      steps: [
        {
          heading: "Leave Base Camp",
          body: "Take the parachute and Sang 9mm handgun from the table. Talk to Sgt. Jae, climb the stairs and open the hatch. Meet Kal at the edge of the building. You can fast travel to an objective, or pick 'I'll find my own path...' to walk alone.",
        },
        {
          heading: "Destroy the SAM site",
          body: "If you fast travel, cross the river and clear the guards on the docks. Move through the snow and avoid the vehicle patrol. Clear the enemies and defend the site with proximity mines, C4 and bomb drones. Destroy the BMP with thermite. Regroup with Kal and Dunn and detonate the explosives. Three supply drops land after this.",
        },
        {
          heading: "Enter the bunker",
          body: "At the bunker, clear the outpost and open the hatch. Follow Kal, then dive and fix the power wire and the generator. Press the red button to open the locked doors. Clear the three enemies and follow Kal to the supply depot.",
        },
        {
          heading: "Get the explosives",
          body: "Dive into the water and open the crates marked with a yellow triangle. Enemies spawn as you explore. Take the crates on both sides of the room. Clear the rest of the enemies and leave by the north door. Grab the note Traitors on the desk and breach the door with Kal.",
        },
        {
          heading: "Reach the Jamming Station",
          body: "Climb the hill on the right with the wooden planks. Pick up the heartbeat sensor and note from the dead soldier. Cross the collapsing bridge and use boulders to avoid the helicopter spotlight. Sneak across the plateau, avoid the main road, and enter the station.",
        },
        {
          heading: "Take the tower",
          body: "Clear the station building and climb the ladder to the tower. Take the bomb drone tablet from the operator and pick up bomb drones from the green chests. Fly two bomb drones into the helicopter. Open the jamming panel at the top and parachute off when the tower falls.",
        },
        {
          heading: "Return to Base Camp",
          body: "Talk to Kal and say goodbye to Cho. When you are ready, talk to Kal again to leave for the FOB. The game keeps a separate save for Stranded so you can come back for missed items.",
        },
      ],
      tips: [
        "Select 'I'll find my own path...' when you leave Base Camp so you can explore alone (PowerPyx).",
        "Notes 58-62 and the Scavenger trophy need full Base Camp upgrades. You need 195 Supplies in total. Open the yellow crates and loot bags and supply drops (PowerPyx).",
        "Time to Crate trophy: open all 26 Yellow Supply Crates in Stranded. Noteworthy trophy: read any 50 of the 64 Notes in the game (PowerPyx).",
        "Equip the Vulkan Sniper near Crate 26 at the SAM site for the Scavenger trophy (PowerPyx).",
        "Incoming! trophy: destroy all 8 reinforcement trucks and the tank at the SAM site before they unload. Bomb drones and mines on the bridge help (PowerPyx).",
      ],
      collectibles: STRANDED_COLLECTIBLES,
      collectibleNote:
        "84 collectibles in this mission: Notes 5-62 and Yellow Supply Crates 1-26. Notes 58-62 come from full Base Camp upgrades.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Stranded_Walkthrough",
      },
    },
    {
      id: "mw4-11-defection",
      number: 11,
      name: "Defection",
      kind: "mission",
      summary:
        "Sierra-1 attacks a North Korean airbase. The squad plants charges on the missiles and holds the airfield for extraction.",
      steps: [
        {
          heading: "Take the truck weapons",
          body: "Play as Park in the truck. Take the HAN 86 assault rifle, throwing knives and handgun. Check behind you for the Astaroth .57 sniper rifle with a thermal scope.",
        },
        {
          heading: "Clear the first rooms",
          body: "Follow Park into the next room and take out two unaware enemies together. Kal kills the lights. Clear the next room with a pair of enemies.",
        },
        {
          heading: "Plant the charges",
          body: "Plant explosives on the first missile vehicle. At the second, plant the charges first, then kill the two enemies on the right. Clear the squad that enters, then turn left and plant the third charge.",
        },
        {
          heading: "Regroup and prepare",
          body: "Go through the doors the enemy squad used and open the double doors for a cutscene. Back as Park, resupply from the cache on the right: ammo, Molotovs, Bomb Drones and Semtex.",
        },
        {
          heading: "Defend the squad",
          body: "Use cover and armor plates. Use Bomb Drones on enemy groups from afar. Hold until the next objective.",
        },
        {
          heading: "Swap between Jae and Dunn",
          body: "As Jae, kill the enemies attacking Dunn and West, then destroy the two trucks with the grenade launcher. As Dunn, fire an RPG ahead, kill the mortar team behind the truck on the left, and destroy the trucks at the gate. Swap back to Jae and Dunn to destroy three BMPs and the helicopter. Switch often so the helicopter changes target.",
        },
        {
          heading: "Reach the extraction",
          body: "Fight across the airfield to the friendly helicopter. Clear the enemies near the exfil point. As Park, hold the prompt to trigger the detonator as the helicopter leaves.",
        },
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Defection_Walkthrough",
      },
    },
    {
      id: "mw4-12-counter-attack",
      number: 12,
      name: "Counter Attack",
      kind: "mission",
      summary:
        "Allied forces launch a counterattack to retake Hajin City. You play as Park and call in artillery and missile strikes.",
      steps: [
        {
          heading: "Cross the beach",
          body: "Use the trucks as cover and move only when Jae tells you. Reach Dunn in the foxhole when West pops smoke. Take the scope from the fallen corporal and equip it with D-pad Up. Target the three buildings: middle, left and the high-rise on the right. Call strikes on the BMP in front and the squad on its right.",
        },
        {
          heading: "Capture the restaurant",
          body: "Move up behind the friendly tank. Clear the infantry and enter the restaurant with Jae. Clear the rooms; some enemies have armor. Regroup with Dunn and go upstairs. Breach the bedroom wall to kill the enemies in the next apartment. Open the rooftop door and clear the two enemies. Jump down onto the scaffolding and return to the street.",
        },
        {
          heading: "Secure the construction site",
          body: "Follow Jae and resupply from the backpacks behind the friendly armored truck. Use the scope to mark enemy positions for artillery. Target the machine gun nests on the left and right, then clear the remaining enemies. Take the FiNN LMG from the left rear of the armored truck.",
        },
        {
          heading: "Reach a scouting position",
          body: "Follow Pvt. Morgan, breach the apartment door, and go up with Jae. Clear the SMG enemies, help Jae lift the debris, and crawl up to see the hotel. Call artillery on the enemy anti-tank unit on a high floor.",
        },
        {
          heading: "Secure the road and lobby",
          body: "Support your allies as infantry and a tank arrive. Move forward behind the friendly armor to the hotel. Wait for the truck to drive through the wall, then clear the lobby and the stairs. Regroup at the elevator.",
        },
        {
          heading: "Clear the upper floors",
          body: "Take the elevator and head right through the double doors. Clear the outside position and the apartment upstairs. Go left to rescue Dunn's squad and clear the second apartment, including the bedroom and bathroom. Breach the conference room with Jae and avoid the civilian hostages. Go up to the roof and kill the comms officer and the other threats.",
        },
        {
          heading: "Defend City Hall",
          body: "Take the KG-7 Vulcan from the roof edge. Use the scope on the parking structure roof to the right. Mark the RPG team in the left building. Use the missile launcher on the three tanks. Kill the sniper and the mortar team on the buildings to the left and right, then use the launcher on the last tank.",
        },
      ],
      tips: [
        "Long Shot trophy: in the rooftop section, snipe all 4 enemies in the two mortar teams. The teams appear one at a time with two enemies each. Reload the checkpoint if a team member escapes (PowerPyx).",
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Counter_Attack_Walkthrough",
      },
    },
    {
      id: "mw4-13-escape",
      number: 13,
      name: "Escape",
      kind: "mission",
      summary:
        "Price wakes in The Archer's prison. He sneaks past the guards, frees Ghost and fights to the garage.",
      steps: [
        {
          heading: "Kill the guard",
          body: "As Price, block and melee the guard to take his place.",
        },
        {
          heading: "Leave the cell area",
          body: "Go down the hallway. Take Note 63 from the first door on the left. Continue and crouch; hide in the closet on the right when soldiers pass.",
        },
        {
          heading: "Move through the halls",
          body: "Wait for the patrols to pass. When a guard checks the room on the right, continue through the open back door. Crawl through the opening into the boiler room and wait for two guards to pass. Kill the guard on the left and go through the door.",
        },
        {
          heading: "Find the updated code",
          body: "Hide in the next closet when guards run by. After they leave, go right. Wait for the guard at the help window to leave, then take Note 64 (the updated code 8410) from the room on the left.",
        },
        {
          heading: "Reach the interrogation room",
          body: "Go right to avoid the enemy group. When the alarm sounds, hide behind the pillar in the dark elevator area. Clear the incinerator room, fight the guard at the next door, and enter the interrogation room.",
        },
        {
          heading: "Fight toward the garage",
          body: "Take the Kastov 762 from the floor. Follow Ghost, clear the enemies on the stairs and in the laundry room, and pass the bathrooms to the barracks. In the room on the right after the barracks, open the safe with code 8410 for Gaz's dog tags. Then go up the stairs and take the Type 73 LMG and Oris 8.6 from the arsenal.",
        },
        {
          heading: "Open the garage doors",
          body: "Clear the garage; watch for two dogs and use the explosive barrels. Go upstairs to the control room (red light). Fight the armored enemies. Press the button on the control panel to open the garage doors for Ghost.",
        },
      ],
      tips: [
        "Never Forgotten trophy: after you leave the barracks, enter the room on the right and open the safe with code 8410. The code is on Note 64. The safe holds Gaz's Dog Tags (PowerPyx).",
      ],
      collectibles: ESCAPE_COLLECTIBLES,
      collectibleNote:
        "2 Notes in this mission. The safe with Gaz's Dog Tags is tracked by the Never Forgotten trophy, not by the 90 collectibles.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Escape_Walkthrough",
      },
    },
    {
      id: "mw4-14-entrenched",
      number: 14,
      name: "Entrenched",
      kind: "mission",
      summary:
        "US and ROK marines attack a power plant held by the North Korean regime. The mission ends with a reactor shutdown.",
      steps: [
        {
          heading: "Cross the tracks",
          body: "Rejoin Park, Jae and Dunn. Cross the train tracks, climb the snowy hill, and jump into the trench. Follow Jae to the left.",
        },
        {
          heading: "Clear the trenches",
          body: "Kill the LMG nest on the left. Stay in the trench and clear the enemies and bunkers. When an enemy with a bayonet grabs you, press the button to hold him off. Run across no man's land and slide into the trench on the other side. Clear the enemies in the trench and on the right.",
        },
        {
          heading: "Secure the second trenchline",
          body: "Kill the machine gunner, then the three enemies ahead. Kill the two enemies on the rooftop behind the trench.",
        },
        {
          heading: "Secure the substation",
          body: "Clear the enemies at the substation entrance and the armored enemy on the right. Use the console inside and continue through the building. Meet West outside.",
        },
        {
          heading: "Drive to the reactor",
          body: "Take the armored truck and follow the road. Use the truck's weapons on the enemies and the stopped train. Destroy the tank on the right. Continue to the reactor, clear the infantry and destroy the BMP with thermite from the cache on the right.",
        },
        {
          heading: "Reach the control room",
          body: "Meet your squad at the reactor entrance. Clear the enemies near the pool and go up to the control room. Breach the door and look for the SCRAM button. It is on the left console under a dead soldier, but it does not work.",
        },
        {
          heading: "Open the emergency valve",
          body: "Follow Jae and Dunn downstairs into the water. Do not shoot the scientists. Follow the yellow pipe underwater. Come up for air, dive again, and turn the valve. Swim back, help Jae and Dunn move the cart, climb the pipes, boost Jae twice and run to the helicopter.",
        },
      ],
      tips: [
        "Trench Broom trophy: switch to the shotgun as soon as the mission starts. Kill 15 enemies with it before you secure the target building (PowerPyx).",
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Entrenched_Walkthrough",
      },
    },
    {
      id: "mw4-15-decapitation",
      number: 15,
      name: "Decapitation",
      kind: "mission",
      summary:
        "Sierra-1 raids the North Korean leadership's palace to end the war.",
      steps: [
        {
          heading: "Clear the palace from the helicopter",
          body: "As Park, use the door gun on the ground troops and vehicles. Lead your shots. Find the RPG teams by their smoke trails and kill them. Clear the balcony and the stairs in the back garden. Lead your shots on the enemy helicopter until it goes down.",
        },
        {
          heading: "Land and regroup",
          body: "Join Tiger-1 after their casualty. Follow Ko to the rappel point and drop in.",
        },
        {
          heading: "Push through the palace",
          body: "Follow Ko and Ghost through the grand hallway. Resupply from Kal's backpack if you need ammo. Clear the atrium and the enemies behind you. After the breach, clear the art gallery and the second gallery room.",
        },
        {
          heading: "Use the secret passage",
          body: "Go down the corridor to the gold doors. Ko opens a secret passage behind a portrait. Kal cuts the power. Use night vision and watch for the attack dog and the armored shotgun enemies.",
        },
        {
          heading: "Reach the command area",
          body: "Follow Ko, Kal and Ghost. Ghost leaves to find Price. Crawl through the vent with Ko and clear the prison area. In the main command room, go through the doors at the far end, turn right, and clear the hallway.",
        },
        {
          heading: "Breach the command room",
          body: "Stack behind Ko and breach the door. Clear the dazed enemies. Take off your night vision when it is safe. Stack up again when the secret door opens.",
        },
        {
          heading: "Survive the ambush",
          body: "In slow motion, shoot the three enemies in the blast hole and then the fourth. Watch the final cutscene.",
        },
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Decapitation_Walkthrough",
      },
    },
    {
      id: "mw4-16-greater-good",
      number: 16,
      name: "Greater Good",
      kind: "mission",
      summary:
        "Price and Ghost chase The Archer to the Russian border in the final mission.",
      steps: [
        {
          heading: "Escape the truck",
          body: "When the truck is attacked, press the melee prompt. Grab the guard's gun and block Archer's pistol whip before the truck crashes.",
        },
        {
          heading: "Cut your bindings",
          body: "Ghost takes out the other survivors. Use the debris on your left to cut your bindings. Take the Kastov rifle at your feet.",
        },
        {
          heading: "Chase Archer",
          body: "Follow Archer through the woods. Use the trees for cover and mount your weapon when you need to. Watch for thrown grenades.",
        },
        {
          heading: "Climb down the waterfall",
          body: "Move down the frozen waterfall. Price is bleeding out, so his movement and vision are impaired.",
        },
        {
          heading: "Kill the Archer",
          body: "Follow Archer until you tackle him. Strike him with the metal pipe to finish the fight.",
        },
      ],
      tips: [
        "After the credits, a final cutscene shows Laswell introducing DMZ. You can skip the credits and watch it from the main menu's cinematic option (IGN).",
      ],
      collectibles: [],
      collectibleNote: "No collectibles in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-modern-warfare-4/Greater_Good_Walkthrough",
      },
    },
    // MISSIONS_END
  ],
};

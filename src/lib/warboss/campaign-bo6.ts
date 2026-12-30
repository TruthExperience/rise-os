import type { CampaignGame } from "./types";

export const CAMPAIGN_BO6: CampaignGame = {
  id: "bo6",
  title: "Call of Duty: Black Ops 6",
  shortName: "Black Ops 6",
  accent: "#FF6B8B",
  subtitle: "18 chapters \u00b7 9 safes",
  length: "8-9 hours for the main campaign (IGN)",
  overview:
    "Call of Duty: Black Ops 6 has 18 chapters in the IGN walkthrough: 11 field missions and 7 visits to the Rook safehouse. In the field, you fight the Pantheon across Kuwait, the United States, Iraq and other sites. At the Rook, you talk to the team, buy upgrades and solve the puzzles for the hidden safe. The final two missions, Separation Anxiety and Checkmate, switch back and forth. The campaign takes about 8-9 hours.",
  difficulty: [
    "Veteran is the highest difficulty. It is open from the start. You must beat every campaign mission on Veteran for the Case in Point trophy (PowerPyx roadmap).",
    "Recruit is the easiest difficulty. You can replay any mission on Recruit from Mission Select (PowerPyx roadmap).",
    "The campaign is online-only. It does not launch offline (PowerPyx roadmap).",
    "Mission Select lets you replay any chapter. A safe stays open once you take it. Money from loot and enemies respawns on every replay (PowerPyx safe guide).",
    "Safehouse upgrades and money stay with you when you replay earlier missions (PowerPyx roadmap).",
  ],
  collectibleSummary:
    "There are 9 hidden safes: one in the Rook and one in each field mission from Blood Feud to Under the Radar. Each safe holds $1000. The safe code comes from a nearby radio. Tune the radio to hear a code; the code is random in each save. Finding all 9 completes the Safecracker challenge.",
  collectibleTotals: [{ label: "Safes", count: 9 }],
  sources: [
    {
      name: "IGN - Black Ops 6 Walkthrough",
      url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/Walkthrough",
      note: "Chapter order, objectives, rewards and mission steps for all 18 chapters. Read Dec 30, 2026.",
    },
    {
      name: "PowerPyx - All Safe Locations",
      url: "https://www.powerpyx.com/call-of-duty-black-ops-6-all-safe-locations/",
      note: "Locations of all 9 safes, the radio code rule and the $1000 reward.",
    },
    {
      name: "PowerPyx - Safehouse Puzzles Solutions",
      url: "https://www.powerpyx.com/cod-black-ops-6-all-safehouse-puzzles-solutions/",
      note: "Step-by-step solutions for the 8 Rook puzzles that open the Rook safe.",
    },
    {
      name: "PowerPyx - Trophy Guide & Roadmap",
      url: "https://www.powerpyx.com/call-of-duty-black-ops-6-trophy-guide-roadmap/",
      note: "Difficulty facts, trophy names, chapter list and upgrade costs.",
    },
  ],
  extraSections: [
    {
      heading: "The Rook safe and the 8 safehouse puzzles",
      body: "The Rook safe is in the corner of the upstairs bedroom. It needs a four-digit code from a chain of 8 puzzles in the safehouse. All 8 puzzles are open on your first visit after Bishop Takes Rook. You can solve them during any Rook chapter. Two solutions use random codes: the basement keypad and the radio message.",
      bullets: [
        "1. Boiler Room (basement): Turn the middle valve (Boiler) twice and the left valve (Fuel) once. Press the right button (Pilot) once. It turns green. Turn the middle valve twice more. The basement drains after you solve the piano puzzle.",
        "2. Piano (main room, left): Take the blacklight in front of the piano. Shine it on the wall to find the order of five notes. Shine it on the keys to match each note to a key. Play Mn, Pe, Cn, Ao, Pe. A door opens to the right of the piano.",
        "3. Keypad (hidden basement): Go through the new door, go down to the basement and take the first path on the right. Shine the blacklight on the buttons to see blue fingerprints. Enter a five-digit code. Green means the digit and its place are right. Yellow means the digit is right but its place is wrong. Red means the digit is not in the code. The code changes every five tries.",
        "4. Computer (hidden basement): Enter four words in the order shown on the screen. Match each number to its letter. The words are HOLDING, ROOM, BUNKER and OPEN. Their order can change.",
        "5. Lockpick (hidden basement): Tilt the right stick until a pin enters the lock and hold it. Repeat for all three pins. Pick up the key in the next room.",
        "6. Radio (hidden basement): Use the key on the locked door at the end of the corridor opposite the keypad. Use the left and right stick to match the radio wave. Then listen to the message.",
        "7. Numbers on objects: The radio names four objects in the room. Use the blacklight to see the number on each object. Write the numbers in the order the radio names the objects. That number is the safe code. It is random in each save.",
        "8. Safe code: Go back upstairs to the blue safe in the bedroom corner. Enter the four digits. If three digits are right, spin the last digit until the safe opens. The safe gives $1000, the Case Cracker knife blueprint and the The Puzzles, Mason trophy.",
      ],
    },
  ],
  missions: [
    {
      id: "bo6-01-bishop-takes-rook",
      number: 1,
      name: "Bishop Takes Rook",
      kind: "mission",
      summary:
        "A black ops mission in Kuwait goes wrong. Fight out of the crash site, use the RC-XD and shoot down a Pantheon helicopter.",
      steps: [
        {
          heading: "Follow Marshall and Harrow",
          body: "Leave the SUV and follow Marshall and Harrow up the road to the left. Use the crashed cars for cover and clear the Pantheon soldiers. Approach the black car and open the passenger door on the driver's side.",
        },
        {
          heading: "Reach Rally Point Echo",
          body: "On the ridge, open the equipment wheel and pick the RC-XD. Drive it down the hill into a group of three or more Pantheon soldiers and detonate it. Then run down, take cover behind a vehicle and clear the remaining enemies. Follow Marshall and Harrow up the road into the canyon on the right.",
        },
        {
          heading: "Push through the canyon",
          body: "More Pantheon soldiers fire from the ridge. Kill the enemies on the canyon path first, then use the canyon walls for cover. Jump down the dirt cliff to reach the rally point.",
        },
        {
          heading: "Destroy the Pantheon helicopter",
          body: "A Pantheon helicopter follows the SUV. Take the launcher from Harrow and look through its scope. Line up the helicopter in the square reticle. Fire when the box turns green.",
        },
      ],
      tips: [
        "Kill three or more Pantheon soldiers with one RC-XD for the RC-XD-DANGEROUS challenge.",
        "You can pick up weapons from fallen enemies if you want a different gun.",
      ],
      collectibles: [],
      collectibleNote: "No safe in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/Bishop_Takes_Rook_Walkthrough",
      },
    },
    {
      id: "bo6-02-rook-arrival",
      number: 2,
      name: "The Rook: Arrival",
      kind: "safehouse",
      summary:
        "The team reaches its new safehouse, the Rook. Learn the base, buy your first upgrade and learn the Rook safe puzzle chain.",
      steps: [
        {
          heading: "Talk to Marshall and Woods",
          body: "Listen to Marshall's briefing, then talk to Woods in the garage beside the whiteboard. Pick every dialogue option to make progress toward the Detail Devourer challenge.",
        },
        {
          heading: "Buy your first station",
          body: "Open the Acquisitions Desk at the whiteboard or talk to Woods. Buy one of the three stations for $500: Training Area, Gear Station or Weapons Bench. Each station sells Operator Perks during Rook chapters.",
        },
        {
          heading: "Start the Rook safe puzzle",
          body: "Go to the blue safe in the corner of the upstairs bedroom. It needs a four-digit code from a chain of puzzles. Start in the basement Boiler Room, then use the piano, the keypad, the computer, the locked door and the radio room in the hidden basement. The full puzzle solutions are in the game notes below.",
        },
        {
          heading: "Check the mission board",
          body: "Use the Evidence Board to pick the next mission, Blood Feud. You can also replay earlier missions from the board.",
        },
      ],
      tips: [
        "The Rook safe can be opened during any Rook chapter. All 8 puzzles are open on this first visit.",
      ],
      collectibles: [
        {
          name: "The Rook Safe",
          type: "Safe",
          location:
            "Upstairs bedroom, in the corner. It is a blue safe with a four-digit code.",
          note: "Solve the 8 safehouse puzzles to get the code. The code is different in every save. The safe holds $1000.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/The_Rook:_Arrival_Walkthrough",
      },
    },
    {
      id: "bo6-03-blood-feud",
      number: 3,
      name: "Blood Feud",
      kind: "mission",
      summary:
        "Work with Sev to kill Yannik Dufour, then hit the Guild at a restaurant. You can use stealth or open combat.",
      steps: [
        {
          heading: "Reach the church bell tower",
          body: "From the phone booth, crouch and move right to the open pizzeria door. Avoid the guard by the canal bridge, then take him out from behind. Cross the bridge, enter the church from the right and climb the scaffolding to an open window. Go up the stairs, open the bell tower door with the lockpick and take the sniper rifle.",
        },
        {
          heading: "Shoot Yannik",
          body: "Look at the yacht from the bell tower and aim at Yannik in the white suit. Use Focus to steady the rifle and fire at his head. If you miss, he will run.",
        },
        {
          heading: "Meet Sev at her van",
          body: "Escape the church and return to Sev's van. You can take Yannik's money from the altar on the way. In the van, read Sev's dossier and pick your gear: the GS45 pistol for stealth, or the Kompakt 92 SMG or Marine SP shotgun for open combat.",
        },
        {
          heading: "Reach the restaurant safe room",
          body: "Go to Chateau de la Haute Lune. Use the kitchen on the right or the vent on the left to reach the restaurant safe room. Clear the guards and find the radio to open the Blood Feud safe.",
        },
        {
          heading: "Surrender and chase Essaidi",
          body: "Enter the green-carpet room on the second floor and surrender to the Guild. When Sev makes her move, follow Johan Essaidi down to the marketplace. Use the stalls for cover and shoot his limo when it arrives.",
        },
      ],
      tips: [
        "To earn Covert Agent, reach the Guild meeting without breaking stealth.",
        "Kill Omar Seghir with a throwing knife for the Stick Around challenge.",
        "The snipers' guards go on alert after the shot. Wait in the bell tower until they move, then leave the way you came.",
      ],
      collectibles: [
        {
          name: "Blood Feud Safe",
          type: "Safe",
          location:
            "In the restaurant, on the ground floor on the left side. It is in the storage room past the toilets, in the room where the radio is. For stealth, climb the white truck in the left alley and enter through the vent. For open combat, use the front door and turn left.",
          note: "Tune the radio in the room to get the four-digit code. The code is different in every save. The safe holds $1000.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/Blood_Feud_Walkthrough",
      },
    },
    {
      id: "bo6-04-rook-assemble",
      number: 4,
      name: "The Rook: Assemble",
      kind: "safehouse",
      summary:
        "Meet Sevati Dumas and Felix Neumann at the Rook. Upgrade the base and prepare for the CIA black site mission.",
      steps: [
        {
          heading: "Debrief in the garage",
          body: "After the talk with Marshall on the balcony, go back inside and listen to Felix. Talk to Sev and Felix after the briefing and pick every dialogue option to make progress toward Detail Devourer.",
        },
        {
          heading: "Upgrade the Rook",
          body: "Use the Acquisitions Desk in the garage. You can unlock another station for $500, or buy Operator Perks from a station you already own.",
        },
        {
          heading: "Solve the Rook safe",
          body: "If the blue safe in the upstairs bedroom is still locked, use the puzzle chain that starts in the basement Boiler Room. The full solutions are in the game notes above.",
        },
        {
          heading: "Start Most Wanted",
          body: "Go to the Evidence Board to launch Most Wanted.",
        },
      ],
      collectibles: [],
      collectibleNote:
        "No collectible in this Rook chapter. The Rook safe is listed under The Rook: Arrival.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/The_Rook:_Assemble_Walkthrough",
      },
    },
    {
      id: "bo6-05-most-wanted",
      number: 5,
      name: "Most Wanted",
      kind: "mission",
      summary:
        "Go undercover at a Washington gala, get Senator McKenna's retina scan and break Adler out of a CIA black site.",
      steps: [
        {
          heading: "Enter the gala and meet Sev",
          body: "Walk to the main entrance and talk to the security guard. Sit with Sev at the table in front of the stage. She explains the spy camera and the target: Senator McKenna. Use the spy camera to tag enemies and see them through walls. Choose a route on Sev's Gala Map: Mystery Man, Covert Affair or Highest Bidder. Each route ends with the scan. Once you finish part of one route, the others close for that run. Stay behind gold curtains to avoid restricted areas.",
        },
        {
          heading: "Mystery Man route",
          body: "Sneak into the coat check and find the navy-blue coat with gold buttons. Read the note, find Grisham near the Bus and Garage doors and follow him behind the velvet ropes. Take his pager and go to the West Hall diner to get the scan from McKenna.",
        },
        {
          heading: "Covert Affair route",
          body: "Talk to Miriam at the bar, then go to the Auction Hall and identify the aide. Follow the aide and steal the valet ticket. The Most Wanted safe is behind the bar. Take the ticket to the valet, use the key fob to find the car and open the trunk for the envelope.",
        },
        {
          heading: "Highest Bidder route",
          body: "Talk to Armato by the main stage. Slip behind the gold curtains by the auction to hack the auction computer. Decode the cipher, find the vintage clock at the back of the Auction Hall and solve the keypad to get the diskette. Give it to Armato and meet the senator in the pub.",
        },
        {
          heading: "Sneak across the roof and rescue Adler",
          body: "After you get the scan, go up the stairs to the roof. Use the spy camera to tag the guards, stay low and cross the catwalk. Climb into the elevator shaft behind Marshall and go down the cable to enter the black site. Clear the Pantheon soldiers in the offices. Use stealth where you can and tag enemies with the spy camera. In the main office, clear the upper rooms first, then go down to the lower floor. Take out the guards at the hostage and the last guard in the back corner.",
        },
        {
          heading: "Break into International Affairs and blow the power box",
          body: "Open the door with the keypad, then climb the ladder in the electrical closet. Cross the catwalk and drop through the open ceiling panel. Clear the offices and head to the Systems door. Drive the robot through the vents into Adler's office. Reach the power box at the back and detonate the robot to open the big door.",
        },
        {
          heading: "Escape the black site",
          body: "Free Adler and follow Marshall and Adler out. Use grenades on the elite soldiers and shoot the electric traps. After the elevator, destroy the explosive robots and reach the Gadget Shop. Steal a motorcycle with Marshall in the auction hall and shoot the SUVs until you reach the van.",
        },
      ],
      tips: [
        "Play the mission more than once to try all three routes. Each route gives progress toward the Retina Ready challenge.",
        "Take down five gala guards without being spotted for the Party's Over trophy.",
        "The gold curtains mark restricted areas. Leave the area before guards find you.",
      ],
      collectibles: [
        {
          name: "Most Wanted Safe",
          type: "Safe",
          location:
            "In the gala hall, turn right to the bar. Go into the restricted area behind the bar and through the last gold curtain, the one closest to where you entered the gala. The radio and safe are in a small hidden area. This is the easiest place to open it on the Covert Affair route.",
          note: "Tune the radio next to the safe to get the four-digit code. The code is different in every save. The safe holds $1000.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/Most_Wanted_Walkthrough",
      },
    },
    {
      id: "bo6-06-rook-reunion",
      number: 6,
      name: "The Rook: Reunion",
      kind: "safehouse",
      summary:
        "Adler joins the team at the Rook. Upgrade your gear and get ready for Hunting Season.",
      steps: [
        {
          heading: "Talk to Marshall and Adler",
          body: "After the opening cutscene, talk to Marshall and Adler in the Rook. Pick every dialogue option to make progress toward Detail Devourer.",
        },
        {
          heading: "Buy upgrades",
          body: "Use the Gear Station, Weapons Bench and Training Area to buy Operator Perks. Open all three stations if you have not done so yet, then buy a perk from each.",
        },
        {
          heading: "Open the Rook safe",
          body: "If the blue safe in the upstairs bedroom is still locked, solve the safehouse puzzle chain: basement Boiler Room, piano, keypad, computer, locked door and radio room. The full solutions are in the game notes above.",
        },
        {
          heading: "Start Hunting Season",
          body: "Use the Evidence Board to start Hunting Season.",
        },
      ],
      collectibles: [],
      collectibleNote:
        "No collectible in this Rook chapter. The Rook safe is listed under The Rook: Arrival.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/The_Rook:_Reunion_Walkthrough",
      },
    },
    {
      id: "bo6-07-hunting-season",
      number: 7,
      name: "Hunting Season",
      kind: "mission",
      summary:
        "Drop into the Iraqi desert and destroy three Scud launchers. The mission is open: pick a route and take optional objectives for extra rewards.",
      steps: [
        {
          heading: "Clear the Scud launch site",
          body: "Leave the vehicle, take cover behind the rubble and clear the enemies. Move through the tunnel and clear the area around the first launcher. Destroy the launcher with C4 or the HE-1 Launcher. You can find HE-1 Launchers behind crates on the left of the path.",
        },
        {
          heading: "Use the Layup camp",
          body: "The rest of the mission is open. In the Layup camp, pick a loadout from the tent and take armor and C4. Talk to Gladney to mark the SAS Scouts and SAM Outposts on the Tac Map. Take a vehicle from the camp to travel.",
        },
        {
          heading: "Destroy Scud Launcher 1 (northeast)",
          body: "Drive east through the ravine and take supply drops on the way. Find the SAS Scout in the stone tower near the launcher. Shoot the launcher with the HE-1 from the tower, then fast-travel back to Layup.",
        },
        {
          heading: "Destroy Scud Launcher 2 (northwest)",
          body: "Drive northwest past the supply drops and the Dry Lake. The SAS Scout on the hill can show the launcher and give you a sniping spot. Clear the buildings in the valley and destroy the launcher with the HE-1. You can also destroy the nearby SAM Site.",
        },
        {
          heading: "Destroy Scud Launcher 3 (south)",
          body: "Go to the Satellite Farm in the south. Pick up the unguarded crate on the hill northeast and meet the SAS Scout behind the fence. Snipe a path closer to the launcher, or call in a Stealth Bomber, then destroy it.",
        },
        {
          heading: "Optional: rescue the helicopter crew",
          body: "Go to the burning helicopter in the southeast, clear the enemies and make the emergency call. Defend the site, then call in the Stealth Bomber from the map. Talk to Bannon to finish the objective. This unlocks airstrikes for the rest of the mission.",
        },
        {
          heading: "Optional: SAM sites and encampments",
          body: "Destroy all three SAM sites to get the Chopper Gunner. Clear one enemy encampment to get a Mortar Strike. Listen to four audio recordings in the camps for the Insight Advancement challenge. Complete every point of interest on the Tac Map for Full Clear.",
        },
      ],
      tips: [
        "Do not use C4 on the Scud launchers if you want the Endless Options challenge.",
        "Return to Layup and speak with Gladney after all three launchers are destroyed.",
        "The safe is in the southwest village. The SAM Outpost and Dry Lake are on the way.",
      ],
      collectibles: [
        {
          name: "Hunting Season Safe",
          type: "Safe",
          location:
            "Southwest of the map, in the large central building of the village after the SAM Outpost and Dry Lake. Clear the village first. The radio is in the dark room next to the living room, on the desk to your right.",
          note: "Tune the radio to get the four-digit code. The code is different in every save. The safe holds $1000.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/Hunting_Season_Walkthrough",
      },
    },
    {
      id: "bo6-08-the-cradle",
      number: 8,
      name: "The Cradle",
      kind: "mission",
      summary:
        "A car chase leads to a palace and a bunker in the desert. Find the safe, search the bunker and defend the exfil zone.",
      steps: [
        {
          heading: "Reach the palace",
          body: "Start on the back of a moving vehicle and fire at enemies until you are dropped at the palace. Enter through the right entrance to flank the enemies inside. Watch for the elite enemy with toxic green gas near the fountain in the backyard.",
        },
        {
          heading: "Open the safe (optional)",
          body: "Go to the left side of the first building. Enter and go upstairs to the left. The radio and safe are near each other. Tune the radio to get the code, then open the safe for $1000.",
        },
        {
          heading: "Search the bunker",
          body: "Go inside the bunker at the back of the palace. Clear the two or three enemies, take the grenades and armor plates and move through the tunnels. Open the orange box at the end.",
        },
        {
          heading: "Regroup with the SAS",
          body: "After the dialogue, go upstairs to help the team. Snipe the enemies on the roof, then use the rope to reach the rooftop. Clear the roof and restock.",
        },
        {
          heading: "Clear the exfil zone",
          body: "Defend the ground and the roof from enemy reinforcements. Use airstrikes from Hunting Season if you unlocked them: Stealth Bomber, Mortar Strike or Chopper Gunner. Hold the roof until the Talon One chopper arrives and board it.",
        },
      ],
      tips: [
        "The Cradle unlocks the Onyx Echo weapon blueprint and the Bunker Busters achievement.",
      ],
      collectibles: [
        {
          name: "The Cradle Safe",
          type: "Safe",
          location:
            "In the first building at the palace. Enter through the left door, go upstairs and look on the left, right next to the radio. The safe is on the wall.",
          note: "Tune the radio to get the four-digit code. The code is different in every save. The safe holds $1000.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/The_Cradle_Walkthrough",
      },
    },
    {
      id: "bo6-09-rook-reconciliation",
      number: 9,
      name: "The Rook: Reconciliation",
      kind: "safehouse",
      summary:
        "A short break at the Rook after Iraq. Upgrade your gear, talk to the team and start Emergence.",
      steps: [
        {
          heading: "Debrief with Sev and Felix",
          body: "After the cutscene, talk to Sev in the piano room and Felix in the kitchen. Pick every dialogue option to make progress toward Detail Devourer.",
        },
        {
          heading: "Buy upgrades",
          body: "Visit the Gear Station, Weapons Bench and Training Area. Spend the money from Hunting Season and The Cradle on perks and stations.",
        },
        {
          heading: "Open the Rook safe",
          body: "If you still need the Rook safe, use the blue safe in the upstairs bedroom and solve the puzzle chain from the basement Boiler Room. See the puzzle section above.",
        },
        {
          heading: "Start Emergence",
          body: "Go to the Evidence Board to start Emergence.",
        },
      ],
      collectibles: [],
      collectibleNote:
        "No collectible in this Rook chapter. The Rook safe is listed under The Rook: Arrival.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/The_Rook:_Reconciliation_Walkthrough",
      },
    },
    {
      id: "bo6-10-emergence",
      number: 10,
      name: "Emergence",
      kind: "mission",
      summary:
        "Enter a research institute, collect four Director Keycards and fight the bosses inside. Use the grappling hook to move and stay safe.",
      steps: [
        {
          heading: "Enter the facility",
          body: "Follow Marshall into the elevator shaft and swim up when you land in water. Take the Hatchet from the dolls at the entrance and use it to open the locked door. Go through the hall with the two statues, press the elevator button and survive the zombie horde. Pick up the orange phone to get the Facility Map.",
        },
        {
          heading: "Director Keycard 1: Advanced Combat Research",
          body: "Go to the yellow wing in the southwest and take the stairs on the left. Hack the computer with the words Access and Lift. On the lower level, move right for utility items and turrets, then grab the grappling hook from the desk. Reach the keycard on the high ledge and fight the boss. Use the hook to move and shoot from the ledge.",
        },
        {
          heading: "Director Keycard 2: Administration",
          body: "Use the grappling point across the hall to reach the green Administration wing. Find the four Missing Reports in the large room, then place them in the yellow file holders at the red mannequin's office. Chase the boss with the grappling hook and keep moving to avoid its ranged attacks.",
        },
        {
          heading: "Director Keycard 3: Joint Projects",
          body: "Go to the grey wing, take the keycard from the machine and fight the dark zombie boss. The boss turns into objects such as a chair, a trash can or a side table when it takes damage. Shoot the shaking objects to find it.",
        },
        {
          heading: "Director Keycard 4: Cognitive Research",
          body: "Go to the red wing and use the computer to find the observation room. Grapple up, jump into the water and swim through the tunnel. Pull all three Drain Switches: one by the computer, one across the water with the hook and one behind the keypad door. Return to the observation room, take the keycard and beat the boss from the high ledge.",
        },
        {
          heading: "Enter Biotechnology",
          body: "Put all four keycards in the desk next to the statues. Kill the small zombie wave, then take the elevator down. In the final fight, focus on the large demon with yellow eyes and use the grappling hook to stay on the highest level.",
        },
      ],
      tips: [
        "Answer every phone call in the mission for the Collect Calls challenge. Each keycard wing has a phone in its hallway.",
        "In Advanced Combat Research, there is a shotgun and a rifle with ammo near the yellow barrels on the lower level.",
      ],
      collectibles: [
        {
          name: "Emergence Safe",
          type: "Safe",
          location:
            "In the red Cognitive Research wing, go right at the first chance after you enter. The safe is on your left in the locker room. The radio is further ahead on one of the shelves.",
          note: "Tune the radio to get the four-digit code. The code is different in every save. The safe holds $1000.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/Emergence_Walkthrough",
      },
    },
    {
      id: "bo6-11-rook-recovery",
      number: 11,
      name: "The Rook: Recovery",
      kind: "safehouse",
      summary:
        "Return to the Rook after Emergence. Upgrade and prepare for High Rollers.",
      steps: [
        {
          heading: "Talk to Woods and Sev",
          body: "After the cutscene, Woods is in the room with the Evidence Board and Sev is at the front door. Talk through all dialogue to make progress toward Detail Devourer.",
        },
        {
          heading: "Buy upgrades",
          body: "Visit the Gear Station, Weapons Bench and Training Area to buy Operator Perks.",
        },
        {
          heading: "Open the Rook safe",
          body: "If needed, solve the blue safe in the upstairs bedroom. The chain starts in the basement Boiler Room. The full solutions are in the game notes above.",
        },
        {
          heading: "Start High Rollers",
          body: "Use the Evidence Board to start High Rollers.",
        },
      ],
      collectibles: [],
      collectibleNote:
        "No collectible in this Rook chapter. The Rook safe is listed under The Rook: Arrival.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/The_Rook:_Recovery_Walkthrough",
      },
    },
    {
      id: "bo6-12-high-rollers",
      number: 12,
      name: "High Rollers",
      kind: "mission",
      summary:
        "Rob a casino vault with the team. Play as Marshall, Case, Felix and Sev in turn, and watch for the hidden safe.",
      steps: [
        {
          heading: "Enter the High Roller Lounge",
          body: "In the casino, meet Sev by the car stand. Walk to the piano, then turn right to find the poker table. As Case, find three Security Camera Systems in the sewers: swim right for the first, swim across for the second and swim to the far side for the third. Leave by the stairs in the far left corner.",
        },
        {
          heading: "Win a High Roller Bar",
          body: "As Marshall at the poker table, pick the full house cheat card to win. Go to the High Roller Lounge entrance on the left and talk to the guard in the red suit. Go to the slot machines on the right and plant a device for a distraction. Stay behind the casino worker as Felix and steal his keycard.",
        },
        {
          heading: "Reprogram the keycard",
          body: "Use the keycard to open doors and solve the keypad puzzle. Use the spy camera to track the three guards in the restricted area. Take the guards out and use the computer in the corner. Hack the puzzle with the words copy and card. Then sit at the bar.",
        },
        {
          heading: "Access the Vault Security Panel",
          body: "As Sev, go through the door to the high-security area. Stay out of sight of the guards and find a silenced pistol on the left if you need it. Swipe the security card on the golden elevator. The High Rollers safe is at the golden elevator: tune the radio on the left and open the safe on the right.",
        },
        {
          heading: "Blow the vault",
          body: "Enter the armory across the room and take up to six weapons. Take only pistols if you want the Double Down challenge. Push the cart to Marshall and Felix and plant the C4. Defend the vault until Marshall calls for Sev, then push the cart and use the explosion.",
        },
        {
          heading: "Locate Pantheon evidence",
          body: "As Case, lockpick the handcuffs and hit the quick-time prompt. Take weapons, go upstairs and clear the locker area. Regroup with the team, fight out of the casino, then win the final fight in the canals.",
        },
      ],
      tips: [
        "You can take no more than six weapons from the armory.",
        "The keypad code in the lounge also opens other doors in that area. Remember it.",
      ],
      collectibles: [
        {
          name: "High Rollers Safe",
          type: "Safe",
          location:
            "As Sev in the high-security area, go to the golden elevator in the corner. Tune the radio on the left side, then open the safe on the right side.",
          note: "Tune the radio to get the four-digit code. The code is different in every save. The safe holds $1000.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/High_Rollers_Walkthrough",
      },
    },
    {
      id: "bo6-13-rook-contact",
      number: 13,
      name: "The Rook: Contact",
      kind: "safehouse",
      summary:
        "A short Rook break after the casino. Upgrade and prepare for Ground Control.",
      steps: [
        {
          heading: "Talk by the fire",
          body: "Start outside the base and walk over to the fire to talk with the team.",
        },
        {
          heading: "Buy upgrades",
          body: "Use the Gear Station, Weapons Bench and Training Area before you leave.",
        },
        {
          heading: "Open the Rook safe",
          body: "If you still need the safe in the upstairs bedroom, solve the puzzle chain from the basement Boiler Room. This is almost your last Rook visit.",
        },
        {
          heading: "Start Ground Control",
          body: "Use the Evidence Board to start Ground Control.",
        },
      ],
      collectibles: [],
      collectibleNote:
        "No collectible in this Rook chapter. The Rook safe is listed under The Rook: Arrival.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/The_Rook:_Contact_Walkthrough",
      },
    },
    {
      id: "bo6-14-ground-control",
      number: 14,
      name: "Ground Control",
      kind: "mission",
      summary:
        "Take the airport, secure Gusev's plane and stop him from leaving. The mission ends with a tank ride through the terminal.",
      steps: [
        {
          heading: "Enter the airport terminal",
          body: "After the helicopter drop, clear the mortar and sniper teams on the roof. Keep moving to avoid mortar fire. Push through the terminal with your team toward the check-in area.",
        },
        {
          heading: "Open the safe (optional)",
          body: "In the check-in area, go behind the long counter on the right (if you face the departure signs) to find the radio. Tune it to get the code, then go to the nearby Office 1 door. Take an immediate left; the safe is on the wall.",
        },
        {
          heading: "Reach and secure Gusev's plane",
          body: "Go up the escalator and take the loot on the left. Clear the soldiers inside the plane; they use grenades and RC-XD drones. Open the cockpit door after the plane is clear. Gusev is not on the plane.",
        },
        {
          heading: "Prevent Gusev from escaping",
          body: "After the cutscene, fight the enemies around the plane. When the crew flees the tank, get in and drive it through the airport. Shoot the enemies and target the mortars. Enter the terminal and shoot the departing plane through the windows in the room where you first boarded. Finish the dialogue to end the mission.",
        },
      ],
      tips: [
        "Crush 25 enemies while you drive the tank for the Bulldozed trophy.",
        "Kill 10 enemies with a Dragon's Breath shotgun in one run for the No Smoking challenge.",
      ],
      collectibles: [
        {
          name: "Ground Control Safe",
          type: "Safe",
          location:
            "In the airport terminal check-in area. Find the radio behind the long counter on the right. Tune it, then go to the nearby Office 1 door. Take an immediate left; the safe is on the wall.",
          note: "Tune the radio to get the four-digit code. The code is different in every save. The safe holds $1000.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/Ground_Control_Walkthrough",
      },
    },
    {
      id: "bo6-15-under-the-radar",
      number: 15,
      name: "Under the Radar",
      kind: "mission",
      summary:
        "Act as Sev inside a Pantheon base. Sabotage the radar, SAM site and attack helicopter in any order, then capture Harrow.",
      steps: [
        {
          heading: "Enter the base",
          body: "Take down the nearby soldier and take his disguise. Leave through the hatch behind you and lockpick the door below. Turn left to enter the grounds with the radar, SAM site and helicopter. You can sabotage the three targets in any order.",
        },
        {
          heading: "Sabotage the radar",
          body: "Pick one of three ways. Talk to the man at the window and answer his questions: Code 11A, Sgt. Whitman, run the Clutter Simulation again. Or plant an explosive on the radar dish. Or lockpick the grate by the radar's power supply and plant an explosive there.",
        },
        {
          heading: "Sabotage the SAM site",
          body: "Pick the Warhead Swap or plant an explosive. For the Warhead Swap, talk to the man at the computer. Use Keen Eye on the clipboard, work order and calendar, then give these answers: Belarus, upgrade tomorrow, GCX-78 guidance chips. Take the wirecutters and finish the swap. Or sneak to the missile and plant an explosive.",
        },
        {
          heading: "Sabotage the attack helicopter",
          body: "Pick one of three ways. Climb the roof ladder and plant an explosive on the helicopter. Or get water from the ground floor of the radar building and pour it into the refueling truck. Or place an explosive on the cargo, get the authorization form, show it to the guard and tell the two guards with the cargo they can go. For the form guard, use Keen Eye answers: French Foreign Brigade, left for your girls, Captain Betzer.",
        },
        {
          heading: "Use the Security Station",
          body: "Enter the Security Station and sneak into the computer room. Solve the hacking puzzle with the word panoptes. Check the camera screens until you find Harrow. Then shoot the targets from the helicopter as shown.",
        },
        {
          heading: "Capture Harrow",
          body: "Push through the Pantheon base with the team and go down into the tunnels. Shoot the electric traps from a distance. Hit the quick-time event during the talk with Harrow to finish the mission.",
        },
      ],
      tips: [
        "Have the SAM target itself and the helicopter for the Skewer the Winged Beast trophy.",
        "Use Sev's Keen Eye on all three desk guards for the Keen Eye challenge.",
        "The safe is in the radar building. Get it before you leave that side of the map.",
      ],
      collectibles: [
        {
          name: "Under the Radar Safe",
          type: "Safe",
          location:
            "Inside the radar dish building, upstairs. At the start of the room, the radio is on a table to the right and the safe is behind a locked gate to the left. Tune the radio, lockpick the gate, and the safe is to your immediate right when you enter the fenced area.",
          note: "Tune the radio to get the four-digit code. The code is different in every save. The safe holds $1000.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/Under_the_Radar_Walkthrough",
      },
    },
    {
      id: "bo6-16-rook-interrogation",
      number: 16,
      name: "The Rook: Interrogation",
      kind: "safehouse",
      summary:
        "Harrow is held at the Rook. This is the last Rook chapter and the last chance to finish the safe.",
      steps: [
        {
          heading: "Debrief with the team",
          body: "Talk to Adler and the team. Pick every dialogue option to make progress toward Detail Devourer.",
        },
        {
          heading: "Buy final upgrades",
          body: "Visit the Gear Station, Weapons Bench and Training Area. This is your last chance to upgrade before the final mission.",
        },
        {
          heading: "Open the Rook safe",
          body: "This is the last Rook chapter. If the blue safe in the upstairs bedroom is still locked, solve the puzzle chain from the basement Boiler Room now. The full solutions are in the game notes above.",
        },
        {
          heading: "Start the final missions",
          body: "Use the Evidence Board to start Separation Anxiety and Checkmate.",
        },
      ],
      collectibles: [],
      collectibleNote:
        "No collectible in this Rook chapter. The Rook safe is listed under The Rook: Arrival.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/The_Rook:_Interrogation_Walkthrough",
      },
    },
    {
      id: "bo6-17-separation-anxiety",
      number: 17,
      name: "Separation Anxiety",
      kind: "mission",
      summary:
        "Enter Jane Harrow's mindscape to get answers while the Pantheon attacks the Rook. The mission switches between dream puzzles and defense fights.",
      steps: [
        {
          heading: "Interrogate Jane (Part One)",
          body: "As Jane, walk through the mindscape house and talk to the child. In the bedroom, crawl under the bed when your mother appears, then interact with the broken mirror. Your next goal is to find three mirror shards.",
        },
        {
          heading: "Find the first shard",
          body: "Complete the Scavenger Hunt. Read the note on the bed, then find the three clues: Tea Party, Scouts and Desk. Use the code on the wooden chest to get the shard. IGN lists the chest code as 9-1-8. Put the shard on the broken mirror.",
        },
        {
          heading: "Find the second shard",
          body: "In the dark building, go left and up the yellow ramp. Find and turn on four generators by following the electric cords, then push the red button. Ride the elevator, climb the yellow ladder and jump to the floating mirror shard. Put it on the mirror. You must finish Checkmate Part One before you can continue.",
        },
        {
          heading: "Part Two: Lies",
          body: "Return to the dreamscape and enter the office. After the alter-ego kicks you down, jump across the platforms. For the safe route in the container, jump over the first barrel, crouch under the second and crawl under the third. Evade the Jane alter-egos, take the grappling hook from the chest and finish the course. In the office, check the family picture, put the floppy disk in the computer and solve the hacking puzzle. After the elevator scene, fight the three zombie waves with the weapons you receive and put the third shard on the mirror. Finish Checkmate Part Two to continue.",
        },
        {
          heading: "Part Three: Truth",
          body: "Interact with the mirror and fight through the office building. Use the mirror at the other end of the room to start the helicopter sequence. Shoot the enemies from the helicopter as shown, then run to Woods. Hit the quick-time events to finish the mission.",
        },
      ],
      tips: [
        "Finish the parkour in one run for the Kineticist Dark Ops challenge.",
        "The Capitol Punishment trophy unlocks when you finish Separation Anxiety.",
      ],
      collectibles: [],
      collectibleNote: "No safe in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/Separation_Anxiety_Walkthrough",
      },
    },
    {
      id: "bo6-18-checkmate",
      number: 18,
      name: "Checkmate",
      kind: "mission",
      summary:
        "Defend the Rook, destroy the APC and finish the fight against the Pantheon. The mission alternates with Separation Anxiety.",
      steps: [
        {
          heading: "Part One: Defend the safehouse",
          body: "Take gear from the large table and follow the team outside. There are more weapons, throwables and armor at the front door. Mines are planted along the road and can be detonated by looking at them. Hold off about three waves, then fall back to the front door when the APC arrives. Destroy the APC with a Mortar Strike, the HE-1 Launcher or an RC-XD for the David vs Goliath trophy.",
        },
        {
          heading: "Part Two: Detonation",
          body: "Shoot the first wave and pick up the loot behind you. In the small building ahead, take the two Sentry Turrets and place them in the open field; you can also drop Spring Mines. Follow Marshall inside the house and watch for green gas grenades. Push the enemies back to the bridge, cover Felix while he plants explosives, then run onto the bridge and drag him back. Finish Separation Anxiety Part Three to continue.",
        },
        {
          heading: "Part Three: Black Sea",
          body: "Fight back into the house and help Marshall lift the wooden closet after you find Woods. After the cutscene, run to the helicopter and jump in. Hit the quick-time events to reach the final cutscene and end the campaign.",
        },
      ],
      tips: [
        "Destroy the APC with an RC-XD for the David vs Goliath trophy.",
        "Kill enemies with 12 different weapons in Checkmate for the Fatal Variety challenge.",
      ],
      collectibles: [],
      collectibleNote: "No safe in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-6/Checkmate_Walkthrough",
      },
    },
  ],
};

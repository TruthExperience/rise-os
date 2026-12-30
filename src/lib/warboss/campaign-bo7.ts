import type { CampaignGame } from "./types";

export const CAMPAIGN_BO7: CampaignGame = {
  id: "bo7",
  title: "Call of Duty: Black Ops 7",
  shortName: "Black Ops 7",
  accent: "#E5A0FF",
  subtitle: "11 missions + Endgame · 31 intel",
  length:
    "11 linear missions plus Endgame. PowerPyx puts the full platinum at 50-70 hours.",
  overview:
    "Black Ops 7 has 11 linear co-op campaign missions, then an open-world PvE mode called Endgame on Avalon. You can play the campaign solo: turn off Squad Fill before you select a mission. Each mission has one artifact intel. Endgame adds 20 documents and four danger zones. This guide follows IGN's walkthrough for each mission, with all 31 intel locations checked against IGN and PowerPyx.",
  difficulty: [
    "The campaign has no difficulty settings.",
    "Endgame uses Combat Rating. Zone I: 1-9. Zone II: 10-29. Zone III: 30-44. Zone IV: 45-60.",
    "If you die or leave a match without exfiling, your Combat Rating resets to Level 1.",
    "Exfil on the VTOL (yellow icon on the map) before the match timer ends to keep your progress.",
  ],
  collectibleSummary:
    "There are 31 campaign intel items: 11 artifacts (one in each linear mission) and 20 documents in Endgame. None are missable. You can get the mission artifacts through Mission Select after the story. You can get the Endgame documents at Combat Rating 0. Intel saves as soon as you pick it up.",
  collectibleTotals: [
    { label: "Mission Intel", count: 11 },
    { label: "Endgame Intel", count: 20 },
  ],
  sources: [
    {
      name: "IGN",
      url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Walkthrough",
      note: "Mission walkthroughs for all 11 linear missions, plus the Endgame intel guide.",
    },
    {
      name: "PowerPyx",
      url: "https://www.powerpyx.com/call-of-duty-black-ops-7-all-intel-locations/",
      note: "All 31 intel locations: 11 mission artifacts and 20 Endgame documents.",
    },
    {
      name: "PowerPyx",
      url: "https://www.powerpyx.com/call-of-duty-black-ops-7-trophy-guide-roadmap/",
      note: "Endgame Combat Rating rules, zones, exfil, and platinum time.",
    },
  ],
  missions: [
    {
      id: "bo7-01-exposure",
      number: 1,
      name: "Exposure",
      kind: "mission",
      summary:
        "Specter One enters a Guild R&D facility to find the quantum drive, then falls into a shared hallucination. The mission ends with the Menendez boss fight.",
      steps: [
        {
          heading: "Infiltrate the facility",
          body: "Take control after the opening cutscene. Go through the east door in the entry room and loot the supply cache. You can stay hidden or go loud.",
        },
        {
          heading: "Clear the office and hack the door",
          body: "Clear the Enforcers and Sentinels in the two-floor office. On the lower level, go through the northeast exit door. At the door puzzle, turn the top tile once right and the bottom tile once right.",
        },
        {
          heading: "Survive the showcase",
          body: "Fight the G-R5 bots in the showcase room. Shoot the glowing energy core to drop the green force field. At the security checkpoint, jump through the right window and shoot the power core past it to open the door.",
        },
        {
          heading: "Reach the server room",
          body: "Clear the large room with the Guardian, the Deadeye on the catwalk and the sentry turret. Use equipment on the shield and use the back of the room for cover. Shoot the energy core at the far door.",
        },
        {
          heading: "Access the quantum drive",
          body: "Use the Jailbreak Machine on the left to raise a weapon to Uncommon. Shoot the cores through the green fields to open the two terminal rooms. Left terminal: turn the tile right of the start once right, then the far-right bottom tile once left. Right terminal: turn the second tile from the left on the middle row once right, the third tile from the left on the bottom row once right, and the far-right bottom tile once left.",
        },
        {
          heading: "Plant C4 and escape",
          body: "Take the drive, clear the bots, then plant four C4 charges: one on the terminal, two on the second floor by the stairs, and one on the third floor back wall. Fight back through the halls to the exit. In the escape, keep moving through the panicking scientists and monsters to the exit door.",
        },
        {
          heading: "Push through the hallucination",
          body: "Pick up Kinetic Jump. Jump the rocks and climb the stairs. Use the truck and buildings for cover, dodge the giant machete strikes, and kill the Demolisher on the roof. Clear the enemies on the hill and go up the dirt path to the mansion.",
        },
        {
          heading: "Beat Menendez",
          body: "In the courtyard, keep moving and clear his Guild monsters. When Menendez drops the giant machete, take the Killstreak and throw it at him. Repeat. Menendez falls after about 3 machete hits solo or 5 in a team.",
        },
      ],
      tips: [
        "Do not shoot Menendez before the machete phase. He only teleports and takes no damage.",
        "For the Absolute Loss Dark Ops challenge, beat Menendez using only machetes.",
      ],
      collectibles: [
        {
          name: "Becoming the Monster",
          type: "Intel artifact",
          location:
            "In the hallucination, after the first fight at the top of the stairs, check the well next to the giant machete. The artifact is a small machete on the well rim.",
        },
      ],
      collectibleNote: "One artifact intel in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Exposure_Walkthrough",
      },
    },
    {
      id: "bo7-02-inside",
      number: 2,
      name: "Inside",
      kind: "mission",
      summary:
        "Specter One returns to Avalon and meets Karma in the Grotto. The team collects Guild biometric data, rides a Guild VTOL and opens the container holding the insider.",
      steps: [
        {
          heading: "Meet Karma in the Grotto",
          body: "Go down the hill into Cliff Town and clear the Guild soldiers. Use Vision Pulse to mark enemies and Black Hat on drones. Follow the street to the Grotto. Take the yellow rope zipline or jump into the water.",
        },
        {
          heading: "Collect the intel and upgrades",
          body: "Check the body bag by the ammo box to the right of Karma's light. Then talk to Karma to get a max health increase. Take the raft to the marked supply cache and clear its guards.",
        },
        {
          heading: "Access biometric data",
          body: "Go to the water treatment plant. Collect data from two corpses: one on the east side past the pit in a black body bag, and one in the basement of the honey-colored brick building on the west side. Then take Kinetic Jump from the ability cache.",
        },
        {
          heading: "Track the insider",
          body: "Use Kinetic Jump and glide to the Guild VTOL landing site. Clear the guards and loot the two caches. Jump on the VTOL roof and ride it.",
        },
        {
          heading: "Find the insider",
          body: "Deploy the wingsuit when the VTOL goes down. Go southwest to the docks. To skip most fights, use Kinetic Jump and glide along the right side of the docks. At the container, kill the Rhino heavy bot, then open the container.",
        },
      ],
      tips: [
        "The raft is the fastest way to the supply cache.",
        "The target container is midway down the dock.",
      ],
      collectibles: [
        {
          name: "The Truth",
          type: "Intel artifact",
          location:
            "In the Grotto, find the corpse bag on the floor to the immediate right of Karma, next to the ammo box. It is at the objective Reach Karma in the Grotto.",
        },
      ],
      collectibleNote: "One artifact intel in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Inside_Walkthrough",
      },
    },
    {
      id: "bo7-03-distortion",
      number: 3,
      name: "Distortion",
      kind: "mission",
      summary:
        "Specter One is trapped in a hallucination of the Angola jungle and looks for Frank Woods. The squad clears vine growths, escapes a container maze and kills the Nightmare plant boss.",
      steps: [
        {
          heading: "Search for Woods",
          body: "Follow the path, loot the corpses by the river, then grapple up the yellow cliffs. Fight through the Guild patrol and the D.A.W.G., then grapple up the far cliffs.",
        },
        {
          heading: "Reach the container ship",
          body: "Continue up the slope and kill the Guild enemies and drones. EMP Grenades work well on machines. Follow the path into the area with the container ship.",
        },
        {
          heading: "Clear the vines",
          body: "Follow the vines to three buildings and shoot the red flower at the back of each one: the back-left building, the church, and the tiny white building at the back left below. The vines release the container.",
        },
        {
          heading: "Open the container",
          body: "Go back to the ship deck and open the container. Woods is not inside, and a new hallucination starts.",
        },
        {
          heading: "Find Woods in the maze",
          body: "Go into the shed and cross the containers and ledges. Kill the Unknown Entities, then check the hanging Woods corpse. Take Crash Cart from the orange container. Follow the yellow spores to the southwest passage and fight the Scourge.",
        },
        {
          heading: "Weaken the Nightmare",
          body: "At the arena, use containers for cover. Shoot the red growths on the stem of the Nightmare. Clear the enemy waves, then repeat in the next phase and dodge the explosive projectiles.",
        },
        {
          heading: "End the Nightmare",
          body: "When the three heads open, focus fire on each head until the Nightmare dies.",
        },
      ],
      tips: [
        "Take a long-range weapon before the boss fight so you can shoot the growths.",
        "For Green Thumb, beat the Nightmare without taking damage.",
      ],
      collectibles: [
        {
          name: "Family Ties",
          type: "Intel artifact",
          location:
            "After the boat ride up the blood-filled room, go to the container you must open for the objective Rescue Woods. Before you open it, go behind it and grapple to the far platform. Turn back and grapple to the ledge. The intel is a dog tag on a knife in the wall.",
        },
      ],
      collectibleNote: "One artifact intel in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Distortion_Walkthrough",
      },
    },
    {
      id: "bo7-04-escalation",
      number: 4,
      name: "Escalation",
      kind: "mission",
      summary:
        "Specter One hunts a Guild sniper named Priya Zaveri near the Aqueduct. After the fight, the squad enters a Guild data bunker to spike its servers.",
      steps: [
        {
          heading: "Follow the signal",
          body: "Go through the highway tunnel and clear the Guild camp at the exit. Follow the road right to a white van and investigate it to trigger a cutscene.",
        },
        {
          heading: "Hunt down the sniper",
          body: "Grapple up the wooden ramp to the bridge. Clear the defenders, then scan the Echo Unit decoy on the right. Go to the art warehouses. Stay in cover and watch for Priya's red laser. Shoot her from warehouse to warehouse. Scan each new Echo Unit decoy when she runs.",
        },
        {
          heading: "Acquire the access card",
          body: "When Priya falls, interact with her body to take her network access card. Restock ammo and gear.",
        },
        {
          heading: "Infiltrate the data bunker",
          body: "Go up the hill to the west. Clear the guards at the entrance and enter through the door with Guild banners.",
        },
        {
          heading: "Access the main terminal",
          body: "Clear the bunker and go to the main terminal to the right of the entry. Use Priya's card to log in.",
        },
        {
          heading: "Spike the servers",
          body: "Find and use three server machines in different rooms. Each turns green while it works, then red when you can take the data. Watch for new enemy waves between machines. Take Karma's device from the third machine.",
        },
      ],
      tips: [
        "Take a shotgun and grenades for the bunker's tight rooms.",
        "Get the intel before you log in at the main terminal. More enemies arrive after you log in.",
      ],
      collectibles: [
        {
          name: "The Cost of Business",
          type: "Intel artifact",
          location:
            "In the bunker room with the main terminal, enter the small side room to the right of the entry door (the side nearest the terminal). On the desk, in front of a laptop, take the USB stick named The Cost of Business.",
        },
      ],
      collectibleNote: "One artifact intel in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Escalation_Walkthrough",
      },
    },
    {
      id: "bo7-05-disruption",
      number: 5,
      name: "Disruption",
      kind: "mission",
      summary:
        "You play as Razor and Specter Two in Tokyo. The squad boards a ship, rams The Forge, lifts the lockdown, and takes the decryption key from a quantum computer.",
      steps: [
        {
          heading: "Capture Fukasawa",
          body: "Board the ship at the stern. Go up the left deck path to the open door. Go inside and open the floor hatch on the right. Go down, follow the hall left to the conference room, and clear the VIP area. When you return to the deck, a VTOL drops robots, including a D.A.W.G.",
        },
        {
          heading: "Ram The Forge",
          body: "Climb the ladder on the right side to the helm. Use the lever to drive the ship into The Forge. Go up the stairs, clear the enemies above, jump down, and destroy the robots. Black Hat works well on them.",
        },
        {
          heading: "Deactivate the lockdown",
          body: "Use Elevator 02 to start the alarm. Go left through the doors, clear the robots, and destroy the plasma barrier cores. Squeeze through the shutter in the foyer and shoot the core in the back-left corner to drop both barriers. Go through the double doors, down the stairs, and open the security room.",
        },
        {
          heading: "Solve the lockdown puzzle",
          body: "At the Circuit Interrupted panel, rotate the tiles along the top side from left to right to connect the power path. Then go back to the elevators.",
        },
        {
          heading: "Destroy the turret",
          body: "EMP Grenades disable the turret shield. Two grenades turn it off for a short time; shoot the turret while it is open. Use the rotating panels for cover and EMP the robots too. Repeat until the turret is destroyed.",
        },
        {
          heading: "Acquire the decryption key",
          body: "Take Elevator 02 down and go right. Use the upgrade station, then go through the doorway labeled Sector 03 on the left. Start the decryption at the quantum computer and hold the hallway against the robots until it finishes.",
        },
        {
          heading: "Find an exfil route",
          body: "Go left of the computer and follow the glowing wire to a partly open door. Shoot the barrier core on the left wall. Fight across the catwalk and go through the hatch, the pipes and the subway tunnel to the plaza. Climb the scaffolding and rooftop route to Kawauso Tower.",
        },
        {
          heading: "Secure the rooftop and plant the EN12",
          body: "Take the AAROW 109 launcher from the roof bench and shoot down the Guild VTOL. Place the EN12 on the marked spot on the elevator structure.",
        },
      ],
      tips: [
        "Pick up EMP Grenades on the crates and near the cache containers before the turret fight.",
        "Grab the line turrets near the door before you start the quantum computer.",
      ],
      collectibles: [
        {
          name: "Best Laid Plans",
          type: "Intel artifact",
          location:
            "After you clear the Forge entryway, ignore the Access the Restricted Area marker. Take the stairs on the left up to the room labeled Diagnostics (red 8). In the back-left corner, take the artifact from the filing cabinet next to the big control desk.",
        },
      ],
      collectibleNote: "One artifact intel in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Disruption_Walkthrough",
      },
    },
    {
      id: "bo7-06-collapse",
      number: 6,
      name: "Collapse",
      kind: "mission",
      summary:
        "A Guild drone ambush over Avalon sends Specter One after the surviving drone. The squad searches the Colosseum, captures a SAM site and shoots down the drone.",
      steps: [
        {
          heading: "Reach the Colosseum",
          body: "Start on the road near the Colosseum. Follow the road past the gas station and clear or bypass the Guild checkpoint. Active Camo lets you slip past it. Clear the tented area in front of the Colosseum.",
        },
        {
          heading: "Search the Colosseum",
          body: "Enter the front of the Colosseum and take the zipline down on the right. Clear the guards and follow the path left to the ring. Go to the VIP seating area across the room. The tablet is behind the chairs.",
        },
        {
          heading: "Secure the SAM launcher",
          body: "Take the tablet. Go to the SAM site and start the calibration. Defend the launcher against large enemy waves. Use the Mortar Strike killstreak cases on the crate left of the main tent and the crow's nest on the nearby tower.",
        },
        {
          heading: "Disable the drone",
          body: "When the area is clear, go back to the SAM launcher and start the launch. The missile destroys the drone.",
        },
      ],
      tips: [
        "Use Active Camo to pass the checkpoint without a fight.",
        "The crow's nest gives you a strong view of the SAM site.",
      ],
      collectibles: [
        {
          name: "Heavy is the Head",
          type: "Intel artifact",
          location:
            "Before you enter the Colosseum, go left outside it and up the stairs to the yellow merchandise tents. Climb into the ruins across from the tents, up to the second floor. Go around the pillar toward the Colosseum and interact with the stone head on the floor.",
        },
      ],
      collectibleNote: "One artifact intel in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Collapse_Walkthrough",
      },
    },
    {
      id: "bo7-07-fracture",
      number: 7,
      name: "Fracture",
      kind: "mission",
      summary:
        "Specter One chases the drone through a hallucination of Los Angeles, then through Roji, Japan. The mission ends with a fight against a monster version of Harper.",
      steps: [
        {
          heading: "Follow the drone",
          body: "Go along the destroyed freeway and enter the red portal. Continue through the twisted freeway, clear the Guild soldiers, and restock at caches.",
        },
        {
          heading: "Navigate the canyon",
          body: "Cross the floating cars and asphalt blocks. After the blue semi-truck and the Evacuation in Progress sign, drop into the red trailer for the intel. Jump across the wall of cars and climb up.",
        },
        {
          heading: "Ascend and reach the drone",
          body: "Hop across the upper road, climb the barricades, and cross the road while you dodge speeding vehicles. Enter the red portal. Continue to the crashed drone and defend it until the hack finishes.",
        },
        {
          heading: "Fight through Roji",
          body: "In the warehouse, leave through the exit on the left. Fight down the street to the plaza and enter the large building across it.",
        },
        {
          heading: "Get the code",
          body: "Solve the terminal puzzle near the entrance: turn the tile below the start once left, the tile right of it once right, the tile below that once left, and the tile left of the target connector once left. Then check the screen behind the check-in counter. Find the four digits next to the two digits 50/50 remembered. Find the matching four-digit group on the screen and enter the full code at the keypad.",
        },
        {
          heading: "Survive the courtyard",
          body: "Clear the enemy waves in the courtyard and kill the Rhino. Go through the open gate to the safe house.",
        },
        {
          heading: "Defeat Monster Harper",
          body: "On the flight deck, shoot Harper in the face. Jump over his red shockwave ground slams. At half health, clear the added enemy wave, then keep firing and dodge his homing red bombs and red mist.",
        },
      ],
      tips: [
        "The keypad code is different each run. Look for four digits on the screen that stay on instead of flashing.",
        "Monster Harper does two ground slams in a row later in the fight.",
      ],
      collectibles: [
        {
          name: "Team Bond",
          type: "Intel artifact",
          location:
            "In the canyon, after the Evacuation in Progress sign, drop into the open red semi trailer. Turn around and look past the LMG. The artifact is a tiny American flag pin.",
        },
      ],
      collectibleNote: "One artifact intel in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Fracture_Walkthrough",
      },
    },
    {
      id: "bo7-08-quarantine",
      number: 8,
      name: "Quarantine",
      kind: "mission",
      summary:
        "Specter One searches Avalon Resort for Dr. Gideon Falkner. The squad finds his hidden office, hacks a signal transmitter, defeats Falkner, then enters the Sanctum.",
      steps: [
        {
          heading: "Get to the resort",
          body: "From the beach, go up the stairs and clear the pool area. Push through the Guild soldiers and robots into the garage, then head up the stairs to the lobby.",
        },
        {
          heading: "Ascend to the penthouse",
          body: "Go left in the lobby to the open elevator with a yellow zipline. Ride it to the penthouse, climb to the stuck elevator doors and pry them open. At the top of the stairs, turn right, go forward, and open the double doors on the right.",
        },
        {
          heading: "Find Dr. Falkner",
          body: "Search the penthouse. Go to the suspicious bookcase and solve the tile puzzle: the path flows down and right from the start, then down, left, down and right to the target. Go through the opened shelf into the hidden office.",
        },
        {
          heading: "Search the office and find the signal source",
          body: "Search the office and check the terminal at the back. Leave the office, turn left, and find the transmitter on the deck outside.",
        },
        {
          heading: "Patch in Karma and defeat Falkner",
          body: "Hold the button to hack the transmitter to 100%. When Falkner appears, shoot him and his bodyguards. Check his body for the Armor Plate Increase II upgrade.",
        },
        {
          heading: "Find the Sanctum",
          body: "Go to the street outside the Guild building. Clear the guards and the Titan with the minigun at the drive-up entrance, then clear the soldiers inside. Go to the lobby elevators on the left and take the zipline up. Cross the foyer and take the second elevator zipline to the top floor. Enter the black doors on the right.",
        },
      ],
      tips: [
        "Shadow Break can lift enemies into the air for fall damage.",
        "Get the intel in the conference room before you push deeper into the penthouse.",
      ],
      collectibles: [
        {
          name: "Case",
          type: "Intel artifact",
          location:
            "After the elevator zipline reaches the penthouse, turn right at the top of the stairs and open the double doors on the right. In the conference room, take the vial named Case from the large table next to a paper.",
        },
      ],
      collectibleNote: "One artifact intel in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Quarantine_Walkthrough",
      },
    },
    {
      id: "bo7-09-suppression",
      number: 9,
      name: "Suppression",
      kind: "mission",
      summary:
        "Specter One fights through a nightmarish Vorkuta prison and a mine to find Alex Mason. The squad defends David's memories in a cabin, then leads a prison breakout.",
      steps: [
        {
          heading: "Regroup",
          body: "Start in a cell with only a knife. Open the cell and follow the walkway. Sneak past the prisoners feeding on a corpse to the office, press the red button to open the gate, and take supplies. Find a weapon in the kitchen by the mess hall.",
        },
        {
          heading: "Open the gate",
          body: "Jump into the hatch left of the gate to reach the first office and press the red button. Return to the gate, climb the ladder on the left, follow the elevated walkway, kill the Scourge, and press the second red button.",
        },
        {
          heading: "Call the elevator and hold position",
          body: "Go right to the elevator and press the console switch. Defend the elevator against the horde and the red mist until it arrives.",
        },
        {
          heading: "Escape the horde",
          body: "Run through the mine tunnels. Do not try to kill every enemy. Use red barrels and the Flicker ability from the cache to move fast. Press switches to open the gates.",
        },
        {
          heading: "Reach the cabin",
          body: "Go inside the cabin and find Alex Mason. Check the intel in the corner by the wooden dresser.",
        },
        {
          heading: "Preserve the memories",
          body: "Defend the core memory near Alex until the gauge fills to 100%. Then defend three more memories: in the basement (stairs right of Alex), at the dock, and at the tree outside the cabin entrance. Return to Alex and talk to him.",
        },
        {
          heading: "Lead the breakout and escape",
          body: "Back at Vorkuta, follow the inmates and help them fight the Guild soldiers. Get the movement speed upgrade. Push to the armory, defend the inmates while they break down the door, and resupply. Go to the watchtower. When the Guild VTOL arrives, stay behind cover and shoot it down. Clear the shield wall soldiers to open the escape route.",
        },
      ],
      tips: [
        "Flicker is almost required for the mine run on solo.",
        "In the memory defenses, stay near the memory and keep moving.",
      ],
      collectibles: [
        {
          name: "Lake Time",
          type: "Intel artifact",
          location:
            "In the cabin, go up the stairs on the right and into the room on the right. Turn the corner toward the wooden dresser. The artifact is a fishing rod in the corner to the right.",
        },
      ],
      collectibleNote: "One artifact intel in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Suppression_Walkthrough",
      },
    },
    {
      id: "bo7-10-breakpoint",
      number: 10,
      name: "Breakpoint",
      kind: "mission",
      summary:
        "Specter One gears up at a safe house and races to stop Guild Cradle shipments near a stadium in Avalon. The squad survives a swarm, then fights the rogue operative Razor.",
      steps: [
        {
          heading: "Reach the safe house",
          body: "After the rooftop drop, go up the road to the safe house. Clear the guards outside and inside, then stock up on weapons and caches.",
        },
        {
          heading: "Get the intel early",
          body: "Before you start Disable Cradle Shipments, go to the bridge on the east side of the stadium. Look toward the objective for a crane and Guild cargo containers. Drop onto the shipping crate by the crane, then drop inside to the artifact.",
        },
        {
          heading: "Disable Cradle shipments",
          body: "Go to the docks left of the stadium and clear the guards. Find the marked black Cradle crates and overheat each one to disable it. When Kagan sets the remaining crates to self-destruct, move out.",
        },
        {
          heading: "Survive the swarm",
          body: "When the area goes dark, fight the Fear horde. Focus on the Elder Disciple mini-boss when it appears. After it dies, follow the coordinates.",
        },
        {
          heading: "Defeat Razor",
          body: "Razor lands with Guild soldiers. Clear the soldiers, then focus on Razor. Watch for his special attacks, including remotely called airstrikes marked by a red reticle on the ground.",
        },
      ],
      tips: [
        "Get the intel before you touch the shipment crates, or the area gets harder.",
        "Move out of the red reticle when Razor calls an airstrike.",
      ],
      collectibles: [
        {
          name: "Trigger Finger",
          type: "Intel artifact",
          location:
            "When you get the objective Disable Cradle Shipments, do not start it. From the bridge on the eastern side (the side left of the stadium), look toward the objective for a crane and Guild containers. Drop onto the shipping crate next to the crane, then drop inside the Guild crate. The artifact is between two boxes.",
        },
      ],
      collectibleNote: "One artifact intel in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Breakpoint_Walkthrough",
      },
    },
    {
      id: "bo7-11-containment",
      number: 11,
      name: "Containment",
      kind: "mission",
      summary:
        "Specter One infiltrates the Blackheart offshore rig. The squad sabotages the facility, overloads the Bioreactor, defeats Kagan's three mechs, and escapes to the surface.",
      steps: [
        {
          heading: "Infiltrate and search",
          body: "Head through the door. Follow the passage to the shipping and storage area. Go up to the control rooms and shut down the shipping lines. Leave through the bulkhead labeled Testing.",
        },
        {
          heading: "Destroy packing modules",
          body: "At the packing station, shoot every marked packing module until it explodes. Leave through the north bulkhead.",
        },
        {
          heading: "Escape the trap",
          body: "In the processing room, destroy about five plasma cores to drop the shields. Fight the Guild soldiers that arrive. Go through the duct access hatch on the lower level.",
        },
        {
          heading: "Gear up and control the mech",
          body: "In the gear room, use the Legendary Upgrade kiosk. Take the grappling hook if you can. Use the yellow screen to start the mech hack. Route power to green first, then purple, then blue in the right column. Climb the yellow ladder to the catwalk and control room. Use the mech to shoot open the Refinery door.",
        },
        {
          heading: "Open the hatches and overload the Bioreactor",
          body: "Go into the Reactor Room and open both hatches on the cooling pool with the terminals. In the back control room, solve the two Bioreactor hacks. First route blue along the bottom and purple along the top. Then twist blue and purple around to their endpoints. When the core overloads, go back to the Armory Room.",
        },
        {
          heading: "Beat Kagan's mechs and escape",
          body: "Take an anti-vehicle launcher from a purple airdrop cache. Fight the three G-X Strider mechs one at a time. Use the large containers as cover and fire the launcher when a mech moves into the open. When a mech falls, commandeer it and fire at Kagan's control booth. After the third mech falls, climb the floating rubble and take the ziplines out. Swim up to the surface.",
        },
      ],
      tips: [
        "Get the intel during the mech fight. Climb the angled floating container to the right of Kagan's control room, then hop to the next small container.",
        "Take the grappling hook in the gear room. It makes the intel easier to reach.",
      ],
      collectibles: [
        {
          name: "Face the Nightmare",
          type: "Intel artifact",
          location:
            "During the final fight with Kagan's three mechs, go to the outer room on the north side and climb the white outer boxes. Turn right and cross the long sloped container into the open square container behind it. The artifact is a canister inside.",
        },
      ],
      collectibleNote: "One artifact intel in this mission.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Containment_Walkthrough",
      },
    },
    {
      id: "bo7-endgame",
      number: null,
      name: "Endgame",
      kind: "endgame",
      summary:
        "Endgame opens after you finish the 11 linear missions. It is a PvE open-world mode on Avalon with four danger zones, Combat Rating and 20 intel documents.",
      steps: [
        {
          heading: "Unlock Endgame",
          body: "Finish all 11 campaign missions. Endgame is a PvE mode on Avalon. You can play alone or with up to three teammates.",
        },
        {
          heading: "Raise your Combat Rating",
          body: "Kill enemies and complete marked activities to raise your Combat Rating. Zone I: 1-9. Zone II: 10-29. Zone III: 30-44. Zone IV: 45-60.",
        },
        {
          heading: "Exfil to keep progress",
          body: "Watch the match timer in the top left corner. Go to the VTOL exfil point, marked by a yellow icon. If you die or leave without exfil, your Combat Rating resets to Level 1.",
        },
        {
          heading: "Collect the 20 documents",
          body: "The 20 Endgame intel documents are spread across Zones 1-4. You can get all of them at Combat Rating 0. Use Active Camo to stay hidden and Kinetic Jump to move fast.",
        },
      ],
      tips: [
        "Active Camo and Kinetic Jump make the intel run easy.",
        "The 20 documents count toward the Loremaster trophy and achievement with the 11 mission artifacts.",
      ],
      collectibles: [
        {
          name: "Guild History - Original Founder",
          type: "Intel document",
          zone: "Zone 1 - Car Factory",
          location:
            "In the Car Factory, go into the northern L-shaped building and up the stairs to the second floor. The document is on a table in the southeast room.",
        },
        {
          name: "Avalon Security - We're Here For You",
          type: "Intel document",
          zone: "Zone 1 - Cliff Town",
          location:
            "In the southwest building in Cliff Town, on a desk in the section over the top of the road.",
        },
        {
          name: "Guild History - Whistleblowers",
          type: "Intel document",
          zone: "Zone 2 - Colosseum",
          location:
            "In the underground section of the Colosseum, on the table between the two chairs overlooking the boxing ring.",
        },
        {
          name: "Cradle Report - Initial Tests",
          type: "Intel document",
          zone: "Zone 2 - Heliport",
          location:
            "On the rooftop of the main Heliport building, inside the controller tower. The document is on the console in the south corner.",
        },
        {
          name: "Guild Report - Mike Harper",
          type: "Intel document",
          zone: "Zone 2 - Northeast of Chop Shop",
          location:
            "On the hill northeast of the Chop Shop, climb the radio tower. The document is at the top.",
        },
        {
          name: "Civilian Letter - Blake",
          type: "Intel document",
          zone: "Zone 2 - Pier District",
          location:
            "Climb the scaffolding to the top floor of the building with a hole in the middle. The document is on the box to the right of the bed.",
        },
        {
          name: "Cradle Report - Mid-level Tests",
          type: "Intel document",
          zone: "Zone 2 - Listening Post",
          location:
            "In the area southeast of Listening Post, go to the top floor of the green building. The document is on a desk.",
        },
        {
          name: "Avalon Security - Lockdown",
          type: "Intel document",
          zone: "Zone 3 - Coastal Security",
          location:
            "In Coastal Security, go on top of the main building and into the tower with the boarded-up windows. The document is on the table.",
        },
        {
          name: "Guild History - Evolution of Vision",
          type: "Intel document",
          zone: "Zone 3 - Southwest of Trinity Stadium",
          location:
            "In the houses southwest of the stadium, go to the top floor of the middle house and check the bedroom. You can also enter the tower on top and go down the ladder.",
        },
        {
          name: "Guild Report - David Mason",
          type: "Intel document",
          zone: "Zone 3 - Southwest of High Town",
          location:
            "On the boat in the water southwest of High Town, on the second level. The document is on a chair.",
        },
        {
          name: "Civilian Letter - Rex",
          type: "Intel document",
          zone: "Zone 3 - South of High Town",
          location:
            "In the last building at the south end of High Town, go to the ground floor east room. The document is on the table in the middle.",
        },
        {
          name: "Guild History - Catalyst for Change",
          type: "Intel document",
          zone: "Zone 3 - High Town",
          location:
            "In High Town, use the ziplines to reach the skyscraper rooftop, then go down one floor to the boardroom. The document is on the table.",
        },
        {
          name: "Cradle Report - Advanced Tests",
          type: "Intel document",
          zone: "Zone 3 - Southeast of Casino",
          location:
            "Southeast of Casino, on the east boat. The document is at the back.",
        },
        {
          name: "Civilian Letter - Mateo",
          type: "Intel document",
          zone: "Zone 3 - South of Golf Club",
          location:
            "South of the Golf Club, in the group of houses. The document is on the bookshelf in the bedroom.",
        },
        {
          name: "Avalon Security - Military Protection",
          type: "Intel document",
          zone: "Zone 3 - North of Golf Club",
          location:
            "In the group of houses north of the Golf Club, go to the southern house and check the bedroom on the second floor.",
        },
        {
          name: "Civilian Letter - Nuha",
          type: "Intel document",
          zone: "Zone 3 - Northwest of Winery",
          location:
            "Northwest of the Winery, in the group of houses past the winery field. The document is on a desk on the second floor.",
        },
        {
          name: "Guild Report - Leilani Tupuola",
          type: "Intel document",
          zone: "Zone 3 - Northeast of Resorts",
          location:
            "In the buildings between Resorts and Winery, go to the top floor of the building near the Zone 2 and Zone 3 border. The document is on a dresser.",
        },
        {
          name: "Guild Report - Eric Samuels",
          type: "Intel document",
          zone: "Zone 4 - Low Town",
          location:
            "At the north end of Low Town, enter the cathedral through the front door. Go up to the balcony on the left side. The document is on a desk in the room at the end of the balcony.",
        },
        {
          name: "Cradle Report - Early Tests",
          type: "Intel document",
          zone: "Zone 4 - Low Town",
          location:
            "In Low Town, go into the larger building with the Toxin Field event. Go up the stairs, then left, then right. The document is on a desk on the second floor.",
        },
        {
          name: "Restricted Access",
          type: "Intel document",
          zone: "Zone 4 - Fort",
          location:
            "In the Fort area, go into the armoury building. The document is in the room immediately on the right when you enter by the armurerie sign.",
        },
      ],
      collectibleNote:
        "20 Endgame documents. All can be collected at Combat Rating 0.",
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/call-of-duty-black-ops-7/Endgame_Intel_Locations",
      },
    },
  ],
};

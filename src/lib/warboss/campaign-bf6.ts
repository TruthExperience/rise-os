import type { CampaignGame } from "./types";

export const CAMPAIGN_BF6: CampaignGame = {
  id: "bf6",
  title: "Battlefield 6",
  shortName: "Battlefield 6",
  accent: "#FF8B3D",
  subtitle: "9 missions · 30 dog tags",
  length:
    "About 5-6 hours on Normal (IGN). About 4-6 hours with all 30 dog tags (PowerPyx). Each mission takes 30-45 minutes.",
  overview:
    "Battlefield 6 has 9 story missions. You play as members of Dagger 1-3, an elite Marine unit, and fight Pax Armata across the world. The campaign mixes open battles, stealth, vehicle sections and set-piece defense fights. Every mission has hidden dog tags. Collect all 30 to clear the campaign collectibles and earn the related trophies or achievements.",
  difficulty: [
    "You can finish the campaign on any difficulty. One trophy needs one mission on Hardcore, the highest difficulty (PowerPyx).",
    "Dog tags are easy to miss during firefights. Most sit on the main path, but some are in side rooms or behind cover.",
    "Missions are linear and there are no missable collectibles. You can replay any mission from Mission Select.",
  ],
  collectibleSummary:
    "There are 30 dog tags in the campaign: Always Faithful 3, The Rock 3, Operation Gladius 3, Night Raid 4, No Sleep 3, Moving Mountains 4, Nile Guard 2, Operation Ember Strike 4 and Always Forward 4. All 30 are listed below.",
  collectibleTotals: [{ label: "Dog Tags", count: 30 }],
  sources: [
    {
      name: "IGN",
      url: "https://www.ign.com/wikis/battlefield-6/Walkthrough",
      note: "Mission walkthroughs for all 9 missions, read Dec 30, 2026.",
    },
    {
      name: "IGN",
      url: "https://www.ign.com/wikis/battlefield-6/All_Dog_Tag_Collectibles",
      note: "All 30 dog tag names and locations by mission, read Dec 30, 2026.",
    },
    {
      name: "PowerPyx",
      url: "https://www.powerpyx.com/battlefield-6-all-campaign-collectible-locations/",
      note: "Campaign collectible guide by mission, used to cross-check locations and objective anchors.",
    },
    {
      name: "PowerPyx",
      url: "https://www.powerpyx.com/battlefield-6-trophy-guide-roadmap/",
      note: "Mission list, mission length and the Hardcore trophy note.",
    },
    {
      name: "Shacknews",
      url: "https://www.shacknews.com/article/146245/battlefield-6-campaign-guide",
      note: "Battlefield 6 campaign walkthrough by Sam Chandler (Oct 11, 2025), used as a second check for mission steps.",
    },
  ],
  missions: [
    {
      id: "bf6-01-always-faithful",
      number: 1,
      name: "Always Faithful",
      kind: "mission",
      summary:
        "NATO forces leave a Georgian military installation. A Pax Armata air assault hits the base, and Dagger 1-3 must save the NATO server data before they escape.",
      steps: [
        {
          heading: "Start the mission",
          body: "In the barracks, go to the table by the window at the back. Interact with the toy dinosaur for the End of an Era trophy. Then follow your squad through the base.",
        },
        {
          heading: "Survive the air strike",
          body: "Bombs hit the base. Stay with your squad and go to the supply truck for the M4A1. Shoot red barrels and fight your way to the vehicle hangar.",
        },
        {
          heading: "Use the mounted gun",
          body: "Get in the friendly vehicle. Use the mounted machine gun on soldiers, helicopters and armored vehicles. Your vehicle is hit and crashes on a forest road.",
        },
        {
          heading: "Cross the woods",
          body: "Walk northeast with your squad toward the orange fabric. Meet the sniper team in the building rubble. Take the laser designator and mark the three armored trucks for an airstrike.",
        },
        {
          heading: "Clear the construction site",
          body: "Go downhill and northeast. Clear enemies with cover, grenades and squad commands. Take the M230 Grenade Launcher from the body in the road between the two combat zones.",
        },
        {
          heading: "Plant the C4",
          body: "Enter the NATO server building. Plant C4 on the support columns on the first floor and on the pillar in the second-floor office.",
        },
        {
          heading: "Defend the roof",
          body: "Rappel up the elevator shaft. Hold the roof against waves of Pax troops and watch the catwalks. The evac helicopter is hit, and your squad must hold out to the end.",
        },
      ],
      tips: [
        "The M230 Grenade Launcher on the road makes the second construction area easier.",
        "On the roof, watch the catwalks so enemies cannot take the high ground.",
      ],
      collectibles: [
        {
          name: "Thomas Peeters",
          type: "Dog Tag",
          location:
            "After you escape the base in the vehicle, go to the overlook position. Look at the ammo crates and gear piled on the left of the entrance, just before the short rock wall.",
        },
        {
          name: "Rebecca Gibbson",
          type: "Dog Tag",
          location:
            "In the NATO server building on the second floor. From the C4 pillar, face the sunlit windows and go to the first pillar on that side. The tag hangs from a bulletin board on the east wall.",
        },
        {
          name: "Kevin Olsson",
          type: "Dog Tag",
          location:
            "On the roof, right after you rappel up the elevator shaft. Look to the right for a cement block next to an orange water cooler and coffee cups.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/battlefield-6/Always_Faithful_Walkthrough",
      },
    },
    {
      id: "bf6-02-the-rock",
      number: 2,
      name: "The Rock",
      kind: "mission",
      summary:
        "You play as Gecko. Dagger 1-3 lands behind enemy lines to destroy a Pax radar station and two anti-aircraft guns on the coast.",
      steps: [
        {
          heading: "Land on the island",
          body: "After the skydive, follow your squad down the forest path. Use your sniper rifle to kill the mounted gunner and the Pax soldiers at the roadblock while they hide behind cover.",
        },
        {
          heading: "Reach the radar station",
          body: "Follow the tunnel and split left with Carter. Set up a sniper position over the radar station. Clear the guards to open the path for Lancer.",
        },
        {
          heading: "Climb the watchtower",
          body: "Go up the tower and cover Lancer. Kill the enemy sniper, the truck gunner, the RPG soldiers and the helicopter that drops reinforcements. Lancer blows up the radar station.",
        },
        {
          heading: "Cross the museum",
          body: "After the artillery strike, go back underground with Carter. Walk through the World War II museum. When the lights go out, fight the Pax ambush with your sniper rifle or an assault rifle. Shoot red barrels and use grenades.",
        },
        {
          heading: "Destroy the first AAA gun",
          body: "Go down the sealed elevator and follow the coastal path. Clear the position and pick up the demolition charge. Arm it, take cover and detonate it on the AAA gun. Use the mounted machine gun on the reinforcements.",
        },
        {
          heading: "Push to Anne's Battery",
          body: "Help Lancer at the damaged two-story building. Use your sniper rifle on enemies in windows and on the balcony. Take the RPG if you want, and check the ammo depot. Destroy the arriving helicopter with an RPG or grenade launcher.",
        },
        {
          heading: "Destroy the second AAA gun",
          body: "Push to the last AAA position. Clear the area from a distance and plant C4 on the gun. After it explodes, pop smoke to signal the fleet for extraction.",
        },
      ],
      tips: [
        "In the museum, you can earn the Efficiency trophy by destroying 10 mannequins.",
        "At the AAA guns, stay at range and use the mounted machine gun on the incoming waves.",
      ],
      collectibles: [
        {
          name: "Grigorios Kypri",
          type: "Dog Tag",
          location:
            "Right after the opening skydive lands, turn back toward the AA gun platform. The tag is on a blue box beside a low wall, just before the gate.",
        },
        {
          name: "William Bridger",
          type: "Dog Tag",
          location:
            "Inside the buried World War II museum. Go to the radio operator exhibit and check the table under the blinking red light.",
        },
        {
          name: "Sarah Duarte",
          type: "Dog Tag",
          location:
            "After the second AAA gun, follow your squad down the stairs. Check the shipping container on the right. The tag is inside, next to a helmet on the wall.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/battlefield-6/The_Rock_Walkthrough",
      },
    },
    {
      id: "bf6-03-operation-gladius",
      number: 3,
      name: "Operation Gladius",
      kind: "mission",
      summary:
        "You play as Murphy in the Battle for Gibraltar. An amphibious assault force lands on the beach and pushes through the city to take City Hall from Pax Armata.",
      steps: [
        {
          heading: "Shoot the sea mines",
          body: "Use the vehicle turret as the convoy moves to shore. Shoot the floating mines (red lights) before the vehicle hits them. Switch between the machine gun for infantry and the heavy gun for armored targets and bunkers.",
        },
        {
          heading: "Land on the beach",
          body: "Keep firing at marked positions and bunkers as you move inland. Expect RPGs and machine-gun nests. When the convoy is hit, continue in the vehicle and tend to the wounded.",
        },
        {
          heading: "Fight from the parking lot",
          body: "After the cutscene, exit the vehicle. Destroy the anti-tank turret on the right first. Clear the squad, resupply, then regroup with the armored vehicle.",
        },
        {
          heading: "Move with the convoy",
          body: "When your vehicle turns into town, use the repair tool to fix it under RPG fire. Stay behind the vehicle as cover. Destroy the enemy tank that blocks the road with an RPG, anti-armor launcher or mounted gun.",
        },
        {
          heading: "Reach the overwatch position",
          body: "Follow your squad through the damaged apartments and breach the door. From above, watch MacIntyre get executed. Clear the plaza from the overwatch building with sniper rifles, grenades and the mounted anti-armor gun on the left side.",
        },
        {
          heading: "Take back City Hall",
          body: "Enter City Hall and clear the rooms one by one. Reload after every fight. Reach the upper office and prepare to extract.",
        },
      ],
      tips: [
        "During the boat section, shoot three floating mines for the Deep-Six trophy.",
        "Stay behind the armored vehicle in the alleys. It gives cover and you can repair it from there.",
      ],
      collectibles: [
        {
          name: "Gino Galli",
          type: "Dog Tag",
          location:
            "When the objective says Link up with the armored vehicle, check the platform left of the cleared machine gun nest. The tag is on a crate at the top of the short stairs.",
        },
        {
          name: "Nina Byrne",
          type: "Dog Tag",
          location:
            "On the way to City Hall, inside the damaged apartment complex. In the patio area, look on the wooden table with wine bottles and a potted plant.",
        },
        {
          name: "Martin Santos",
          type: "Dog Tag",
          location:
            "Inside City Hall, turn left into the side office right after the entrance. The tag is on the wall above a table with a knife in it.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/battlefield-6/Operation_Gladius_Walkthrough",
      },
    },
    {
      id: "bf6-04-night-raid",
      number: 4,
      name: "Night Raid",
      kind: "mission",
      summary:
        "In occupied Cairo, your squad works with the Egyptian Army to find an informant named Selim Comnau. You move in the dark, cut the palace power and fight out with the data.",
      steps: [
        {
          heading: "Enter the palace",
          body: "Start in the parking lot. Follow your squad to the sewer, turn on night vision and open the grate. Move through the tunnels, then climb the ladder to the surface.",
        },
        {
          heading: "Cross the streets",
          body: "Stay low and avoid lights and open areas. If you are seen, the mission fails. Cross the first intersection, take the right alley, and do silent takedowns on lone soldiers. Cross the main road and climb the ladder at the marked wall.",
        },
        {
          heading: "Cut the power",
          body: "Cross the courtyard in the shadows. Go to the basement access door and use the utility box. In the dark, clear the courtyard and main hall quickly before the guards regroup.",
        },
        {
          heading: "Find the informant",
          body: "Go to the second floor. Turn off night vision in the heavy smoke. Kill the two soldiers at the locked door and sweep the room. Go to the next locked door and fight the three soldiers. Selim dies, so Carter takes his thumb and gives it to Lopez.",
        },
        {
          heading: "Escape the palace",
          body: "Fight through the collapsing upper floor, drop to the courtyard and clear it with Engage. Move through the patio and art gallery to the main plaza. Push slowly with your squad.",
        },
        {
          heading: "Reach the exfil point",
          body: "Cross the open road when the helicopter does not light you. Avoid the spotlight near the van. When the van is destroyed, run through the alleys, revive Carter after clearing the enemies, and push east through the building.",
        },
        {
          heading: "Hold out in the market",
          body: "At the market, take cover and kill the mounted gunner first. Use buildings to hide from the helicopter. When the fight pauses, follow Carter to the storefront basement and take the unguided RPG. Go to the second floor and hit the helicopter three times. Refill rockets in the basement if needed.",
        },
      ],
      tips: [
        "Use only pistols, knives and gadgets to unlock the Sidearm Savant trophy.",
        "Night vision loses value in thick smoke. Turn it off when the fire spreads.",
      ],
      collectibles: [
        {
          name: "Ahmed Gamal",
          type: "Dog Tag",
          location:
            "On the upper floor of the palace, in the room with the small desk and computer. Go to the bathroom in the back left corner. The tag hangs under a tapestry on the wall across from the door.",
        },
        {
          name: "Fatma Soliman",
          type: "Dog Tag",
          location:
            "In the courtyard on the way to the exfil van. Look in the red crate with spray paint cans at the back-right corner, near the makeshift soccer goals.",
        },
        {
          name: "Nikola Vukovic",
          type: "Dog Tag",
          location:
            "In the alley after the firefight, look for a green awning. Your squad turns right there. Go two doors up on the left into a clothing store. The tag is on a desk next to a backpack, canteen and gloves.",
        },
        {
          name: "Kim Brooks",
          type: "Dog Tag",
          location:
            "In the storefront basement where Lopez is sheltered. Check the table with the computer. The tag hangs from a knife on a propaganda poster on the wall to the left.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/battlefield-6/Night_Raid_Walkthrough",
      },
    },
    {
      id: "bf6-05-no-sleep",
      number: 5,
      name: "No Sleep",
      kind: "mission",
      summary:
        "You play as Carter in Brooklyn. Your squad raids a hidden Pax cell, finds a plan to strike New York from the warship Artemis and chases a missile train across the city.",
      steps: [
        {
          heading: "Start the attack",
          body: "After landing, get the briefing in the HQ trailer. Go to the baseball field and follow the two friendly squads into the street. Cross to the brick apartment building and help Gecko break the basement door. Take the sledgehammer from the basement.",
        },
        {
          heading: "Clear the apartments",
          body: "Sweep the first floor, then fight the ambush on the second floor. On the third floor, breach the door and use a grenade. Blow the marked wall to help Quebec Team.",
        },
        {
          heading: "Cover the street from the roof",
          body: "Before opening the roof door, get ready for two Pax soldiers. On the roof, use the thermal scope and AC units for cover. Clear soldiers and snipers across the street and use the RPG on close groups.",
        },
        {
          heading: "Search the Pax HQ",
          body: "Breach the door and go down into the command center. Learn about the Artemis plan. Clear the lower floors, then find the trapdoor in the basement.",
        },
        {
          heading: "Enter the underground passage",
          body: "Drop into the tunnel and disarm the laser tripwires. Rappel into the warehouse and clear the rooms with the thermal scope. Watch the side passages for flanking enemies.",
        },
        {
          heading: "Chase the train",
          body: "At the utility door, fight the soldiers on the platform. Take the military jeep and drive after the train. Dodge the collapsed ceiling, stay close to the gunner, and follow the train to the dead end.",
        },
        {
          heading: "Clear the construction site",
          body: "After the crash, stock up in the container area. Clear the construction site and watch for a jeep with a turret and rooftop snipers. Get on the Little Bird.",
        },
        {
          heading: "Disable the train",
          body: "On the bridge, take the M320A1 launcher from the first train car. Clear the wreckage with your squad's overwatch. Help Murphy cross an unstable car. In the control car, use the console, pull the battery cables at the far end, and win the hand-to-hand fight. Blast the console.",
        },
      ],
      tips: [
        "Get five kills with the sledgehammer for the Looks Like a Nail trophy.",
        "Keep the M277 with its thermal scope. It helps in the smoke and in dark tunnels.",
      ],
      collectibles: [
        {
          name: "Howard Acre",
          type: "Dog Tag",
          location:
            "In the HQ trailer during the first briefing. After the briefing, turn around. The tag is on the fold-up table to the right of the entry, between a canteen and a coffee cup.",
        },
        {
          name: "Alexander Kincaid",
          type: "Dog Tag",
          location:
            "In the Pax command center, after the cutscene about the Artemis and before you go downstairs. The tag is pinned to a map board in the back-right corner, behind a couch.",
        },
        {
          name: "Omar Ashraf",
          type: "Dog Tag",
          location:
            "Right after the train chase ends in a crash. Check the lit shipping container on your right. The tag is on a crate near a utility lamp.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/battlefield-6/No_Sleep_Walkthrough",
      },
    },
    {
      id: "bf6-06-moving-mountains",
      number: 6,
      name: "Moving Mountains",
      kind: "mission",
      summary:
        "You play as Murphy. Pax Armata attacks New York to kill President Fernandez. Your squad protects the President, destroys the drone command post and defends a forward base.",
      steps: [
        {
          heading: "Reach the fire station",
          body: "Follow your squad through the playground and streets to the ambushed motorcade. Clear the buildings and destroy the three enemy vehicles at the fire station with an RPG or grenades. Go inside and meet President Fernandez.",
        },
        {
          heading: "Clear the roof",
          body: "Resupply at the stairs and go to the roof. Use the SV-98 if you want more range. Mark the drones with Engage and keep away when they stop to detonate. After the attack, go back down. Gecko says the drone operators are in Prospect Park.",
        },
        {
          heading: "Destroy drone command",
          body: "Go through the alleys to Prospect Park. Clear the park and destroy the armored vehicle when it arrives. At Endale Arch, clear the tunnel, plant C4 on the equipment and detonate it.",
        },
        {
          heading: "Escort the convoy",
          body: "Get in Lopez's jeep and guard the limo. Use the turret to kill gunners first, then drivers. When the jeep is hit, use your assault rifle on the motorcycle soldiers. Shoot the red pin on the crane to crush the armored vehicle.",
        },
        {
          heading: "Fight in the subway",
          body: "After the tank shell collapses the road, crawl under the debris. Turn off your goggles at the flares and clear the ambush. Turn night vision on and off as you move to the station. Use cover and your sniper rifle to clear the station, then exit.",
        },
        {
          heading: "Reach the FOB",
          body: "Advance past the streets and fight the armored vehicle gunner with your sniper rifle. Push along the avenue with cover, then join friendly forces. Clear the brick building and ambush the Pax soldiers on the waterfront.",
        },
        {
          heading: "Defend the FOB",
          body: "Stay behind the front line and shoot clusters of enemies. Shift left when Pax flanks. Use the RPG from the crate near the barricades when the tank arrives and hit its side.",
        },
        {
          heading: "Protect the President",
          body: "Escort the President to the docks. When the boat explodes, go to the carousel. Kincaid attacks and Carter is stabbed. The mission ends.",
        },
      ],
      tips: [
        "In the park, take the dog tag after the first two drone operators go down.",
        "Keep the turret bursts short in the jeep chase so it does not overheat.",
      ],
      collectibles: [
        {
          name: "Sean Howard",
          type: "Dog Tag",
          location:
            "In the fire station, after you meet President Fernandez. On the second floor, go to the kitchen in the back-right corner. The tag is on the countertop.",
        },
        {
          name: "Kathleen Nguyen",
          type: "Dog Tag",
          location:
            "In Prospect Park, after you take out the first two drone operators. Enter the one-room building on the left of the entrance. The tag is on the floor near boots, between the chairs.",
        },
        {
          name: "Michael Turner",
          type: "Dog Tag",
          location:
            "In the subway station. Go between the pillars and look left of the concrete block with subway boards. The tag is next to a toy rabbit and a green sports bag labeled 'Crowe'.",
        },
        {
          name: "Alice Brown",
          type: "Dog Tag",
          location:
            "After you exit the subway and head toward the Brooklyn Bridge, enter the park across the road. Follow the path left to a short set of stairs. The tag is next to a corpse at the top.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/battlefield-6/Moving_Mountains_Walkthrough",
      },
    },
    {
      id: "bf6-07-nile-guard",
      number: 7,
      name: "Nile Guard",
      kind: "mission",
      summary:
        "You play as an Egyptian tank commander, Al-Khatib. Your tank column fights a Pax armored advance in the desert and then pushes into the city to rescue Captain Yasta.",
      steps: [
        {
          heading: "Break the siege",
          body: "In the tank, switch between the main gun and the machine gun. Shoot enemy vehicles and the anti-tank soldiers on the bridge. Enemy tanks take two or three rounds; light vehicles take one. Fire at the overpass until it collapses for the Roadside Assistance trophy.",
        },
        {
          heading: "Push to the city",
          body: "Destroy the rocket soldiers on the short towers and vehicles on the right side of the second bridge. Use the Vehicle Supply Station at the start of the bridge if your tank is damaged. Clear the next wave from the city, then follow the marker to the city entrance.",
        },
        {
          heading: "Save Captain Yasta",
          body: "After Vortex 2-1 crashes, move into the city with the tank column. Watch windows and damaged buildings for RPG soldiers. Drive through the building with the support columns without stopping. When the road ends, leave the tank.",
        },
        {
          heading: "Push through the market",
          body: "Cross the first building into the small courtyard, clear enemies, and move through the next buildings to the plaza. Use cover and kill the snipers in the north building. Reach the helicopter crash in the northeast corner of the market to end the mission.",
        },
      ],
      tips: [
        "Use the Vehicle Supply Station on the bridge to repair the tank before the city fight.",
        "In the market, grab both dog tags before you approach the helicopter. The cutscene starts as you get close.",
      ],
      collectibles: [
        {
          name: "Saied Zaher",
          type: "Dog Tag",
          location:
            "After you leave the tank, go through the first building into the small courtyard. Look at the base of the tree on the right. The tag is on cardboard near a cup with a straw and open black cases.",
        },
        {
          name: "Hassan Taha",
          type: "Dog Tag",
          location:
            "In the courtyard market, go to the tall building on the east side with a blue doorway. Inside, turn right. The tag hangs from a knife under a 'No Pax' poster. Take it before you approach the helicopter.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/battlefield-6/Nile_Guard_Walkthrough",
      },
    },
    {
      id: "bf6-08-operation-ember-strike",
      number: 8,
      name: "Operation Ember Strike",
      kind: "mission",
      summary:
        "You play as Gecko in the mountains of Tajikistan. Dagger 1-3 destroys a network of Pax surface-to-air missile sites to clear the sky for the final attack.",
      steps: [
        {
          heading: "Recon with the drone",
          body: "Fly the drone over the soldiers at the start. Mark them and bomb them. Take the ATVs west toward the Old Fort.",
        },
        {
          heading: "Clear the Old Fort",
          body: "Move into the ruins slowly and use your sniper rifle. Do not stay in one place, because enemies throw incendiary grenades. Shoot red barrels. Take the overwatch position on the hill.",
        },
        {
          heading: "Destroy Datalink Alpha",
          body: "Go toward the village, stop at a safe distance and mark enemies with the drone. Destroy the vehicle first, then soldiers. Use the sniper rifle when the drone is shot down. Take an armored vehicle if you want and drive toward the SAM site. Plant C4 on the gun and detonate it.",
        },
        {
          heading: "Destroy Datalink Charlie",
          body: "Clear the shore site. Use the rocky cover and the buildings in the southwest corner. Use abandoned anti-tank weapons, mounted guns or your sniper rifle. Destroy the datalink.",
        },
        {
          heading: "Destroy Datalink Bravo",
          body: "Stop in the small village for the dog tag. Approach Bravo from the right side for cover and a clear sniper view. Use the drone on the two mounted turrets. Destroy the datalink, then clear the arriving jeeps and save a vehicle.",
        },
        {
          heading: "Destroy Datalink Delta",
          body: "Drive by the lake until the roadblock, then go on foot. Open the gate from the gatehouse. Use the Switchblade system to destroy three jeeps and a tank. Clear the hydro plant, then use the second Switchblade sequence on two helicopters and seven jeeps. Cross the dam (backtrack when the bridge is hit) and take an ATV to Delta. Destroy Delta and clear the site.",
        },
        {
          heading: "Destroy the mobile AAAs",
          body: "Follow your squad to the ATVs and drive to the dam. Jump out before the enemy positions. Shoot down the helicopter that drops troops. Hide behind the empty dump truck and use the drone, C4 or RPG on the AAAs. Destroy the second helicopter, then reach the grate and rappel down to the cargo truck before the airstrike.",
        },
      ],
      tips: [
        "You can do the three datalinks in any order. Charlie is the closest site after Alpha.",
        "Keep a vehicle alive. The valley is large and walking takes time.",
      ],
      collectibles: [
        {
          name: "Maruf Khorrami",
          type: "Dog Tag",
          location:
            "After the drone bombing, ride an ATV down the valley to the ruined houses on the left. Enter the largest house and look on the floor on the left, under the window.",
        },
        {
          name: "Sorbon Vokhidov",
          type: "Dog Tag",
          location:
            "In the small village about 200 m from Bravo and Charlie. Between the brown- and red-roofed houses, enter the small building by the blue tanker. The tag is on a box by the window.",
        },
        {
          name: "Sonia Lima",
          type: "Dog Tag",
          location:
            "After you destroy Delta and the second Switchblade missile sequence near the hydro plant. Go up the hill toward the sniper nest. Pass the white chair. The tag is on a container in the next area.",
        },
        {
          name: "Sidi Konate",
          type: "Dog Tag",
          location:
            "After you destroy Datalink Delta and the cutscene. Before you get in the vehicles to drive to the dam, check behind the forklift. The tag is on a weapon case beside a canteen and a clipboard.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/battlefield-6/Operation_Ember_Strike_Walkthrough",
      },
    },
    {
      id: "bf6-09-always-forward",
      number: 9,
      name: "Always Forward",
      kind: "mission",
      summary:
        "You play as Murphy in the final mission. Dagger 1-3 storms a Pax outpost in Tajikistan to stop four hypersonic missiles armed with NXC warheads, then hunts Alex Kincaid.",
      steps: [
        {
          heading: "Clear the outpost",
          body: "Use your grenade launcher on the first mounted gun. Move left to clear the soldiers behind cover. Take the SV-98 near the fuel depot. Kill the artillery crew and snipers ahead. Destroy the helicopter with a grenade launcher or RPG. Take the dog tag in the hangar.",
        },
        {
          heading: "Breach the perimeter",
          body: "Follow your squad to the overlook and call the airstrike. Run down the hill to the wall between the watchtowers. Take the PSR and rocket launcher if you need them. After the tank opens the wall, kill the remaining gunners. Push through the hangar and buildings toward NXC Launcher Alpha.",
        },
        {
          heading: "Reach NXC Launcher Alpha",
          body: "Clear the fortified forward area and the snipers on the roofs. Take the collectible by the building marked D-04. Pick up the RPG-7V2 near the vehicle wrecks and hit the jet twice. Cross the runway with the friendly tank. Take the dog tag inside the Alpha bunker.",
        },
        {
          heading: "Reach NXC Launcher Bravo",
          body: "When Alpha is already mixing, leave the bunker and take the tank in the clearing. Move east with the friendly tanks and destroy enemy tanks. Go up the large ramp and destroy the two guarding tanks. Enter the bunker on foot. Defend the bunker while Hemlock lowers the missile, then watch him pierce the canister.",
        },
        {
          heading: "Find Kincaid",
          body: "Leave the bunker and cross the battlefield. After the missile detonates at Delta, follow your squad into the nearby bunker. Take the last dog tag at the entrance after Murphy's speech. Go up the elevator, clear the hallway and the control room.",
        },
        {
          heading: "End the campaign",
          body: "Breach the control room door. Kincaid runs, and Gecko shoots him. After the cutscene, your squad escapes by helicopter. Finish the mission to earn the Cloak and Dagger trophy and the campaign rewards.",
        },
      ],
      tips: [
        "Use the grenade launcher on grouped enemies in the bunker and control-room fights.",
        "Save an RPG or explosive for the tank at the Bravo ramp. Two guarding tanks wait at the top.",
      ],
      collectibles: [
        {
          name: "Lahsen El Idrissi",
          type: "Dog Tag",
          location:
            "In the first Pax outpost, go inside the large hangar with blue letters at the end of the area. Look to the right of the middle green truck. The tag is on the floor by stacked papers and a duffel bag.",
        },
        {
          name: "Firuza Rahmani",
          type: "Dog Tag",
          location:
            "On the way to NXC Launcher Alpha. After you exit the third building (marked D-04 in blue), look right. The tag is on a concrete block next to sandbags, beside a canteen.",
        },
        {
          name: "Bakhodur Rahmani",
          type: "Dog Tag",
          location:
            "In the bunker for NXC Launcher Alpha. Climb the stairs on either side and go to the back wall. The tag is on a container next to a pilot helmet.",
        },
        {
          name: "Eric Macleod",
          type: "Dog Tag",
          location:
            "At the bunker entrance, after the NXC missile detonates and Murphy gives his speech. Look left. The tag is on a box next to a glow stick, a laptop and a helmet.",
        },
      ],
      source: {
        name: "IGN",
        url: "https://www.ign.com/wikis/battlefield-6/Always_Forward_Walkthrough",
      },
    },
  ],
};

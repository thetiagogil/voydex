-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Black / White walkthrough, all 18 parts (the order
-- the story passes each place and reaches each beat, and what happens there),
-- with its location pages for the places.
-- Scope: Pokémon Black / White Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Black / White's Story roadmap, step by step, in Red / Blue's pattern: a
-- place the walkthrough passes (location_id) or a milestone (milestone_id),
-- which sits at its own place. Places repeat where the walkthrough comes
-- back. Every Black / White milestone is one step where the walkthrough
-- reaches it: the Swords of Justice once you have Surf, the roaming Tornadus
-- or Thundurus after the Legend Badge, and Champion Alder, Kyurem and
-- Landorus after the League.
-- A place step carries a note on what happens there. It shows in the place's
-- detail only, and never lists the Pokémon found there, which the detail
-- already shows.
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_steps (
  id,
  version_group_id,
  sort_order,
  location_id,
  milestone_id,
  note,
  game_id,
  battle_id
) VALUES
  -- 1: Nuvema Town
  (11001, 11, 1, 369, NULL, 'Your home town. Professor Juniper has left a gift box in your room for you and your friends Cheren and Bianca.', NULL, NULL),
  -- 2: Choose Starter (milestone)
  (11002, 11, 2, NULL, 110001, NULL, NULL, NULL),
  -- 3: Nuvema Town
  (11003, 11, 3, 369, NULL, 'Your mom doesn''t mind the mess, and gives you an Xtransceiver. Fetch Bianca from her house and meet Cheren at the lab.', NULL, NULL),
  -- 4: Receive Pokédex (milestone)
  (11004, 11, 4, NULL, 110002, NULL, NULL, NULL),
  -- 5: Route 1
  (11005, 11, 5, 375, NULL, 'The three of you take the first step together. Professor Juniper shows you how to catch a Pokémon and gives you five Poké Balls.', NULL, NULL),
  -- 6: Accumula Town
  (11006, 11, 6, 343, NULL, 'Ghetsis of Team Plasma is giving a speech in the plaza about setting Pokémon free. A strange boy called N says he can hear your Pokémon, and battles you.', NULL, NULL),
  -- 7: N (battle)
  (11007, 11, 7, 343, NULL, NULL, NULL, 11003),
  -- 8: Route 2
  (11008, 11, 8, 386, NULL, 'Your mom catches up with you and gives you the Running Shoes. Bianca battles you just before Striaton City.', NULL, NULL),
  -- 9: Bianca (battle)
  (11009, 11, 9, 386, NULL, NULL, NULL, 11004),
  -- 10: Striaton City
  (11010, 11, 10, 400, NULL, 'The Gym Leader is out until you have been to the Trainers'' School, where Cheren battles you. A girl in the Dreamyard gives you Pansage, Pansear or Panpour, the one that beats the Gym Leader you will face. Three brothers run the Gym.', NULL, NULL),
  -- 11: Cheren (battle)
  (11011, 11, 11, 400, NULL, NULL, NULL, 11005),
  -- 12: Trio Badge (milestone)
  (11012, 11, 12, NULL, 110003, NULL, NULL, NULL),
  -- 13: Striaton City
  (11013, 11, 13, 400, NULL, 'Fennel meets you outside the Gym and takes you to her lab, where she gives you HM01 Cut.', NULL, NULL),
  -- 14: Dreamyard (milestone)
  (11014, 11, 14, NULL, 110023, NULL, NULL, NULL),
  -- 15: Route 3
  (11015, 11, 15, 391, NULL, 'Past the Day Care and the preschool, Cheren battles you at the fork. Two Team Plasma Grunts then run by with a little girl''s Pokémon.', NULL, NULL),
  -- 16: Cheren (battle)
  (11016, 11, 16, 391, NULL, NULL, NULL, 11007),
  -- 17: Wellspring Cave
  (11017, 11, 17, 410, NULL, 'Corner the Grunts with Cheren. Beat the first one alone and the next two in a Double Battle beside him to get the Pokémon back.', NULL, NULL),
  -- 18: Nacrene City
  (11018, 11, 18, 367, NULL, 'A town of artists in old warehouses. N battles you outside the museum. Lenora''s Gym is at the back of the museum and uses Normal types. After you win, Team Plasma walks out with the museum''s Dragon Skull, and Bianca gives you a Dowsing Machine.', NULL, NULL),
  -- 19: N (battle)
  (11019, 11, 19, 367, NULL, NULL, NULL, 11008),
  -- 20: Basic Badge (milestone)
  (11020, 11, 20, NULL, 110004, NULL, NULL, NULL),
  -- 21: Pinwheel Forest (milestone)
  (11021, 11, 21, NULL, 110024, NULL, NULL, NULL),
  -- 22: Skyarrow Bridge
  (11022, 11, 22, 880, NULL, 'Unova''s longest bridge, from Pinwheel Forest to Castelia City.', NULL, NULL),
  -- 23: Castelia City
  (11023, 11, 23, 345, NULL, 'Unova''s biggest city. Burgh leaves his Gym to help Bianca, whose Munna Team Plasma has taken. Beat the Grunts outside their building across from the Gym, and Ghetsis hands the Munna back. Burgh''s Gym uses Bug types.', NULL, NULL),
  -- 24: Insect Badge (milestone)
  (11024, 11, 24, NULL, 110005, NULL, NULL, NULL),
  -- 25: Castelia City
  (11025, 11, 25, 345, NULL, 'Bianca asks you for a battle at the gate to Route 4.', NULL, NULL),
  -- 26: Bianca (battle)
  (11026, 11, 26, 345, NULL, NULL, NULL, 11011),
  -- 27: Route 4
  (11027, 11, 27, 392, NULL, 'A desert road under a sandstorm, still being built. Cheren battles you on your way north.', NULL, NULL),
  -- 28: Cheren (battle)
  (11028, 11, 28, 392, NULL, NULL, NULL, 11012),
  -- 29: Desert Resort
  (11029, 11, 29, 352, NULL, 'A desert of ruins west of Route 4. The Relic Castle lies half buried in it.', NULL, NULL),
  -- 30: Relic Castle
  (11030, 11, 30, 372, NULL, 'A sunken castle full of quicksand. A Backpacker inside gives you the Cover Fossil or the Plume Fossil. Sand blocks the lower floors for now.', NULL, NULL),
  -- 31: Nimbasa City
  (11031, 11, 31, 368, NULL, 'A city of fun. Chase two Team Plasma Grunts off the Day Care man and he gives you a Bicycle. A man in a house gives you HM04 Strength. N takes you on the Ferris wheel, tells you he is Team Plasma''s king and battles you. Elesa''s Gym uses Electric types.', NULL, NULL),
  -- 32: N (battle)
  (11032, 11, 32, 368, NULL, NULL, NULL, 11013),
  -- 33: Bolt Badge (milestone)
  (11033, 11, 33, NULL, 110006, NULL, NULL, NULL),
  -- 34: Route 5
  (11034, 11, 34, 393, NULL, 'Cheren battles you outside the city. Alder, the Champion, turns up, and Elesa has the Driftveil Drawbridge lowered for you.', NULL, NULL),
  -- 35: Cheren (battle)
  (11035, 11, 35, 393, NULL, NULL, NULL, 11015),
  -- 36: Driftveil Drawbridge
  (11036, 11, 36, 356, NULL, 'A drawbridge over the river to Driftveil City.', NULL, NULL),
  -- 37: Driftveil City
  (11037, 11, 37, 355, NULL, 'A port and market town. Clay is angry. The Team Plasma members he had caught got away when the bridge came down, and he wants them found. His Gym uses Ground types.', NULL, NULL),
  -- 38: Cold Storage (milestone)
  (11038, 11, 38, NULL, 110025, NULL, NULL, NULL),
  -- 39: Quake Badge (milestone)
  (11039, 11, 39, NULL, 110007, NULL, NULL, NULL),
  -- 40: Driftveil City
  (11040, 11, 40, 355, NULL, 'Bianca battles you at the exit to Route 6 and gives you HM02 Fly.', NULL, NULL),
  -- 41: Bianca (battle)
  (11041, 11, 41, 355, NULL, NULL, NULL, 11017),
  -- 42: Route 6
  (11042, 11, 42, 394, NULL, 'The Season Research Lab is on this road. A Galvantula web blocks Chargestone Cave until Clay clears it.', NULL, NULL),
  -- 43: Chargestone Cave
  (11043, 11, 43, 349, NULL, 'A cave of floating magnetic stones. The Shadow Triad takes you to N, who says Team Plasma will test you. Professor Juniper gives you a Lucky Egg. N battles you near the exit.', NULL, NULL),
  -- 44: N (battle)
  (11044, 11, 44, 349, NULL, NULL, NULL, 11018),
  -- 45: Mistralton City
  (11045, 11, 45, 884, NULL, 'A town around an airport runway. Professor Juniper''s father is here. Skyla, the Gym Leader, has gone to Celestial Tower.', NULL, NULL),
  -- 46: Route 7
  (11046, 11, 46, 395, NULL, 'Raised walkways over tall grass, north to Celestial Tower.', NULL, NULL),
  -- 47: Celestial Tower
  (11047, 11, 47, 347, NULL, 'A tower of graves. Skyla is on the roof and asks you to ring the bell, then goes back to her Gym. Follow her back down Route 7.', NULL, NULL),
  -- 48: Jet Badge (milestone)
  (11048, 11, 48, NULL, 110008, NULL, NULL, NULL),
  -- 49: Route 7
  (11049, 11, 49, 395, NULL, 'Cheren battles you at the entrance to Twist Mountain. Alder then gives you both HM03 Surf.', NULL, NULL),
  -- 50: Cheren (battle)
  (11050, 11, 50, 395, NULL, NULL, NULL, 11020),
  -- 51: Route 17
  (11051, 11, 51, 383, NULL, 'A side trip with Surf. Fly to Nuvema Town and Surf west from Route 1 into these fast sea currents.', NULL, NULL),
  -- 52: Route 18
  (11052, 11, 52, 384, NULL, 'The large island at the end of the westbound currents. A man in the house there gives you a Larvesta Egg.', NULL, NULL),
  -- 53: P2 Laboratory
  (11053, 11, 53, 370, NULL, 'An empty lab on a small island in the currents, cluttered with machines. Then fly back north.', NULL, NULL),
  -- 54: Cobalion (milestone)
  (11054, 11, 54, NULL, 110028, NULL, NULL, NULL),
  -- 55: Terrakion (milestone)
  (11055, 11, 55, NULL, 110029, NULL, NULL, NULL),
  -- 56: Virizion (milestone)
  (11056, 11, 56, NULL, 110030, NULL, NULL, NULL),
  -- 57: Twist Mountain
  (11057, 11, 57, 401, NULL, 'A mine in a crater, on the way to Icirrus City. Snow changes its paths in winter.', NULL, NULL),
  -- 58: Icirrus City
  (11058, 11, 58, 362, NULL, 'A cold town by the marsh. Brycen''s Gym uses Ice types. After you win, the Shadow Triad says Ghetsis wants you at Dragonspiral Tower.', NULL, NULL),
  -- 59: Freeze Badge (milestone)
  (11059, 11, 59, NULL, 110009, NULL, NULL, NULL),
  -- 60: Dragonspiral Tower (milestone)
  (11060, 11, 60, NULL, 110026, NULL, NULL, NULL),
  -- 61: Desert Resort
  (11061, 11, 61, 352, NULL, 'Fly south to the desert, where Team Plasma is searching the Relic Castle.', NULL, NULL),
  -- 62: Relic Castle (milestone)
  (11062, 11, 62, NULL, 110027, NULL, NULL, NULL),
  -- 63: Nacrene City
  (11063, 11, 63, 367, NULL, 'Fly to Nacrene City. Lenora brings the stone out of the museum for you. Head back north, past Icirrus City.', NULL, NULL),
  -- 64: Route 8
  (11064, 11, 64, 396, NULL, 'Fly to Icirrus City. A marshy road runs east of it. Bianca battles you on the way.', NULL, NULL),
  -- 65: Bianca (battle)
  (11065, 11, 65, 396, NULL, NULL, NULL, 11025),
  -- 66: Moor of Icirrus
  (11066, 11, 66, 366, NULL, 'A side trip into the marsh off Route 8. Strength moves the rock on its west side.', NULL, NULL),
  -- 67: Tubeline Bridge
  (11067, 11, 67, 887, NULL, 'A railway bridge. Ghetsis and the Shadow Triad wait for you at the far end with one more lecture.', NULL, NULL),
  -- 68: Route 9
  (11068, 11, 68, 397, NULL, 'A short road with Shopping Mall Nine.', NULL, NULL),
  -- 69: Opelucid City
  (11069, 11, 69, 888, NULL, 'Old in Black and futuristic in White. Ghetsis tells a crowd that N has joined with the legendary dragon. Drayden and Iris tell you the legend of the two dragons at their house. The Gym uses Dragon types. After you win, Professor Juniper gives you a Master Ball.', NULL, NULL),
  -- 70: Legend Badge (milestone)
  (11070, 11, 70, NULL, 110010, NULL, NULL, NULL),
  -- 71: Roaming Tornadus or Thundurus (milestone)
  (11071, 11, 71, NULL, 110020, NULL, NULL, NULL),
  -- 72: Route 10
  (11072, 11, 72, 376, NULL, 'The road to the Pokémon League. Cheren battles you before the badge gates.', NULL, NULL),
  -- 73: Cheren (battle)
  (11073, 11, 73, 376, NULL, NULL, NULL, 11029),
  -- 74: Victory Road (Black and White)
  (11074, 11, 74, 406, NULL, 'A mountain you climb through its caves and cliffs, sliding down the slopes.', NULL, NULL),
  -- 75: Pokémon League
  (11075, 11, 75, 890, NULL, 'The last Pokémon Center and shop. The Elite Four''s rooms can be taken in any order. Once you go in, there''s no way out until you win or lose.', NULL, NULL),
  -- 76: Pokémon League (milestone)
  (11076, 11, 76, NULL, 110016, NULL, NULL, NULL),
  -- 77: Challenger's Cave
  (11077, 11, 77, 348, NULL, 'A side trip into a cave off Route 9, north of Opelucid City, full of strong trainers.', NULL, NULL),
  -- 78: Champion Alder (milestone)
  (11078, 11, 78, NULL, 110017, NULL, NULL, NULL),
  -- 79: Route 11
  (11079, 11, 79, 377, NULL, 'East of Opelucid City, over a river with a large waterfall.', NULL, NULL),
  -- 80: Village Bridge
  (11080, 11, 80, 407, NULL, 'A bridge with houses on it, about 200 years old. The girl in the northeast house heals your team.', NULL, NULL),
  -- 81: Route 12
  (11081, 11, 81, 378, NULL, 'Gentle hills east to Lacunosa Town.', NULL, NULL),
  -- 82: Lacunosa Town
  (11082, 11, 82, 895, NULL, 'A tiny town whose people once feared a monster that came at night.', NULL, NULL),
  -- 83: Route 13
  (11083, 11, 83, 379, NULL, 'A seaside road lined with trees. A treasure hunter gives you a rare item every day, and a move tutor teaches an ultimate move. The Giant Chasm opens to the north.', NULL, NULL),
  -- 84: Kyurem (milestone)
  (11084, 11, 84, NULL, 110021, NULL, NULL, NULL),
  -- 85: Undella Town
  (11085, 11, 85, 403, NULL, 'A summer resort with villas on the beach. The wealthy family in the large villa on the west side wants a tough battle. Cynthia, Sinnoh''s Champion, stays here in the warm months.', NULL, NULL),
  -- 86: Undella Bay
  (11086, 11, 86, 402, NULL, 'Dive at one of the four dark spots to find the Abyssal Ruins on the seabed.', NULL, NULL),
  -- 87: Route 14
  (11087, 11, 87, 380, NULL, 'A misty, wooded route south of Undella Town, with a river and waterfalls. The Abundant Shrine lies in the trees to the west.', NULL, NULL),
  -- 88: Landorus (milestone)
  (11088, 11, 88, NULL, 110022, NULL, NULL, NULL),
  -- 89: White Forest
  (11089, 11, 89, 411, NULL, 'In White, a woodland that grows as more people come. In Black, Black City stands here, a city that grows the same way. How big it is depends on how many days you took to get here.', NULL, NULL),
  -- 90: Route 15
  (11090, 11, 90, 381, NULL, 'Cliffs with stairways and bridges. The Poké Transfer Lab at the top moves Pokémon over from older games.', NULL, NULL),
  -- 91: Marvelous Bridge
  (11091, 11, 91, 364, NULL, 'A futuristic bridge over the sea, west to Route 16.', NULL, NULL),
  -- 92: Route 16
  (11092, 11, 92, 382, NULL, 'A short road to Nimbasa City. A gap in the trees to the north leads to Lostlorn Forest.', NULL, NULL),
  -- 93: Lostlorn Forest
  (11093, 11, 93, 363, NULL, 'A small wood where people get lost. A quiet woman lives alone in the trailer on its north side.', NULL, NULL),
  -- 94: Liberty Garden
  (11094, 11, 94, 1022, NULL, 'Sail from Castelia City with the Liberty Pass, an event item. Team Plasma guards the lighthouse, and a Pokémon of legend hides in its basement.', NULL, NULL);

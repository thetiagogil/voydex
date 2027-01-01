-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's HeartGold / SoulSilver walkthrough, all 32 parts (the
-- order the story passes each place and reaches each beat, and what happens
-- there), with its location pages for the places.
-- Scope: Pokémon HeartGold / SoulSilver Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- HeartGold / SoulSilver's Story roadmap, step by step, in Red / Blue's
-- pattern: a place the walkthrough passes (location_id) or a milestone
-- (milestone_id), which sits at its own place. Places repeat where the
-- walkthrough comes back. It is Gold / Silver's route with the remake's own
-- story, and a place keeps Gold / Silver's note where the game plays the same
-- there. The Bell Tower and the Whirl Islands follow the Kimono Girls' ritual,
-- one for each version.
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
  -- 1: New Bark Town
  (10001, 10, 1, 101, NULL, 'Your home town in Johto. Your friend Lyra or Ethan lives next door with a Marill. Professor Elm asks you to visit his friend Mr. Pokémon, and lets you choose a Pokémon in his lab to take along.', NULL, NULL),
  -- 2: Choose Johto Starter (milestone)
  (10002, 10, 2, NULL, 100001, NULL, NULL, NULL),
  -- 3: Route 29
  (10003, 10, 3, 110, NULL, 'The road west to Cherrygrove City, with ledges you can only hop down. A Berry tree stands on the hill.', NULL, NULL),
  -- 4: Cherrygrove City
  (10004, 10, 4, 84, NULL, 'The Guide Gent on the east side shows you around town. Keep up with him and he gives you the Running Shoes, then a Map Card for your Pokégear.', NULL, NULL),
  -- 5: Route 30
  (10005, 10, 5, 111, NULL, 'Runs north from Cherrygrove City. A man in the first house gives you an Apricorn Box. Two trainers are in the middle of a battle on the west path, so take the east path to Mr. Pokémon''s house.', NULL, NULL),
  -- 6: Receive Pokédex (milestone)
  (10006, 10, 6, NULL, 100002, NULL, NULL, NULL),
  -- 7: Route 30
  (10007, 10, 7, 111, NULL, 'Professor Elm phones in a panic as you step outside. Head back south to New Bark Town.', NULL, NULL),
  -- 8: Cherrygrove City
  (10008, 10, 8, 84, NULL, 'A red-haired boy stops you on the east side of town and battles you. He has a Pokémon from Professor Elm''s lab.', NULL, NULL),
  -- 9: Route 29
  (10009, 10, 9, 110, NULL, 'Back east to New Bark Town with the Mystery Egg.', NULL, NULL),
  -- 10: New Bark Town
  (10010, 10, 10, 101, NULL, 'A police officer is in the lab. One of Professor Elm''s Pokémon was stolen, and your friend clears your name. Give Elm the Mystery Egg. Your mom offers to save part of your prize money.', NULL, NULL),
  -- 11: Route 29
  (10011, 10, 11, 110, NULL, 'Lyra or Ethan shows you how to catch a Pokémon and gives you five Poké Balls.', NULL, NULL),
  -- 12: Cherrygrove City
  (10012, 10, 12, 84, NULL, 'The Poké Mart sells Poké Balls from now on.', NULL, NULL),
  -- 13: Silver (battle)
  (10013, 10, 13, 84, NULL, NULL, NULL, 10001),
  -- 14: Route 30
  (10014, 10, 14, 111, NULL, 'The battle on the west path is over, so the way north to Route 31 is open.', NULL, NULL),
  -- 15: Route 31
  (10015, 10, 15, 112, NULL, 'A short road west to Violet City. Dark Cave opens off it, too dark and too blocked to explore for now.', NULL, NULL),
  -- 16: Violet City
  (10016, 10, 16, 138, NULL, 'An old town with a Pokémon school. Falkner''s Gym uses Flying types. After you win, Professor Elm''s aide waits in the Pokémon Center with a Togepi Egg for you to carry, and a Kimono Girl stops you outside to look at it.', NULL, NULL),
  -- 17: Sprout Tower
  (10017, 10, 17, 135, NULL, 'A swaying pagoda full of Sages, north of town. Silver has just beaten the Elder at the top. Beat him too and he gives you TM70 Flash.', NULL, NULL),
  -- 18: Zephyr Badge (milestone)
  (10018, 10, 18, NULL, 100003, NULL, NULL, NULL),
  -- 19: Route 32
  (10019, 10, 19, 113, NULL, 'A long road south of Violet City. A man near the end tries to sell you a SlowpokeTail. The Fisherman in the Pokémon Center gives you an Old Rod.', NULL, NULL),
  -- 20: Ruins of Alph
  (10020, 10, 20, 130, NULL, 'Old ruins west of Route 32. Solve the tile puzzle in the first chamber and the floor drops you into a hall of strange Pokémon. The three chambers left need Surf, and one of them Strength too.', NULL, NULL),
  -- 21: Union Cave
  (10021, 10, 21, 137, NULL, 'A cave between Route 32 and Route 33. Its lower floors are flooded, so they wait until you can Surf.', NULL, NULL),
  -- 22: Route 33
  (10022, 10, 22, 114, NULL, 'A short road from Union Cave into Azalea Town.', NULL, NULL),
  -- 23: Azalea Town
  (10023, 10, 23, 80, NULL, 'Bugsy''s Gym uses Bug types, but a Team Rocket Grunt stands in front of it. Kurt, who makes Poké Balls from Apricorns, runs off to the Slowpoke Well to stop Team Rocket.', NULL, NULL),
  -- 24: Slowpoke Well (milestone)
  (10024, 10, 24, NULL, 100042, NULL, NULL, NULL),
  -- 25: Hive Badge (milestone)
  (10025, 10, 25, NULL, 100004, NULL, NULL, NULL),
  -- 26: Azalea Town
  (10026, 10, 26, 80, NULL, 'Silver catches up with you at the west exit and battles you before you can reach Ilex Forest.', NULL, NULL),
  -- 27: Silver (battle)
  (10027, 10, 27, 80, NULL, NULL, NULL, 10005),
  -- 28: Ilex Forest (milestone)
  (10028, 10, 28, NULL, 100043, NULL, NULL, NULL),
  -- 29: Route 34
  (10029, 10, 29, 115, NULL, 'North of Ilex Forest. The Day Care couple here raise up to two Pokémon for you, and may find an Egg.', NULL, NULL),
  -- 30: Goldenrod City
  (10030, 10, 30, 91, NULL, 'Johto''s biggest city. The Bike Shop lends you a Bicycle for free, and the Radio Tower''s quiz wins you a Radio Card. Whitney''s Gym uses Normal types. After you win, the flower shop next door gives you the SquirtBottle. Once you have met Bill in Ecruteak City, he gives you an Eevee at his house here.', NULL, NULL),
  -- 31: Goldenrod Department Store
  (10031, 10, 31, 92, NULL, 'A side trip to the largest shop in Johto, where nearly any item a trainer could want is for sale.', NULL, NULL),
  -- 32: Plain Badge (milestone)
  (10032, 10, 32, NULL, 100005, NULL, NULL, NULL),
  -- 33: Route 35
  (10033, 10, 33, 116, NULL, 'North of Goldenrod City. The guard in the gate asks you to carry his Spearow, which holds Mail, to his friend on Route 31.', NULL, NULL),
  -- 34: National Park
  (10034, 10, 34, 100, NULL, 'A park between Route 35 and Route 36. The Bug-Catching Contest runs here on Tuesdays, Thursdays and Saturdays. The Pokéathlon Dome is just to the west.', NULL, NULL),
  -- 35: Route 36
  (10035, 10, 35, 117, NULL, 'An odd tree blocks the road in every direction. Use the SquirtBottle on it and it attacks. Catch it, beat it or run, and the way is clear. A man nearby then gives you HM06 Rock Smash, and the flower shop girl the Berry Pots.', NULL, NULL),
  -- 36: Route 37
  (10036, 10, 36, 118, NULL, 'A short road north to Ecruteak City.', NULL, NULL),
  -- 37: Ecruteak City
  (10037, 10, 37, 90, NULL, 'An old city with two towers. A Team Rocket Grunt is bullying a Kimono Girl in the Dance Theater. Beat him and a gentleman gives you HM03 Surf. A man in town gives you a Dowsing Machine. Morty''s Gym uses Ghost types, but he is in the Burned Tower.', NULL, NULL),
  -- 38: Burned Tower (milestone)
  (10038, 10, 38, NULL, 100028, NULL, NULL, NULL),
  -- 39: Roaming Raikou (milestone)
  (10039, 10, 39, NULL, 100031, NULL, NULL, NULL),
  -- 40: Roaming Entei (milestone)
  (10040, 10, 40, NULL, 100032, NULL, NULL, NULL),
  -- 41: Fog Badge (milestone)
  (10041, 10, 41, NULL, 100006, NULL, NULL, NULL),
  -- 42: Route 38
  (10042, 10, 42, 119, NULL, 'West of Ecruteak City, toward the coast.', NULL, NULL),
  -- 43: Route 39
  (10043, 10, 43, 120, NULL, 'Moomoo Farm sits along this road. Its sick Miltank gets well once you have fed it seven Oran Berries.', NULL, NULL),
  -- 44: Olivine City
  (10044, 10, 44, 102, NULL, 'A port town. Jasmine is away from her Gym, nursing a sick Pokémon at the top of the Lighthouse, and asks you to fetch medicine from Cianwood City. A sailor in the café gives you HM04 Strength, and the Fisherman south of the Gym a Good Rod.', NULL, NULL),
  -- 45: Route 40
  (10045, 10, 45, 121, NULL, 'Surf west from Olivine City''s beach.', NULL, NULL),
  -- 46: Route 41
  (10046, 10, 46, 122, NULL, 'Open sea south to Cianwood City, full of Swimmers. The Whirl Islands lie in the middle, ringed by whirlpools you can''t cross yet.', NULL, NULL),
  -- 47: Cianwood City
  (10047, 10, 47, 85, NULL, 'An island town. The pharmacy gives you the SecretPotion for Jasmine. Chuck''s Gym uses Fighting types. After you win, his wife outside gives you HM02 Fly. The gate on the west side leads to Route 47 and the Safari Zone, which opens later. A man in town lends you his Shuckle.', NULL, NULL),
  -- 48: Storm Badge (milestone)
  (10048, 10, 48, NULL, 100007, NULL, NULL, NULL),
  -- 49: Cianwood City
  (10049, 10, 49, 85, NULL, 'Suicune watches you from the north shore and runs off across the sea. Eusine turns up and battles you to prove himself to it.', NULL, NULL),
  -- 50: Eusine (battle)
  (10050, 10, 50, 85, NULL, NULL, NULL, 10012),
  -- 51: Olivine City
  (10051, 10, 51, 102, NULL, 'Fly back and climb the Lighthouse with the SecretPotion.', NULL, NULL),
  -- 52: Olivine Lighthouse (milestone)
  (10052, 10, 52, NULL, 100044, NULL, NULL, NULL),
  -- 53: Mineral Badge (milestone)
  (10053, 10, 53, NULL, 100008, NULL, NULL, NULL),
  -- 54: Ecruteak City
  (10054, 10, 54, 90, NULL, 'Fly back to Ecruteak City and take the east exit to Route 42.', NULL, NULL),
  -- 55: Route 42
  (10055, 10, 55, 123, NULL, 'East of Ecruteak City, across ponds you Surf over. Mt. Mortar''s three entrances open off this road. The cave is optional. Beat the Karate King deep inside and he gives you a Tyrogue.', NULL, NULL),
  -- 56: Mt. Mortar
  (10056, 10, 56, 97, NULL, 'A side trip into the cave. Its deeper parts need Surf, Strength and Waterfall, so not every area opens on the first visit. Beat the Karate King deep inside and he gives you a Tyrogue.', NULL, NULL),
  -- 57: Mahogany Town
  (10057, 10, 57, 824, NULL, 'A quiet mountain town. One man blocks the road east, and another blocks the Gym and tells you to go and see the Lake of Rage. The souvenir shop looks shady.', NULL, NULL),
  -- 58: Route 43
  (10058, 10, 58, 124, NULL, 'North to the Lake of Rage. Team Rocket Grunts in the gate charge a toll of 1,000 Pokédollars. The long way round through the tall grass avoids them.', NULL, NULL),
  -- 59: Lake of Rage (milestone)
  (10059, 10, 59, NULL, 100045, NULL, NULL, NULL),
  -- 60: Route 43
  (10060, 10, 60, 124, NULL, 'Back south to Mahogany Town, where Lance said to meet him.', NULL, NULL),
  -- 61: Mahogany Town
  (10061, 10, 61, 824, NULL, 'Lance''s Dragonite is blasting the shopkeeper when you walk into the souvenir shop. A hidden stairway leads down to Team Rocket''s hideout.', NULL, NULL),
  -- 62: Team Rocket HQ (milestone)
  (10062, 10, 62, NULL, 100046, NULL, NULL, NULL),
  -- 63: Glacier Badge (milestone)
  (10063, 10, 63, NULL, 100009, NULL, NULL, NULL),
  -- 64: Goldenrod City
  (10064, 10, 64, 91, NULL, 'Professor Elm phones about strange broadcasts, so fly back to Goldenrod City. Team Rocket holds the city and the Radio Tower. A Grunt in the Underground''s photo booth dresses you as one of them, which gets you in. The man in the Director''s office is a fake, and gives up the Basement Key when beaten.', NULL, NULL),
  -- 65: Petrel (battle)
  (10065, 10, 65, 829, NULL, NULL, NULL, 10017),
  -- 66: Goldenrod Underground
  (10066, 10, 66, 830, NULL, 'Enter from the north and unlock the door with the Basement Key. Silver waits in the basement. Past the shutter switches, the real Director is held in the warehouse and gives you the Card Key.', NULL, NULL),
  -- 67: Silver (battle)
  (10067, 10, 67, 830, NULL, NULL, NULL, 10018),
  -- 68: Radio Tower (milestone)
  (10068, 10, 68, NULL, 100029, NULL, NULL, NULL),
  -- 69: Mahogany Town
  (10069, 10, 69, 824, NULL, 'Fly back to Mahogany Town. With Team Rocket gone, the man blocking the road east has left.', NULL, NULL),
  -- 70: Route 44
  (10070, 10, 70, 125, NULL, 'East of Mahogany Town, toward the Ice Path.', NULL, NULL),
  -- 71: Ice Path
  (10071, 10, 71, 93, NULL, 'A frozen cave where you slide until something stops you. Push four boulders down the holes with Strength to cross. HM07 Waterfall lies on the first floor.', NULL, NULL),
  -- 72: Blackthorn City
  (10072, 10, 72, 82, NULL, 'A mountain town of Dragon trainers. Clair''s Gym uses Dragon types. The Move Deleter here makes a Pokémon forget a move, HM moves included.', NULL, NULL),
  -- 73: Dragon's Den
  (10073, 10, 73, 89, NULL, 'A cave behind the Gym, across water you Surf and Whirlpool through. After you beat Clair, answer the Master''s questions in the shrine and she hands over the badge. Come back with room in your party and the Master gives you a Dratini.', NULL, NULL),
  -- 74: Rising Badge (milestone)
  (10074, 10, 74, NULL, 100010, NULL, NULL, NULL),
  -- 75: Route 45
  (10075, 10, 75, 126, NULL, 'A long way south from Blackthorn City, down ledges you can''t climb back up.', NULL, NULL),
  -- 76: Dark Cave
  (10076, 10, 76, 88, NULL, 'A side trip into Dark Cave, whose east entrance opens off this route. It runs under eastern Johto to Route 31. Rock Smash, Surf and Strength get you through, and Flash lights the way. Come back out the way you came.', NULL, NULL),
  -- 77: Route 46
  (10077, 10, 77, 127, NULL, 'More ledges, down to Route 29 beside New Bark Town.', NULL, NULL),
  -- 78: New Bark Town
  (10078, 10, 78, 101, NULL, 'Professor Elm phones to ask you home, and gives you a Master Ball. He says the Kimono Girls are waiting for you at the Ecruteak Dance Theater.', NULL, NULL),
  -- 79: Ecruteak City
  (10079, 10, 79, 90, NULL, 'Fly to Ecruteak City. Silver is leaving the Dance Theater, beaten by the Kimono Girls. All five are on stage, waiting for you.', NULL, NULL),
  -- 80: Kimono Girls (milestone)
  (10080, 10, 80, NULL, 100030, NULL, NULL, NULL),
  -- 81: Bell Tower
  (10081, 10, 81, 81, NULL, 'HeartGold: with the Rainbow Wing and the Clear Bell, climb to the roof. The Kimono Girls dance, and Ho-Oh comes down.', NULL, NULL),
  -- 82: Ho-Oh (battle)
  (10082, 10, 82, 81, NULL, NULL, 15, 10024),
  -- 83: Whirl Islands
  (10083, 10, 83, 139, NULL, 'SoulSilver: Fly to Cianwood City and Surf east to the islands on Route 41. With the Silver Wing and the Tidal Bell, go in from the northeast island and down to the deepest chamber. The Kimono Girls dance, and Lugia rises. The islands need Whirlpool, and the caves are dark without Flash.', NULL, NULL),
  -- 84: Lugia (battle)
  (10084, 10, 84, 139, NULL, NULL, 16, 10025),
  -- 85: New Bark Town
  (10085, 10, 85, 101, NULL, 'Fly home, then Surf east from town to start for the Pokémon League.', NULL, NULL),
  -- 86: Route 27
  (10086, 10, 86, 108, NULL, 'Across the water from New Bark Town, you step into Kanto.', NULL, NULL),
  -- 87: Tohjo Falls
  (10087, 10, 87, 136, NULL, 'A small cave on the border between Johto and Kanto. You need Waterfall to climb through it.', NULL, NULL),
  -- 88: Route 26
  (10088, 10, 88, 107, NULL, 'North toward the Pokémon League. A woman in a house on the way heals your team.', NULL, NULL),
  -- 89: Victory Road
  (10089, 10, 89, 75, NULL, 'The guards at the gate check your eight badges. The cave has no trainers, but Silver stops you just before the exit.', NULL, NULL),
  -- 90: Silver (battle)
  (10090, 10, 90, 75, NULL, NULL, NULL, 10026),
  -- 91: Indigo Plateau
  (10091, 10, 91, 21, NULL, 'The last Pokémon Center and Poké Mart before the League. Once you face the Elite Four, there''s no way out until you win or lose.', NULL, NULL),
  -- 92: Pokémon League (milestone)
  (10092, 10, 92, NULL, 100015, NULL, NULL, NULL),
  -- 93: New Bark Town
  (10093, 10, 93, 101, NULL, 'After the credits you wake up at home. Professor Elm gives you the S.S. Ticket for the ship to Kanto.', NULL, NULL),
  -- 94: Olivine City
  (10094, 10, 94, 102, NULL, 'Fly to Olivine City and show the S.S. Ticket at the harbour to board the S.S. Aqua.', NULL, NULL),
  -- 95: S.S. Aqua
  (10095, 10, 95, 831, NULL, 'A fast ship to Vermilion City. A gentleman has lost his granddaughter. Beat the sailor napping in a cabin so the lower deck opens, find her in the captain''s cabin, and he gives you a Metal Coat.', NULL, NULL),
  -- 96: Vermilion City
  (10096, 10, 96, 74, NULL, 'Kanto''s port. A sleeping Snorlax blocks the east exit and Diglett''s Cave. Lt. Surge''s Gym uses Electric types. The Pokémon Fan Club''s chairman gives you a Rare Candy.', NULL, NULL),
  -- 97: Thunder Badge (milestone)
  (10097, 10, 97, NULL, 100019, NULL, NULL, NULL),
  -- 98: Route 6
  (10098, 10, 98, 59, NULL, 'North to Saffron City.', NULL, NULL),
  -- 99: Saffron City
  (10099, 10, 99, 133, NULL, 'Kanto''s biggest city. Sabrina''s Gym uses Psychic types. Mr. Psychic gives you TM29 Psychic, and the Silph Co. guard an Up-Grade. The Magnet Train is stopped by trouble at the Power Plant.', NULL, NULL),
  -- 100: Marsh Badge (milestone)
  (10100, 10, 100, NULL, 100022, NULL, NULL, NULL),
  -- 101: Route 8
  (10101, 10, 101, 61, NULL, 'East to Lavender Town.', NULL, NULL),
  -- 102: Lavender Town
  (10102, 10, 102, 23, NULL, 'Pokémon Tower is now the Kanto Radio Tower, and its graves moved to the House of Memories. The tower lets visitors only onto the first floor.', NULL, NULL),
  -- 103: Route 10
  (10103, 10, 103, 39, NULL, 'North of Lavender Town, to the south mouth of Rock Tunnel.', NULL, NULL),
  -- 104: Rock Tunnel
  (10104, 10, 104, 37, NULL, 'Pitch dark without Flash. Come out the north side onto Route 9.', NULL, NULL),
  -- 105: Route 9
  (10105, 10, 105, 62, NULL, 'A man in the Pokémon Center by Rock Tunnel says the Power Plant''s manager is looking for strong trainers. Surf down the river to reach it.', NULL, NULL),
  -- 106: Route 10
  (10106, 10, 106, 39, NULL, 'The Power Plant stands on the river. A thief has stolen a part from its generator, and the guard hears of a shady man around Cerulean City.', NULL, NULL),
  -- 107: Cerulean City
  (10107, 10, 107, 9, NULL, 'A man in black runs into you at the Gym door and hurries off north. The Bike Shop has moved to Goldenrod City.', NULL, NULL),
  -- 108: Route 24
  (10108, 10, 108, 54, NULL, 'The man in black is a Team Rocket Grunt, waiting on Nugget Bridge. Beat him and he admits he hid the Machine Part in Cerulean Gym''s pool.', NULL, NULL),
  -- 109: Cerulean City
  (10109, 10, 109, 9, NULL, 'Search the inflatable tubes at the back of the Gym for the Machine Part, then take it back to the Power Plant.', NULL, NULL),
  -- 110: Power Plant (milestone)
  (10110, 10, 110, NULL, 100047, NULL, NULL, NULL),
  -- 111: Lavender Town
  (10111, 10, 111, 23, NULL, 'The Radio Tower''s manager thanks you for the power with an EXPN Card. It tunes your Pokégear to the Poké Flute channel, which wakes sleeping Pokémon.', NULL, NULL),
  -- 112: Route 25
  (10112, 10, 112, 55, NULL, 'Fly back to Cerulean City and go north over Nugget Bridge. Six trainers in a row along the cape, with a Nugget for beating them all. Misty is on a date at the end. Interrupt it and she goes back to her Gym. Bill''s grandfather keeps the Sea Cottage.', NULL, NULL),
  -- 113: Cascade Badge (milestone)
  (10113, 10, 113, NULL, 100018, NULL, NULL, NULL),
  -- 114: Route 5
  (10114, 10, 114, 58, NULL, 'South of Cerulean City to Saffron City.', NULL, NULL),
  -- 115: Saffron City
  (10115, 10, 115, 133, NULL, 'Copycat has lost her doll. Fetch it from the Pokémon Fan Club in Vermilion City, where Steven of Hoenn stops you on the way out, and she gives you the Pass for the Magnet Train to Goldenrod City.', NULL, NULL),
  -- 116: Route 7
  (10116, 10, 116, 60, NULL, 'A short road west to Celadon City.', NULL, NULL),
  -- 117: Celadon City
  (10117, 10, 117, 6, NULL, 'Erika''s Gym uses Grass types. The Department Store sells nearly everything.', NULL, NULL),
  -- 118: Rainbow Badge (milestone)
  (10118, 10, 118, NULL, 100020, NULL, NULL, NULL),
  -- 119: Route 16
  (10119, 10, 119, 45, NULL, 'West of Celadon City, to the top of Cycling Road.', NULL, NULL),
  -- 120: Route 17
  (10120, 10, 120, 46, NULL, 'Cycling Road, a long ride downhill over the sea. You need the Bicycle.', NULL, NULL),
  -- 121: Route 18
  (10121, 10, 121, 47, NULL, 'The end of Cycling Road, leading east to Fuchsia City.', NULL, NULL),
  -- 122: Fuchsia City
  (10122, 10, 122, 18, NULL, 'Janine''s Gym uses Poison types. The old Safari Zone is now Pal Park, where Pokémon from Game Boy Advance games arrive.', NULL, NULL),
  -- 123: Soul Badge (milestone)
  (10123, 10, 123, NULL, 100021, NULL, NULL, NULL),
  -- 124: Route 15
  (10124, 10, 124, 44, NULL, 'East out of Fuchsia City.', NULL, NULL),
  -- 125: Route 14
  (10125, 10, 125, 43, NULL, 'North along the coast.', NULL, NULL),
  -- 126: Route 13
  (10126, 10, 126, 42, NULL, 'A maze of fences by the sea.', NULL, NULL),
  -- 127: Route 12
  (10127, 10, 127, 41, NULL, 'The Fishing Guru''s brother, in the house by the turn to Route 11, gives you the Super Rod.', NULL, NULL),
  -- 128: Route 11
  (10128, 10, 128, 40, NULL, 'West toward Vermilion City, to the sleeping Snorlax.', NULL, NULL),
  -- 129: Vermilion City
  (10129, 10, 129, 74, NULL, 'Tune the Pokégear radio to the Poké Flute channel beside the Snorlax and it wakes up angry. Catch it, beat it or run. Diglett''s Cave is open.', NULL, NULL),
  -- 130: Diglett's Cave
  (10130, 10, 130, 13, NULL, 'A long tunnel under Kanto to Route 2.', NULL, NULL),
  -- 131: Route 2
  (10131, 10, 131, 49, NULL, 'Out of Diglett''s Cave, north to Pewter City. A lonely man in the house here gives you a Nugget.', NULL, NULL),
  -- 132: Viridian Forest
  (10132, 10, 132, 77, NULL, 'A side trip into the forest south of Pewter City, a natural maze where it is easy to get lost.', NULL, NULL),
  -- 133: Pewter City
  (10133, 10, 133, 104, NULL, 'Brock''s Gym uses Rock types. An old man on the east side gives you the Silver Wing in HeartGold or the Rainbow Wing in SoulSilver.', NULL, NULL),
  -- 134: Pewter Museum of Science
  (10134, 10, 134, 105, NULL, 'A side trip to the museum, where fossils you find are brought back to life. After you beat Red, Steven is here, looking at the space exhibit.', NULL, NULL),
  -- 135: Boulder Badge (milestone)
  (10135, 10, 135, NULL, 100017, NULL, NULL, NULL),
  -- 136: Route 3
  (10136, 10, 136, 56, NULL, 'East of Pewter City to Mt. Moon.', NULL, NULL),
  -- 137: Mt. Moon
  (10137, 10, 137, 27, NULL, 'Collapses have left one chamber between Route 3 and Route 4. Silver meets you inside for one more battle. Mt. Moon Square is at the top.', NULL, NULL),
  -- 138: Silver (battle)
  (10138, 10, 138, 27, NULL, NULL, NULL, 10038),
  -- 139: Mt. Moon Square
  (10139, 10, 139, 96, NULL, 'A clearing on top of the mountain with a small shop. On Monday nights, Pokémon dance around the pond here and leave a Moon Stone behind when you come near.', NULL, NULL),
  -- 140: Route 4
  (10140, 10, 140, 57, NULL, 'Down the ledges to Cerulean City.', NULL, NULL),
  -- 141: Viridian City
  (10141, 10, 141, 76, NULL, 'South of Pewter City through Route 2. The Gym is open but its Leader is away. The Trainer House in the middle of town holds one battle a day.', NULL, NULL),
  -- 142: Route 1
  (10142, 10, 142, 38, NULL, 'South to Pallet Town.', NULL, NULL),
  -- 143: Pallet Town
  (10143, 10, 143, 30, NULL, 'Red''s mother and Blue''s sister Daisy live in the two houses. Professor Oak rates your Pokédex and asks you back once you have all eight Kanto badges.', NULL, NULL),
  -- 144: Route 21
  (10144, 10, 144, 51, NULL, 'Surf south from Pallet Town to Cinnabar Island.', NULL, NULL),
  -- 145: Cinnabar Island
  (10145, 10, 145, 11, NULL, 'The volcano erupted a year ago and only the Pokémon Center stands. Blue is behind it, looking at the ruins. Talk to him and he goes back to Viridian Gym.', NULL, NULL),
  -- 146: Route 20
  (10146, 10, 146, 50, NULL, 'Surf east to the Seafoam Islands, where Blaine moved his Gym.', NULL, NULL),
  -- 147: Seafoam Islands
  (10147, 10, 147, 65, NULL, 'Volcanic rock closed all but one small cave, and Blaine''s Gym is inside it.', NULL, NULL),
  -- 148: Volcano Badge (milestone)
  (10148, 10, 148, NULL, 100023, NULL, NULL, NULL),
  -- 149: Route 19
  (10149, 10, 149, 48, NULL, 'A side trip north from the Seafoam Islands. The volcanic rocks have been cleared, so the route runs to Fuchsia City again.', NULL, NULL),
  -- 150: Viridian City
  (10150, 10, 150, 76, NULL, 'Fly back. Blue is in his Gym now. He has no one type, and no trainers to fight first.', NULL, NULL),
  -- 151: Earth Badge (milestone)
  (10151, 10, 151, NULL, 100024, NULL, NULL, NULL),
  -- 152: Pallet Town
  (10152, 10, 152, 30, NULL, 'Tell Professor Oak you have all sixteen badges. He gives you HM08 Rock Climb and arranges for you to enter Mt. Silver. After you beat Red, Oak gives you a Bulbasaur, Charmander or Squirtle, and Steven then gives you a Treecko, Torchic or Mudkip at Silph Co.', NULL, NULL),
  -- 153: Route 22
  (10153, 10, 153, 52, NULL, 'West of Viridian City to the League gate, where the guards now let you through to Route 28.', NULL, NULL),
  -- 154: Route 28
  (10154, 10, 154, 109, NULL, 'The road to Mt. Silver. A retired celebrity, in a house behind a tree that needs Cut, gives you TM47 Steel Wing.', NULL, NULL),
  -- 155: Mt. Silver
  (10155, 10, 155, 98, NULL, 'A Pokémon Center stands at the foot of the mountain, the last stop before the climb.', NULL, NULL),
  -- 156: Red (milestone)
  (10156, 10, 156, NULL, 100025, NULL, NULL, NULL),
  -- 157: Choose Kanto Starter (milestone)
  (10157, 10, 157, NULL, 100026, NULL, NULL, NULL),
  -- 158: Choose Hoenn Starter (milestone)
  (10158, 10, 158, NULL, 100027, NULL, NULL, NULL),
  -- 159: Suicune (milestone)
  (10159, 10, 159, NULL, 100034, NULL, NULL, NULL),
  -- 160: Roaming Latias or Latios (milestone)
  (10160, 10, 160, NULL, 100033, NULL, NULL, NULL),
  -- 161: Zapdos (milestone)
  (10161, 10, 161, NULL, 100035, NULL, NULL, NULL),
  -- 162: Articuno (milestone)
  (10162, 10, 162, NULL, 100036, NULL, NULL, NULL),
  -- 163: Moltres (milestone)
  (10163, 10, 163, NULL, 100037, NULL, NULL, NULL),
  -- 164: Mewtwo (milestone)
  (10164, 10, 164, NULL, 100038, NULL, NULL, NULL),
  -- 165: Lugia (milestone)
  (10165, 10, 165, NULL, 100048, NULL, NULL, NULL),
  -- 166: Ho-Oh (milestone)
  (10166, 10, 166, NULL, 100049, NULL, NULL, NULL),
  -- 167: Cliff Edge Gate
  (10167, 10, 167, 87, NULL, 'Fly to Cianwood City and go through the cave on its west side. Chuck is inside, and warns you the road ahead needs Strength and Rock Climb.', NULL, NULL),
  -- 168: Route 47
  (10168, 10, 168, 128, NULL, 'A trail cut into the cliffs west of Cianwood City. Its lower level hides the Embedded Tower, and its upper level leads on to Route 48.', NULL, NULL),
  -- 169: Cliff Cave
  (10169, 10, 169, 86, NULL, 'A small cave that links the three levels of Route 47.', NULL, NULL),
  -- 170: Route 48
  (10170, 10, 170, 129, NULL, 'A short path from Route 47 to the Safari Zone Gate.', NULL, NULL),
  -- 171: Safari Zone Gate
  (10171, 10, 171, 132, NULL, 'A small market at the gate, with stalls selling Poké Balls and vitamins.', NULL, NULL),
  -- 172: Safari Zone
  (10172, 10, 172, 131, NULL, 'For 500 Pokédollars you get 30 Safari Balls, and bait or mud in place of your own Pokémon. Baoba runs the place and sets you tests that unlock more of it.', NULL, NULL),
  -- 173: Kyogre or Groudon (milestone)
  (10173, 10, 173, NULL, 100050, NULL, NULL, NULL),
  -- 174: Rayquaza (milestone)
  (10174, 10, 174, NULL, 100051, NULL, NULL, NULL),
  -- 175: Dragon's Den (milestone)
  (10175, 10, 175, NULL, 100041, NULL, NULL, NULL),
  -- 176: Sinjoh Ruins
  (10176, 10, 176, 1020, NULL, 'Visit the Ruins of Alph with an event Arceus in your party and you are taken here, where Cynthia waits. Arceus makes a Pokémon of legend for you to take.', NULL, NULL);

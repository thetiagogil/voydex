-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Crystal walkthrough, all 29 parts, read against its
-- Gold / Silver walkthrough for what Crystal changes, with its location pages
-- for the places.
-- Cross-check: the pret pokecrystal disassembly's map scripts (the closed
-- Ecruteak Gym, Suicune and Eusine in Cianwood City and on Route 42, the Wise
-- Trio and Suicune at the Tin Tower).
-- Scope: Pokémon Crystal Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Crystal's Story roadmap, step by step, in Red / Blue's pattern. Crystal
-- walks Gold / Silver's Johto and Kanto in the same order, so the steps match
-- theirs and change only where Crystal does: the Odd Egg on Route 34, Floria
-- and the SquirtBottle, the required Burned Tower, the Battle Tower on Route
-- 40, Suicune and Eusine in Cianwood City and on Route 42, Suicune at the Tin
-- Tower once the Radio Tower is free, the elder's quiz in the Dragon's Den,
-- and the Tin Tower for Ho-Oh and the Ilex Forest shrine after the League.
-- A place step carries a note on what happens there. It shows in the place's
-- detail only, and never lists the Pokémon found there, which the detail
-- already shows (a blocker or a story sighting may be named).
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
  (4001, 4, 1, 101, NULL, 'Your home town in Johto. Professor Elm asks you to visit his friend Mr. Pokémon, and lets you choose a Pokémon in his lab to take along.', NULL, NULL),
  -- 2: Choose Starter (milestone)
  (4002, 4, 2, NULL, 40001, NULL, NULL, NULL),
  -- 3: Route 29
  (4003, 4, 3, 110, NULL, 'The road west to Cherrygrove City, with ledges you can only hop down. A Berry tree stands on the hill.', NULL, NULL),
  -- 4: Cherrygrove City
  (4004, 4, 4, 84, NULL, 'The Guide Gent on the east side shows you around town and gives you a Map Card for your Pokégear.', NULL, NULL),
  -- 5: Route 30
  (4005, 4, 5, 111, NULL, 'Runs north from Cherrygrove City. Two trainers are in the middle of a battle on the west path, so take the east path to Mr. Pokémon''s house.', NULL, NULL),
  -- 6: Receive Pokédex (milestone)
  (4006, 4, 6, NULL, 40002, NULL, NULL, NULL),
  -- 7: Route 30
  (4007, 4, 7, 111, NULL, 'Professor Elm phones in a panic as you step outside. Head back south to New Bark Town.', NULL, NULL),
  -- 8: Cherrygrove City
  (4008, 4, 8, 84, NULL, 'A red-haired boy stops you on the east side of town and battles you. He has a Pokémon from Professor Elm''s lab.', NULL, NULL),
  -- 9: Route 29
  (4009, 4, 9, 110, NULL, 'Back east to New Bark Town with the Mystery Egg.', NULL, NULL),
  -- 10: New Bark Town
  (4010, 4, 10, 101, NULL, 'A police officer is in the lab. One of Professor Elm''s Pokémon was stolen. Give Elm the Mystery Egg and his aide hands you five Poké Balls. Your mom offers to save part of your prize money.', NULL, NULL),
  -- 11: Route 29
  (4011, 4, 11, 110, NULL, 'West again, now with Poké Balls to catch Pokémon on the way.', NULL, NULL),
  -- 12: Cherrygrove City
  (4012, 4, 12, 84, NULL, 'The Poké Mart sells Poké Balls from now on.', NULL, NULL),
  -- 13: Silver (battle)
  (4013, 4, 13, 84, NULL, NULL, NULL, 4001),
  -- 14: Route 30
  (4014, 4, 14, 111, NULL, 'The battle on the west path is over, so the way north to Route 31 is open.', NULL, NULL),
  -- 15: Route 31
  (4015, 4, 15, 112, NULL, 'A short road west to Violet City. Dark Cave opens off it, too dark and too blocked to explore for now.', NULL, NULL),
  -- 16: Violet City
  (4016, 4, 16, 138, NULL, 'An old town with a Pokémon school. Falkner''s Gym uses Flying types. After you win, Professor Elm''s aide waits in the Pokémon Center with a Togepi Egg for you to carry.', NULL, NULL),
  -- 17: Sprout Tower
  (4017, 4, 17, 135, NULL, 'A swaying pagoda full of Sages, north of town. Beat the Elder at the top and he gives you HM05 Flash.', NULL, NULL),
  -- 18: Zephyr Badge (milestone)
  (4018, 4, 18, NULL, 40003, NULL, NULL, NULL),
  -- 19: Route 32
  (4019, 4, 19, 113, NULL, 'A long road south of Violet City. A man near the end tries to sell you a SlowpokeTail. The Fisherman in the Pokémon Center gives you an Old Rod.', NULL, NULL),
  -- 20: Ruins of Alph
  (4020, 4, 20, 130, NULL, 'Old ruins west of Route 32. Solve the tile puzzle in the first chamber and the floor drops you into a hall of strange Pokémon. The three chambers left need Surf, and one of them Strength too.', NULL, NULL),
  -- 21: Union Cave
  (4021, 4, 21, 137, NULL, 'A cave between Route 32 and Route 33. Its lower floors are flooded, so they wait until you can Surf.', NULL, NULL),
  -- 22: Route 33
  (4022, 4, 22, 114, NULL, 'A short road from Union Cave into Azalea Town.', NULL, NULL),
  -- 23: Azalea Town
  (4023, 4, 23, 80, NULL, 'Bugsy''s Gym uses Bug types, but a Team Rocket Grunt stands in front of it. Kurt, who makes Poké Balls from Apricorns, runs off to the Slowpoke Well to stop Team Rocket.', NULL, NULL),
  -- 24: Slowpoke Well (milestone)
  (4024, 4, 24, NULL, 40033, NULL, NULL, NULL),
  -- 25: Hive Badge (milestone)
  (4025, 4, 25, NULL, 40004, NULL, NULL, NULL),
  -- 26: Azalea Town
  (4026, 4, 26, 80, NULL, 'Silver catches up with you at the west exit and battles you before you can reach Ilex Forest.', NULL, NULL),
  -- 27: Silver (battle)
  (4027, 4, 27, 80, NULL, NULL, NULL, 4004),
  -- 28: Ilex Forest (milestone)
  (4028, 4, 28, NULL, 40034, NULL, NULL, NULL),
  -- 29: Route 34
  (4029, 4, 29, 115, NULL, 'North of Ilex Forest. The Day Care couple here raise up to two Pokémon for you, and may find an Egg. The Day Care Man gives you an Odd Egg on your first visit. It hatches into one of seven baby Pokémon.', NULL, NULL),
  -- 30: Goldenrod City
  (4030, 4, 30, 91, NULL, 'Johto''s biggest city. The Bike Shop lends you a Bicycle for free, and the Radio Tower''s quiz wins you a Radio Card. Whitney''s Gym uses Normal types.', NULL, NULL),
  -- 31: Goldenrod Department Store
  (4031, 4, 31, 92, NULL, 'A side trip to the largest shop in Johto, where nearly any item a trainer could want is for sale.', NULL, NULL),
  -- 32: Pokémon Communication Center
  (4032, 4, 32, 106, NULL, 'Goldenrod''s Pokémon Center in Crystal, built for trading and battling over a mobile phone link. Its nurse heals your team as usual.', NULL, NULL),
  -- 33: Plain Badge (milestone)
  (4033, 4, 33, NULL, 40005, NULL, NULL, NULL),
  -- 34: Route 35
  (4034, 4, 34, 116, NULL, 'North of Goldenrod City. The guard in the gate asks you to carry his Spearow, which holds Mail, to his friend on Route 31.', NULL, NULL),
  -- 35: National Park
  (4035, 4, 35, 100, NULL, 'A park between Route 35 and Route 36. The Bug-Catching Contest runs here on Tuesdays, Thursdays and Saturdays.', NULL, NULL),
  -- 36: Route 36
  (4036, 4, 36, 117, NULL, 'An odd tree blocks the road in every direction. Floria stands beside it and goes to tell her sister. Go back to Goldenrod City''s flower shop with the Plain Badge for the SquirtBottle and use it on the tree. Catch it, beat it or run. A man nearby then gives you TM08 Rock Smash.', NULL, NULL),
  -- 37: Route 37
  (4037, 4, 37, 118, NULL, 'A short road north to Ecruteak City.', NULL, NULL),
  -- 38: Ecruteak City
  (4038, 4, 38, 90, NULL, 'An old city with two towers. Beat the five Kimono Girls in the Dance Theater and a gentleman gives you HM03 Surf. A man in the southwest house gives you an Itemfinder. Morty''s Gym uses Ghost types. Meet Bill in the Pokémon Center, then visit his house in Goldenrod City and he gives you an Eevee.', NULL, NULL),
  -- 39: Burned Tower (milestone)
  (4039, 4, 39, NULL, 40026, NULL, NULL, NULL),
  -- 40: Roaming Raikou (milestone)
  (4040, 4, 40, NULL, 40028, NULL, NULL, NULL),
  -- 41: Roaming Entei (milestone)
  (4041, 4, 41, NULL, 40029, NULL, NULL, NULL),
  -- 42: Fog Badge (milestone)
  (4042, 4, 42, NULL, 40006, NULL, NULL, NULL),
  -- 43: Route 38
  (4043, 4, 43, 119, NULL, 'West of Ecruteak City, toward the coast.', NULL, NULL),
  -- 44: Route 39
  (4044, 4, 44, 120, NULL, 'Moomoo Farm sits along this road. Its sick Miltank needs seven Berries, and the farmer thanks you with TM13 Snore.', NULL, NULL),
  -- 45: Olivine City
  (4045, 4, 45, 102, NULL, 'A port town. Jasmine is away from her Gym, nursing a sick Pokémon at the top of the Lighthouse, and asks you to fetch medicine from Cianwood City. A sailor in the café gives you HM04 Strength, and the Fisherman south of the Gym a Good Rod.', NULL, NULL),
  -- 46: Route 40
  (4046, 4, 46, 121, NULL, 'Surf west from Olivine City''s beach. The Battle Tower stands at the north end, where you take three Pokémon through seven battles in a row.', NULL, NULL),
  -- 47: Route 41
  (4047, 4, 47, 122, NULL, 'Open sea south to Cianwood City, full of Swimmers. The Whirl Islands lie in the middle, ringed by whirlpools you can''t cross yet.', NULL, NULL),
  -- 48: Cianwood City
  (4048, 4, 48, 85, NULL, 'An island town. The pharmacy gives you the SecretPotion for Jasmine. Chuck''s Gym uses Fighting types. After you win, his wife outside gives you HM02 Fly. A man in town asks you to look after his Shuckle.', NULL, NULL),
  -- 49: Storm Badge (milestone)
  (4049, 4, 49, NULL, 40007, NULL, NULL, NULL),
  -- 50: Cianwood City
  (4050, 4, 50, 85, NULL, 'Suicune watches you from the north shore and runs off across the sea. Eusine turns up and battles you to prove himself to it.', NULL, NULL),
  -- 51: Eusine (battle)
  (4051, 4, 51, 85, NULL, NULL, NULL, 4011),
  -- 52: Olivine City
  (4052, 4, 52, 102, NULL, 'Fly back and climb the Lighthouse with the SecretPotion.', NULL, NULL),
  -- 53: Olivine Lighthouse (milestone)
  (4053, 4, 53, NULL, 40035, NULL, NULL, NULL),
  -- 54: Mineral Badge (milestone)
  (4054, 4, 54, NULL, 40008, NULL, NULL, NULL),
  -- 55: Ecruteak City
  (4055, 4, 55, 90, NULL, 'Fly back to Ecruteak City and take the east exit to Route 42.', NULL, NULL),
  -- 56: Route 42
  (4056, 4, 56, 123, NULL, 'East of Ecruteak City, across ponds you Surf over. Suicune waits in the Apricorn grove between them and runs off again. Mt. Mortar''s three entrances open off this road.', NULL, NULL),
  -- 57: Mt. Mortar
  (4057, 4, 57, 97, NULL, 'A side trip into the cave. Its deeper parts need Surf, Strength and Waterfall, so not every area opens on the first visit. Beat the Karate King deep inside and he gives you a Tyrogue.', NULL, NULL),
  -- 58: Mahogany Town
  (4058, 4, 58, 824, NULL, 'A quiet mountain town. One man blocks the road east, and another blocks the Gym and tells you to go and see the Lake of Rage. The souvenir shop looks shady.', NULL, NULL),
  -- 59: Route 43
  (4059, 4, 59, 124, NULL, 'North to the Lake of Rage. Team Rocket Grunts in the gate charge a toll of 1,000 Pokédollars. The long way round through the tall grass avoids them.', NULL, NULL),
  -- 60: Lake of Rage (milestone)
  (4060, 4, 60, NULL, 40036, NULL, NULL, NULL),
  -- 61: Route 43
  (4061, 4, 61, 124, NULL, 'Back south to Mahogany Town, where Lance said to meet him.', NULL, NULL),
  -- 62: Mahogany Town
  (4062, 4, 62, 824, NULL, 'Lance''s Dragonite is blasting the shopkeeper when you walk into the souvenir shop. A hidden stairway leads down to Team Rocket''s hideout.', NULL, NULL),
  -- 63: Team Rocket HQ (milestone)
  (4063, 4, 63, NULL, 40037, NULL, NULL, NULL),
  -- 64: Glacier Badge (milestone)
  (4064, 4, 64, NULL, 40009, NULL, NULL, NULL),
  -- 65: Goldenrod City
  (4065, 4, 65, 91, NULL, 'Professor Elm phones about strange broadcasts, so fly back to Goldenrod City. Team Rocket has taken over the city and the Radio Tower. The man in the Director''s office is a fake, and he gives up the Basement Key when you beat him.', NULL, NULL),
  -- 66: Petrel (battle)
  (4066, 4, 66, 829, NULL, NULL, NULL, 4016),
  -- 67: Goldenrod Underground
  (4067, 4, 67, 830, NULL, 'Enter from the north and unlock the door with the Basement Key. Silver waits in the basement. Past the shutter switches, the real Director is held in the warehouse and gives you the Card Key.', NULL, NULL),
  -- 68: Silver (battle)
  (4068, 4, 68, 830, NULL, NULL, NULL, 4017),
  -- 69: Radio Tower (milestone)
  (4069, 4, 69, NULL, 40027, NULL, NULL, NULL),
  -- 70: Suicune (milestone)
  (4070, 4, 70, NULL, 40039, NULL, NULL, NULL),
  -- 71: Mahogany Town
  (4071, 4, 71, 824, NULL, 'Fly back to Mahogany Town. With Team Rocket gone, the man blocking the road east has left.', NULL, NULL),
  -- 72: Route 44
  (4072, 4, 72, 125, NULL, 'East of Mahogany Town, toward the Ice Path.', NULL, NULL),
  -- 73: Ice Path
  (4073, 4, 73, 93, NULL, 'A frozen cave where you slide until something stops you. Push four boulders down the holes with Strength to cross. HM07 Waterfall lies on the first floor.', NULL, NULL),
  -- 74: Blackthorn City
  (4074, 4, 74, 82, NULL, 'A mountain town of Dragon trainers. Clair''s Gym uses Dragon types. The Move Deleter here makes a Pokémon forget a move, HM moves included.', NULL, NULL),
  -- 75: Dragon's Den
  (4075, 4, 75, 89, NULL, 'A cave behind the Gym, across water you Surf and Whirlpool through. After you beat Clair, pass the elder''s quiz in the shrine here and she hands over the badge. Come back with room in your party and the elder gives you a Dratini.', NULL, NULL),
  -- 76: Rising Badge (milestone)
  (4076, 4, 76, NULL, 40010, NULL, NULL, NULL),
  -- 77: Route 45
  (4077, 4, 77, 126, NULL, 'A long way south from Blackthorn City, down ledges you can''t climb back up.', NULL, NULL),
  -- 78: Dark Cave
  (4078, 4, 78, 88, NULL, 'A side trip into Dark Cave, whose east entrance opens off this route. It runs under eastern Johto to Route 31. Rock Smash, Surf and Strength get you through, and Flash lights the way. Come back out the way you came.', NULL, NULL),
  -- 79: Route 46
  (4079, 4, 79, 127, NULL, 'More ledges, down to Route 29 beside New Bark Town.', NULL, NULL),
  -- 80: New Bark Town
  (4080, 4, 80, 101, NULL, 'Professor Elm phones to ask you home, and gives you a Master Ball. Surf east from town to start for the Pokémon League.', NULL, NULL),
  -- 81: Route 27
  (4081, 4, 81, 108, NULL, 'Across the water from New Bark Town, you step into Kanto.', NULL, NULL),
  -- 82: Tohjo Falls
  (4082, 4, 82, 136, NULL, 'A small cave on the border between Johto and Kanto. You need Waterfall to climb through it.', NULL, NULL),
  -- 83: Route 26
  (4083, 4, 83, 107, NULL, 'North toward the Pokémon League. A woman in a house on the way heals your team.', NULL, NULL),
  -- 84: Victory Road
  (4084, 4, 84, 75, NULL, 'The guards at the gate check your eight badges. The cave has no trainers, but Silver stops you just before the exit.', NULL, NULL),
  -- 85: Silver (battle)
  (4085, 4, 85, 75, NULL, NULL, NULL, 4023),
  -- 86: Indigo Plateau
  (4086, 4, 86, 21, NULL, 'The last Pokémon Center and Poké Mart before the League. Once you face the Elite Four, there''s no way out until you win or lose.', NULL, NULL),
  -- 87: Pokémon League (milestone)
  (4087, 4, 87, NULL, 40015, NULL, NULL, NULL),
  -- 88: Ho-Oh (milestone)
  (4088, 4, 88, NULL, 40030, NULL, NULL, NULL),
  -- 89: Celebi (milestone)
  (4089, 4, 89, NULL, 40032, NULL, NULL, NULL),
  -- 90: New Bark Town
  (4090, 4, 90, 101, NULL, 'After the credits you wake up at home. Professor Elm gives you the S.S. Ticket for the ship to Kanto.', NULL, NULL),
  -- 91: Olivine City
  (4091, 4, 91, 102, NULL, 'Fly to Olivine City and show the S.S. Ticket at the harbour to board the S.S. Aqua.', NULL, NULL),
  -- 92: S.S. Aqua
  (4092, 4, 92, 831, NULL, 'A fast ship to Vermilion City. A gentleman has lost his granddaughter. Beat the sailor napping in a cabin so the lower deck opens, find her in the captain''s cabin, and he gives you a Metal Coat.', NULL, NULL),
  -- 93: Vermilion City
  (4093, 4, 93, 74, NULL, 'Kanto''s port. A sleeping Snorlax blocks the east exit and Diglett''s Cave. Lt. Surge''s Gym uses Electric types. The Pokémon Fan Club''s chairman gives you a Rare Candy.', NULL, NULL),
  -- 94: Thunder Badge (milestone)
  (4094, 4, 94, NULL, 40019, NULL, NULL, NULL),
  -- 95: Route 6
  (4095, 4, 95, 59, NULL, 'North to Saffron City.', NULL, NULL),
  -- 96: Saffron City
  (4096, 4, 96, 133, NULL, 'Kanto''s biggest city. Sabrina''s Gym uses Psychic types. Mr. Psychic gives you TM29 Psychic, and the Silph Co. guard an Up-Grade. The Magnet Train is stopped by trouble at the Power Plant.', NULL, NULL),
  -- 97: Marsh Badge (milestone)
  (4097, 4, 97, NULL, 40022, NULL, NULL, NULL),
  -- 98: Route 8
  (4098, 4, 98, 61, NULL, 'East to Lavender Town.', NULL, NULL),
  -- 99: Lavender Town
  (4099, 4, 99, 23, NULL, 'Pokémon Tower is now the Kanto Radio Tower, and its graves moved to the Soul House. The tower lets visitors only onto the first floor.', NULL, NULL),
  -- 100: Route 10
  (4100, 4, 100, 39, NULL, 'North of Lavender Town, to the south mouth of Rock Tunnel.', NULL, NULL),
  -- 101: Rock Tunnel
  (4101, 4, 101, 37, NULL, 'Pitch dark without Flash. Come out the north side onto Route 9.', NULL, NULL),
  -- 102: Route 9
  (4102, 4, 102, 62, NULL, 'A man in the Pokémon Center by Rock Tunnel says the Power Plant''s manager is looking for strong trainers. Surf down the river to reach it.', NULL, NULL),
  -- 103: Route 10
  (4103, 4, 103, 39, NULL, 'The Power Plant stands on the river. A thief has stolen a part from its generator, and the guard hears of a shady man around Cerulean City.', NULL, NULL),
  -- 104: Cerulean City
  (4104, 4, 104, 9, NULL, 'A man in black runs into you at the Gym door and hurries off north. The Bike Shop has moved to Goldenrod City, and Cerulean Cave has collapsed.', NULL, NULL),
  -- 105: Route 24
  (4105, 4, 105, 54, NULL, 'The man in black is a Team Rocket Grunt, waiting on Nugget Bridge. Beat him and he admits he hid the Machine Part in Cerulean Gym''s pool.', NULL, NULL),
  -- 106: Cerulean City
  (4106, 4, 106, 9, NULL, 'Search the water in the middle of the Gym for the Machine Part, then take it back to the Power Plant.', NULL, NULL),
  -- 107: Power Plant (milestone)
  (4107, 4, 107, NULL, 40038, NULL, NULL, NULL),
  -- 108: Lavender Town
  (4108, 4, 108, 23, NULL, 'The Radio Tower''s manager thanks you for the power with an EXPN Card. It tunes your Pokégear to the Poké Flute channel, which wakes sleeping Pokémon.', NULL, NULL),
  -- 109: Route 25
  (4109, 4, 109, 55, NULL, 'Fly back to Cerulean City and go north over Nugget Bridge. Six trainers in a row along the cape, with a Nugget for beating them all. Misty is on a date at the end. Interrupt it and she goes back to her Gym. Bill''s grandfather keeps the Sea Cottage.', NULL, NULL),
  -- 110: Cascade Badge (milestone)
  (4110, 4, 110, NULL, 40018, NULL, NULL, NULL),
  -- 111: Route 5
  (4111, 4, 111, 58, NULL, 'South of Cerulean City to Saffron City. The Underground Path is open again now the power is back.', NULL, NULL),
  -- 112: Saffron City
  (4112, 4, 112, 133, NULL, 'Copycat has lost her doll. Fetch it from the Pokémon Fan Club in Vermilion City and she gives you the Pass for the Magnet Train to Goldenrod City.', NULL, NULL),
  -- 113: Route 7
  (4113, 4, 113, 60, NULL, 'A short road west to Celadon City.', NULL, NULL),
  -- 114: Celadon City
  (4114, 4, 114, 6, NULL, 'Erika''s Gym uses Grass types. The Department Store sells nearly everything, and Leftovers sit in the restaurant''s trash can. Eusine is in the Pokémon Center, and speaks of a rainbow Pokémon once you have caught the three that fled the Burned Tower.', NULL, NULL),
  -- 115: Rainbow Badge (milestone)
  (4115, 4, 115, NULL, 40020, NULL, NULL, NULL),
  -- 116: Route 16
  (4116, 4, 116, 45, NULL, 'West of Celadon City, to the top of Cycling Road.', NULL, NULL),
  -- 117: Route 17
  (4117, 4, 117, 46, NULL, 'Cycling Road, a long ride downhill over the sea. You need the Bicycle.', NULL, NULL),
  -- 118: Route 18
  (4118, 4, 118, 47, NULL, 'The end of Cycling Road, leading east to Fuchsia City.', NULL, NULL),
  -- 119: Fuchsia City
  (4119, 4, 119, 18, NULL, 'Janine''s Gym uses Poison types. The Safari Zone is closed, since its Warden has gone travelling. Rocks from Cinnabar Island''s volcano block the sea route south.', NULL, NULL),
  -- 120: Soul Badge (milestone)
  (4120, 4, 120, NULL, 40021, NULL, NULL, NULL),
  -- 121: Route 15
  (4121, 4, 121, 44, NULL, 'East out of Fuchsia City.', NULL, NULL),
  -- 122: Route 14
  (4122, 4, 122, 43, NULL, 'North along the coast.', NULL, NULL),
  -- 123: Route 13
  (4123, 4, 123, 42, NULL, 'A maze of fences by the sea.', NULL, NULL),
  -- 124: Route 12
  (4124, 4, 124, 41, NULL, 'The Fishing Guru''s brother, in the house by the turn to Route 11, gives you the Super Rod.', NULL, NULL),
  -- 125: Route 11
  (4125, 4, 125, 40, NULL, 'West toward Vermilion City, to the sleeping Snorlax.', NULL, NULL),
  -- 126: Vermilion City
  (4126, 4, 126, 74, NULL, 'Tune the Pokégear radio to the Poké Flute channel beside the Snorlax and it wakes up angry. Catch it, beat it or run. Diglett''s Cave is open.', NULL, NULL),
  -- 127: Diglett's Cave
  (4127, 4, 127, 13, NULL, 'A long tunnel under Kanto to Route 2. With the sea route from Fuchsia City blocked, it''s the only way west.', NULL, NULL),
  -- 128: Route 2
  (4128, 4, 128, 49, NULL, 'Out of Diglett''s Cave, north to Pewter City. A lonely man in the house here gives you a Nugget.', NULL, NULL),
  -- 129: Pewter City
  (4129, 4, 129, 104, NULL, 'Brock''s Gym uses Rock types. The Museum is closed for renovations. An old man on the east side gives you the Silver Wing.', NULL, NULL),
  -- 130: Boulder Badge (milestone)
  (4130, 4, 130, NULL, 40017, NULL, NULL, NULL),
  -- 131: Lugia (milestone)
  (4131, 4, 131, NULL, 40031, NULL, NULL, NULL),
  -- 132: Route 3
  (4132, 4, 132, 56, NULL, 'East of Pewter City to Mt. Moon.', NULL, NULL),
  -- 133: Mt. Moon
  (4133, 4, 133, 27, NULL, 'Collapses have left one chamber between Route 3 and Route 4. Silver meets you inside for one more battle. Mt. Moon Square is at the top.', NULL, NULL),
  -- 134: Silver (battle)
  (4134, 4, 134, 27, NULL, NULL, NULL, 4038),
  -- 135: Route 4
  (4135, 4, 135, 57, NULL, 'Down the ledges to Cerulean City.', NULL, NULL),
  -- 136: Viridian City
  (4136, 4, 136, 76, NULL, 'South of Pewter City through Route 2. The Gym is open but its Leader is away. The Trainer House in the middle of town holds one battle a day.', NULL, NULL),
  -- 137: Route 1
  (4137, 4, 137, 38, NULL, 'South to Pallet Town.', NULL, NULL),
  -- 138: Pallet Town
  (4138, 4, 138, 30, NULL, 'Red''s mother and Blue''s sister Daisy live in the two houses. Professor Oak rates your Pokédex and asks you back once you have all eight Kanto badges.', NULL, NULL),
  -- 139: Route 21
  (4139, 4, 139, 51, NULL, 'Surf south from Pallet Town to Cinnabar Island.', NULL, NULL),
  -- 140: Cinnabar Island
  (4140, 4, 140, 11, NULL, 'The volcano erupted a year ago and only the Pokémon Center stands. Blue is behind it, looking at the ruins. Talk to him and he goes back to Viridian Gym.', NULL, NULL),
  -- 141: Route 20
  (4141, 4, 141, 50, NULL, 'Surf east to the Seafoam Islands, where Blaine moved his Gym.', NULL, NULL),
  -- 142: Seafoam Islands
  (4142, 4, 142, 65, NULL, 'Volcanic rock closed all but one small cave, and Blaine''s Gym is inside it.', NULL, NULL),
  -- 143: Volcano Badge (milestone)
  (4143, 4, 143, NULL, 40023, NULL, NULL, NULL),
  -- 144: Route 19
  (4144, 4, 144, 48, NULL, 'The rocks are cleared, so the sea route north to Fuchsia City is open again.', NULL, NULL),
  -- 145: Viridian City
  (4145, 4, 145, 76, NULL, 'Fly back. Blue is in his Gym now. He has no one type, and no trainers to fight first.', NULL, NULL),
  -- 146: Earth Badge (milestone)
  (4146, 4, 146, NULL, 40024, NULL, NULL, NULL),
  -- 147: Pallet Town
  (4147, 4, 147, 30, NULL, 'Tell Professor Oak you have all sixteen badges and he arranges for you to enter Mt. Silver.', NULL, NULL),
  -- 148: Route 22
  (4148, 4, 148, 52, NULL, 'West of Viridian City to the League gate, where the guards now let you through to Route 28.', NULL, NULL),
  -- 149: Route 28
  (4149, 4, 149, 109, NULL, 'The road to Mt. Silver. A retired celebrity, in a house behind a tree that needs Cut, gives you TM47 Steel Wing.', NULL, NULL),
  -- 150: Mt. Silver
  (4150, 4, 150, 98, NULL, 'A Pokémon Center stands at the foot of the mountain, the last stop before the climb.', NULL, NULL),
  -- 151: Red (milestone)
  (4151, 4, 151, NULL, 40025, NULL, NULL, NULL);

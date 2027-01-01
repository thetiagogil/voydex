-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Gold / Silver walkthrough, all 29 parts (the order the
-- story passes each place and reaches each beat, and what happens there), with
-- its location pages for the places.
-- Cross-check: the pret pokegold disassembly's map scripts for what blocks the
-- way (the Team Rocket Grunt at Azalea Gym, the odd tree on Route 36, the red
-- Gyarados, the hideout's Electrode and Vermilion City's Snorlax all leave
-- whether you catch them, beat them or run).
-- Scope: Pokémon Gold / Silver Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Gold / Silver's Story roadmap, step by step, in Red / Blue's pattern: a
-- place the walkthrough passes (location_id) or a milestone (milestone_id),
-- which sits at its own place. Johto runs from New Bark Town to the Pokémon
-- League, then Post Game walks Kanto from the S.S. Aqua to Red on Mt. Silver.
-- Places repeat where the walkthrough comes back (New Bark Town four times,
-- Cherrygrove City, Route 29, Route 30, Mahogany Town and Cerulean City three
-- times). Every Gold / Silver milestone is one step where the walkthrough
-- reaches it: the optional Burned Tower and the three Pokémon that flee it
-- before the Fog Badge, the Tin Tower and the Whirl Islands as soon as the
-- Radio Tower's wing opens one of them.
-- A place step carries a note on what happens there: who gives you what,
-- what a path needs, what blocks the way and the Gym's type. It shows in the
-- place's detail only, and never lists the Pokémon found there, which the
-- detail already shows (a blocker may be named). Only the way the story takes
-- gets places: Dark Cave, Mt. Mortar and the Goldenrod Department Store are
-- not steps.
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
  (3001, 3, 1, 101, NULL, 'Your home town in Johto. Professor Elm asks you to visit his friend Mr. Pokémon, and lets you choose a Pokémon in his lab to take along.', NULL, NULL),
  -- 2: Choose Starter (milestone)
  (3002, 3, 2, NULL, 30001, NULL, NULL, NULL),
  -- 3: Route 29
  (3003, 3, 3, 110, NULL, 'The road west to Cherrygrove City, with ledges you can only hop down. A Berry tree stands on the hill.', NULL, NULL),
  -- 4: Cherrygrove City
  (3004, 3, 4, 84, NULL, 'The Guide Gent on the east side shows you around town and gives you a Map Card for your Pokégear.', NULL, NULL),
  -- 5: Route 30
  (3005, 3, 5, 111, NULL, 'Runs north from Cherrygrove City. Two trainers are in the middle of a battle on the west path, so take the east path to Mr. Pokémon''s house.', NULL, NULL),
  -- 6: Receive Pokédex (milestone)
  (3006, 3, 6, NULL, 30002, NULL, NULL, NULL),
  -- 7: Route 30
  (3007, 3, 7, 111, NULL, 'Professor Elm phones in a panic as you step outside. Head back south to New Bark Town.', NULL, NULL),
  -- 8: Cherrygrove City
  (3008, 3, 8, 84, NULL, 'A red-haired boy stops you on the east side of town and battles you. He has a Pokémon from Professor Elm''s lab.', NULL, NULL),
  -- 9: Route 29
  (3009, 3, 9, 110, NULL, 'Back east to New Bark Town with the Mystery Egg.', NULL, NULL),
  -- 10: New Bark Town
  (3010, 3, 10, 101, NULL, 'A police officer is in the lab. One of Professor Elm''s Pokémon was stolen. Give Elm the Mystery Egg and his aide hands you five Poké Balls. Your mom offers to save part of your prize money.', NULL, NULL),
  -- 11: Route 29
  (3011, 3, 11, 110, NULL, 'West again, now with Poké Balls to catch Pokémon on the way.', NULL, NULL),
  -- 12: Cherrygrove City
  (3012, 3, 12, 84, NULL, 'The Poké Mart sells Poké Balls from now on.', NULL, NULL),
  -- 13: Silver (battle)
  (3013, 3, 13, 84, NULL, NULL, NULL, 3001),
  -- 14: Route 30
  (3014, 3, 14, 111, NULL, 'The battle on the west path is over, so the way north to Route 31 is open.', NULL, NULL),
  -- 15: Route 31
  (3015, 3, 15, 112, NULL, 'A short road west to Violet City. Dark Cave opens off it, too dark and too blocked to explore for now.', NULL, NULL),
  -- 16: Violet City
  (3016, 3, 16, 138, NULL, 'An old town with a Pokémon school. Falkner''s Gym uses Flying types. After you win, Professor Elm''s aide waits in the Pokémon Center with a Togepi Egg for you to carry.', NULL, NULL),
  -- 17: Sprout Tower
  (3017, 3, 17, 135, NULL, 'A swaying pagoda full of Sages, north of town. Beat the Elder at the top and he gives you HM05 Flash.', NULL, NULL),
  -- 18: Zephyr Badge (milestone)
  (3018, 3, 18, NULL, 30003, NULL, NULL, NULL),
  -- 19: Route 32
  (3019, 3, 19, 113, NULL, 'A long road south of Violet City. A man near the end tries to sell you a SlowpokeTail. The Fisherman in the Pokémon Center gives you an Old Rod.', NULL, NULL),
  -- 20: Ruins of Alph
  (3020, 3, 20, 130, NULL, 'Old ruins west of Route 32. Solve the tile puzzle in the first chamber and the floor drops you into a hall of strange Pokémon. The three chambers left need Surf, and one of them Strength too.', NULL, NULL),
  -- 21: Union Cave
  (3021, 3, 21, 137, NULL, 'A cave between Route 32 and Route 33. Its lower floors are flooded, so they wait until you can Surf.', NULL, NULL),
  -- 22: Route 33
  (3022, 3, 22, 114, NULL, 'A short road from Union Cave into Azalea Town.', NULL, NULL),
  -- 23: Azalea Town
  (3023, 3, 23, 80, NULL, 'Bugsy''s Gym uses Bug types, but a Team Rocket Grunt stands in front of it. Kurt, who makes Poké Balls from Apricorns, runs off to the Slowpoke Well to stop Team Rocket.', NULL, NULL),
  -- 24: Slowpoke Well (milestone)
  (3024, 3, 24, NULL, 30033, NULL, NULL, NULL),
  -- 25: Hive Badge (milestone)
  (3025, 3, 25, NULL, 30004, NULL, NULL, NULL),
  -- 26: Azalea Town
  (3026, 3, 26, 80, NULL, 'Silver catches up with you at the west exit and battles you before you can reach Ilex Forest.', NULL, NULL),
  -- 27: Silver (battle)
  (3027, 3, 27, 80, NULL, NULL, NULL, 3004),
  -- 28: Ilex Forest (milestone)
  (3028, 3, 28, NULL, 30034, NULL, NULL, NULL),
  -- 29: Route 34
  (3029, 3, 29, 115, NULL, 'North of Ilex Forest. The Day Care couple here raise up to two Pokémon for you, and may find an Egg.', NULL, NULL),
  -- 30: Goldenrod City
  (3030, 3, 30, 91, NULL, 'Johto''s biggest city. The Bike Shop lends you a Bicycle for free, and the Radio Tower''s quiz wins you a Radio Card. Whitney''s Gym uses Normal types. After you win, the flower shop next door gives you the SquirtBottle.', NULL, NULL),
  -- 31: Goldenrod Department Store
  (3031, 3, 31, 92, NULL, 'A side trip to the largest shop in Johto, where nearly any item a trainer could want is for sale.', NULL, NULL),
  -- 32: Plain Badge (milestone)
  (3032, 3, 32, NULL, 30005, NULL, NULL, NULL),
  -- 33: Route 35
  (3033, 3, 33, 116, NULL, 'North of Goldenrod City. The guard in the gate asks you to carry his Spearow, which holds Mail, to his friend on Route 31.', NULL, NULL),
  -- 34: National Park
  (3034, 3, 34, 100, NULL, 'A park between Route 35 and Route 36. The Bug-Catching Contest runs here on Tuesdays, Thursdays and Saturdays.', NULL, NULL),
  -- 35: Route 36
  (3035, 3, 35, 117, NULL, 'An odd tree blocks the road in every direction. Use the SquirtBottle on it and it attacks. Catch it, beat it or run, and the way is clear. A man nearby then gives you TM08 Rock Smash.', NULL, NULL),
  -- 36: Route 37
  (3036, 3, 36, 118, NULL, 'A short road north to Ecruteak City.', NULL, NULL),
  -- 37: Ecruteak City
  (3037, 3, 37, 90, NULL, 'An old city with two towers. Beat the five Kimono Girls in the Dance Theater and a gentleman gives you HM03 Surf. A man in the southwest house gives you an Itemfinder. Morty''s Gym uses Ghost types. Meet Bill in the Pokémon Center, then visit his house in Goldenrod City and he gives you an Eevee.', NULL, NULL),
  -- 38: Burned Tower (milestone)
  (3038, 3, 38, NULL, 30026, NULL, NULL, NULL),
  -- 39: Roaming Raikou (milestone)
  (3039, 3, 39, NULL, 30028, NULL, NULL, NULL),
  -- 40: Roaming Entei (milestone)
  (3040, 3, 40, NULL, 30029, NULL, NULL, NULL),
  -- 41: Roaming Suicune (milestone)
  (3041, 3, 41, NULL, 30030, NULL, NULL, NULL),
  -- 42: Fog Badge (milestone)
  (3042, 3, 42, NULL, 30006, NULL, NULL, NULL),
  -- 43: Route 38
  (3043, 3, 43, 119, NULL, 'West of Ecruteak City, toward the coast.', NULL, NULL),
  -- 44: Route 39
  (3044, 3, 44, 120, NULL, 'Moomoo Farm sits along this road. Its sick Miltank needs seven Berries, and the farmer thanks you with TM13 Snore.', NULL, NULL),
  -- 45: Olivine City
  (3045, 3, 45, 102, NULL, 'A port town. Jasmine is away from her Gym, nursing a sick Pokémon at the top of the Lighthouse, and asks you to fetch medicine from Cianwood City. A sailor in the café gives you HM04 Strength, and the Fisherman south of the Gym a Good Rod.', NULL, NULL),
  -- 46: Route 40
  (3046, 3, 46, 121, NULL, 'Surf west from Olivine City''s beach.', NULL, NULL),
  -- 47: Route 41
  (3047, 3, 47, 122, NULL, 'Open sea south to Cianwood City, full of Swimmers. The Whirl Islands lie in the middle, ringed by whirlpools you can''t cross yet.', NULL, NULL),
  -- 48: Cianwood City
  (3048, 3, 48, 85, NULL, 'An island town. The pharmacy gives you the SecretPotion for Jasmine. Chuck''s Gym uses Fighting types. After you win, his wife outside gives you HM02 Fly. A man in town asks you to look after his Shuckle.', NULL, NULL),
  -- 49: Storm Badge (milestone)
  (3049, 3, 49, NULL, 30007, NULL, NULL, NULL),
  -- 50: Olivine City
  (3050, 3, 50, 102, NULL, 'Fly back and climb the Lighthouse with the SecretPotion.', NULL, NULL),
  -- 51: Olivine Lighthouse (milestone)
  (3051, 3, 51, NULL, 30035, NULL, NULL, NULL),
  -- 52: Mineral Badge (milestone)
  (3052, 3, 52, NULL, 30008, NULL, NULL, NULL),
  -- 53: Ecruteak City
  (3053, 3, 53, 90, NULL, 'Fly back to Ecruteak City and take the east exit to Route 42.', NULL, NULL),
  -- 54: Route 42
  (3054, 3, 54, 123, NULL, 'East of Ecruteak City, across ponds you Surf over. Mt. Mortars three entrances open off this road.', NULL, NULL),
  -- 55: Mt. Mortar
  (3055, 3, 55, 97, NULL, 'A side trip into the cave. Its deeper parts need Surf, Strength and Waterfall, so not every area opens on the first visit. Beat the Karate King deep inside and he gives you a Tyrogue.', NULL, NULL),
  -- 56: Mahogany Town
  (3056, 3, 56, 824, NULL, 'A quiet mountain town. One man blocks the road east, and another blocks the Gym and tells you to go and see the Lake of Rage. The souvenir shop looks shady.', NULL, NULL),
  -- 57: Route 43
  (3057, 3, 57, 124, NULL, 'North to the Lake of Rage. Team Rocket Grunts in the gate charge a toll of 1,000 Pokédollars. The long way round through the tall grass avoids them.', NULL, NULL),
  -- 58: Lake of Rage (milestone)
  (3058, 3, 58, NULL, 30036, NULL, NULL, NULL),
  -- 59: Route 43
  (3059, 3, 59, 124, NULL, 'Back south to Mahogany Town, where Lance said to meet him.', NULL, NULL),
  -- 60: Mahogany Town
  (3060, 3, 60, 824, NULL, 'Lance''s Dragonite is blasting the shopkeeper when you walk into the souvenir shop. A hidden stairway leads down to Team Rocket''s hideout.', NULL, NULL),
  -- 61: Team Rocket HQ (milestone)
  (3061, 3, 61, NULL, 30037, NULL, NULL, NULL),
  -- 62: Glacier Badge (milestone)
  (3062, 3, 62, NULL, 30009, NULL, NULL, NULL),
  -- 63: Goldenrod City
  (3063, 3, 63, 91, NULL, 'Professor Elm phones about strange broadcasts, so fly back to Goldenrod City. Team Rocket has taken over the city and the Radio Tower. The man in the Director''s office is a fake, and he gives up the Basement Key when you beat him.', NULL, NULL),
  -- 64: Petrel (battle)
  (3064, 3, 64, 829, NULL, NULL, NULL, 3016),
  -- 65: Goldenrod Underground
  (3065, 3, 65, 830, NULL, 'Enter from the north and unlock the door with the Basement Key. Silver waits in the basement. Past the shutter switches, the real Director is held in the warehouse and gives you the Card Key.', NULL, NULL),
  -- 66: Silver (battle)
  (3066, 3, 66, 830, NULL, NULL, NULL, 3017),
  -- 67: Radio Tower (milestone)
  (3067, 3, 67, NULL, 30027, NULL, NULL, NULL),
  -- 68: Ho-Oh (milestone)
  (3068, 3, 68, NULL, 30031, NULL, NULL, NULL),
  -- 69: Lugia (milestone)
  (3069, 3, 69, NULL, 30032, NULL, NULL, NULL),
  -- 70: Mahogany Town
  (3070, 3, 70, 824, NULL, 'Fly back to Mahogany Town. With Team Rocket gone, the man blocking the road east has left.', NULL, NULL),
  -- 71: Route 44
  (3071, 3, 71, 125, NULL, 'East of Mahogany Town, toward the Ice Path.', NULL, NULL),
  -- 72: Ice Path
  (3072, 3, 72, 93, NULL, 'A frozen cave where you slide until something stops you. Push four boulders down the holes with Strength to cross. HM07 Waterfall lies on the first floor.', NULL, NULL),
  -- 73: Blackthorn City
  (3073, 3, 73, 82, NULL, 'A mountain town of Dragon trainers. Clair''s Gym uses Dragon types. The Move Deleter here makes a Pokémon forget a move, HM moves included.', NULL, NULL),
  -- 74: Dragon's Den
  (3074, 3, 74, 89, NULL, 'A cave behind the Gym, across water you Surf and Whirlpool through. After you beat Clair, find the Dragon Fang here and she hands over the badge.', NULL, NULL),
  -- 75: Rising Badge (milestone)
  (3075, 3, 75, NULL, 30010, NULL, NULL, NULL),
  -- 76: Route 45
  (3076, 3, 76, 126, NULL, 'A long way south from Blackthorn City, down ledges you can''t climb back up.', NULL, NULL),
  -- 77: Dark Cave
  (3077, 3, 77, 88, NULL, 'A side trip into Dark Cave, whose east entrance opens off this route. It runs under eastern Johto to Route 31. Rock Smash, Surf and Strength get you through, and Flash lights the way. Come back out the way you came.', NULL, NULL),
  -- 78: Route 46
  (3078, 3, 78, 127, NULL, 'More ledges, down to Route 29 beside New Bark Town.', NULL, NULL),
  -- 79: New Bark Town
  (3079, 3, 79, 101, NULL, 'Professor Elm phones to ask you home, and gives you a Master Ball. Surf east from town to start for the Pokémon League.', NULL, NULL),
  -- 80: Route 27
  (3080, 3, 80, 108, NULL, 'Across the water from New Bark Town, you step into Kanto.', NULL, NULL),
  -- 81: Tohjo Falls
  (3081, 3, 81, 136, NULL, 'A small cave on the border between Johto and Kanto. You need Waterfall to climb through it.', NULL, NULL),
  -- 82: Route 26
  (3082, 3, 82, 107, NULL, 'North toward the Pokémon League. A woman in a house on the way heals your team.', NULL, NULL),
  -- 83: Victory Road
  (3083, 3, 83, 75, NULL, 'The guards at the gate check your eight badges. The cave has no trainers, but Silver stops you just before the exit.', NULL, NULL),
  -- 84: Silver (battle)
  (3084, 3, 84, 75, NULL, NULL, NULL, 3026),
  -- 85: Indigo Plateau
  (3085, 3, 85, 21, NULL, 'The last Pokémon Center and Poké Mart before the League. Once you face the Elite Four, there''s no way out until you win or lose.', NULL, NULL),
  -- 86: Pokémon League (milestone)
  (3086, 3, 86, NULL, 30015, NULL, NULL, NULL),
  -- 87: New Bark Town
  (3087, 3, 87, 101, NULL, 'After the credits you wake up at home. Professor Elm gives you the S.S. Ticket for the ship to Kanto.', NULL, NULL),
  -- 88: Olivine City
  (3088, 3, 88, 102, NULL, 'Fly to Olivine City and show the S.S. Ticket at the harbour to board the S.S. Aqua.', NULL, NULL),
  -- 89: S.S. Aqua
  (3089, 3, 89, 831, NULL, 'A fast ship to Vermilion City. A gentleman has lost his granddaughter. Beat the sailor napping in a cabin so the lower deck opens, find her in the captain''s cabin, and he gives you a Metal Coat.', NULL, NULL),
  -- 90: Vermilion City
  (3090, 3, 90, 74, NULL, 'Kanto''s port. A sleeping Snorlax blocks the east exit and Diglett''s Cave. Lt. Surge''s Gym uses Electric types. The Pokémon Fan Club''s chairman gives you a Rare Candy.', NULL, NULL),
  -- 91: Thunder Badge (milestone)
  (3091, 3, 91, NULL, 30019, NULL, NULL, NULL),
  -- 92: Route 6
  (3092, 3, 92, 59, NULL, 'North to Saffron City.', NULL, NULL),
  -- 93: Saffron City
  (3093, 3, 93, 133, NULL, 'Kanto''s biggest city. Sabrina''s Gym uses Psychic types. Mr. Psychic gives you TM29 Psychic, and the Silph Co. guard an Up-Grade. The Magnet Train is stopped by trouble at the Power Plant.', NULL, NULL),
  -- 94: Marsh Badge (milestone)
  (3094, 3, 94, NULL, 30022, NULL, NULL, NULL),
  -- 95: Route 8
  (3095, 3, 95, 61, NULL, 'East to Lavender Town.', NULL, NULL),
  -- 96: Lavender Town
  (3096, 3, 96, 23, NULL, 'Pokémon Tower is now the Kanto Radio Tower, and its graves moved to the Soul House. The tower lets visitors only onto the first floor.', NULL, NULL),
  -- 97: Route 10
  (3097, 3, 97, 39, NULL, 'North of Lavender Town, to the south mouth of Rock Tunnel.', NULL, NULL),
  -- 98: Rock Tunnel
  (3098, 3, 98, 37, NULL, 'Pitch dark without Flash. Come out the north side onto Route 9.', NULL, NULL),
  -- 99: Route 9
  (3099, 3, 99, 62, NULL, 'A man in the Pokémon Center by Rock Tunnel says the Power Plant''s manager is looking for strong trainers. Surf down the river to reach it.', NULL, NULL),
  -- 100: Route 10
  (3100, 3, 100, 39, NULL, 'The Power Plant stands on the river. A thief has stolen a part from its generator, and the guard hears of a shady man around Cerulean City.', NULL, NULL),
  -- 101: Cerulean City
  (3101, 3, 101, 9, NULL, 'A man in black runs into you at the Gym door and hurries off north. The Bike Shop has moved to Goldenrod City, and Cerulean Cave has collapsed.', NULL, NULL),
  -- 102: Route 24
  (3102, 3, 102, 54, NULL, 'The man in black is a Team Rocket Grunt, waiting on Nugget Bridge. Beat him and he admits he hid the Machine Part in Cerulean Gym''s pool.', NULL, NULL),
  -- 103: Cerulean City
  (3103, 3, 103, 9, NULL, 'Search the water in the middle of the Gym for the Machine Part, then take it back to the Power Plant.', NULL, NULL),
  -- 104: Power Plant (milestone)
  (3104, 3, 104, NULL, 30038, NULL, NULL, NULL),
  -- 105: Lavender Town
  (3105, 3, 105, 23, NULL, 'The Radio Tower''s manager thanks you for the power with an EXPN Card. It tunes your Pokégear to the Poké Flute channel, which wakes sleeping Pokémon.', NULL, NULL),
  -- 106: Route 25
  (3106, 3, 106, 55, NULL, 'Fly back to Cerulean City and go north over Nugget Bridge. Six trainers in a row along the cape, with a Nugget for beating them all. Misty is on a date at the end. Interrupt it and she goes back to her Gym. Bill''s grandfather keeps the Sea Cottage.', NULL, NULL),
  -- 107: Cascade Badge (milestone)
  (3107, 3, 107, NULL, 30018, NULL, NULL, NULL),
  -- 108: Route 5
  (3108, 3, 108, 58, NULL, 'South of Cerulean City to Saffron City. The Underground Path is open again now the power is back.', NULL, NULL),
  -- 109: Saffron City
  (3109, 3, 109, 133, NULL, 'Copycat has lost her doll. Fetch it from the Pokémon Fan Club in Vermilion City and she gives you the Pass for the Magnet Train to Goldenrod City.', NULL, NULL),
  -- 110: Route 7
  (3110, 3, 110, 60, NULL, 'A short road west to Celadon City.', NULL, NULL),
  -- 111: Celadon City
  (3111, 3, 111, 6, NULL, 'Erika''s Gym uses Grass types. The Department Store sells nearly everything, and Leftovers sit in the restaurant''s trash can.', NULL, NULL),
  -- 112: Rainbow Badge (milestone)
  (3112, 3, 112, NULL, 30020, NULL, NULL, NULL),
  -- 113: Route 16
  (3113, 3, 113, 45, NULL, 'West of Celadon City, to the top of Cycling Road.', NULL, NULL),
  -- 114: Route 17
  (3114, 3, 114, 46, NULL, 'Cycling Road, a long ride downhill over the sea. You need the Bicycle.', NULL, NULL),
  -- 115: Route 18
  (3115, 3, 115, 47, NULL, 'The end of Cycling Road, leading east to Fuchsia City.', NULL, NULL),
  -- 116: Fuchsia City
  (3116, 3, 116, 18, NULL, 'Janine''s Gym uses Poison types. The Safari Zone is closed, since its Warden has gone travelling. Rocks from Cinnabar Island''s volcano block the sea route south.', NULL, NULL),
  -- 117: Soul Badge (milestone)
  (3117, 3, 117, NULL, 30021, NULL, NULL, NULL),
  -- 118: Route 15
  (3118, 3, 118, 44, NULL, 'East out of Fuchsia City.', NULL, NULL),
  -- 119: Route 14
  (3119, 3, 119, 43, NULL, 'North along the coast.', NULL, NULL),
  -- 120: Route 13
  (3120, 3, 120, 42, NULL, 'A maze of fences by the sea.', NULL, NULL),
  -- 121: Route 12
  (3121, 3, 121, 41, NULL, 'The Fishing Guru''s brother, in the house by the turn to Route 11, gives you the Super Rod.', NULL, NULL),
  -- 122: Route 11
  (3122, 3, 122, 40, NULL, 'West toward Vermilion City, to the sleeping Snorlax.', NULL, NULL),
  -- 123: Vermilion City
  (3123, 3, 123, 74, NULL, 'Tune the Pokégear radio to the Poké Flute channel beside the Snorlax and it wakes up angry. Catch it, beat it or run. Diglett''s Cave is open.', NULL, NULL),
  -- 124: Diglett's Cave
  (3124, 3, 124, 13, NULL, 'A long tunnel under Kanto to Route 2. With the sea route from Fuchsia City blocked, it''s the only way west.', NULL, NULL),
  -- 125: Route 2
  (3125, 3, 125, 49, NULL, 'Out of Diglett''s Cave, north to Pewter City. A lonely man in the house here gives you a Nugget.', NULL, NULL),
  -- 126: Pewter City
  (3126, 3, 126, 104, NULL, 'Brock''s Gym uses Rock types. The Museum is closed for renovations. An old man on the east side gives you the Silver Wing in Gold or the Rainbow Wing in Silver.', NULL, NULL),
  -- 127: Boulder Badge (milestone)
  (3127, 3, 127, NULL, 30017, NULL, NULL, NULL),
  -- 128: Route 3
  (3128, 3, 128, 56, NULL, 'East of Pewter City to Mt. Moon.', NULL, NULL),
  -- 129: Mt. Moon
  (3129, 3, 129, 27, NULL, 'Collapses have left one chamber between Route 3 and Route 4. Silver meets you inside for one more battle. Mt. Moon Square is at the top.', NULL, NULL),
  -- 130: Silver (battle)
  (3130, 3, 130, 27, NULL, NULL, NULL, 3038),
  -- 131: Route 4
  (3131, 3, 131, 57, NULL, 'Down the ledges to Cerulean City.', NULL, NULL),
  -- 132: Viridian City
  (3132, 3, 132, 76, NULL, 'South of Pewter City through Route 2. The Gym is open but its Leader is away. The Trainer House in the middle of town holds one battle a day.', NULL, NULL),
  -- 133: Route 1
  (3133, 3, 133, 38, NULL, 'South to Pallet Town.', NULL, NULL),
  -- 134: Pallet Town
  (3134, 3, 134, 30, NULL, 'Red''s mother and Blue''s sister Daisy live in the two houses. Professor Oak rates your Pokédex and asks you back once you have all eight Kanto badges.', NULL, NULL),
  -- 135: Route 21
  (3135, 3, 135, 51, NULL, 'Surf south from Pallet Town to Cinnabar Island.', NULL, NULL),
  -- 136: Cinnabar Island
  (3136, 3, 136, 11, NULL, 'The volcano erupted a year ago and only the Pokémon Center stands. Blue is behind it, looking at the ruins. Talk to him and he goes back to Viridian Gym.', NULL, NULL),
  -- 137: Route 20
  (3137, 3, 137, 50, NULL, 'Surf east to the Seafoam Islands, where Blaine moved his Gym.', NULL, NULL),
  -- 138: Seafoam Islands
  (3138, 3, 138, 65, NULL, 'Volcanic rock closed all but one small cave, and Blaine''s Gym is inside it.', NULL, NULL),
  -- 139: Volcano Badge (milestone)
  (3139, 3, 139, NULL, 30023, NULL, NULL, NULL),
  -- 140: Route 19
  (3140, 3, 140, 48, NULL, 'The rocks are cleared, so the sea route north to Fuchsia City is open again.', NULL, NULL),
  -- 141: Viridian City
  (3141, 3, 141, 76, NULL, 'Fly back. Blue is in his Gym now. He has no one type, and no trainers to fight first.', NULL, NULL),
  -- 142: Earth Badge (milestone)
  (3142, 3, 142, NULL, 30024, NULL, NULL, NULL),
  -- 143: Pallet Town
  (3143, 3, 143, 30, NULL, 'Tell Professor Oak you have all sixteen badges and he arranges for you to enter Mt. Silver.', NULL, NULL),
  -- 144: Route 22
  (3144, 3, 144, 52, NULL, 'West of Viridian City to the League gate, where the guards now let you through to Route 28.', NULL, NULL),
  -- 145: Route 28
  (3145, 3, 145, 109, NULL, 'The road to Mt. Silver. A retired celebrity, in a house behind a tree that needs Cut, gives you TM47 Steel Wing.', NULL, NULL),
  -- 146: Mt. Silver
  (3146, 3, 146, 98, NULL, 'A Pokémon Center stands at the foot of the mountain, the last stop before the climb.', NULL, NULL),
  -- 147: Red (milestone)
  (3147, 3, 147, NULL, 30025, NULL, NULL, NULL);

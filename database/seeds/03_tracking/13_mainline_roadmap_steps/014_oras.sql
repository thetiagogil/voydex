-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Omega Ruby / Alpha Sapphire walkthrough, all 25 parts
-- (the order the story passes each place and reaches each beat, and what
-- happens there), with its location pages for the places.
-- Scope: Pokémon Omega Ruby / Alpha Sapphire Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Omega Ruby / Alpha Sapphire's Story roadmap, step by step, in Red / Blue's
-- pattern: a place the walkthrough passes (location_id) or a milestone
-- (milestone_id), which sits at its own place. Places repeat where the
-- walkthrough comes back. It is Ruby / Sapphire's route with the remake's
-- own story, and a place keeps Ruby / Sapphire's note where the game plays
-- the same there. The Delta Episode and the legendary Pokémon come after the
-- League.
-- A place step carries a note on what happens there. It shows in the place's
-- detail only, and never lists the Pokémon found there, which the detail
-- already shows. Where the two versions differ, each game gets its own note
-- in 16_mainline_roadmap_step_game_notes.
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
  -- 1: Littleroot Town
  (14001, 14, 1, 158, NULL, 'Your new home town. You arrive in the back of the moving truck and set the clock in your room. Professor Birch and your rival, May or Brendan, live next door.', NULL, NULL),
  -- 2: Route 101
  (14002, 14, 2, 201, NULL, 'North of Littleroot Town. Professor Birch is running from a wild Pokémon here, and his bag lies on the ground.', NULL, NULL),
  -- 3: Choose Starter (milestone)
  (14003, 14, 3, NULL, 140001, NULL, NULL, NULL),
  -- 4: Littleroot Town
  (14004, 14, 4, 158, NULL, 'Professor Birch takes you back to his lab and lets you keep the Pokémon. He sends you to find your rival on Route 103.', NULL, NULL),
  -- 5: Route 101
  (14005, 14, 5, 201, NULL, 'North again to Oldale Town.', NULL, NULL),
  -- 6: Oldale Town
  (14006, 14, 6, 832, NULL, 'A small town. The Poké Mart clerk shows you the shop and hands you a free Potion. A man studying footprints blocks the road west.', NULL, NULL),
  -- 7: Route 103
  (14007, 14, 7, 203, NULL, 'Your rival is at the north end, studying wild Pokémon, and battles you.', NULL, NULL),
  -- 8: May / Brendan (battle)
  (14008, 14, 8, 203, NULL, NULL, NULL, 14001),
  -- 9: Oldale Town
  (14009, 14, 9, 832, NULL, 'Back through town on the way to the lab.', NULL, NULL),
  -- 10: Route 101
  (14010, 14, 10, 201, NULL, 'South to Littleroot Town, hopping down the ledges.', NULL, NULL),
  -- 11: Receive Pokédex (milestone)
  (14011, 14, 11, NULL, 140002, NULL, NULL, NULL),
  -- 12: Route 101
  (14012, 14, 12, 201, NULL, 'Your rival catches up with you on the way north and hands you the DexNav from the professor. After the credits, Professor Birch waits on this route with a Johto starter for you, then an Unova one after the Delta Episode and a Sinnoh one after your second Hall of Fame.', NULL, NULL),
  -- 13: Oldale Town
  (14013, 14, 13, 832, NULL, 'The man has finished his sketch, so the road west is open. The footprints were his own.', NULL, NULL),
  -- 14: Route 102
  (14014, 14, 14, 202, NULL, 'West of Oldale Town to Petalburg City. Berry trees grow in the soft soil on the north side.', NULL, NULL),
  -- 15: Petalburg City
  (14015, 14, 15, 199, NULL, 'Your father Norman leads the Gym here, but he won''t battle you until you have four badges. He asks you to help a sickly boy, Wally, catch his first Pokémon.', NULL, NULL),
  -- 16: Route 104
  (14016, 14, 16, 204, NULL, 'Along the beach, past Mr. Briney''s cottage, to Petalburg Woods.', NULL, NULL),
  -- 17: Petalburg Woods
  (14017, 14, 17, 200, NULL, 'A Devon researcher is attacked by a Team Magma Grunt in Omega Ruby or a Team Aqua Grunt in Alpha Sapphire. Beat the Grunt and the researcher gives you an Exp. Share.', NULL, NULL),
  -- 18: Route 104
  (14018, 14, 18, 204, NULL, 'North of the woods, the Pretty Petal flower shop gives you the Wailmer Pail for watering Berries.', NULL, NULL),
  -- 19: Rustboro City
  (14019, 14, 19, 235, NULL, 'A city of stone, home of the Devon Corporation. Roxanne''s Gym uses Rock types. The Cutter, in the house west of the Pokémon Center, gives you HM01 Cut, and the school''s teacher a Quick Claw.', NULL, NULL),
  -- 20: Stone Badge (milestone)
  (14020, 14, 20, NULL, 140003, NULL, NULL, NULL),
  -- 21: Route 116
  (14021, 14, 21, 216, NULL, 'A Grunt has robbed the Devon researcher and run this way. At the tunnel''s mouth, an old man says the thief took his Wingull too.', NULL, NULL),
  -- 22: Rusturf Tunnel (milestone)
  (14022, 14, 22, NULL, 140034, NULL, NULL, NULL),
  -- 23: Route 116
  (14023, 14, 23, 216, NULL, 'Back down the road to Rustboro City with the Devon Parts.', NULL, NULL),
  -- 24: Rustboro City
  (14024, 14, 24, 235, NULL, 'The researcher takes you into the Devon Corporation to meet his boss. Mr. Briney can sail you to Dewford Town.', NULL, NULL),
  -- 25: Devon Corporation
  (14025, 14, 25, 148, NULL, 'On the third floor, Mr. Stone, Devon''s president, adds the BuzzNav to your PokéNav Plus and gives you a Letter for Steven in Dewford Town and the parts to take to Slateport City.', NULL, NULL),
  -- 26: Route 104
  (14026, 14, 26, 204, NULL, 'South out of Rustboro City to the woods.', NULL, NULL),
  -- 27: Petalburg Woods
  (14027, 14, 27, 200, NULL, 'Back south through the woods to the beach.', NULL, NULL),
  -- 28: Route 104
  (14028, 14, 28, 204, NULL, 'Mr. Briney, at his cottage on the beach, sails you to Dewford Town.', NULL, NULL),
  -- 29: Dewford Town
  (14029, 14, 29, 149, NULL, 'A small island town. Brawly''s Gym uses Fighting types and is pitch dark inside. The Fisherman east of the Gym gives you an Old Rod.', NULL, NULL),
  -- 30: Knuckle Badge (milestone)
  (14030, 14, 30, NULL, 140004, NULL, NULL, NULL),
  -- 31: Route 106
  (14031, 14, 31, 206, NULL, 'The beach west of Dewford Town leads to Granite Cave.', NULL, NULL),
  -- 32: Granite Cave
  (14032, 14, 32, 154, NULL, 'A Hiker near the entrance gives you TM70 Flash. Steven is in the far room, looking at an old wall painting. Hand him the Letter and he gives you TM51 Steel Wing.', NULL, NULL),
  -- 33: Dewford Town
  (14033, 14, 33, 149, NULL, 'Mr. Briney waits at the pier to sail you on to Slateport City.', NULL, NULL),
  -- 34: Route 109
  (14034, 14, 34, 209, NULL, 'The beach south of Slateport City. Beat the trainers in the Seashore House and the owner gives you six bottles of Soda Pop.', NULL, NULL),
  -- 35: Slateport City
  (14035, 14, 35, 244, NULL, 'A port with an open-air market. Captain Stern is away from his shipyard, and a line of Grunts waits outside the Oceanic Museum. On your way out north, Lisia, the contest star, hands you a Contest Pass and a Pokéblock Kit. Enter one contest and a breeder gives you a Cosplay Pikachu.', NULL, NULL),
  -- 36: Contest Hall
  (14036, 14, 36, 146, NULL, 'A side trip to Slateport''s Contest Hall, where Contest Spectaculars are held. Verdanturf Town, Fallarbor Town and Lilycove City have one too.', NULL, NULL),
  -- 37: Oceanic Museum (milestone)
  (14037, 14, 37, NULL, 140035, NULL, NULL, NULL),
  -- 38: Route 110
  (14038, 14, 38, 210, NULL, 'North to Mauville City under the Cycling Road. The Trick House stands near the turn to Route 103. Your rival stops you for a battle.', NULL, NULL),
  -- 39: May / Brendan (battle)
  (14039, 14, 39, 210, NULL, NULL, NULL, 14004),
  -- 40: Mauville City
  (14040, 14, 40, 837, NULL, 'The crossroads of Hoenn, now one big indoor mall. Rydel gives you a free bike, the Mach Bike or the Acro Bike, and swaps it whenever you ask. Wally asks you for a battle in front of the Gym, and his uncle then gives you HM06 Rock Smash. Wattson''s Gym uses Electric types.', NULL, NULL),
  -- 41: Wally (battle)
  (14041, 14, 41, 837, NULL, NULL, NULL, 14005),
  -- 42: Dynamo Badge (milestone)
  (14042, 14, 42, NULL, 140005, NULL, NULL, NULL),
  -- 43: Route 117
  (14043, 14, 43, 217, NULL, 'West of Mauville City. The Day Care here raises up to two Pokémon and may find an Egg.', NULL, NULL),
  -- 44: Verdanturf Town
  (14044, 14, 44, 839, NULL, 'A quiet town with clean air, where Wally is staying with his relatives. His cousin Wanda worries about her boyfriend, who is digging in Rusturf Tunnel.', NULL, NULL),
  -- 45: Rusturf Tunnel
  (14045, 14, 45, 236, NULL, 'Break the rocks in the tunnel with Rock Smash to bring Wanda and her boyfriend together. The tunnel becomes a shortcut to Rustboro City.', NULL, NULL),
  -- 46: Verdanturf Town
  (14046, 14, 46, 839, NULL, 'Back the way you came.', NULL, NULL),
  -- 47: Route 117
  (14047, 14, 47, 217, NULL, 'East again to Mauville City.', NULL, NULL),
  -- 48: Mauville City
  (14048, 14, 48, 837, NULL, 'Take the north exit onto Route 111.', NULL, NULL),
  -- 49: Route 111
  (14049, 14, 49, 211, NULL, 'North of Mauville City, past rocks that need Rock Smash. The Winstrate family battles you four times in a row for a Macho Brace. A sandstorm closes the desert, so turn west onto Route 112.', NULL, NULL),
  -- 50: Route 112
  (14050, 14, 50, 212, NULL, 'Your rival heals your team and gives you HM04 Strength. Grunts block the cable car up Mt. Chimney, so go through the Fiery Path.', NULL, NULL),
  -- 51: Fiery Path
  (14051, 14, 51, 152, NULL, 'A hot tunnel through the foot of Mt. Chimney. Boulders that need Strength close its side paths.', NULL, NULL),
  -- 52: Route 111
  (14052, 14, 52, 211, NULL, 'North of the desert. Aarune shows you how to make a Secret Base and gives you TM94 Secret Power. An old woman''s house heals your team.', NULL, NULL),
  -- 53: Route 113
  (14053, 14, 53, 213, NULL, 'Always under falling volcanic ash. The Glass Workshop gives you a Soot Sack and trades the ash you gather for glass items.', NULL, NULL),
  -- 54: Fallarbor Town
  (14054, 14, 54, 840, NULL, 'A farming town. Lanette, who runs the Pokémon Storage System, is at the Pokémon Center''s PC. The Move Reminder teaches a forgotten move again for a Heart Scale. Professor Cozmo has gone to Meteor Falls with some strangers.', NULL, NULL),
  -- 55: Route 114
  (14055, 14, 55, 214, NULL, 'Southwest of Fallarbor Town to Meteor Falls. The Fossil Maniac''s brother gives you TM28 Dig, and Lanette''s house stands by the water.', NULL, NULL),
  -- 56: Meteor Falls (milestone)
  (14056, 14, 56, NULL, 140036, NULL, NULL, NULL),
  -- 57: Route 115
  (14057, 14, 57, 215, NULL, 'Out of the west side of Meteor Falls and down the coast to Rustboro City. Take Rusturf Tunnel back east to Mauville City.', NULL, NULL),
  -- 58: Route 112
  (14058, 14, 58, 212, NULL, 'The Grunts have left the cable car station. Ride up to the summit.', NULL, NULL),
  -- 59: Mt. Chimney (milestone)
  (14059, 14, 59, NULL, 140019, NULL, NULL, NULL),
  -- 60: Jagged Pass
  (14060, 14, 60, 155, NULL, 'The rough path down the south side of Mt. Chimney to Lavaridge Town. Going back up needs the Acro Bike.', NULL, NULL),
  -- 61: Lavaridge Town
  (14061, 14, 61, 156, NULL, 'A hot spring town. Flannery''s Gym uses Fire types. An old woman by the hot spring gives you a Wynaut Egg, and a Togepi Egg once the weather crisis is over, and the old man in the Herb Shop a piece of Charcoal. After you win, your rival meets you outside with the Go-Goggles.', NULL, NULL),
  -- 62: Heat Badge (milestone)
  (14062, 14, 62, NULL, 140007, NULL, NULL, NULL),
  -- 63: Route 111
  (14063, 14, 63, 211, NULL, 'With the Go-Goggles the desert is open. Its sandstorm has uncovered two fossils, and the Desert Ruins stand sealed at its south end.', NULL, NULL),
  -- 64: Choose Fossil (milestone)
  (14064, 14, 64, NULL, 140006, NULL, NULL, NULL),
  -- 65: Petalburg City
  (14065, 14, 65, 199, NULL, 'Back west through Verdanturf Town and Rustboro City. With four badges, your father accepts your challenge. After you win, Wally''s father next door gives you HM03 Surf.', NULL, NULL),
  -- 66: Balance Badge (milestone)
  (14066, 14, 66, NULL, 140008, NULL, NULL, NULL),
  -- 67: Route 118
  (14067, 14, 67, 218, NULL, 'East of Mauville City, across the water. The Fisherman on the far shore gives you a Good Rod. Steven is on the beach when Latias in Omega Ruby or Latios in Alpha Sapphire flies down and carries you both off.', NULL, NULL),
  -- 68: Southern Island (milestone)
  (14068, 14, 68, NULL, 140037, NULL, NULL, NULL),
  -- 69: Route 119
  (14069, 14, 69, 219, NULL, 'A long, rainy road north through tall grass. Grunts guard the bridge outside the Weather Institute. Drive them out and a scientist inside gives you a Castform.', NULL, NULL),
  -- 70: Weather Institute (milestone)
  (14070, 14, 70, NULL, 140038, NULL, NULL, NULL),
  -- 71: Route 119
  (14071, 14, 71, 219, NULL, 'Past the Institute, your rival battles you on the way up to Fortree City.', NULL, NULL),
  -- 72: May / Brendan (battle)
  (14072, 14, 72, 219, NULL, NULL, NULL, 14019),
  -- 73: Fortree City
  (14073, 14, 73, 153, NULL, 'A town of treehouses. Winona''s Gym uses Flying types, but something you can''t see blocks the way to it. An old woman''s coin game wins you TM10 Hidden Power.', NULL, NULL),
  -- 74: Route 120
  (14074, 14, 74, 220, NULL, 'Steven waits on the bridge east of town. His Devon Scope shows the invisible Pokémon in your way, and it attacks. Catch or beat it and he gives you the scope, and a Mega Stone for your starter.', NULL, NULL),
  -- 75: Fortree City
  (14075, 14, 75, 153, NULL, 'Back in town, use the Devon Scope on the invisible Pokémon in front of the Gym.', NULL, NULL),
  -- 76: Feather Badge (milestone)
  (14076, 14, 76, NULL, 140009, NULL, NULL, NULL),
  -- 77: Route 120
  (14077, 14, 77, 220, NULL, 'South from Fortree City through tall grass and rain. The Ancient Tomb stands sealed on the western plateau, and Scorched Slab juts out of the pond.', NULL, NULL),
  -- 78: Route 121
  (14078, 14, 78, 221, NULL, 'Grunts at the top of the stairs leave for Mt. Pyre. The Safari Zone''s gate is on this road.', NULL, NULL),
  -- 79: Safari Zone
  (14079, 14, 79, 237, NULL, 'Free to enter in these games, with no Safari Balls and no step limit. Some of its areas need the Mach Bike or the Acro Bike.', NULL, NULL),
  -- 80: Lilycove City
  (14080, 14, 80, 157, NULL, 'A big port with Hoenn''s Department Store, an art museum and the Master Rank Contest Hall. The Move Deleter lives here. Route 122 leaves Route 121 just west of town, south to Mt. Pyre.', NULL, NULL),
  -- 81: Route 122
  (14081, 14, 81, 222, NULL, 'A short stretch of sea around Mt. Pyre.', NULL, NULL),
  -- 82: Mt. Pyre (milestone)
  (14082, 14, 82, NULL, 140039, NULL, NULL, NULL),
  -- 83: Route 123
  (14083, 14, 83, 223, NULL, 'West of Mt. Pyre, back toward Mauville City. The Berry Master''s house hands out rare Berries every day.', NULL, NULL),
  -- 84: Slateport City
  (14084, 14, 84, 244, NULL, 'Fly to Slateport City. Captain Stern is being interviewed outside the harbour about an undersea cavern on Route 128. Maxie in Omega Ruby or Archie in Alpha Sapphire takes his submarine and leaves for Lilycove City.', NULL, NULL),
  -- 85: Lilycove City
  (14085, 14, 85, 157, NULL, 'Fly back to Lilycove City. Grunts are all over town and one blocks the sea to the east. Your rival waits in front of the Department Store.', NULL, NULL),
  -- 86: Team Magma Hideout
  (14086, 14, 86, 249, NULL, 'In Omega Ruby, Team Magma has built its hideout in a big cave near Lilycove City, reached by sea. Its warp panels lead to the boss''s office.', 23, NULL),
  -- 87: Team Aqua Hideout
  (14087, 14, 87, 248, NULL, 'In Alpha Sapphire, Team Aqua has built its hideout in a big cave near Lilycove City, reached by sea. Its warp panels lead to the boss''s office.', 24, NULL),
  -- 88: Team Magma or Aqua Hideout (milestone)
  (14088, 14, 88, NULL, 140040, NULL, NULL, NULL),
  -- 89: Route 124
  (14089, 14, 89, 224, NULL, 'East of Lilycove City by sea. The Treasure Hunter''s house trades Shards for evolution stones.', NULL, NULL),
  -- 90: Mossdeep City
  (14090, 14, 90, 195, NULL, 'An island city with the Space Center. A Fisherman gives you the Super Rod. Tate and Liza''s Gym uses Psychic types. After you win, a pillar of light bursts from the sea to the south. After the Delta Episode, a Beldum waits in Steven''s house.', NULL, NULL),
  -- 91: Mind Badge (milestone)
  (14091, 14, 91, NULL, 140010, NULL, NULL, NULL),
  -- 92: Route 125
  (14092, 14, 92, 225, NULL, 'A side trip north of Mossdeep City by sea. Shoal Cave stands in the rocks in the middle.', NULL, NULL),
  -- 93: Shoal Cave
  (14093, 14, 93, 242, NULL, 'The tide changes the cave every six hours, flooding some rooms and draining others. Some parts need the Mach Bike. The old man inside makes a Shell Bell from the Shoal Salt and Shoal Shells you gather. Then back to Mossdeep City.', NULL, NULL),
  -- 94: Route 127
  (14094, 14, 94, 227, NULL, 'South of Mossdeep City by sea.', NULL, NULL),
  -- 95: Route 128
  (14095, 14, 95, 228, NULL, 'Dive at the dark patch of water to find the Seafloor Cavern, where the stolen submarine sits.', NULL, NULL),
  -- 96: Underwater
  (14096, 14, 96, 250, NULL, 'The seabed under Route 128. The Seafloor Cavern opens here.', NULL, NULL),
  -- 97: Seafloor Cavern (milestone)
  (14097, 14, 97, NULL, 140020, NULL, NULL, NULL),
  -- 98: Route 128
  (14098, 14, 98, 228, NULL, 'Back on the surface the weather has gone wild. Steven tells you to meet him in Sootopolis City.', NULL, NULL),
  -- 99: Route 126
  (14099, 14, 99, 226, NULL, 'Sootopolis City sits inside a crater in this sea. Dive under it to find the way in.', NULL, NULL),
  -- 100: Sootopolis City
  (14100, 14, 100, 246, NULL, 'A city in a crater, reached only by sea or sky. Everyone has shut themselves in. Wallace leads you and Steven to the Cave of Origin, where Maxie, Archie and their Admins hand you the Magma Suit in Omega Ruby or the Aqua Suit in Alpha Sapphire.', NULL, NULL),
  -- 101: Cave of Origin (milestone)
  (14101, 14, 101, NULL, 140033, NULL, NULL, NULL),
  -- 102: Sootopolis City
  (14102, 14, 102, 246, NULL, 'With the weather calm, Steven gives you the Eon Flute, which calls Latias or Latios to fly you over Hoenn. The Gym on the island is open, and Wallace uses Water types.', NULL, NULL),
  -- 103: Rain Badge (milestone)
  (14103, 14, 103, NULL, 140011, NULL, NULL, NULL),
  -- 104: New Mauville
  (14104, 14, 104, 197, NULL, 'A side trip. Fly to Mauville City and take Route 110 to New Mauville, an underground city left unfinished. Its magnetic field can make some Pokémon evolve.', NULL, NULL),
  -- 105: Route 129
  (14105, 14, 105, 229, NULL, 'Fly back to Sootopolis City, Dive back out and Surf to Route 128. This is the open sea south of it, heading west.', NULL, NULL),
  -- 106: Route 130
  (14106, 14, 106, 230, NULL, 'Open sea, heading west.', NULL, NULL),
  -- 107: Route 131
  (14107, 14, 107, 231, NULL, 'The Sky Pillar rises from an island here. Pacifidlog Town floats at the west end.', NULL, NULL),
  -- 108: Pacifidlog Town
  (14108, 14, 108, 198, NULL, 'A town on rafts over a Corsola colony. Its people tell of three Pokémon of rock, ice and steel.', NULL, NULL),
  -- 109: Route 132
  (14109, 14, 109, 232, NULL, 'A fast current carries you west from Pacifidlog Town.', NULL, NULL),
  -- 110: Route 133
  (14110, 14, 110, 233, NULL, 'The current runs on west.', NULL, NULL),
  -- 111: Route 134
  (14111, 14, 111, 234, NULL, 'The last of the currents, ending by Slateport City. A dive spot on the way leads to the Sealed Chamber.', NULL, NULL),
  -- 112: Sealed Chamber (milestone)
  (14112, 14, 112, NULL, 140021, NULL, NULL, NULL),
  -- 113: Regirock (milestone)
  (14113, 14, 113, NULL, 140042, NULL, NULL, NULL),
  -- 114: Regice (milestone)
  (14114, 14, 114, NULL, 140043, NULL, NULL, NULL),
  -- 115: Registeel (milestone)
  (14115, 14, 115, NULL, 140044, NULL, NULL, NULL),
  -- 116: Route 105
  (14116, 14, 116, 205, NULL, 'A side trip by sea between Petalburg City and Dewford Town. Island Cave stands on a small island here.', NULL, NULL),
  -- 117: Route 107
  (14117, 14, 117, 207, NULL, 'A short stretch of sea east of Dewford Town.', NULL, NULL),
  -- 118: Route 108
  (14118, 14, 118, 208, NULL, 'Sea on toward Slateport City. The old sea base of Sea Mauville stands in these waters.', NULL, NULL),
  -- 119: Ever Grande City
  (14119, 14, 119, 150, NULL, 'Fly to Mossdeep City and Surf south to Route 128, then east. Climb the waterfall with HM05 Waterfall to reach the island''s Pokémon Center, the last stop before Victory Road.', NULL, NULL),
  -- 120: Victory Road
  (14120, 14, 120, 252, NULL, 'A long cave with dark lower floors and boulders to push. Wally stops you near the exit for one more battle.', NULL, NULL),
  -- 121: Wally (battle)
  (14121, 14, 121, 252, NULL, NULL, NULL, 14035),
  -- 122: Ever Grande City
  (14122, 14, 122, 150, NULL, 'Past Victory Road, a stone walkway leads to the Pokémon League. Stock up at its Poké Mart. Once you face the Elite Four, there''s no way out until you win or lose.', NULL, NULL),
  -- 123: Pokémon League (milestone)
  (14123, 14, 123, NULL, 140016, NULL, NULL, NULL),
  -- 124: Choose Johto Starter (milestone)
  (14124, 14, 124, NULL, 140058, NULL, NULL, NULL),
  -- 125: Delta Episode (milestone)
  (14125, 14, 125, NULL, 140018, NULL, NULL, NULL),
  -- 126: Choose Unova Starter (milestone)
  (14126, 14, 126, NULL, 140059, NULL, NULL, NULL),
  -- 127: Choose Sinnoh Starter (milestone)
  (14127, 14, 127, NULL, 140060, NULL, NULL, NULL),
  -- 128: Heatran (milestone)
  (14128, 14, 128, NULL, 140022, NULL, NULL, NULL),
  -- 129: Ho-Oh or Lugia (milestone)
  (14129, 14, 129, NULL, 140023, NULL, NULL, NULL),
  -- 130: Cresselia (milestone)
  (14130, 14, 130, NULL, 140024, NULL, NULL, NULL),
  -- 131: Tornadus or Thundurus (milestone)
  (14131, 14, 131, NULL, 140045, NULL, NULL, NULL),
  -- 132: Landorus (milestone)
  (14132, 14, 132, NULL, 140046, NULL, NULL, NULL),
  -- 133: Regigigas (milestone)
  (14133, 14, 133, NULL, 140026, NULL, NULL, NULL),
  -- 134: Raikou (milestone)
  (14134, 14, 134, NULL, 140047, NULL, NULL, NULL),
  -- 135: Entei (milestone)
  (14135, 14, 135, NULL, 140048, NULL, NULL, NULL),
  -- 136: Suicune (milestone)
  (14136, 14, 136, NULL, 140049, NULL, NULL, NULL),
  -- 137: Uxie (milestone)
  (14137, 14, 137, NULL, 140050, NULL, NULL, NULL),
  -- 138: Mesprit (milestone)
  (14138, 14, 138, NULL, 140051, NULL, NULL, NULL),
  -- 139: Azelf (milestone)
  (14139, 14, 139, NULL, 140052, NULL, NULL, NULL),
  -- 140: Palkia or Dialga (milestone)
  (14140, 14, 140, NULL, 140053, NULL, NULL, NULL),
  -- 141: Giratina (milestone)
  (14141, 14, 141, NULL, 140054, NULL, NULL, NULL),
  -- 142: Cobalion (milestone)
  (14142, 14, 142, NULL, 140055, NULL, NULL, NULL),
  -- 143: Terrakion (milestone)
  (14143, 14, 143, NULL, 140056, NULL, NULL, NULL),
  -- 144: Virizion (milestone)
  (14144, 14, 144, NULL, 140057, NULL, NULL, NULL),
  -- 145: Reshiram or Zekrom (milestone)
  (14145, 14, 145, NULL, 140031, NULL, NULL, NULL),
  -- 146: Kyurem (milestone)
  (14146, 14, 146, NULL, 140032, NULL, NULL, NULL),
  -- 147: Mirage Spots (milestone)
  (14147, 14, 147, NULL, 140041, NULL, NULL, NULL),
  -- 148: Battle Resort
  (14148, 14, 148, 144, NULL, 'Take the ferry from Slateport City or Lilycove City to this island of battle facilities. Wally waits here, and the Battle Maison holds its toughest challenges.', NULL, NULL);

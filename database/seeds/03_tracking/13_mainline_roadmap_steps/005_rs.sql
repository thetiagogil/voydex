-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Ruby / Sapphire walkthrough, all 23 parts (the order
-- the story passes each place and reaches each beat, and what happens there),
-- with its location pages for the places.
-- Cross-check: the pret pokeruby disassembly's map scripts.
-- Scope: Pokémon Ruby / Sapphire Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Ruby / Sapphire's Story roadmap, step by step, in Red / Blue's pattern: a
-- place the walkthrough passes (location_id) or a milestone (milestone_id),
-- which sits at its own place. Places repeat where the walkthrough comes
-- back. Every Ruby / Sapphire milestone is one step where the walkthrough
-- reaches it: the optional fossil choice in the desert after the Heat Badge,
-- the Sealed Chamber and its three golems on the way to Ever Grande City, the
-- roaming Latios or Latias and Rayquaza on the Sky Pillar after the League.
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
  (5001, 5, 1, 158, NULL, 'Your new home town. You arrive in the back of the moving truck and set the clock in your room. Professor Birch and your rival, May or Brendan, live next door.', NULL, NULL),
  -- 2: Route 101
  (5002, 5, 2, 201, NULL, 'North of Littleroot Town. Professor Birch is running from a wild Pokémon here, and his bag lies on the ground.', NULL, NULL),
  -- 3: Choose Starter (milestone)
  (5003, 5, 3, NULL, 50001, NULL, NULL, NULL),
  -- 4: Littleroot Town
  (5004, 5, 4, 158, NULL, 'Professor Birch takes you back to his lab and lets you keep the Pokémon. He sends you to find your rival on Route 103.', NULL, NULL),
  -- 5: Route 101
  (5005, 5, 5, 201, NULL, 'North again to Oldale Town.', NULL, NULL),
  -- 6: Oldale Town
  (5006, 5, 6, 832, NULL, 'A small town. The Poké Mart clerk shows you the shop and hands you a free Potion. A man studying footprints blocks the road west.', NULL, NULL),
  -- 7: Route 103
  (5007, 5, 7, 203, NULL, 'Your rival is at the north end, studying wild Pokémon, and battles you.', NULL, NULL),
  -- 8: May / Brendan (battle)
  (5008, 5, 8, 203, NULL, NULL, NULL, 5001),
  -- 9: Oldale Town
  (5009, 5, 9, 832, NULL, 'Back through town on the way to the lab.', NULL, NULL),
  -- 10: Route 101
  (5010, 5, 10, 201, NULL, 'South to Littleroot Town, hopping down the ledges.', NULL, NULL),
  -- 11: Receive Pokédex (milestone)
  (5011, 5, 11, NULL, 50002, NULL, NULL, NULL),
  -- 12: Littleroot Town
  (5012, 5, 12, 158, NULL, 'Your mom stops you outside with the Running Shoes.', NULL, NULL),
  -- 13: Route 101
  (5013, 5, 13, 201, NULL, 'North once more, now with a Pokédex and Poké Balls.', NULL, NULL),
  -- 14: Oldale Town
  (5014, 5, 14, 832, NULL, 'The man has finished his sketch, so the road west is open. The footprints were his own.', NULL, NULL),
  -- 15: Route 102
  (5015, 5, 15, 202, NULL, 'West of Oldale Town to Petalburg City. Berry trees grow in the soft soil on the north side.', NULL, NULL),
  -- 16: Petalburg City
  (5016, 5, 16, 199, NULL, 'Your father Norman leads the Gym here, but he won''t battle you until you have four badges. He asks you to help a sickly boy, Wally, catch his first Pokémon.', NULL, NULL),
  -- 17: Route 104
  (5017, 5, 17, 204, NULL, 'Along the beach, past Mr. Briney''s cottage, to Petalburg Woods.', NULL, NULL),
  -- 18: Petalburg Woods
  (5018, 5, 18, 200, NULL, 'A Devon researcher is attacked by a Team Magma Grunt in Ruby or a Team Aqua Grunt in Sapphire. Beat the Grunt and the researcher gives you a Great Ball.', NULL, NULL),
  -- 19: Route 104
  (5019, 5, 19, 204, NULL, 'North of the woods, the Pretty Petal flower shop gives you the Wailmer Pail for watering Berries.', NULL, NULL),
  -- 20: Rustboro City
  (5020, 5, 20, 235, NULL, 'A city of stone, home of the Devon Corporation. Roxanne''s Gym uses Rock types. The Cutter, in the house west of the Pokémon Center, gives you HM01 Cut, and the school''s teacher a Quick Claw.', NULL, NULL),
  -- 21: Stone Badge (milestone)
  (5021, 5, 21, NULL, 50003, NULL, NULL, NULL),
  -- 22: Route 116
  (5022, 5, 22, 216, NULL, 'A Grunt has robbed the Devon researcher and run this way. At the tunnel''s mouth, an old man says the thief took his Wingull too.', NULL, NULL),
  -- 23: Rusturf Tunnel (milestone)
  (5023, 5, 23, NULL, 50024, NULL, NULL, NULL),
  -- 24: Route 116
  (5024, 5, 24, 216, NULL, 'Back down the road to Rustboro City with the Devon Goods.', NULL, NULL),
  -- 25: Rustboro City
  (5025, 5, 25, 235, NULL, 'The researcher takes you into the Devon Corporation to meet his boss. Your rival, at the south gate, has seen Mr. Briney, who can sail you to Dewford Town.', NULL, NULL),
  -- 26: Devon Corporation
  (5026, 5, 26, 148, NULL, 'On the third floor, Mr. Stone, Devon''s president, gives you a PokéNav, a Letter for Steven in Dewford Town and the goods to take to Slateport City.', NULL, NULL),
  -- 27: Route 104
  (5027, 5, 27, 204, NULL, 'South out of Rustboro City to the woods.', NULL, NULL),
  -- 28: Petalburg Woods
  (5028, 5, 28, 200, NULL, 'Back south through the woods to the beach.', NULL, NULL),
  -- 29: Route 104
  (5029, 5, 29, 204, NULL, 'Mr. Briney, at his cottage on the beach, sails you to Dewford Town.', NULL, NULL),
  -- 30: Dewford Town
  (5030, 5, 30, 149, NULL, 'A small island town. Brawly''s Gym uses Fighting types and is pitch dark inside. The Fisherman east of the Gym gives you an Old Rod.', NULL, NULL),
  -- 31: Knuckle Badge (milestone)
  (5031, 5, 31, NULL, 50004, NULL, NULL, NULL),
  -- 32: Route 106
  (5032, 5, 32, 206, NULL, 'The beach west of Dewford Town leads to Granite Cave.', NULL, NULL),
  -- 33: Granite Cave
  (5033, 5, 33, 154, NULL, 'A Hiker at the entrance gives you HM05 Flash. Steven is in the far room. Hand him the Letter and he gives you TM47 Steel Wing.', NULL, NULL),
  -- 34: Dewford Town
  (5034, 5, 34, 149, NULL, 'Mr. Briney waits at the pier to sail you on to Slateport City.', NULL, NULL),
  -- 35: Route 109
  (5035, 5, 35, 209, NULL, 'The beach south of Slateport City. Beat the trainers in the Seashore House and the owner gives you six bottles of Soda Pop.', NULL, NULL),
  -- 36: Slateport City
  (5036, 5, 36, 244, NULL, 'A port with an open-air market. Captain Stern is away from his shipyard, and a line of Grunts waits outside the Oceanic Museum. A girl in the Contest Hall gives you a Pokéblock Case.', NULL, NULL),
  -- 37: Oceanic Museum (milestone)
  (5037, 5, 37, NULL, 50025, NULL, NULL, NULL),
  -- 38: Route 110
  (5038, 5, 38, 210, NULL, 'North to Mauville City under the Cycling Road. The Trick House stands near the turn to Route 103. Your rival stops you for a battle.', NULL, NULL),
  -- 39: May / Brendan (battle)
  (5039, 5, 39, 210, NULL, NULL, NULL, 5004),
  -- 40: Mauville City
  (5040, 5, 40, 837, NULL, 'The crossroads of Hoenn. Rydel gives you a free bike, the Mach Bike or the Acro Bike, and swaps it whenever you ask. A scientist in the southeast house gives you HM06 Rock Smash. Wattson''s Gym uses Electric types, and Wally asks you for a battle in front of it.', NULL, NULL),
  -- 41: Wally (battle)
  (5041, 5, 41, 837, NULL, NULL, NULL, 5005),
  -- 42: Dynamo Badge (milestone)
  (5042, 5, 42, NULL, 50005, NULL, NULL, NULL),
  -- 43: Route 117
  (5043, 5, 43, 217, NULL, 'West of Mauville City. The Day Care here raises up to two Pokémon and may find an Egg.', NULL, NULL),
  -- 44: Verdanturf Town
  (5044, 5, 44, 839, NULL, 'A quiet town with clean air, where Wally is staying with his relatives. Its Contest Hall holds Normal Rank contests.', NULL, NULL),
  -- 45: Rusturf Tunnel
  (5045, 5, 45, 236, NULL, 'Break the rocks in the tunnel with Rock Smash. Wanda''s boyfriend thanks you with HM04 Strength, and the tunnel becomes a shortcut to Rustboro City.', NULL, NULL),
  -- 46: Verdanturf Town
  (5046, 5, 46, 839, NULL, 'Back the way you came.', NULL, NULL),
  -- 47: Route 117
  (5047, 5, 47, 217, NULL, 'East again to Mauville City.', NULL, NULL),
  -- 48: Mauville City
  (5048, 5, 48, 837, NULL, 'Take the north exit onto Route 111.', NULL, NULL),
  -- 49: Route 111
  (5049, 5, 49, 211, NULL, 'North of Mauville City, past rocks that need Rock Smash. The Winstrate family battles you four times in a row for a Macho Brace. A sandstorm closes the desert, so turn west onto Route 112.', NULL, NULL),
  -- 50: Route 112
  (5050, 5, 50, 212, NULL, 'Grunts block the cable car up Mt. Chimney. Go through the Fiery Path instead.', NULL, NULL),
  -- 51: Fiery Path
  (5051, 5, 51, 152, NULL, 'A hot tunnel through the foot of Mt. Chimney. Boulders that need Strength close its side paths.', NULL, NULL),
  -- 52: Route 111
  (5052, 5, 52, 211, NULL, 'North of the desert. A boy by a large tree gives you TM43 Secret Power for making a Secret Base, and an old woman''s house heals your team.', NULL, NULL),
  -- 53: Route 113
  (5053, 5, 53, 213, NULL, 'Always under falling volcanic ash. The Glass Workshop gives you a Soot Sack and trades the ash you gather for glass items.', NULL, NULL),
  -- 54: Fallarbor Town
  (5054, 5, 54, 840, NULL, 'A farming town. Lanette, who runs the Pokémon Storage System, is at the Pokémon Center''s PC. The Move Maniac teaches a forgotten move again for a Heart Scale.', NULL, NULL),
  -- 55: Route 114
  (5055, 5, 55, 214, NULL, 'Southwest of Fallarbor Town to Meteor Falls. The Fossil Maniac''s brother gives you TM28 Dig, and Lanette''s house stands by the water.', NULL, NULL),
  -- 56: Meteor Falls (milestone)
  (5056, 5, 56, NULL, 50026, NULL, NULL, NULL),
  -- 57: Route 115
  (5057, 5, 57, 215, NULL, 'Out of the west side of Meteor Falls and down the coast to Rustboro City. Take Rusturf Tunnel back east to Mauville City.', NULL, NULL),
  -- 58: Route 112
  (5058, 5, 58, 212, NULL, 'The long way back, through Rustboro City, Verdanturf Town and Mauville City. The Grunts have left the cable car station, so ride up to the summit.', NULL, NULL),
  -- 59: Mt. Chimney (milestone)
  (5059, 5, 59, NULL, 50018, NULL, NULL, NULL),
  -- 60: Jagged Pass
  (5060, 5, 60, 155, NULL, 'The rough path down the south side of Mt. Chimney to Lavaridge Town. Going back up needs the Acro Bike.', NULL, NULL),
  -- 61: Lavaridge Town
  (5061, 5, 61, 156, NULL, 'A hot spring town. Flannery''s Gym uses Fire types. An old woman by the hot spring gives you a Wynaut Egg, and the old man in the Herb Shop a piece of Charcoal. After you win, your rival meets you outside with the Go-Goggles.', NULL, NULL),
  -- 62: Heat Badge (milestone)
  (5062, 5, 62, NULL, 50007, NULL, NULL, NULL),
  -- 63: Route 111
  (5063, 5, 63, 211, NULL, 'With the Go-Goggles the desert is open. Its sandstorm has uncovered two fossils, and the Desert Ruins stand sealed at its south end.', NULL, NULL),
  -- 64: Choose Fossil (milestone)
  (5064, 5, 64, NULL, 50006, NULL, NULL, NULL),
  -- 65: Petalburg City
  (5065, 5, 65, 199, NULL, 'Back west through Verdanturf Town and Rustboro City. With four badges, your father accepts your challenge. After you win, Wally''s father next door gives you HM03 Surf.', NULL, NULL),
  -- 66: Balance Badge (milestone)
  (5066, 5, 66, NULL, 50008, NULL, NULL, NULL),
  -- 67: Mauville City
  (5067, 5, 67, 837, NULL, 'Surf across Route 103 to get back. Wattson, outside the Pokémon Center, asks you to shut down the generator in New Mauville and gives you the Basement Key. He pays you with TM24 Thunderbolt.', NULL, NULL),
  -- 68: New Mauville
  (5068, 5, 68, 197, NULL, 'A power plant under Mauville City. Surf east from the north end of the Cycling Road on Route 110 to reach it, and step on the coloured floor switches to get to the generator.', NULL, NULL),
  -- 69: Route 118
  (5069, 5, 69, 218, NULL, 'East of Mauville City, across the water. The Fisherman on the far shore gives you a Good Rod, and Steven greets you on the beach.', NULL, NULL),
  -- 70: Route 119
  (5070, 5, 70, 219, NULL, 'A long, rainy road north through tall grass. Grunts guard the bridge outside the Weather Institute. Drive them out and a scientist inside gives you a Castform.', NULL, NULL),
  -- 71: Weather Institute (milestone)
  (5071, 5, 71, NULL, 50027, NULL, NULL, NULL),
  -- 72: Route 119
  (5072, 5, 72, 219, NULL, 'Past the Institute, your rival battles you on the way up to Fortree City.', NULL, NULL),
  -- 73: May / Brendan (battle)
  (5073, 5, 73, 219, NULL, NULL, NULL, 5015),
  -- 74: Fortree City
  (5074, 5, 74, 153, NULL, 'A town of treehouses. Winona''s Gym uses Flying types, but something you can''t see blocks the way to it. An old woman''s coin game wins you TM10 Hidden Power.', NULL, NULL),
  -- 75: Route 120
  (5075, 5, 75, 220, NULL, 'Steven waits on the bridge east of town. His Devon Scope shows the invisible Pokémon in your way, and it attacks. Catch or beat it and he gives you the scope.', NULL, NULL),
  -- 76: Fortree City
  (5076, 5, 76, 153, NULL, 'Back in town, use the Devon Scope on the invisible Pokémon in front of the Gym.', NULL, NULL),
  -- 77: Feather Badge (milestone)
  (5077, 5, 77, NULL, 50009, NULL, NULL, NULL),
  -- 78: Route 120
  (5078, 5, 78, 220, NULL, 'South from Fortree City through tall grass and rain. The Ancient Tomb stands sealed on the western plateau, and Scorched Slab juts out of the pond.', NULL, NULL),
  -- 79: Route 121
  (5079, 5, 79, 221, NULL, 'Grunts at the top of the stairs leave for Mt. Pyre. The Safari Zone''s gate is on this road.', NULL, NULL),
  -- 80: Safari Zone
  (5080, 5, 80, 237, NULL, 'Costs 500 Pokédollars for 30 Safari Balls and 500 steps. One of its four areas needs the Mach Bike and another the Acro Bike.', NULL, NULL),
  -- 81: Lilycove City
  (5081, 5, 81, 157, NULL, 'A big port with Hoenn''s Department Store, an art museum and the Master Rank Contest Hall. The Move Deleter lives here. Route 122 leaves Route 121 just west of town, south to Mt. Pyre.', NULL, NULL),
  -- 82: Route 122
  (5082, 5, 82, 222, NULL, 'A short stretch of sea around Mt. Pyre.', NULL, NULL),
  -- 83: Mt. Pyre (milestone)
  (5083, 5, 83, NULL, 50028, NULL, NULL, NULL),
  -- 84: Route 123
  (5084, 5, 84, 223, NULL, 'West of Mt. Pyre, back toward Mauville City. The Berry Master''s house hands out rare Berries every day.', NULL, NULL),
  -- 85: Slateport City
  (5085, 5, 85, 244, NULL, 'Fly to Slateport City. Captain Stern is being interviewed outside the harbour about an undersea cavern on Route 128. Maxie in Ruby or Archie in Sapphire takes his submarine and leaves for Lilycove City.', NULL, NULL),
  -- 86: Lilycove City
  (5086, 5, 86, 157, NULL, 'Fly back to Lilycove City. Grunts are all over town and one blocks the sea to the east. Your rival waits in front of the Department Store.', NULL, NULL),
  -- 87: Team Magma Hideout
  (5087, 5, 87, 249, NULL, 'In Ruby, Team Magma has built its hideout in a big cave near Lilycove City, reached by sea. Its warp panels lead to the boss''s office.', 7, NULL),
  -- 88: Team Aqua Hideout
  (5088, 5, 88, 248, NULL, 'In Sapphire, Team Aqua has built its hideout in a big cave near Lilycove City, reached by sea. Its warp panels lead to the boss''s office.', 8, NULL),
  -- 89: Team Magma or Aqua Hideout (milestone)
  (5089, 5, 89, NULL, 50029, NULL, NULL, NULL),
  -- 90: Route 124
  (5090, 5, 90, 224, NULL, 'East of Lilycove City by sea. The Treasure Hunter''s house trades Shards for evolution stones.', NULL, NULL),
  -- 91: Mossdeep City
  (5091, 5, 91, 195, NULL, 'An island city with the Space Center. Steven, in the northwest house, gives you HM08 Dive. A Fisherman in the northeast house gives you the Super Rod, and a boy west of the Pokémon Center a King''s Rock. Tate and Liza''s Gym uses Psychic types. After the credits, a Beldum waits on Steven''s table.', NULL, NULL),
  -- 92: Mind Badge (milestone)
  (5092, 5, 92, NULL, 50010, NULL, NULL, NULL),
  -- 93: Route 125
  (5093, 5, 93, 225, NULL, 'A side trip north of Mossdeep City by sea. Shoal Cave stands in the rocks in the middle.', NULL, NULL),
  -- 94: Shoal Cave
  (5094, 5, 94, 242, NULL, 'The tide changes the cave every six hours, flooding some rooms and draining others. The old man inside makes a Shell Bell from the Shoal Salt and Shoal Shells you gather. Then back to Mossdeep City.', NULL, NULL),
  -- 95: Route 127
  (5095, 5, 95, 227, NULL, 'South of Mossdeep City by sea.', NULL, NULL),
  -- 96: Route 128
  (5096, 5, 96, 228, NULL, 'Dive at the dark patch of water to find the Seafloor Cavern, where the stolen submarine sits.', NULL, NULL),
  -- 97: Underwater
  (5097, 5, 97, 250, NULL, 'The seabed under Route 128. The Seafloor Cavern opens here.', NULL, NULL),
  -- 98: Seafloor Cavern (milestone)
  (5098, 5, 98, NULL, 50019, NULL, NULL, NULL),
  -- 99: Route 128
  (5099, 5, 99, 228, NULL, 'Back on the surface the weather has gone wild. The two team leaders leave together, and Steven says the cause lies above Sootopolis City.', NULL, NULL),
  -- 100: Route 126
  (5100, 5, 100, 226, NULL, 'Sootopolis City sits inside a crater in this sea. Dive under it to find the way in.', NULL, NULL),
  -- 101: Sootopolis City
  (5101, 5, 101, 246, NULL, 'A city in a crater, reached only by sea or sky. Everyone has shut themselves in. Steven takes you to Wallace, who leads you to the Cave of Origin because you carry the orb.', NULL, NULL),
  -- 102: Cave of Origin (milestone)
  (5102, 5, 102, NULL, 50023, NULL, NULL, NULL),
  -- 103: Sootopolis City
  (5103, 5, 103, 246, NULL, 'With the weather calm, the Gym on the island is open. Wallace''s Gym uses Water types. A woman east of the Pokémon Center gives you a Wailmer Doll.', NULL, NULL),
  -- 104: Rain Badge (milestone)
  (5104, 5, 104, NULL, 50011, NULL, NULL, NULL),
  -- 105: Route 129
  (5105, 5, 105, 229, NULL, 'Dive back out of Sootopolis City and Surf to Route 128. This is the open sea south of it, heading west.', NULL, NULL),
  -- 106: Route 130
  (5106, 5, 106, 230, NULL, 'On rare days, Mirage Island shows up in this stretch of sea.', NULL, NULL),
  -- 107: Mirage Island (Generation III)
  (5107, 5, 107, 177, NULL, 'On rare days this island rises out of Route 130. The old man in the southeast house of Pacifidlog Town tells you when. A single Liechi Berry grows in its soft soil.', NULL, NULL),
  -- 108: Route 131
  (5108, 5, 108, 231, NULL, 'The Sky Pillar rises from an island here. Pacifidlog Town floats at the west end.', NULL, NULL),
  -- 109: Pacifidlog Town
  (5109, 5, 109, 198, NULL, 'A town on rafts. Its people tell of three Pokémon of rock, ice and steel, and of a Pokémon that flies high above Hoenn. The Fan Club chairman''s brother gives you TM27 Return or TM21 Frustration.', NULL, NULL),
  -- 110: Route 132
  (5110, 5, 110, 232, NULL, 'A fast current carries you west from Pacifidlog Town.', NULL, NULL),
  -- 111: Route 133
  (5111, 5, 111, 233, NULL, 'The current runs on west.', NULL, NULL),
  -- 112: Route 134
  (5112, 5, 112, 234, NULL, 'The last of the currents, ending by Slateport City. A dive spot on the way leads to the Sealed Chamber.', NULL, NULL),
  -- 113: Sealed Chamber (milestone)
  (5113, 5, 113, NULL, 50020, NULL, NULL, NULL),
  -- 114: Regirock (milestone)
  (5114, 5, 114, NULL, 50030, NULL, NULL, NULL),
  -- 115: Regice (milestone)
  (5115, 5, 115, NULL, 50031, NULL, NULL, NULL),
  -- 116: Registeel (milestone)
  (5116, 5, 116, NULL, 50032, NULL, NULL, NULL),
  -- 117: Route 105
  (5117, 5, 117, 205, NULL, 'A side trip by sea between Petalburg City and Dewford Town. Island Cave stands on a small island here.', NULL, NULL),
  -- 118: Route 107
  (5118, 5, 118, 207, NULL, 'A short stretch of sea east of Dewford Town.', NULL, NULL),
  -- 119: Route 108
  (5119, 5, 119, 208, NULL, 'Sea on toward Slateport City. The Abandoned Ship lies aground in the north shallows.', NULL, NULL),
  -- 120: Abandoned Ship
  (5120, 5, 120, 140, NULL, 'A half-sunken ship on Route 108. Find the Scanner in its flooded cabins with Dive, and Captain Stern trades you a DeepSeaTooth or a DeepSeaScale for it.', NULL, NULL),
  -- 121: Ever Grande City
  (5121, 5, 121, 150, NULL, 'Fly to Mossdeep City and Surf south to Route 128, then east. Climb the waterfall with HM07 Waterfall to reach the island''s Pokémon Center, the last stop before Victory Road.', NULL, NULL),
  -- 122: Victory Road
  (5122, 5, 122, 252, NULL, 'A long cave with dark lower floors and boulders to push. Wally stops you near the exit for one more battle.', NULL, NULL),
  -- 123: Wally (battle)
  (5123, 5, 123, 252, NULL, NULL, NULL, 5031),
  -- 124: Ever Grande City
  (5124, 5, 124, 150, NULL, 'Past Victory Road, a stone walkway leads to the Pokémon League. Stock up at its Poké Mart. Once you face the Elite Four, there''s no way out until you win or lose.', NULL, NULL),
  -- 125: Pokémon League (milestone)
  (5125, 5, 125, NULL, 50016, NULL, NULL, NULL),
  -- 126: Roaming Latios or Latias (milestone)
  (5126, 5, 126, NULL, 50022, NULL, NULL, NULL),
  -- 127: Rayquaza (milestone)
  (5127, 5, 127, NULL, 50021, NULL, NULL, NULL),
  -- 128: Southern Island
  (5128, 5, 128, 247, NULL, 'Sail from Lilycove City with the Eon Ticket, an event item, to this island far to the south. A Pokémon of legend waits there.', NULL, NULL);

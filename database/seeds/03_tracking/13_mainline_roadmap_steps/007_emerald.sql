-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Emerald walkthrough, all 21 parts (the order the
-- story passes each place and reaches each beat, and what happens there),
-- with its location pages for the places.
-- Cross-check: the pret pokeemerald disassembly's map scripts.
-- Scope: Pokémon Emerald Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Emerald's Story roadmap, step by step, in Red / Blue's pattern: a place the
-- walkthrough passes (location_id) or a milestone (milestone_id), which sits
-- at its own place. Places repeat where the walkthrough comes back. Every
-- Emerald milestone is one step where the walkthrough reaches it: the
-- optional fossil choice in Mirage Tower after the Heat Badge, Rayquaza back
-- on the Sky Pillar after the Rain Badge, the Sealed Chamber and its three
-- golems on the way to
-- Ever Grande City, and the roaming Latias or Latios, Steven, Terra Cave and
-- Marine Cave after the League.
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
  -- 1: Littleroot Town
  (7001, 7, 1, 158, NULL, 'Your new home town. You arrive in the back of the moving truck and set the clock in your room. Professor Birch and your rival, May or Brendan, live next door.', NULL, NULL),
  -- 2: Route 101
  (7002, 7, 2, 201, NULL, 'North of Littleroot Town. Professor Birch is running from a wild Pokémon here, and his bag lies on the ground.', NULL, NULL),
  -- 3: Choose Starter (milestone)
  (7003, 7, 3, NULL, 70001, NULL, NULL, NULL),
  -- 4: Littleroot Town
  (7004, 7, 4, 158, NULL, 'Professor Birch takes you back to his lab and lets you keep the Pokémon. He sends you to find your rival on Route 103.', NULL, NULL),
  -- 5: Route 101
  (7005, 7, 5, 201, NULL, 'North again to Oldale Town.', NULL, NULL),
  -- 6: Oldale Town
  (7006, 7, 6, 832, NULL, 'A small town. The Poké Mart clerk shows you the shop and hands you a free Potion. A man studying footprints blocks the road west.', NULL, NULL),
  -- 7: Route 103
  (7007, 7, 7, 203, NULL, 'Your rival is at the north end, studying wild Pokémon, and battles you.', NULL, NULL),
  -- 8: May / Brendan (battle)
  (7008, 7, 8, 203, NULL, NULL, NULL, 7001),
  -- 9: Oldale Town
  (7009, 7, 9, 832, NULL, 'Back through town on the way to the lab.', NULL, NULL),
  -- 10: Route 101
  (7010, 7, 10, 201, NULL, 'South to Littleroot Town, hopping down the ledges.', NULL, NULL),
  -- 11: Receive Pokédex (milestone)
  (7011, 7, 11, NULL, 70002, NULL, NULL, NULL),
  -- 12: Littleroot Town
  (7012, 7, 12, 158, NULL, 'Your mom stops you outside with the Running Shoes. Much later, filling the Hoenn Pokédex earns you a Chikorita, Cyndaquil or Totodile from Professor Birch.', NULL, NULL),
  -- 13: Route 101
  (7013, 7, 13, 201, NULL, 'North once more, now with a Pokédex and Poké Balls.', NULL, NULL),
  -- 14: Oldale Town
  (7014, 7, 14, 832, NULL, 'The man has finished his sketch, so the road west is open. The footprints were his own.', NULL, NULL),
  -- 15: Route 102
  (7015, 7, 15, 202, NULL, 'West of Oldale Town to Petalburg City. Berry trees grow in the soft soil on the north side.', NULL, NULL),
  -- 16: Petalburg City
  (7016, 7, 16, 199, NULL, 'Your father Norman leads the Gym here, but he won''t battle you until you have four badges. He asks you to help a sickly boy, Wally, catch his first Pokémon. A man in sunglasses stops you on your way out of town.', NULL, NULL),
  -- 17: Route 104
  (7017, 7, 17, 204, NULL, 'Along the beach, past Mr. Briney''s cottage, to Petalburg Woods.', NULL, NULL),
  -- 18: Petalburg Woods
  (7018, 7, 18, 200, NULL, 'A Devon researcher is attacked by a Team Aqua Grunt. Beat the Grunt and the researcher gives you a Great Ball.', NULL, NULL),
  -- 19: Route 104
  (7019, 7, 19, 204, NULL, 'North of the woods, the Pretty Petal flower shop gives you the Wailmer Pail for watering Berries.', NULL, NULL),
  -- 20: Rustboro City
  (7020, 7, 20, 235, NULL, 'A city of stone, home of the Devon Corporation. Roxanne''s Gym uses Rock types. The Cutter, in the house west of the Pokémon Center, gives you HM01 Cut, and the school''s teacher a Quick Claw.', NULL, NULL),
  -- 21: Stone Badge (milestone)
  (7021, 7, 21, NULL, 70003, NULL, NULL, NULL),
  -- 22: Route 116
  (7022, 7, 22, 216, NULL, 'A Team Aqua Grunt has robbed the Devon researcher and run this way. At the tunnel''s mouth, an old man says the thief took his Wingull too.', NULL, NULL),
  -- 23: Rusturf Tunnel (milestone)
  (7023, 7, 23, NULL, 70029, NULL, NULL, NULL),
  -- 24: Route 116
  (7024, 7, 24, 216, NULL, 'Back down the road to Rustboro City with the Devon Goods.', NULL, NULL),
  -- 25: Rustboro City
  (7025, 7, 25, 235, NULL, 'The researcher takes you into the Devon Corporation to meet his boss. Your rival waits outside the Poké Mart, has seen Mr. Briney, who can sail you to Dewford Town, and offers a battle.', NULL, NULL),
  -- 26: May / Brendan (battle)
  (7026, 7, 26, 235, NULL, NULL, NULL, 7003),
  -- 27: Devon Corporation
  (7027, 7, 27, 148, NULL, 'On the third floor, Mr. Stone, Devon''s president, gives you a PokéNav, a Letter for Steven in Dewford Town and the goods to take to Slateport City.', NULL, NULL),
  -- 28: Route 104
  (7028, 7, 28, 204, NULL, 'South out of Rustboro City to the woods.', NULL, NULL),
  -- 29: Petalburg Woods
  (7029, 7, 29, 200, NULL, 'Back south through the woods to the beach.', NULL, NULL),
  -- 30: Route 104
  (7030, 7, 30, 204, NULL, 'Mr. Briney, at his cottage on the beach, sails you to Dewford Town.', NULL, NULL),
  -- 31: Dewford Town
  (7031, 7, 31, 149, NULL, 'A small island town. Brawly''s Gym uses Fighting types and is pitch dark inside. The Fisherman outside the Gym gives you an Old Rod.', NULL, NULL),
  -- 32: Knuckle Badge (milestone)
  (7032, 7, 32, NULL, 70004, NULL, NULL, NULL),
  -- 33: Route 106
  (7033, 7, 33, 206, NULL, 'The beach west of Dewford Town leads to Granite Cave.', NULL, NULL),
  -- 34: Granite Cave
  (7034, 7, 34, 154, NULL, 'A Hiker at the entrance gives you HM05 Flash. Steven is in the far room. Hand him the Letter and he gives you TM47 Steel Wing.', NULL, NULL),
  -- 35: Dewford Town
  (7035, 7, 35, 149, NULL, 'Mr. Briney waits at the pier to sail you on to Slateport City.', NULL, NULL),
  -- 36: Route 109
  (7036, 7, 36, 209, NULL, 'The beach south of Slateport City. Beat the trainers in the Seashore House and the owner gives you six bottles of Soda Pop.', NULL, NULL),
  -- 37: Slateport City
  (7037, 7, 37, 244, NULL, 'A port with an open-air market and a Battle Tent. Captain Stern is away from his shipyard, and a line of Team Aqua Grunts waits outside the Oceanic Museum.', NULL, NULL),
  -- 38: Oceanic Museum (milestone)
  (7038, 7, 38, NULL, 70030, NULL, NULL, NULL),
  -- 39: Route 110
  (7039, 7, 39, 210, NULL, 'North to Mauville City under the Cycling Road. The Trick House stands near the turn to Route 103. Your rival stops you for a battle.', NULL, NULL),
  -- 40: May / Brendan (battle)
  (7040, 7, 40, 210, NULL, NULL, NULL, 7005),
  -- 41: Mauville City
  (7041, 7, 41, 837, NULL, 'The crossroads of Hoenn. Rydel gives you a free bike, the Mach Bike or the Acro Bike, and swaps it whenever you ask. A scientist in the southeast house gives you HM06 Rock Smash. Wattson''s Gym uses Electric types, and Wally, here with his uncle, asks you for a battle in front of it.', NULL, NULL),
  -- 42: Wally (battle)
  (7042, 7, 42, 837, NULL, NULL, NULL, 7006),
  -- 43: Dynamo Badge (milestone)
  (7043, 7, 43, NULL, 70005, NULL, NULL, NULL),
  -- 44: Route 117
  (7044, 7, 44, 217, NULL, 'West of Mauville City. The Day Care here raises up to two Pokémon and may find an Egg.', NULL, NULL),
  -- 45: Verdanturf Town
  (7045, 7, 45, 839, NULL, 'A quiet town with clean air, where Wally is staying with his relatives. It has a Battle Tent.', NULL, NULL),
  -- 46: Rusturf Tunnel
  (7046, 7, 46, 236, NULL, 'Break the rocks in the tunnel with Rock Smash. Wanda''s boyfriend thanks you with HM04 Strength, and the tunnel becomes a shortcut to Rustboro City.', NULL, NULL),
  -- 47: Verdanturf Town
  (7047, 7, 47, 839, NULL, 'Back the way you came.', NULL, NULL),
  -- 48: Route 117
  (7048, 7, 48, 217, NULL, 'East again to Mauville City.', NULL, NULL),
  -- 49: Mauville City
  (7049, 7, 49, 837, NULL, 'Take the north exit onto Route 111.', NULL, NULL),
  -- 50: Route 111
  (7050, 7, 50, 211, NULL, 'North of Mauville City, past rocks that need Rock Smash. The Winstrate family battles you four times in a row for a Macho Brace. A sandstorm closes the desert, so turn west onto Route 112.', NULL, NULL),
  -- 51: Route 112
  (7051, 7, 51, 212, NULL, 'Team Magma Grunts block the cable car up Mt. Chimney. Go through the Fiery Path instead.', NULL, NULL),
  -- 52: Fiery Path
  (7052, 7, 52, 152, NULL, 'A hot tunnel through the foot of Mt. Chimney. Boulders that need Strength close its side paths.', NULL, NULL),
  -- 53: Route 111
  (7053, 7, 53, 211, NULL, 'North of the desert. A boy by a large tree gives you TM43 Secret Power for making a Secret Base, and an old woman''s house heals your team.', NULL, NULL),
  -- 54: Route 113
  (7054, 7, 54, 213, NULL, 'Always under falling volcanic ash. The Glass Workshop gives you a Soot Sack and trades the ash you gather for glass items.', NULL, NULL),
  -- 55: Fallarbor Town
  (7055, 7, 55, 840, NULL, 'A farming town with a Battle Tent. Lanette, who runs the Pokémon Storage System, is at the Pokémon Center''s PC. The Move Maniac teaches a forgotten move again for a Heart Scale.', NULL, NULL),
  -- 56: Route 114
  (7056, 7, 56, 214, NULL, 'Southwest of Fallarbor Town to Meteor Falls. The Fossil Maniac''s brother gives you TM28 Dig, and Lanette''s house stands by the water.', NULL, NULL),
  -- 57: Meteor Falls (milestone)
  (7057, 7, 57, NULL, 70031, NULL, NULL, NULL),
  -- 58: Route 115
  (7058, 7, 58, 215, NULL, 'Out of the west side of Meteor Falls and down the coast to Rustboro City. Take Rusturf Tunnel back east to Mauville City.', NULL, NULL),
  -- 59: Route 112
  (7059, 7, 59, 212, NULL, 'The Grunts have left the cable car station. Ride up to the summit.', NULL, NULL),
  -- 60: Mt. Chimney (milestone)
  (7060, 7, 60, NULL, 70020, NULL, NULL, NULL),
  -- 61: Jagged Pass
  (7061, 7, 61, 155, NULL, 'The rough path down the south side of Mt. Chimney to Lavaridge Town. Going back up needs the Acro Bike.', NULL, NULL),
  -- 62: Lavaridge Town
  (7062, 7, 62, 156, NULL, 'A hot spring town. Flannery''s Gym uses Fire types. An old woman by the hot spring gives you a Wynaut Egg, and the old man in the Herb Shop a piece of Charcoal. After you win, your rival meets you outside with the Go-Goggles.', NULL, NULL),
  -- 63: Heat Badge (milestone)
  (7063, 7, 63, NULL, 70007, NULL, NULL, NULL),
  -- 64: Route 111
  (7064, 7, 64, 211, NULL, 'With the Go-Goggles the desert is open. Mirage Tower comes and goes near its south entrance, and the Desert Ruins stand sealed at its south end.', NULL, NULL),
  -- 65: Choose Fossil (milestone)
  (7065, 7, 65, NULL, 70006, NULL, NULL, NULL),
  -- 66: Petalburg City
  (7066, 7, 66, 199, NULL, 'Back west through Verdanturf Town and Rustboro City. With four badges, your father accepts your challenge. After you win, Wally''s father next door gives you HM03 Surf.', NULL, NULL),
  -- 67: Balance Badge (milestone)
  (7067, 7, 67, NULL, 70008, NULL, NULL, NULL),
  -- 68: Mauville City
  (7068, 7, 68, 837, NULL, 'Surf across Route 103 to get back. Wattson, outside the Pokémon Center, asks you to shut down the generator in New Mauville and gives you the Basement Key. He pays you with TM24 Thunderbolt.', NULL, NULL),
  -- 69: New Mauville
  (7069, 7, 69, 197, NULL, 'A power plant under Mauville City. Surf east from the north end of the Cycling Road on Route 110 to reach it, and step on the coloured floor switches to get to the generator.', NULL, NULL),
  -- 70: Route 118
  (7070, 7, 70, 218, NULL, 'East of Mauville City, across the water. The Fisherman on the far shore gives you a Good Rod, and Steven greets you on the beach.', NULL, NULL),
  -- 71: Route 119
  (7071, 7, 71, 219, NULL, 'A long, rainy road north through tall grass. Team Aqua has taken over the Weather Institute by the river. Drive them out and a scientist inside gives you a Castform.', NULL, NULL),
  -- 72: Weather Institute (milestone)
  (7072, 7, 72, NULL, 70032, NULL, NULL, NULL),
  -- 73: Route 119
  (7073, 7, 73, 219, NULL, 'Past the Institute, your rival battles you on the way up to Fortree City.', NULL, NULL),
  -- 74: May / Brendan (battle)
  (7074, 7, 74, 219, NULL, NULL, NULL, 7013),
  -- 75: Fortree City
  (7075, 7, 75, 153, NULL, 'A town of treehouses. Winona''s Gym uses Flying types, but something you can''t see blocks the way to it. An old woman''s coin game wins you TM10 Hidden Power.', NULL, NULL),
  -- 76: Route 120
  (7076, 7, 76, 220, NULL, 'Steven waits on the bridge east of town. His Devon Scope shows the invisible Pokémon in your way, and it attacks. Catch or beat it and he gives you the scope.', NULL, NULL),
  -- 77: Fortree City
  (7077, 7, 77, 153, NULL, 'Back in town, use the Devon Scope on the invisible Pokémon in front of the Gym.', NULL, NULL),
  -- 78: Feather Badge (milestone)
  (7078, 7, 78, NULL, 70009, NULL, NULL, NULL),
  -- 79: Route 120
  (7079, 7, 79, 220, NULL, 'South from Fortree City through tall grass and rain. The Ancient Tomb stands sealed on the western plateau, and Scorched Slab juts out of the pond.', NULL, NULL),
  -- 80: Route 121
  (7080, 7, 80, 221, NULL, 'Team Aqua Grunts at the top of the stairs leave for Mt. Pyre. The Safari Zone''s gate is on this road.', NULL, NULL),
  -- 81: Safari Zone
  (7081, 7, 81, 237, NULL, 'Costs 500 Pokédollars for 30 Safari Balls and 500 steps, and you need a Pokéblock Case to get in. One of its four areas needs the Mach Bike and another the Acro Bike.', NULL, NULL),
  -- 82: Lilycove City
  (7082, 7, 82, 157, NULL, 'A big port with Hoenn''s Department Store, an art museum and the Contest Hall, where the receptionist gives you a Pokéblock Case. Team Aqua''s hideout is in the cove, and a herd of Wailmer blocks the sea to the east. The Move Deleter lives here.', NULL, NULL),
  -- 83: Route 122
  (7083, 7, 83, 222, NULL, 'A short stretch of sea around Mt. Pyre.', NULL, NULL),
  -- 84: Mt. Pyre (milestone)
  (7084, 7, 84, NULL, 70033, NULL, NULL, NULL),
  -- 85: Route 123
  (7085, 7, 85, 223, NULL, 'West of Mt. Pyre, back toward Mauville City. The Berry Master''s house hands out rare Berries every day.', NULL, NULL),
  -- 86: Jagged Pass
  (7086, 7, 86, 155, NULL, 'Fly to Lavaridge Town. Ride the cable car up Mt. Chimney and walk down, or climb from Lavaridge Town with the Acro Bike. Partway, a rock face shakes as the Magma Emblem comes near. The hideout''s first room needs Strength.', NULL, NULL),
  -- 87: Team Magma Hideout (milestone)
  (7087, 7, 87, NULL, 70021, NULL, NULL, NULL),
  -- 88: Slateport City
  (7088, 7, 88, 244, NULL, 'Fly to Slateport City. Captain Stern is being interviewed outside the harbour about an undersea cavern. Archie takes his submarine and leaves for Lilycove City.', NULL, NULL),
  -- 89: Lilycove City
  (7089, 7, 89, 157, NULL, 'Your rival waits in front of the Department Store for one last battle. Surf across the cove to Team Aqua''s hideout.', NULL, NULL),
  -- 90: May / Brendan (battle)
  (7090, 7, 90, 157, NULL, NULL, NULL, 7017),
  -- 91: Team Aqua Hideout (milestone)
  (7091, 7, 91, NULL, 70034, NULL, NULL, NULL),
  -- 92: Route 124
  (7092, 7, 92, 224, NULL, 'The Wailmer are gone, so the sea east of Lilycove City is open. The Treasure Hunter''s house trades Shards for evolution stones.', NULL, NULL),
  -- 93: Mossdeep City
  (7093, 7, 93, 195, NULL, 'An island city with the Space Center. A Fisherman in the house above the Gym gives you the Super Rod, and a boy west of the Pokémon Center a King''s Rock. Tate and Liza''s Gym uses Psychic types. After the credits, a Beldum waits on the table in Steven''s house.', NULL, NULL),
  -- 94: Mind Badge (milestone)
  (7094, 7, 94, NULL, 70010, NULL, NULL, NULL),
  -- 95: Route 125
  (7095, 7, 95, 225, NULL, 'A side trip north of Mossdeep City by sea. Shoal Cave stands in the rocks in the middle.', NULL, NULL),
  -- 96: Shoal Cave
  (7096, 7, 96, 242, NULL, 'The tide changes the cave every six hours, flooding some rooms and draining others. The old man inside makes a Shell Bell from the Shoal Salt and Shoal Shells you gather. Then back to Mossdeep City.', NULL, NULL),
  -- 97: Mossdeep Space Center (milestone)
  (7097, 7, 97, NULL, 70027, NULL, NULL, NULL),
  -- 98: Route 127
  (7098, 7, 98, 227, NULL, 'South of Mossdeep City by sea.', NULL, NULL),
  -- 99: Route 128
  (7099, 7, 99, 228, NULL, 'Dive at the dark patch of water to find the Seafloor Cavern, where the stolen submarine sits.', NULL, NULL),
  -- 100: Underwater
  (7100, 7, 100, 250, NULL, 'The seabed under Route 128. The Seafloor Cavern opens here.', NULL, NULL),
  -- 101: Seafloor Cavern (milestone)
  (7101, 7, 101, NULL, 70022, NULL, NULL, NULL),
  -- 102: Route 128
  (7102, 7, 102, 228, NULL, 'Back on the surface, heavy rain and harsh sunlight take turns. Maxie and Archie agree to set things right, and Steven tells you to come to Sootopolis City.', NULL, NULL),
  -- 103: Route 126
  (7103, 7, 103, 226, NULL, 'Sootopolis City sits inside a crater in this sea. Dive under it to find the way in.', NULL, NULL),
  -- 104: Sootopolis City
  (7104, 7, 104, 246, NULL, 'A city in a crater, reached only by sea or sky. Groudon and Kyogre are fighting in its lake, and everyone has shut themselves in. Steven takes you to Wallace at the Cave of Origin.', NULL, NULL),
  -- 105: Cave of Origin
  (7105, 7, 105, 145, NULL, 'Wallace waits just inside the entrance. He asks where Rayquaza is, then leaves for the Sky Pillar.', NULL, NULL),
  -- 106: Route 129
  (7106, 7, 106, 229, NULL, 'Dive back out of Sootopolis City and Surf to Route 128. This is the open sea south of it, heading west.', NULL, NULL),
  -- 107: Route 130
  (7107, 7, 107, 230, NULL, 'On rare days, Mirage Island shows up in this stretch of sea.', NULL, NULL),
  -- 108: Mirage Island (Generation III)
  (7108, 7, 108, 177, NULL, 'On rare days this island rises out of Route 130. The old man in the southeast house of Pacifidlog Town tells you when. A single Liechi Berry grows in its soft soil.', NULL, NULL),
  -- 109: Route 131
  (7109, 7, 109, 231, NULL, 'The Sky Pillar rises from an island on the north side. Wallace has just unlocked its door.', NULL, NULL),
  -- 110: Sky Pillar (milestone)
  (7110, 7, 110, NULL, 70028, NULL, NULL, NULL),
  -- 111: Sootopolis City
  (7111, 7, 111, 246, NULL, 'Fly back to Sootopolis City. Rayquaza comes down and the two flee. Wallace gives you HM07 Waterfall. The Gym on the island is open again, now led by Juan, Wallace''s teacher, who uses Water types. A woman east of the Pokémon Center gives you a Wailmer Doll.', NULL, NULL),
  -- 112: Rain Badge (milestone)
  (7112, 7, 112, NULL, 70011, NULL, NULL, NULL),
  -- 113: Route 131
  (7113, 7, 113, 231, NULL, 'Surf back out west along Routes 129 and 130. Rayquaza is back on top of the Sky Pillar. Pacifidlog Town floats at the west end of the route.', NULL, NULL),
  -- 114: Rayquaza (milestone)
  (7114, 7, 114, NULL, 70024, NULL, NULL, NULL),
  -- 115: Pacifidlog Town
  (7115, 7, 115, 198, NULL, 'A town on rafts. Its people tell of three Pokémon of rock, ice and steel. The Fan Club chairman''s brother gives you TM27 Return or TM21 Frustration.', NULL, NULL),
  -- 116: Route 132
  (7116, 7, 116, 232, NULL, 'A fast current carries you west from Pacifidlog Town.', NULL, NULL),
  -- 117: Route 133
  (7117, 7, 117, 233, NULL, 'The current runs on west.', NULL, NULL),
  -- 118: Route 134
  (7118, 7, 118, 234, NULL, 'The last of the currents, ending by Slateport City. A dive spot on the way leads to the Sealed Chamber.', NULL, NULL),
  -- 119: Sealed Chamber (milestone)
  (7119, 7, 119, NULL, 70023, NULL, NULL, NULL),
  -- 120: Regirock (milestone)
  (7120, 7, 120, NULL, 70035, NULL, NULL, NULL),
  -- 121: Regice (milestone)
  (7121, 7, 121, NULL, 70036, NULL, NULL, NULL),
  -- 122: Registeel (milestone)
  (7122, 7, 122, NULL, 70037, NULL, NULL, NULL),
  -- 123: Route 105
  (7123, 7, 123, 205, NULL, 'A side trip by sea between Petalburg City and Dewford Town. Island Cave stands on a small island here.', NULL, NULL),
  -- 124: Route 107
  (7124, 7, 124, 207, NULL, 'A short stretch of sea east of Dewford Town.', NULL, NULL),
  -- 125: Route 108
  (7125, 7, 125, 208, NULL, 'Sea on toward Slateport City. The Abandoned Ship lies aground in the north shallows.', NULL, NULL),
  -- 126: Abandoned Ship
  (7126, 7, 126, 140, NULL, 'A half-sunken ship on Route 108. Find the Scanner in its flooded cabins with Dive, and Captain Stern trades you a DeepSeaTooth or a DeepSeaScale for it.', NULL, NULL),
  -- 127: Ever Grande City
  (7127, 7, 127, 150, NULL, 'Fly to Mossdeep City and Surf south to Route 128, then east. Climb the waterfall with HM07 Waterfall to reach the island''s Pokémon Center, the last stop before Victory Road.', NULL, NULL),
  -- 128: Victory Road
  (7128, 7, 128, 252, NULL, 'A long cave with dark lower floors and boulders to push. Wally stops you near the exit for one more battle.', NULL, NULL),
  -- 129: Wally (battle)
  (7129, 7, 129, 252, NULL, NULL, NULL, 7028),
  -- 130: Ever Grande City
  (7130, 7, 130, 150, NULL, 'Past Victory Road, a stone walkway leads to the Pokémon League. Stock up at its Poké Mart. Once you face the Elite Four, there''s no way out until you win or lose.', NULL, NULL),
  -- 131: Pokémon League (milestone)
  (7131, 7, 131, NULL, 70016, NULL, NULL, NULL),
  -- 132: Roaming Latias or Latios (milestone)
  (7132, 7, 132, NULL, 70018, NULL, NULL, NULL),
  -- 133: Steven (milestone)
  (7133, 7, 133, NULL, 70019, NULL, NULL, NULL),
  -- 134: Groudon (milestone)
  (7134, 7, 134, NULL, 70025, NULL, NULL, NULL),
  -- 135: Kyogre (milestone)
  (7135, 7, 135, NULL, 70026, NULL, NULL, NULL),
  -- 136: Choose Johto Starter (milestone)
  (7136, 7, 136, NULL, 70038, NULL, NULL, NULL),
  -- 137: Altering Cave
  (7137, 7, 137, 1, NULL, 'Back on Route 103, a cave has opened on the east bank of the river that divides the route. Only one kind of wild Pokémon lives inside.', NULL, NULL),
  -- 138: Desert Underpass
  (7138, 7, 138, 147, NULL, 'Fly to Fallarbor Town and visit the Fossil Maniac''s house on Route 114. His digging has opened a sandy tunnel east under the mountains. At its end lies the fossil you left in the desert.', NULL, NULL),
  -- 139: Battle Frontier (Generation III)
  (7139, 7, 139, 142, NULL, 'Take the S.S. Tidal from Slateport City or Lilycove City. The island holds seven battle facilities for trainers who have beaten the League.', NULL, NULL),
  -- 140: Battle Pike
  (7140, 7, 140, 143, NULL, 'One of the seven facilities. Its 21 rooms come in sets of three, and each room holds a battle or a surprise.', NULL, NULL),
  -- 141: Artisan Cave
  (7141, 7, 141, 141, NULL, 'Tunnels across the Battle Frontier''s island, reached by water from its south side. The exit comes out just east of the Battle Tower.', NULL, NULL),
  -- 142: Southern Island
  (7142, 7, 142, 247, NULL, 'Sail from Lilycove City with the Eon Ticket, an event item, to this island far to the south. A Pokémon of legend waits there.', NULL, NULL),
  -- 143: Faraway Island
  (7143, 7, 143, 1013, NULL, 'Sail from Lilycove City with the Old Sea Map, an event item, to this island far out at sea. A Pokémon of legend hides in its tall grass.', NULL, NULL),
  -- 144: Birth Island
  (7144, 7, 144, 853, NULL, 'Sail from Lilycove City with the AuroraTicket, an event item. Solve the triangle puzzle and a Pokémon of legend appears.', NULL, NULL),
  -- 145: Navel Rock
  (7145, 7, 145, 852, NULL, 'Sail from Lilycove City with the MysticTicket, an event item. Pokémon of legend wait at the summit and in the deepest room.', NULL, NULL);

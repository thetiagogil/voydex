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
-- already shows. Where the two versions differ, the note names both teams.
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_steps (
  version_group_id,
  sort_order,
  location_id,
  milestone_id,
  note,
  game_id
) VALUES
  -- 1: Littleroot Town
  (5, 1, 158, NULL, 'Your new home town. You arrive in the back of the moving truck and set the clock in your room. Professor Birch and your rival, May or Brendan, live next door.', NULL),
  -- 2: Route 101
  (5, 2, 201, NULL, 'North of Littleroot Town. Professor Birch is running from a wild Pokémon here, and his bag lies on the ground.', NULL),
  -- 3: Choose Starter (milestone)
  (5, 3, NULL, 50001, NULL, NULL),
  -- 4: Littleroot Town
  (5, 4, 158, NULL, 'Professor Birch takes you back to his lab and lets you keep the Pokémon. He sends you to find your rival on Route 103.', NULL),
  -- 5: Route 101
  (5, 5, 201, NULL, 'North again to Oldale Town.', NULL),
  -- 6: Oldale Town
  (5, 6, 832, NULL, 'A small town. The Poké Mart clerk shows you the shop and hands you a free Potion. A man studying footprints blocks the road west.', NULL),
  -- 7: Route 103
  (5, 7, 203, NULL, 'Your rival is at the north end, studying wild Pokémon, and battles you.', NULL),
  -- 8: Oldale Town
  (5, 8, 832, NULL, 'Back through town on the way to the lab.', NULL),
  -- 9: Route 101
  (5, 9, 201, NULL, 'South to Littleroot Town, hopping down the ledges.', NULL),
  -- 10: Receive Pokédex (milestone)
  (5, 10, NULL, 50002, NULL, NULL),
  -- 11: Littleroot Town
  (5, 11, 158, NULL, 'Your mom stops you outside with the Running Shoes.', NULL),
  -- 12: Route 101
  (5, 12, 201, NULL, 'North once more, now with a Pokédex and Poké Balls.', NULL),
  -- 13: Oldale Town
  (5, 13, 832, NULL, 'The man has finished his sketch, so the road west is open. The footprints were his own.', NULL),
  -- 14: Route 102
  (5, 14, 202, NULL, 'West of Oldale Town to Petalburg City. Berry trees grow in the soft soil on the north side.', NULL),
  -- 15: Petalburg City
  (5, 15, 199, NULL, 'Your father Norman leads the Gym here, but he won''t battle you until you have four badges. He asks you to help a sickly boy, Wally, catch his first Pokémon.', NULL),
  -- 16: Route 104
  (5, 16, 204, NULL, 'Along the beach, past Mr. Briney''s cottage, to Petalburg Woods.', NULL),
  -- 17: Petalburg Woods
  (5, 17, 200, NULL, 'A Devon researcher is attacked by a Team Magma Grunt in Ruby or a Team Aqua Grunt in Sapphire. Beat the Grunt and the researcher gives you a Great Ball.', NULL),
  -- 18: Route 104
  (5, 18, 204, NULL, 'North of the woods, the Pretty Petal flower shop gives you the Wailmer Pail for watering Berries.', NULL),
  -- 19: Rustboro City
  (5, 19, 235, NULL, 'A city of stone, home of the Devon Corporation. Roxanne''s Gym uses Rock types. The Cutter, in the house west of the Pokémon Center, gives you HM01 Cut, and the school''s teacher a Quick Claw.', NULL),
  -- 20: Stone Badge (milestone)
  (5, 20, NULL, 50003, NULL, NULL),
  -- 21: Route 116
  (5, 21, 216, NULL, 'A Grunt has robbed the Devon researcher and run this way. At the tunnel''s mouth, an old man says the thief took his Wingull too.', NULL),
  -- 22: Rusturf Tunnel (milestone)
  (5, 22, NULL, 50024, NULL, NULL),
  -- 23: Route 116
  (5, 23, 216, NULL, 'Back down the road to Rustboro City with the Devon Goods.', NULL),
  -- 24: Rustboro City
  (5, 24, 235, NULL, 'The researcher takes you into the Devon Corporation to meet his boss. Your rival, at the south gate, has seen Mr. Briney, who can sail you to Dewford Town.', NULL),
  -- 25: Devon Corporation
  (5, 25, 148, NULL, 'On the third floor, Mr. Stone, Devon''s president, gives you a PokéNav, a Letter for Steven in Dewford Town and the goods to take to Slateport City.', NULL),
  -- 26: Route 104
  (5, 26, 204, NULL, 'South out of Rustboro City to the woods.', NULL),
  -- 27: Petalburg Woods
  (5, 27, 200, NULL, 'Back south through the woods to the beach.', NULL),
  -- 28: Route 104
  (5, 28, 204, NULL, 'Mr. Briney, at his cottage on the beach, sails you to Dewford Town.', NULL),
  -- 29: Dewford Town
  (5, 29, 149, NULL, 'A small island town. Brawly''s Gym uses Fighting types and is pitch dark inside. The Fisherman east of the Gym gives you an Old Rod.', NULL),
  -- 30: Knuckle Badge (milestone)
  (5, 30, NULL, 50004, NULL, NULL),
  -- 31: Route 106
  (5, 31, 206, NULL, 'The beach west of Dewford Town leads to Granite Cave.', NULL),
  -- 32: Granite Cave
  (5, 32, 154, NULL, 'A Hiker at the entrance gives you HM05 Flash. Steven is in the far room. Hand him the Letter and he gives you TM47 Steel Wing.', NULL),
  -- 33: Dewford Town
  (5, 33, 149, NULL, 'Mr. Briney waits at the pier to sail you on to Slateport City.', NULL),
  -- 34: Route 109
  (5, 34, 209, NULL, 'The beach south of Slateport City. Beat the trainers in the Seashore House and the owner gives you six bottles of Soda Pop.', NULL),
  -- 35: Slateport City
  (5, 35, 244, NULL, 'A port with an open-air market. Captain Stern is away from his shipyard, and a line of Grunts waits outside the Oceanic Museum. A girl in the Contest Hall gives you a Pokéblock Case.', NULL),
  -- 36: Oceanic Museum (milestone)
  (5, 36, NULL, 50025, NULL, NULL),
  -- 37: Route 110
  (5, 37, 210, NULL, 'North to Mauville City under the Cycling Road. The Trick House stands near the turn to Route 103. Your rival stops you for a battle.', NULL),
  -- 38: Mauville City
  (5, 38, 837, NULL, 'The crossroads of Hoenn. Rydel gives you a free bike, the Mach Bike or the Acro Bike, and swaps it whenever you ask. A scientist in the southeast house gives you HM06 Rock Smash. Wattson''s Gym uses Electric types, and Wally asks you for a battle in front of it.', NULL),
  -- 39: Dynamo Badge (milestone)
  (5, 39, NULL, 50005, NULL, NULL),
  -- 40: Route 117
  (5, 40, 217, NULL, 'West of Mauville City. The Day Care here raises up to two Pokémon and may find an Egg.', NULL),
  -- 41: Verdanturf Town
  (5, 41, 839, NULL, 'A quiet town with clean air, where Wally is staying with his relatives. Its Contest Hall holds Normal Rank contests.', NULL),
  -- 42: Rusturf Tunnel
  (5, 42, 236, NULL, 'Break the rocks in the tunnel with Rock Smash. Wanda''s boyfriend thanks you with HM04 Strength, and the tunnel becomes a shortcut to Rustboro City.', NULL),
  -- 43: Verdanturf Town
  (5, 43, 839, NULL, 'Back the way you came.', NULL),
  -- 44: Route 117
  (5, 44, 217, NULL, 'East again to Mauville City.', NULL),
  -- 45: Mauville City
  (5, 45, 837, NULL, 'Take the north exit onto Route 111.', NULL),
  -- 46: Route 111
  (5, 46, 211, NULL, 'North of Mauville City, past rocks that need Rock Smash. The Winstrate family battles you four times in a row for a Macho Brace. A sandstorm closes the desert, so turn west onto Route 112.', NULL),
  -- 47: Route 112
  (5, 47, 212, NULL, 'Grunts block the cable car up Mt. Chimney. Go through the Fiery Path instead.', NULL),
  -- 48: Fiery Path
  (5, 48, 152, NULL, 'A hot tunnel through the foot of Mt. Chimney. Boulders that need Strength close its side paths.', NULL),
  -- 49: Route 111
  (5, 49, 211, NULL, 'North of the desert. A boy by a large tree gives you TM43 Secret Power for making a Secret Base, and an old woman''s house heals your team.', NULL),
  -- 50: Route 113
  (5, 50, 213, NULL, 'Always under falling volcanic ash. The Glass Workshop gives you a Soot Sack and trades the ash you gather for glass items.', NULL),
  -- 51: Fallarbor Town
  (5, 51, 840, NULL, 'A farming town. Lanette, who runs the Pokémon Storage System, is at the Pokémon Center''s PC. The Move Maniac teaches a forgotten move again for a Heart Scale.', NULL),
  -- 52: Route 114
  (5, 52, 214, NULL, 'Southwest of Fallarbor Town to Meteor Falls. The Fossil Maniac''s brother gives you TM28 Dig, and Lanette''s house stands by the water.', NULL),
  -- 53: Meteor Falls (milestone)
  (5, 53, NULL, 50026, NULL, NULL),
  -- 54: Route 115
  (5, 54, 215, NULL, 'Out of the west side of Meteor Falls and down the coast to Rustboro City. Take Rusturf Tunnel back east to Mauville City.', NULL),
  -- 55: Route 112
  (5, 55, 212, NULL, 'The long way back, through Rustboro City, Verdanturf Town and Mauville City. The Grunts have left the cable car station, so ride up to the summit.', NULL),
  -- 56: Mt. Chimney (milestone)
  (5, 56, NULL, 50018, NULL, NULL),
  -- 57: Jagged Pass
  (5, 57, 155, NULL, 'The rough path down the south side of Mt. Chimney to Lavaridge Town. Going back up needs the Acro Bike.', NULL),
  -- 58: Lavaridge Town
  (5, 58, 156, NULL, 'A hot spring town. Flannery''s Gym uses Fire types. An old woman by the hot spring gives you a Wynaut Egg, and the old man in the Herb Shop a piece of Charcoal. After you win, your rival meets you outside with the Go-Goggles.', NULL),
  -- 59: Heat Badge (milestone)
  (5, 59, NULL, 50007, NULL, NULL),
  -- 60: Route 111
  (5, 60, 211, NULL, 'With the Go-Goggles the desert is open. Its sandstorm has uncovered two fossils, and the Desert Ruins stand sealed at its south end.', NULL),
  -- 61: Choose Fossil (milestone)
  (5, 61, NULL, 50006, NULL, NULL),
  -- 62: Petalburg City
  (5, 62, 199, NULL, 'Back west through Verdanturf Town and Rustboro City. With four badges, your father accepts your challenge. After you win, Wally''s father next door gives you HM03 Surf.', NULL),
  -- 63: Balance Badge (milestone)
  (5, 63, NULL, 50008, NULL, NULL),
  -- 64: Mauville City
  (5, 64, 837, NULL, 'Surf across Route 103 to get back. Wattson, outside the Pokémon Center, asks you to shut down the generator in New Mauville and gives you the Basement Key. He pays you with TM24 Thunderbolt.', NULL),
  -- 65: New Mauville
  (5, 65, 197, NULL, 'A power plant under Mauville City. Surf east from the north end of the Cycling Road on Route 110 to reach it, and step on the coloured floor switches to get to the generator.', NULL),
  -- 66: Route 118
  (5, 66, 218, NULL, 'East of Mauville City, across the water. The Fisherman on the far shore gives you a Good Rod, and Steven greets you on the beach.', NULL),
  -- 67: Route 119
  (5, 67, 219, NULL, 'A long, rainy road north through tall grass. Grunts guard the bridge outside the Weather Institute. Drive them out and a scientist inside gives you a Castform.', NULL),
  -- 68: Weather Institute (milestone)
  (5, 68, NULL, 50027, NULL, NULL),
  -- 69: Route 119
  (5, 69, 219, NULL, 'Past the Institute, your rival battles you on the way up to Fortree City.', NULL),
  -- 70: Fortree City
  (5, 70, 153, NULL, 'A town of treehouses. Winona''s Gym uses Flying types, but something you can''t see blocks the way to it. An old woman''s coin game wins you TM10 Hidden Power.', NULL),
  -- 71: Route 120
  (5, 71, 220, NULL, 'Steven waits on the bridge east of town. His Devon Scope shows the invisible Pokémon in your way, and it attacks. Catch or beat it and he gives you the scope.', NULL),
  -- 72: Fortree City
  (5, 72, 153, NULL, 'Back in town, use the Devon Scope on the invisible Pokémon in front of the Gym.', NULL),
  -- 73: Feather Badge (milestone)
  (5, 73, NULL, 50009, NULL, NULL),
  -- 74: Route 120
  (5, 74, 220, NULL, 'South from Fortree City through tall grass and rain. The Ancient Tomb stands sealed on the western plateau, and Scorched Slab juts out of the pond.', NULL),
  -- 75: Route 121
  (5, 75, 221, NULL, 'Grunts at the top of the stairs leave for Mt. Pyre. The Safari Zone''s gate is on this road.', NULL),
  -- 76: Safari Zone
  (5, 76, 237, NULL, 'Costs 500 Pokédollars for 30 Safari Balls and 500 steps. One of its four areas needs the Mach Bike and another the Acro Bike.', NULL),
  -- 77: Lilycove City
  (5, 77, 157, NULL, 'A big port with Hoenn''s Department Store, an art museum and the Master Rank Contest Hall. The Move Deleter lives here. Route 122 leaves Route 121 just west of town, south to Mt. Pyre.', NULL),
  -- 78: Route 122
  (5, 78, 222, NULL, 'A short stretch of sea around Mt. Pyre.', NULL),
  -- 79: Mt. Pyre (milestone)
  (5, 79, NULL, 50028, NULL, NULL),
  -- 80: Route 123
  (5, 80, 223, NULL, 'West of Mt. Pyre, back toward Mauville City. The Berry Master''s house hands out rare Berries every day.', NULL),
  -- 81: Slateport City
  (5, 81, 244, NULL, 'Fly to Slateport City. Captain Stern is being interviewed outside the harbour about an undersea cavern on Route 128. Maxie in Ruby or Archie in Sapphire takes his submarine and leaves for Lilycove City.', NULL),
  -- 82: Lilycove City
  (5, 82, 157, NULL, 'Fly back to Lilycove City. Grunts are all over town and one blocks the sea to the east. Your rival waits in front of the Department Store.', NULL),
  -- 83: Team Magma Hideout
  (5, 83, 249, NULL, 'In Ruby, Team Magma has built its hideout in a big cave near Lilycove City, reached by sea. Its warp panels lead to the boss''s office.', 7),
  -- 84: Team Aqua Hideout
  (5, 84, 248, NULL, 'In Sapphire, Team Aqua has built its hideout in a big cave near Lilycove City, reached by sea. Its warp panels lead to the boss''s office.', 8),
  -- 85: Team Magma or Aqua Hideout (milestone)
  (5, 85, NULL, 50029, NULL, NULL),
  -- 86: Route 124
  (5, 86, 224, NULL, 'East of Lilycove City by sea. The Treasure Hunter''s house trades Shards for evolution stones.', NULL),
  -- 87: Mossdeep City
  (5, 87, 195, NULL, 'An island city with the Space Center. Steven, in the northwest house, gives you HM08 Dive. A Fisherman in the northeast house gives you the Super Rod, and a boy west of the Pokémon Center a King''s Rock. Tate and Liza''s Gym uses Psychic types. After the credits, a Beldum waits on Steven''s table.', NULL),
  -- 88: Mind Badge (milestone)
  (5, 88, NULL, 50010, NULL, NULL),
  -- 89: Route 125
  (5, 89, 225, NULL, 'A side trip north of Mossdeep City by sea. Shoal Cave stands in the rocks in the middle.', NULL),
  -- 90: Shoal Cave
  (5, 90, 242, NULL, 'The tide changes the cave every six hours, flooding some rooms and draining others. The old man inside makes a Shell Bell from the Shoal Salt and Shoal Shells you gather. Then back to Mossdeep City.', NULL),
  -- 91: Route 127
  (5, 91, 227, NULL, 'South of Mossdeep City by sea.', NULL),
  -- 92: Route 128
  (5, 92, 228, NULL, 'Dive at the dark patch of water to find the Seafloor Cavern, where the stolen submarine sits.', NULL),
  -- 93: Underwater
  (5, 93, 250, NULL, 'The seabed under Route 128. The Seafloor Cavern opens here.', NULL),
  -- 94: Seafloor Cavern (milestone)
  (5, 94, NULL, 50019, NULL, NULL),
  -- 95: Route 128
  (5, 95, 228, NULL, 'Back on the surface the weather has gone wild. The two team leaders leave together, and Steven says the cause lies above Sootopolis City.', NULL),
  -- 96: Route 126
  (5, 96, 226, NULL, 'Sootopolis City sits inside a crater in this sea. Dive under it to find the way in.', NULL),
  -- 97: Sootopolis City
  (5, 97, 246, NULL, 'A city in a crater, reached only by sea or sky. Everyone has shut themselves in. Steven takes you to Wallace, who leads you to the Cave of Origin because you carry the orb.', NULL),
  -- 98: Cave of Origin (milestone)
  (5, 98, NULL, 50023, NULL, NULL),
  -- 99: Sootopolis City
  (5, 99, 246, NULL, 'With the weather calm, the Gym on the island is open. Wallace''s Gym uses Water types. A woman east of the Pokémon Center gives you a Wailmer Doll.', NULL),
  -- 100: Rain Badge (milestone)
  (5, 100, NULL, 50011, NULL, NULL),
  -- 101: Route 129
  (5, 101, 229, NULL, 'Dive back out of Sootopolis City and Surf to Route 128. This is the open sea south of it, heading west.', NULL),
  -- 102: Route 130
  (5, 102, 230, NULL, 'On rare days, Mirage Island shows up in this stretch of sea.', NULL),
  -- 103: Mirage Island (Generation III)
  (5, 103, 177, NULL, 'On rare days this island rises out of Route 130. The old man in the southeast house of Pacifidlog Town tells you when. A single Liechi Berry grows in its soft soil.', NULL),
  -- 104: Route 131
  (5, 104, 231, NULL, 'The Sky Pillar rises from an island here. Pacifidlog Town floats at the west end.', NULL),
  -- 105: Pacifidlog Town
  (5, 105, 198, NULL, 'A town on rafts. Its people tell of three Pokémon of rock, ice and steel, and of a Pokémon that flies high above Hoenn. The Fan Club chairman''s brother gives you TM27 Return or TM21 Frustration.', NULL),
  -- 106: Route 132
  (5, 106, 232, NULL, 'A fast current carries you west from Pacifidlog Town.', NULL),
  -- 107: Route 133
  (5, 107, 233, NULL, 'The current runs on west.', NULL),
  -- 108: Route 134
  (5, 108, 234, NULL, 'The last of the currents, ending by Slateport City. A dive spot on the way leads to the Sealed Chamber.', NULL),
  -- 109: Sealed Chamber (milestone)
  (5, 109, NULL, 50020, NULL, NULL),
  -- 110: Regirock (milestone)
  (5, 110, NULL, 50030, NULL, NULL),
  -- 111: Regice (milestone)
  (5, 111, NULL, 50031, NULL, NULL),
  -- 112: Registeel (milestone)
  (5, 112, NULL, 50032, NULL, NULL),
  -- 113: Route 105
  (5, 113, 205, NULL, 'A side trip by sea between Petalburg City and Dewford Town. Island Cave stands on a small island here.', NULL),
  -- 114: Route 107
  (5, 114, 207, NULL, 'A short stretch of sea east of Dewford Town.', NULL),
  -- 115: Route 108
  (5, 115, 208, NULL, 'Sea on toward Slateport City. The Abandoned Ship lies aground in the north shallows.', NULL),
  -- 116: Abandoned Ship
  (5, 116, 140, NULL, 'A half-sunken ship on Route 108. Find the Scanner in its flooded cabins with Dive, and Captain Stern trades you a DeepSeaTooth or a DeepSeaScale for it.', NULL),
  -- 117: Ever Grande City
  (5, 117, 150, NULL, 'Fly to Mossdeep City and Surf south to Route 128, then east. Climb the waterfall with HM07 Waterfall to reach the island''s Pokémon Center, the last stop before Victory Road.', NULL),
  -- 118: Victory Road
  (5, 118, 252, NULL, 'A long cave with dark lower floors and boulders to push. Wally stops you near the exit for one more battle.', NULL),
  -- 119: Ever Grande City
  (5, 119, 150, NULL, 'Past Victory Road, a stone walkway leads to the Pokémon League. Stock up at its Poké Mart. Once you face the Elite Four, there''s no way out until you win or lose.', NULL),
  -- 120: Pokémon League (milestone)
  (5, 120, NULL, 50016, NULL, NULL),
  -- 121: Roaming Latios or Latias (milestone)
  (5, 121, NULL, 50022, NULL, NULL),
  -- 122: Rayquaza (milestone)
  (5, 122, NULL, 50021, NULL, NULL),
  -- 123: Southern Island
  (5, 123, 247, NULL, 'Sail from Lilycove City with the Eon Ticket, an event item, to this island far to the south. A Pokémon of legend waits there.', NULL);

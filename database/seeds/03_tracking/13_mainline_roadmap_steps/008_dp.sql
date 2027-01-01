-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Diamond / Pearl walkthrough, all 30 parts (the order
-- the story passes each place and reaches each beat, and what happens there),
-- with its location pages for the places.
-- Scope: Pokémon Diamond / Pearl Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Diamond / Pearl's Story roadmap, step by step, in Red / Blue's pattern: a
-- place the walkthrough passes (location_id) or a milestone (milestone_id),
-- which sits at its own place. Places repeat where the walkthrough comes
-- back. Every Diamond / Pearl milestone is one step where the walkthrough
-- reaches it. The optional beats all come after the League.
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
  -- 1: Twinleaf Town
  (8001, 8, 1, 333, NULL, 'Your home town. Your friend Barry bursts in and drags you off to look for a red Gyarados like the one on TV.', NULL, NULL),
  -- 2: Route 201
  (8002, 8, 2, 289, NULL, 'North of Twinleaf Town. Barry leads you west to Lake Verity.', NULL, NULL),
  -- 3: Lake Verity
  (8003, 8, 3, 274, NULL, 'Professor Rowan and his assistant are leaving as you arrive, and they forget a briefcase in the tall grass. Wild Starly attack when you go near it.', NULL, NULL),
  -- 4: Choose Starter (milestone)
  (8004, 8, 4, NULL, 80001, NULL, NULL, NULL),
  -- 5: Route 201
  (8005, 8, 5, 289, NULL, 'The professor''s assistant, Dawn or Lucas, comes back for the briefcase. Go home and tell your mom.', NULL, NULL),
  -- 6: Twinleaf Town
  (8006, 8, 6, 333, NULL, 'Your mom gives you the Running Shoes and sends you to Sandgem Town to see the professor.', NULL, NULL),
  -- 7: Route 201
  (8007, 8, 7, 289, NULL, 'East through the tall grass to Sandgem Town, now with a Pokémon of your own.', NULL, NULL),
  -- 8: Sandgem Town
  (8008, 8, 8, 857, NULL, 'A small town by the sea. Dawn or Lucas meets you at the entrance and takes you to the professor''s lab.', NULL, NULL),
  -- 9: Receive Pokédex (milestone)
  (8009, 8, 9, NULL, 80002, NULL, NULL, NULL),
  -- 10: Sandgem Town
  (8010, 8, 10, 857, NULL, 'Dawn or Lucas shows you the Pokémon Center and the Poké Mart, where the clerk hands you a free Potion. Go home and tell your mom before you set off.', NULL, NULL),
  -- 11: Route 201
  (8011, 8, 11, 289, NULL, 'Back west to tell your mom you are leaving.', NULL, NULL),
  -- 12: Twinleaf Town
  (8012, 8, 12, 333, NULL, 'Your mom gives you a Journal. Barry''s mom asks you to take him a Parcel he left behind.', NULL, NULL),
  -- 13: Route 201
  (8013, 8, 13, 289, NULL, 'East once more.', NULL, NULL),
  -- 14: Sandgem Town
  (8014, 8, 14, 857, NULL, 'Through town to its north exit.', NULL, NULL),
  -- 15: Route 202
  (8015, 8, 15, 290, NULL, 'North of Sandgem Town. Dawn or Lucas shows you how to catch a Pokémon and gives you five Poké Balls.', NULL, NULL),
  -- 16: Jubilife City
  (8016, 8, 16, 859, NULL, 'Sinnoh''s biggest city. Barry is at the Trainers'' School. Hand him the Parcel and he gives you one of its two Town Maps. Collect three Coupons from the clowns around town and the Pokétch Company''s president gives you a Pokétch. A Fisherman in the west gate gives you an Old Rod.', NULL, NULL),
  -- 17: Route 203
  (8017, 8, 17, 291, NULL, 'East of Jubilife City. Barry is waiting here to battle you.', NULL, NULL),
  -- 18: Barry (battle)
  (8018, 8, 18, 291, NULL, NULL, NULL, 8001),
  -- 19: Oreburgh Gate
  (8019, 8, 19, 280, NULL, 'A short cave. A Hiker at the entrance gives you HM06 Rock Smash.', NULL, NULL),
  -- 20: Oreburgh City
  (8020, 8, 20, 279, NULL, 'A mining city. Barry has already won his badge. The Gym Leader, Roark, is down in the mine.', NULL, NULL),
  -- 21: Oreburgh Mine
  (8021, 8, 21, 281, NULL, 'Roark is at the far end, and goes back to his Gym once you talk to him.', NULL, NULL),
  -- 22: Coal Badge (milestone)
  (8022, 8, 22, NULL, 80003, NULL, NULL, NULL),
  -- 23: Oreburgh Mining Museum
  (8023, 8, 23, 282, NULL, 'A side trip in the northeast of Oreburgh City, free to enter. The scientist at the counter brings fossils you dig up in the Underground back to life.', NULL, NULL),
  -- 24: Oreburgh Gate
  (8024, 8, 24, 280, NULL, 'Back the way you came.', NULL, NULL),
  -- 25: Route 203
  (8025, 8, 25, 291, NULL, 'West again to Jubilife City.', NULL, NULL),
  -- 26: Jubilife City
  (8026, 8, 26, 859, NULL, 'On the north side, two Team Galactic Grunts are bullying Professor Rowan and his assistant. Beat them in a Multi Battle beside Dawn or Lucas. A man from Jubilife TV gives you a Fashion Case.', NULL, NULL),
  -- 27: Route 204
  (8027, 8, 27, 292, NULL, 'North of Jubilife City, through the Ravaged Path.', NULL, NULL),
  -- 28: Ravaged Path
  (8028, 8, 28, 285, NULL, 'Break the rocks with Rock Smash to get through to the north half of Route 204.', NULL, NULL),
  -- 29: Floaroma Town
  (8029, 8, 29, 263, NULL, 'A town full of flowers. Two Team Galactic Grunts block the way to Floaroma Meadow.', NULL, NULL),
  -- 30: Route 205
  (8030, 8, 30, 293, NULL, 'East of Floaroma Town. A little girl asks you to save her father at the Valley Windworks. Grunts block the bridge north.', NULL, NULL),
  -- 31: Valley Windworks
  (8031, 8, 31, 335, NULL, 'A Grunt at the door battles you, then locks himself in. He lets slip that his friends in Floaroma Meadow have a second key.', NULL, NULL),
  -- 32: Floaroma Meadow
  (8032, 8, 32, 1014, NULL, 'North of Floaroma Town. Two Grunts are robbing a man of his Honey here. Beat both for the Works Key, and the man gives you some Honey.', NULL, NULL),
  -- 33: Valley Windworks (milestone)
  (8033, 8, 33, NULL, 80025, NULL, NULL, NULL),
  -- 34: Route 205
  (8034, 8, 34, 293, NULL, 'With Team Galactic gone the bridge is open. The road north runs into Eterna Forest.', NULL, NULL),
  -- 35: Eterna Forest
  (8035, 8, 35, 262, NULL, 'Cheryl asks to walk through the forest with you. Her Chansey fights beside your Pokémon and she heals your team after every battle. The Old Chateau stands behind trees that need Cut.', NULL, NULL),
  -- 36: Eterna City
  (8036, 8, 36, 260, NULL, 'An old city with a statue of a Pokémon of legend. Cynthia stops you near Team Galactic''s building and gives you HM01 Cut. The Underground Man, next to the Pokémon Center, gives you an Explorer Kit. Gardenia''s Gym uses Grass types. The bike shop''s owner has gone missing.', NULL, NULL),
  -- 37: Eterna Condominiums
  (8037, 8, 37, 261, NULL, 'A side trip southeast of the bike shop. The Name Rater lives here, and a boy offers his Chatot for a Buizel.', NULL, NULL),
  -- 38: Forest Badge (milestone)
  (8038, 8, 38, NULL, 80004, NULL, NULL, NULL),
  -- 39: Team Galactic Eterna Building (milestone)
  (8039, 8, 39, NULL, 80027, NULL, NULL, NULL),
  -- 40: Old Chateau
  (8040, 8, 40, 278, NULL, 'A side trip back into Eterna Forest. Cut the trees in its northeast corner to reach this crumbling old house. After the National Pokédex, an old TV upstairs holds a Pokémon at night.', NULL, NULL),
  -- 41: Route 206
  (8041, 8, 41, 294, NULL, 'Cycling Road, south of Eterna City, for bikes only. Wayward Cave hides under it.', NULL, NULL),
  -- 42: Wayward Cave
  (8042, 8, 42, 340, NULL, 'A dark cave under Cycling Road. Rock Smash clears the way through its upper floor. The lower floor, through a hidden entrance west of the road, needs Strength, and a lost girl called Mira waits there.', NULL, NULL),
  -- 43: Route 207
  (8043, 8, 43, 295, NULL, 'Dawn or Lucas meets you at the bottom of Cycling Road and gives you a Vs. Seeker and the Dowsing Machine app for your Pokétch. Mt. Coronet is to the east.', NULL, NULL),
  -- 44: Mount Coronet
  (8044, 8, 44, 277, NULL, 'The mountain that splits Sinnoh in two. A man with blue hair talks to you about the beginning of the world, then walks on.', NULL, NULL),
  -- 45: Route 208
  (8045, 8, 45, 296, NULL, 'East of Mt. Coronet. The Berry Master''s house gives you a Berry every day.', NULL, NULL),
  -- 46: Hearthome City
  (8046, 8, 46, 269, NULL, 'A friendly city with the Super Contest Hall, Amity Square and the Poffin House. Fantina, the Gym Leader, is outside the Contest Hall and says you are not strong enough for her yet. A Hiker gives you a Happiny Egg if you have room for it. Barry stops you for a battle on your way out.', NULL, NULL),
  -- 47: Barry (battle)
  (8047, 8, 47, 269, NULL, NULL, NULL, 8006),
  -- 48: Route 209
  (8048, 8, 48, 297, NULL, 'Southeast of Hearthome City. A Fisherman gives you a Good Rod. The Lost Tower stands at the north end.', NULL, NULL),
  -- 49: Lost Tower
  (8049, 8, 49, 275, NULL, 'A tower of graves. Two old women at the top give you a Cleanse Tag and HM04 Strength.', NULL, NULL),
  -- 50: Solaceon Town
  (8050, 8, 50, 863, NULL, 'A farm town with the Pokémon Day Care. The Solaceon Ruins lie to the east, and a woman in town gives you a Seal Case.', NULL, NULL),
  -- 51: Solaceon Ruins
  (8051, 8, 51, 323, NULL, 'A side trip to the chambers in the mountain east of town. Their largest rooms are home to Pokémon shaped like letters.', NULL, NULL),
  -- 52: Route 210
  (8052, 8, 52, 298, NULL, 'North of Solaceon Town. A group of Psyduck with headaches blocks the road north of the Café Cabin, so turn east.', NULL, NULL),
  -- 53: Route 215
  (8053, 8, 53, 303, NULL, 'A road where it always rains, east to Veilstone City.', NULL, NULL),
  -- 54: Veilstone City
  (8054, 8, 54, 337, NULL, 'A city cut into rock, with Sinnoh''s Department Store and the Game Corner, where a man gives you a Coin Case. Team Galactic''s headquarters looms on the hill. Maylene''s Gym uses Fighting types.', NULL, NULL),
  -- 55: Cobble Badge (milestone)
  (8055, 8, 55, NULL, 80005, NULL, NULL, NULL),
  -- 56: Veilstone City
  (8056, 8, 56, 337, NULL, 'Dawn or Lucas waits outside the Gym. Team Galactic has her or his Pokédex. Beat the two Grunts at the warehouse in a Multi Battle beside your friend. HM02 Fly is on the floor inside.', NULL, NULL),
  -- 57: Route 214
  (8057, 8, 57, 302, NULL, 'South of Veilstone City.', NULL, NULL),
  -- 58: Maniac Tunnel
  (8058, 8, 58, 276, NULL, 'A side trip to a small cave in the cliffs, where the Ruin Maniac digs. The more letter-shaped Pokémon you see in the Solaceon Ruins, the further he digs, until his tunnel reaches them.', NULL, NULL),
  -- 59: Valor Lakefront
  (8059, 8, 59, 336, NULL, 'Home of the Hotel Grand Lake. Two scientists keep everyone away from Lake Valor on the orders of a man named Cyrus.', NULL, NULL),
  -- 60: Route 213
  (8060, 8, 60, 301, NULL, 'A beach road west to Pastoria City.', NULL, NULL),
  -- 61: Pastoria City
  (8061, 8, 61, 283, NULL, 'A city by the Great Marsh. Crasher Wake''s Gym uses Water types. A Team Galactic Grunt hangs around by the marsh.', NULL, NULL),
  -- 62: Great Marsh
  (8062, 8, 62, 268, NULL, 'Sinnoh''s Safari Game. It costs 500 Pokédollars for 30 Safari Balls and 500 steps.', NULL, NULL),
  -- 63: Fen Badge (milestone)
  (8063, 8, 63, NULL, 80006, NULL, NULL, NULL),
  -- 64: Pastoria City
  (8064, 8, 64, 283, NULL, 'The Grunt brags about a package for the lake, then runs. Barry battles you at the east gate before you can follow.', NULL, NULL),
  -- 65: Barry (battle)
  (8065, 8, 65, 283, NULL, NULL, NULL, 8009),
  -- 66: Route 213
  (8066, 8, 66, 301, NULL, 'The Grunt stops on the beach to catch his breath, then runs on.', NULL, NULL),
  -- 67: Valor Lakefront
  (8067, 8, 67, 336, NULL, 'Corner the Grunt by the lake and beat him. Cynthia turns up and gives you the SecretPotion for the Psyduck on Route 210.', NULL, NULL),
  -- 68: Route 212
  (8068, 8, 68, 300, NULL, 'The road from Pastoria City to Hearthome City. Its south half is a swamp in the rain, and the Pokémon Mansion stands in its north half.', NULL, NULL),
  -- 69: Trophy Garden
  (8069, 8, 69, 331, NULL, 'A side trip behind the Pokémon Mansion. Mr. Backlot''s garden draws wild Pokémon. After the National Pokédex, his butler adds a new one every day.', NULL, NULL),
  -- 70: Route 210
  (8070, 8, 70, 298, NULL, 'Back north through Hearthome City and Solaceon Town. Use the SecretPotion on the Psyduck and they clear off. Cynthia asks you to take an Old Charm to her grandmother in Celestic Town. The road north is thick with fog, which Defog clears.', NULL, NULL),
  -- 71: Celestic Town (milestone)
  (8071, 8, 71, NULL, 80028, NULL, NULL, NULL),
  -- 72: Hearthome City
  (8072, 8, 72, 269, NULL, 'Fly back to Hearthome City. With Surf in hand, Fantina is ready for you. Her Gym uses Ghost types. After you win, Cynthia points you to the library in Canalave City. Bebe, next to the Pokémon Center, gives you an Eevee once you have the National Pokédex.', NULL, NULL),
  -- 73: Relic Badge (milestone)
  (8073, 8, 73, NULL, 80007, NULL, NULL, NULL),
  -- 74: Fuego Ironworks
  (8074, 8, 74, 265, NULL, 'A side trip west of Floaroma Town. Surf up the river from the south half of Route 205. Mr. Fuego, in the boiler room, gives you a Fire Stone.', NULL, NULL),
  -- 75: Jubilife City
  (8075, 8, 75, 859, NULL, 'Fly to Jubilife City and head west for Canalave City.', NULL, NULL),
  -- 76: Route 218
  (8076, 8, 76, 306, NULL, 'West of Jubilife City. Surf across to Canalave City.', NULL, NULL),
  -- 77: Canalave City
  (8077, 8, 77, 257, NULL, 'A port city split by a canal. Barry battles you on the drawbridge. Byron''s Gym uses Steel types. Sailor Eldritch takes you to Iron Island and back. The Move Deleter lives here.', NULL, NULL),
  -- 78: Barry (battle)
  (8078, 8, 78, 257, NULL, NULL, NULL, 8011),
  -- 79: Iron Island
  (8079, 8, 79, 271, NULL, 'An old mine. Riley teams up with you to drive off two Team Galactic Grunts, then gives you a Riolu Egg.', NULL, NULL),
  -- 80: Mine Badge (milestone)
  (8080, 8, 80, NULL, 80008, NULL, NULL, NULL),
  -- 81: Canalave City
  (8081, 8, 81, 257, NULL, 'Barry calls you to the library, where Professor Rowan sends the three of you to the three lakes. An explosion at Lake Valor shakes the city.', NULL, NULL),
  -- 82: Valor Lakefront
  (8082, 8, 82, 336, NULL, 'Fly to Pastoria City and walk east to the lake. The scientists are gone from its entrance.', NULL, NULL),
  -- 83: Lake Valor (milestone)
  (8083, 8, 83, NULL, 80029, NULL, NULL, NULL),
  -- 84: Lake Verity (milestone)
  (8084, 8, 84, NULL, 80030, NULL, NULL, NULL),
  -- 85: Route 211
  (8085, 8, 85, 299, NULL, 'Fly to Celestic Town. West of it into Mt. Coronet, on the way to Snowpoint City.', NULL, NULL),
  -- 86: Mount Coronet
  (8086, 8, 86, 277, NULL, 'Cross the north of the mountain and come out in the snow of Route 216.', NULL, NULL),
  -- 87: Route 216
  (8087, 8, 87, 304, NULL, 'Deep snow slows you down. The Snowbound Lodge heals your team.', NULL, NULL),
  -- 88: Route 217
  (8088, 8, 88, 305, NULL, 'A blizzard hides the way. HM08 Rock Climb lies in the snow near a Hiker''s cabin, and he gives you an Icicle Plate if you tell him you found it.', NULL, NULL),
  -- 89: Acuity Lakefront
  (8089, 8, 89, 254, NULL, 'Team Galactic Grunts block the path to Lake Acuity.', NULL, NULL),
  -- 90: Snowpoint City
  (8090, 8, 90, 321, NULL, 'Sinnoh''s northernmost city. Candice''s Gym uses Ice types. The Snowpoint Temple is closed to visitors.', NULL, NULL),
  -- 91: Icicle Badge (milestone)
  (8091, 8, 91, NULL, 80009, NULL, NULL, NULL),
  -- 92: Lake Acuity
  (8092, 8, 92, 272, NULL, 'The Grunts have left the lakefront. Barry has just lost to Commander Jupiter, who leaves for Veilstone City.', NULL, NULL),
  -- 93: Veilstone City
  (8093, 8, 93, 337, NULL, 'Fly to Veilstone City. A lone Grunt outside the headquarters drops the Storage Key as he runs. It opens the warehouse next door, which leads into the building.', NULL, NULL),
  -- 94: Team Galactic HQ (milestone)
  (8094, 8, 94, NULL, 80017, NULL, NULL, NULL),
  -- 95: Mount Coronet
  (8095, 8, 95, 277, NULL, 'Fly to Oreburgh City or Hearthome City. Go in from Route 207 or Route 208 and climb with Surf, Strength, Rock Smash and Rock Climb. Team Galactic Grunts guard the way up to the Spear Pillar.', NULL, NULL),
  -- 96: Spear Pillar (milestone)
  (8096, 8, 96, NULL, 80018, NULL, NULL, NULL),
  -- 97: Route 222
  (8097, 8, 97, 310, NULL, 'A beach road east from Valor Lakefront to Sunyshore City.', NULL, NULL),
  -- 98: Sunyshore City
  (8098, 8, 98, 329, NULL, 'A city of solar-panel walkways. Flint of the Elite Four asks you to fire up Volkner, the Gym Leader, who is brooding at the top of Vista Lighthouse. His Gym uses Electric types. After you win, Jasmine gives you HM07 Waterfall on the beach.', NULL, NULL),
  -- 99: Beacon Badge (milestone)
  (8099, 8, 99, NULL, 80010, NULL, NULL, NULL),
  -- 100: Route 223
  (8100, 8, 100, 311, NULL, 'North by sea from Sunyshore City to the Pokémon League.', NULL, NULL),
  -- 101: Pokémon League
  (8101, 8, 101, 284, NULL, 'You land at the island''s south end, where a Pokémon Center stands at the mouth of Victory Road.', NULL, NULL),
  -- 102: Victory Road
  (8102, 8, 102, 338, NULL, 'The last cave, with boulders to push, rocks to break and walls to climb.', NULL, NULL),
  -- 103: Pokémon League
  (8103, 8, 103, 284, NULL, 'Climb the waterfall to the castle and stock up at its Poké Mart. Barry runs in for one more battle. Once you go through the Elite Four''s door, there''s no way out until you win or lose.', NULL, NULL),
  -- 104: Pokémon League (milestone)
  (8104, 8, 104, NULL, 80015, NULL, NULL, NULL),
  -- 105: Sandgem Town
  (8105, 8, 105, 857, NULL, 'Fly to Sandgem Town. Once you have seen every Pokémon in the Sinnoh Pokédex, Professor Oak visits the lab and upgrades it to the National Pokédex. Professor Rowan then gives you the Poké Radar.', NULL, NULL),
  -- 106: Route 219
  (8106, 8, 106, 307, NULL, 'A white sand beach south of Sandgem Town. Surf on from here.', NULL, NULL),
  -- 107: Route 220
  (8107, 8, 107, 308, NULL, 'Open sea between Route 219 and Route 221.', NULL, NULL),
  -- 108: Route 221
  (8108, 8, 108, 309, NULL, 'A straight path east from Route 220 to Pal Park, where Professor Oak lets you bring in Pokémon from the Kanto and Hoenn regions.', NULL, NULL),
  -- 109: Snowpoint City
  (8109, 8, 109, 321, NULL, 'Fly here and talk to the Sailor at the pier. The S.S. Sinnoh takes you to the Battle Zone.', NULL, NULL),
  -- 110: Fight Area (milestone)
  (8110, 8, 110, NULL, 80019, NULL, NULL, NULL),
  -- 111: Route 225
  (8111, 8, 111, 313, NULL, 'A hilly path north from the Fight Area to the Survival Area.', NULL, NULL),
  -- 112: Survival Area
  (8112, 8, 112, 1010, NULL, 'A training town for trainers who have lost at the Battle Tower.', NULL, NULL),
  -- 113: Route 226
  (8113, 8, 113, 314, NULL, 'Cliffs east of the Survival Area. The Meister, in the house on the island in the bay, adds foreign languages to your Pokédex.', NULL, NULL),
  -- 114: Route 227
  (8114, 8, 114, 315, NULL, 'An ash-covered path north to Stark Mountain. Crasher Wake and Barry are here, and a woman in the house heals your team.', NULL, NULL),
  -- 115: Heatran (milestone)
  (8115, 8, 115, NULL, 80024, NULL, NULL, NULL),
  -- 116: Route 228
  (8116, 8, 116, 316, NULL, 'Back down Route 227 to Route 226, then into the sandstorm of Route 228. An old man in the northern house teaches fully evolved first partners their strongest move.', NULL, NULL),
  -- 117: Route 229
  (8117, 8, 117, 317, NULL, 'An overgrown seaside path south to the Resort Area.', NULL, NULL),
  -- 118: Resort Area
  (8118, 8, 118, 286, NULL, 'A small town for trainers who enjoy Pokémon in ways beyond battling. The Ribbon Syndicate is here.', NULL, NULL),
  -- 119: Route 230
  (8119, 8, 119, 318, NULL, 'Back up Route 229, then west by sea to the Fight Area.', NULL, NULL),
  -- 120: Uxie (milestone)
  (8120, 8, 120, NULL, 80032, NULL, NULL, NULL),
  -- 121: Azelf (milestone)
  (8121, 8, 121, NULL, 80033, NULL, NULL, NULL),
  -- 122: Roaming Mesprit (milestone)
  (8122, 8, 122, NULL, 80031, NULL, NULL, NULL),
  -- 123: Sendoff Spring
  (8123, 8, 123, 320, NULL, 'After the Hall of Fame, the Spring Path opens on the east side of Route 214. It ends at this rain-filled crater, the fourth lake of Sinnoh. Turnback Cave opens at the water''s edge.', NULL, NULL),
  -- 124: Giratina (milestone)
  (8124, 8, 124, NULL, 80021, NULL, NULL, NULL),
  -- 125: Roaming Cresselia (milestone)
  (8125, 8, 125, NULL, 80022, NULL, NULL, NULL),
  -- 126: Regigigas (milestone)
  (8126, 8, 126, NULL, 80023, NULL, NULL, NULL),
  -- 127: Victory Road
  (8127, 8, 127, 338, NULL, 'The east side of Victory Road, beyond the Pokémon League''s entrance, leads out to Route 224.', NULL, NULL),
  -- 128: Route 224
  (8128, 8, 128, 312, NULL, 'Grassy fields, sandbars and sea east of the Pokémon League. A polished white rock at the north end is where people once wrote what they were thankful for.', NULL, NULL);

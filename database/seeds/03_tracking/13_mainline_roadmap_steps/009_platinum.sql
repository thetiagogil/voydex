-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Platinum walkthrough, all 26 parts (the order the
-- story passes each place and reaches each beat, and what happens there),
-- with its location pages for the places.
-- Scope: Pokémon Platinum Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Platinum's Story roadmap, step by step, in Red / Blue's pattern: a place the
-- walkthrough passes (location_id) or a milestone (milestone_id), which sits
-- at its own place. Places repeat where the walkthrough comes back. It is
-- Diamond / Pearl's route with Platinum's own order and story, and a place
-- keeps Diamond / Pearl's note where the game plays the same there. The
-- optional beats all come after the League.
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
  (9001, 9, 1, 333, NULL, 'Your home town. Your friend Barry bursts in with a plan to ask Professor Rowan in Sandgem Town for a Pokémon each.', NULL, NULL),
  -- 2: Route 201
  (9002, 9, 2, 289, NULL, 'North of Twinleaf Town. Barry is about to dash through the tall grass when Professor Rowan stops you both.', NULL, NULL),
  -- 3: Choose Starter (milestone)
  (9003, 9, 3, NULL, 90001, NULL, NULL, NULL),
  -- 4: Twinleaf Town
  (9004, 9, 4, 333, NULL, 'Your mom hears the news and gives you the Running Shoes. She asks you to thank the professor in Sandgem Town.', NULL, NULL),
  -- 5: Route 201
  (9005, 9, 5, 289, NULL, 'Barry wants to see the lake''s legendary Pokémon first, so head west.', NULL, NULL),
  -- 6: Lake Verity
  (9006, 9, 6, 274, NULL, 'A man with blue hair is talking to the lake about time and space, and walks off. Something cries out over the water, but neither of you has a Poké Ball.', NULL, NULL),
  -- 7: Route 201
  (9007, 9, 7, 289, NULL, 'East through the tall grass to Sandgem Town.', NULL, NULL),
  -- 8: Sandgem Town
  (9008, 9, 8, 857, NULL, 'A small town by the sea. Dawn or Lucas meets you at the entrance and takes you to the professor''s lab.', NULL, NULL),
  -- 9: Receive Pokédex (milestone)
  (9009, 9, 9, NULL, 90002, NULL, NULL, NULL),
  -- 10: Sandgem Town
  (9010, 9, 10, 857, NULL, 'Dawn or Lucas shows you the Pokémon Center and the Poké Mart, where the clerk hands you a free Potion. Go home and tell your mom before you set off.', NULL, NULL),
  -- 11: Route 201
  (9011, 9, 11, 289, NULL, 'Back west to tell your mom you are leaving.', NULL, NULL),
  -- 12: Twinleaf Town
  (9012, 9, 12, 333, NULL, 'Your mom gives you a Journal. Barry''s mom asks you to take him a Parcel he left behind.', NULL, NULL),
  -- 13: Route 201
  (9013, 9, 13, 289, NULL, 'East once more.', NULL, NULL),
  -- 14: Sandgem Town
  (9014, 9, 14, 857, NULL, 'Through town to its north exit.', NULL, NULL),
  -- 15: Route 202
  (9015, 9, 15, 290, NULL, 'North of Sandgem Town. Dawn or Lucas shows you how to catch a Pokémon and gives you five Poké Balls.', NULL, NULL),
  -- 16: Jubilife City
  (9016, 9, 16, 859, NULL, 'Sinnoh''s biggest city. A detective called Looker is watching from behind a lamp post. Barry is at the Trainers'' School. Hand him the Parcel and he gives you a Town Map. Collect three Coupons from the clowns around town and the Pokétch Company''s president gives you a Pokétch.', NULL, NULL),
  -- 17: Route 203
  (9017, 9, 17, 291, NULL, 'East of Jubilife City. Barry is waiting here to battle you.', NULL, NULL),
  -- 18: Barry (battle)
  (9018, 9, 18, 291, NULL, NULL, NULL, 9002),
  -- 19: Oreburgh Gate
  (9019, 9, 19, 280, NULL, 'A short cave. A Hiker at the entrance gives you HM06 Rock Smash.', NULL, NULL),
  -- 20: Oreburgh City
  (9020, 9, 20, 279, NULL, 'A mining city. Barry has already won his badge. The Gym Leader, Roark, is down in the mine.', NULL, NULL),
  -- 21: Oreburgh Mine
  (9021, 9, 21, 281, NULL, 'Roark is at the far end, and goes back to his Gym once you talk to him.', NULL, NULL),
  -- 22: Coal Badge (milestone)
  (9022, 9, 22, NULL, 90003, NULL, NULL, NULL),
  -- 23: Oreburgh Mining Museum
  (9023, 9, 23, 282, NULL, 'A side trip in the northeast of Oreburgh City, free to enter. The scientist at the counter brings fossils you dig up in the Underground back to life.', NULL, NULL),
  -- 24: Oreburgh Gate
  (9024, 9, 24, 280, NULL, 'Back the way you came.', NULL, NULL),
  -- 25: Route 203
  (9025, 9, 25, 291, NULL, 'West again to Jubilife City.', NULL, NULL),
  -- 26: Jubilife City
  (9026, 9, 26, 859, NULL, 'On the north side, two Team Galactic Grunts are bullying Professor Rowan and his assistant. Beat them in a Multi Battle beside Dawn or Lucas. A man from Jubilife TV gives you a Fashion Case.', NULL, NULL),
  -- 27: Route 204
  (9027, 9, 27, 292, NULL, 'North of Jubilife City, through the Ravaged Path.', NULL, NULL),
  -- 28: Ravaged Path
  (9028, 9, 28, 285, NULL, 'Break the rocks with Rock Smash to get through to the north half of Route 204.', NULL, NULL),
  -- 29: Floaroma Town
  (9029, 9, 29, 263, NULL, 'A town full of flowers. Two Team Galactic Grunts block the way to Floaroma Meadow.', NULL, NULL),
  -- 30: Route 205
  (9030, 9, 30, 293, NULL, 'East of Floaroma Town. A little girl asks you to save her father at the Valley Windworks. Grunts block the bridge north.', NULL, NULL),
  -- 31: Valley Windworks
  (9031, 9, 31, 335, NULL, 'A Grunt at the door battles you, then locks himself in. He lets slip that his friends in Floaroma Meadow have a second key.', NULL, NULL),
  -- 32: Floaroma Meadow
  (9032, 9, 32, 1014, NULL, 'North of Floaroma Town. Two Grunts are robbing a man of his Honey here. Beat both for the Works Key, and the man gives you some Honey.', NULL, NULL),
  -- 33: Valley Windworks (milestone)
  (9033, 9, 33, NULL, 90028, NULL, NULL, NULL),
  -- 34: Route 205
  (9034, 9, 34, 293, NULL, 'With Team Galactic gone the bridge is open. The road north runs into Eterna Forest.', NULL, NULL),
  -- 35: Eterna Forest
  (9035, 9, 35, 262, NULL, 'Cheryl asks to walk through the forest with you. Her Chansey fights beside your Pokémon and she heals your team after every battle. The Old Chateau stands behind trees that need Cut.', NULL, NULL),
  -- 36: Eterna City
  (9036, 9, 36, 260, NULL, 'An old city with a statue of a Pokémon of legend. Cynthia stops you near Team Galactic''s building and gives you HM01 Cut. The Underground Man, next to the Pokémon Center, gives you an Explorer Kit. Gardenia''s Gym uses Grass types. The bike shop''s owner has gone missing.', NULL, NULL),
  -- 37: Eterna Condominiums
  (9037, 9, 37, 261, NULL, 'A side trip in the middle of the city. The Name Rater lives on the first floor, beside a boy called Norton who offers a trade.', NULL, NULL),
  -- 38: Forest Badge (milestone)
  (9038, 9, 38, NULL, 90004, NULL, NULL, NULL),
  -- 39: Team Galactic Eterna Building (milestone)
  (9039, 9, 39, NULL, 90029, NULL, NULL, NULL),
  -- 40: Eterna City
  (9040, 9, 40, 260, NULL, 'Cynthia meets you outside the bike shop and gives you a Togepi Egg, if you have room for it.', NULL, NULL),
  -- 41: Old Chateau
  (9041, 9, 41, 278, NULL, 'A side trip back into Eterna Forest. Cut the trees by its north exit to reach this crumbling old house. An old TV upstairs holds a Pokémon at night.', NULL, NULL),
  -- 42: Route 206
  (9042, 9, 42, 294, NULL, 'Cycling Road, south of Eterna City, for bikes only. Wayward Cave hides under it.', NULL, NULL),
  -- 43: Wayward Cave
  (9043, 9, 43, 340, NULL, 'A dark cave under Cycling Road. Flash lights it and Rock Smash clears the way to Mira, a lost girl who teams up with you. A hidden entrance under the road leads to a separate part of the cave.', NULL, NULL),
  -- 44: Route 207
  (9044, 9, 44, 295, NULL, 'Dawn or Lucas meets you at the bottom of Cycling Road and gives you a Vs. Seeker and the Dowsing Machine app for your Pokétch. Mt. Coronet is to the east.', NULL, NULL),
  -- 45: Mount Coronet
  (9045, 9, 45, 277, NULL, 'The mountain that splits Sinnoh in two. A man with blue hair talks to you about the beginning of the world, then walks on.', NULL, NULL),
  -- 46: Route 208
  (9046, 9, 46, 296, NULL, 'East of Mt. Coronet. The Berry Master''s house gives you a Berry every day.', NULL, NULL),
  -- 47: Hearthome City
  (9047, 9, 47, 269, NULL, 'A friendly city with the Super Contest Hall, Amity Square and the Poffin House. Your mom is at the Contest Hall with Fantina, the Gym Leader, who goes back to her Gym to wait for you. Her Gym uses Ghost types. Bebe, next to the Pokémon Center, gives you an Eevee.', NULL, NULL),
  -- 48: Relic Badge (milestone)
  (9048, 9, 48, NULL, 90005, NULL, NULL, NULL),
  -- 49: Hearthome City
  (9049, 9, 49, 269, NULL, 'Barry stops you for a battle at the gate to Route 209.', NULL, NULL),
  -- 50: Barry (battle)
  (9050, 9, 50, 269, NULL, NULL, NULL, 9008),
  -- 51: Route 209
  (9051, 9, 51, 297, NULL, 'Southeast of Hearthome City. A Fisherman gives you a Good Rod. The Lost Tower stands at the north end.', NULL, NULL),
  -- 52: Lost Tower
  (9052, 9, 52, 275, NULL, 'A tower of graves. Two old women at the top give you a Cleanse Tag and a Spell Tag.', NULL, NULL),
  -- 53: Solaceon Town
  (9053, 9, 53, 863, NULL, 'A farm town with the Pokémon Day Care. The Solaceon Ruins lie to the east, and a woman in town gives you a Seal Case.', NULL, NULL),
  -- 54: Solaceon Ruins
  (9054, 9, 54, 323, NULL, 'A side trip to the chambers in the mountain east of town. Their largest rooms are home to Pokémon shaped like letters.', NULL, NULL),
  -- 55: Route 210
  (9055, 9, 55, 298, NULL, 'North of Solaceon Town. A group of Psyduck with headaches blocks the road north of the Café Cabin, so turn east.', NULL, NULL),
  -- 56: Route 215
  (9056, 9, 56, 303, NULL, 'A road where it always rains, east to Veilstone City.', NULL, NULL),
  -- 57: Veilstone City
  (9057, 9, 57, 337, NULL, 'A city cut into rock, with Sinnoh''s Department Store and the Game Corner, where a man gives you a Coin Case. Team Galactic''s headquarters looms on the hill. Maylene''s Gym uses Fighting types. A Poké Fan in one of the houses gives you a Porygon.', NULL, NULL),
  -- 58: Cobble Badge (milestone)
  (9058, 9, 58, NULL, 90006, NULL, NULL, NULL),
  -- 59: Veilstone City
  (9059, 9, 59, 337, NULL, 'Dawn or Lucas waits outside the Gym. Team Galactic has her or his Pokédex. Beat the two Grunts at the warehouse in a Multi Battle beside your friend. Looker then takes you inside, where HM02 Fly is on the floor.', NULL, NULL),
  -- 60: Route 214
  (9060, 9, 60, 302, NULL, 'South of Veilstone City.', NULL, NULL),
  -- 61: Maniac Tunnel
  (9061, 9, 61, 276, NULL, 'A side trip to a small cave in the cliffs, where the Ruin Maniac digs. The more letter-shaped Pokémon you see in the Solaceon Ruins, the further he digs, until his tunnel reaches them.', NULL, NULL),
  -- 62: Valor Lakefront
  (9062, 9, 62, 336, NULL, 'Home of the Hotel Grand Lake. Two scientists keep everyone away from Lake Valor on the orders of a man named Cyrus.', NULL, NULL),
  -- 63: Route 213
  (9063, 9, 63, 301, NULL, 'A beach road west to Pastoria City.', NULL, NULL),
  -- 64: Pastoria City
  (9064, 9, 64, 283, NULL, 'A city by the Great Marsh. Crasher Wake''s Gym uses Water types. Barry battles you in front of the Gym.', NULL, NULL),
  -- 65: Barry (battle)
  (9065, 9, 65, 283, NULL, NULL, NULL, 9010),
  -- 66: Great Marsh
  (9066, 9, 66, 268, NULL, 'Sinnoh''s Safari Game. It costs 500 Pokédollars for 30 Safari Balls and 500 steps.', NULL, NULL),
  -- 67: Fen Badge (milestone)
  (9067, 9, 67, NULL, 90007, NULL, NULL, NULL),
  -- 68: Pastoria City
  (9068, 9, 68, 283, NULL, 'A Team Galactic Grunt sets off a small bomb at the Great Marsh and runs. Chase him east.', NULL, NULL),
  -- 69: Route 213
  (9069, 9, 69, 301, NULL, 'The Grunt stops on the beach to catch his breath, then runs on.', NULL, NULL),
  -- 70: Valor Lakefront
  (9070, 9, 70, 336, NULL, 'Corner the Grunt by the lake and beat him. Cynthia turns up and gives you the SecretPotion for the Psyduck on Route 210.', NULL, NULL),
  -- 71: Route 212
  (9071, 9, 71, 300, NULL, 'The road from Pastoria City to Hearthome City. Its south half is a swamp in the rain, and the Pokémon Mansion stands in its north half.', NULL, NULL),
  -- 72: Trophy Garden
  (9072, 9, 72, 331, NULL, 'A side trip behind the Pokémon Mansion. Mr. Backlot''s garden draws wild Pokémon. After the National Pokédex, his butler adds a new one every day.', NULL, NULL),
  -- 73: Route 210
  (9073, 9, 73, 298, NULL, 'Back north through Hearthome City and Solaceon Town. Use the SecretPotion on the Psyduck and they clear off. Cynthia asks you to take an Old Charm to her grandmother in Celestic Town. The road north is thick with fog, which Defog clears.', NULL, NULL),
  -- 74: Celestic Town (milestone)
  (9074, 9, 74, NULL, 90017, NULL, NULL, NULL),
  -- 75: Fuego Ironworks
  (9075, 9, 75, 265, NULL, 'A side trip with Surf. Fly to Floaroma Town and Surf up the river from the south half of Route 205. Mr. Fuego, in the boiler room, gives you a Fire Stone.', NULL, NULL),
  -- 76: Route 219
  (9076, 9, 76, 307, NULL, 'Fly to Sandgem Town and Surf south from its beach.', NULL, NULL),
  -- 77: Route 220
  (9077, 9, 77, 308, NULL, 'Open sea between Route 219 and Route 221.', NULL, NULL),
  -- 78: Route 221
  (9078, 9, 78, 309, NULL, 'A straight path east from Route 220. The old man in the Level House rewards you for a Pokémon at the level he asks for each day. Pal Park, at the end, opens with the National Pokédex.', NULL, NULL),
  -- 79: Jubilife City
  (9079, 9, 79, 859, NULL, 'With Surf, fly to Jubilife City and head west for Canalave City.', NULL, NULL),
  -- 80: Route 218
  (9080, 9, 80, 306, NULL, 'West of Jubilife City. Surf across to Canalave City.', NULL, NULL),
  -- 81: Canalave City
  (9081, 9, 81, 257, NULL, 'A port city split by a canal. Barry battles you on the drawbridge. Byron''s Gym uses Steel types. Sailor Eldritch takes you to Iron Island and back. The Move Deleter lives here.', NULL, NULL),
  -- 82: Barry (battle)
  (9082, 9, 82, 257, NULL, NULL, NULL, 9013),
  -- 83: Iron Island
  (9083, 9, 83, 271, NULL, 'An old mine. Riley gives you HM04 Strength at the entrance, then teams up with you to drive off two Team Galactic Grunts and gives you a Riolu Egg.', NULL, NULL),
  -- 84: Mine Badge (milestone)
  (9084, 9, 84, NULL, 90008, NULL, NULL, NULL),
  -- 85: Canalave City
  (9085, 9, 85, 257, NULL, 'Barry calls you to the library, where Professor Rowan sends the three of you to the three lakes. An explosion at Lake Valor shakes the city.', NULL, NULL),
  -- 86: Valor Lakefront
  (9086, 9, 86, 336, NULL, 'Fly to Pastoria City and walk east to the lake. The scientists are gone from its entrance.', NULL, NULL),
  -- 87: Lake Valor (milestone)
  (9087, 9, 87, NULL, 90030, NULL, NULL, NULL),
  -- 88: Lake Verity (milestone)
  (9088, 9, 88, NULL, 90031, NULL, NULL, NULL),
  -- 89: Route 211
  (9089, 9, 89, 299, NULL, 'Fly to Celestic Town. West of it into Mt. Coronet, on the way to Snowpoint City.', NULL, NULL),
  -- 90: Mount Coronet
  (9090, 9, 90, 277, NULL, 'Cross the north of the mountain and come out in the snow of Route 216.', NULL, NULL),
  -- 91: Route 216
  (9091, 9, 91, 304, NULL, 'Deep snow slows you down. The Snowbound Lodge heals your team.', NULL, NULL),
  -- 92: Route 217
  (9092, 9, 92, 305, NULL, 'A blizzard hides the way. HM08 Rock Climb lies in the snow near a Hiker''s cabin, and he gives you an Icicle Plate if you tell him you found it.', NULL, NULL),
  -- 93: Acuity Lakefront
  (9093, 9, 93, 254, NULL, 'Team Galactic Grunts block the path to Lake Acuity.', NULL, NULL),
  -- 94: Snowpoint City
  (9094, 9, 94, 321, NULL, 'Sinnoh''s northernmost city. Candice''s Gym uses Ice types. The Snowpoint Temple is closed to visitors.', NULL, NULL),
  -- 95: Icicle Badge (milestone)
  (9095, 9, 95, NULL, 90009, NULL, NULL, NULL),
  -- 96: Lake Acuity
  (9096, 9, 96, 272, NULL, 'The Grunts have left the lakefront. Barry has just lost to Commander Jupiter, who leaves for Veilstone City.', NULL, NULL),
  -- 97: Veilstone City
  (9097, 9, 97, 337, NULL, 'Fly to Veilstone City. A lone Grunt outside the headquarters runs off when you ask about a key. Looker has the Storage Key and opens the warehouse next door, which leads into the building.', NULL, NULL),
  -- 98: Team Galactic HQ (milestone)
  (9098, 9, 98, NULL, 90018, NULL, NULL, NULL),
  -- 99: Mount Coronet
  (9099, 9, 99, 277, NULL, 'Fly to Oreburgh City or Hearthome City. Go in from Route 207 or Route 208 and climb with Surf, Strength, Rock Smash and Rock Climb. Team Galactic Grunts guard the way up to the Spear Pillar.', NULL, NULL),
  -- 100: Spear Pillar
  (9100, 9, 100, 870, NULL, 'Mars and Jupiter turn on you, and Barry jumps in to fight beside you. Cyrus calls up Dialga and Palkia with the Red Chain, then a shadow rises from the floor and pulls him under. Cynthia arrives and goes into the portal with you.', NULL, NULL),
  -- 101: Mars & Jupiter (battle)
  (9101, 9, 101, 870, NULL, NULL, NULL, 9020),
  -- 102: Distortion World (milestone)
  (9102, 9, 102, NULL, 90019, NULL, NULL, NULL),
  -- 103: Sendoff Spring
  (9103, 9, 103, 320, NULL, 'You come out of the Distortion World here. Cynthia tells you Professor Rowan is worried about you.', NULL, NULL),
  -- 104: Sandgem Town
  (9104, 9, 104, 857, NULL, 'Professor Rowan and his assistant are glad to see you back. He tells you the lake Pokémon have gone home.', NULL, NULL),
  -- 105: Route 222
  (9105, 9, 105, 310, NULL, 'Fly to Pastoria City and cross Valor Lakefront. A beach road runs east from there to Sunyshore City.', NULL, NULL),
  -- 106: Sunyshore City
  (9106, 9, 106, 329, NULL, 'A city of solar-panel walkways. Flint of the Elite Four asks you to fire up Volkner, the Gym Leader, who is brooding at the top of Vista Lighthouse. His Gym uses Electric types. After you win, Jasmine gives you HM07 Waterfall on the beach.', NULL, NULL),
  -- 107: Beacon Badge (milestone)
  (9107, 9, 107, NULL, 90010, NULL, NULL, NULL),
  -- 108: Route 223
  (9108, 9, 108, 311, NULL, 'North by sea from Sunyshore City to the Pokémon League.', NULL, NULL),
  -- 109: Pokémon League
  (9109, 9, 109, 284, NULL, 'You land at the island''s south end, where a Pokémon Center stands at the mouth of Victory Road.', NULL, NULL),
  -- 110: Victory Road
  (9110, 9, 110, 338, NULL, 'The last cave, with boulders to push, rocks to break and walls to climb.', NULL, NULL),
  -- 111: Pokémon League
  (9111, 9, 111, 284, NULL, 'Climb the waterfall to the castle and stock up at its Poké Mart. Barry runs in for one more battle. Once you go through the Elite Four''s door, there''s no way out until you win or lose.', NULL, NULL),
  -- 112: Pokémon League (milestone)
  (9112, 9, 112, NULL, 90015, NULL, NULL, NULL),
  -- 113: Sandgem Town
  (9113, 9, 113, 857, NULL, 'Fly to Sandgem Town. Once you have seen every Pokémon in the Sinnoh Pokédex, Professor Oak visits the lab and upgrades it to the National Pokédex. Professor Rowan then gives you the Poké Radar.', NULL, NULL),
  -- 114: Snowpoint City
  (9114, 9, 114, 321, NULL, 'Fly here and talk to the Sailor at the pier. Cynthia sees you off, and the ship takes you to the Battle Zone.', NULL, NULL),
  -- 115: Fight Area
  (9115, 9, 115, 872, NULL, 'A small port town for trainers who love to battle. The Battle Frontier stands beside it.', NULL, NULL),
  -- 116: Route 225
  (9116, 9, 116, 313, NULL, 'A hilly path north from the Fight Area to the Survival Area.', NULL, NULL),
  -- 117: Survival Area
  (9117, 9, 117, 1010, NULL, 'A training town. The Battleground, in the house on its west side, opens once you are done at Stark Mountain.', NULL, NULL),
  -- 118: Route 226
  (9118, 9, 118, 314, NULL, 'Cliffs east of the Survival Area, crossed with Rock Climb and Surf. A move tutor lives in the house on the cliff and teaches moves for colored shards.', NULL, NULL),
  -- 119: Route 227
  (9119, 9, 119, 315, NULL, 'An ash-covered path north to Stark Mountain. Barry and Crasher Wake are here.', NULL, NULL),
  -- 120: Stark Mountain (milestone)
  (9120, 9, 120, NULL, 90020, NULL, NULL, NULL),
  -- 121: Heatran (milestone)
  (9121, 9, 121, NULL, 90033, NULL, NULL, NULL),
  -- 122: Route 228
  (9122, 9, 122, 316, NULL, 'Back down Route 227 to Route 226, then into the sandstorm of Route 228. An old man in the northern house teaches fully evolved first partners their strongest move.', NULL, NULL),
  -- 123: Route 229
  (9123, 9, 123, 317, NULL, 'An overgrown seaside path south to the Resort Area. A man hiding in the trees gives you two Nuggets.', NULL, NULL),
  -- 124: Resort Area
  (9124, 9, 124, 286, NULL, 'A quiet town with the Ribbon Syndicate. A villa in the southeast is handed over to you, and Gym Leaders and friends come to visit.', NULL, NULL),
  -- 125: Route 230
  (9125, 9, 125, 318, NULL, 'Back up Route 229, then west by sea to the Fight Area.', NULL, NULL),
  -- 126: Uxie (milestone)
  (9126, 9, 126, NULL, 90034, NULL, NULL, NULL),
  -- 127: Azelf (milestone)
  (9127, 9, 127, NULL, 90035, NULL, NULL, NULL),
  -- 128: Roaming Mesprit (milestone)
  (9128, 9, 128, NULL, 90032, NULL, NULL, NULL),
  -- 129: Roaming Cresselia (milestone)
  (9129, 9, 129, NULL, 90022, NULL, NULL, NULL),
  -- 130: Regigigas (milestone)
  (9130, 9, 130, NULL, 90023, NULL, NULL, NULL),
  -- 131: Dialga (milestone)
  (9131, 9, 131, NULL, 90036, NULL, NULL, NULL),
  -- 132: Palkia (milestone)
  (9132, 9, 132, NULL, 90037, NULL, NULL, NULL),
  -- 133: Roaming Articuno (milestone)
  (9133, 9, 133, NULL, 90025, NULL, NULL, NULL),
  -- 134: Roaming Zapdos (milestone)
  (9134, 9, 134, NULL, 90026, NULL, NULL, NULL),
  -- 135: Roaming Moltres (milestone)
  (9135, 9, 135, NULL, 90027, NULL, NULL, NULL),
  -- 136: Turnback Cave
  (9136, 9, 136, 332, NULL, 'Take the Spring Path from Route 214 back to Sendoff Spring. Pass the pillars inside to reach the Distortion World again, where the Griseous Orb waits, and Giratina if you did not catch it.', NULL, NULL),
  -- 137: Victory Road
  (9137, 9, 137, 338, NULL, 'The east side of Victory Road, beyond the Pokémon League''s entrance, leads out to Route 224.', NULL, NULL),
  -- 138: Route 224
  (9138, 9, 138, 312, NULL, 'Grassy fields, sandbars and sea east of the Pokémon League. A polished white rock stands at the north end.', NULL, NULL),
  -- 139: Flower Paradise
  (9139, 9, 139, 1019, NULL, 'With Oak''s Letter, an event item, meet Professor Oak at the north end of Route 224. The Seabreak Path opens beyond him to this field of flowers, where a Pokémon of legend waits.', NULL, NULL),
  -- 140: Iron Ruins
  (9140, 9, 140, 1017, NULL, 'A sealed chamber on Iron Island. It opens only with an event Regigigas in your party, and a Pokémon of legend waits inside.', NULL, NULL),
  -- 141: Iceberg Ruins
  (9141, 9, 141, 1016, NULL, 'A sealed chamber on Route 217. It opens only with an event Regigigas in your party, and a Pokémon of legend waits inside.', NULL, NULL),
  -- 142: Rock Peak Ruins
  (9142, 9, 142, 1015, NULL, 'A sealed chamber on Route 228. It opens only with an event Regigigas in your party, and a Pokémon of legend waits inside.', NULL, NULL),
  -- 143: Newmoon Island
  (9143, 9, 143, 1018, NULL, 'Sail from Canalave City with the Member Card, an event item. A Pokémon of legend waits deep in the island''s dark forest.', NULL, NULL);

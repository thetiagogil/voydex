-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Diamond / Pearl walkthrough, which the remakes follow
-- place for place, with its Brilliant Diamond / Shining Pearl pages for what
-- changed.
-- Scope: Pokémon Brilliant Diamond / Shining Pearl Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Brilliant Diamond / Shining Pearl's Story roadmap: Diamond / Pearl's steps
-- and notes, with the old HMs named as the remakes' TMs and the notes
-- rewritten where the remakes differ (no Fashion Case, Seal Case or Game
-- Corner, the Grand Underground, the Nursery).
-- A place step carries a note on what happens there. It shows in the place's
-- detail only, and never lists the Pokémon found there.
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
  (21001, 21, 1, 333, NULL, 'Your home town. Your friend Barry bursts in and drags you off to look for a red Gyarados like the one on TV.', NULL, NULL),
  -- 2: Route 201
  (21002, 21, 2, 289, NULL, 'North of Twinleaf Town. Barry leads you west to Lake Verity.', NULL, NULL),
  -- 3: Lake Verity
  (21003, 21, 3, 274, NULL, 'Professor Rowan and his assistant are leaving as you arrive, and they forget a briefcase in the tall grass. Wild Starly attack when you go near it.', NULL, NULL),
  -- 4: Choose Starter (milestone)
  (21004, 21, 4, NULL, 210001, NULL, NULL, NULL),
  -- 5: Route 201
  (21005, 21, 5, 289, NULL, 'The professor''s assistant, Dawn or Lucas, comes back for the briefcase. Go home and tell your mom.', NULL, NULL),
  -- 6: Twinleaf Town
  (21006, 21, 6, 333, NULL, 'Your mom gives you the Running Shoes and sends you to Sandgem Town to see the professor.', NULL, NULL),
  -- 7: Route 201
  (21007, 21, 7, 289, NULL, 'East through the tall grass to Sandgem Town, now with a Pokémon of your own.', NULL, NULL),
  -- 8: Sandgem Town
  (21008, 21, 8, 857, NULL, 'A small town by the sea. Dawn or Lucas meets you at the entrance and takes you to the professor''s lab.', NULL, NULL),
  -- 9: Receive Pokédex (milestone)
  (21009, 21, 9, NULL, 210002, NULL, NULL, NULL),
  -- 10: Sandgem Town
  (21010, 21, 10, 857, NULL, 'Dawn or Lucas shows you the Pokémon Center and the Poké Mart, where the clerk hands you a free Potion. Go home and tell your mom before you set off.', NULL, NULL),
  -- 11: Route 201
  (21011, 21, 11, 289, NULL, 'Back west to tell your mom you are leaving.', NULL, NULL),
  -- 12: Twinleaf Town
  (21012, 21, 12, 333, NULL, 'Barry''s mom asks you to take him a Parcel he left behind.', NULL, NULL),
  -- 13: Route 201
  (21013, 21, 13, 289, NULL, 'East once more.', NULL, NULL),
  -- 14: Sandgem Town
  (21014, 21, 14, 857, NULL, 'Through town to its north exit.', NULL, NULL),
  -- 15: Route 202
  (21015, 21, 15, 290, NULL, 'North of Sandgem Town. Dawn or Lucas shows you how to catch a Pokémon and gives you five Poké Balls.', NULL, NULL),
  -- 16: Jubilife City
  (21016, 21, 16, 859, NULL, 'Sinnoh''s biggest city. Barry is at the Trainers'' School. Hand him the Parcel and he gives you one of its two Town Maps. Collect three Coupons from the clowns around town and the Pokétch Company''s president gives you a Pokétch. A Fisherman in the west gate gives you an Old Rod.', NULL, NULL),
  -- 17: Route 203
  (21017, 21, 17, 291, NULL, 'East of Jubilife City. Barry is waiting here to battle you.', NULL, NULL),
  -- 18: Barry (battle)
  (21018, 21, 18, 291, NULL, NULL, NULL, 21001),
  -- 19: Oreburgh Gate
  (21019, 21, 19, 280, NULL, 'A short cave. A Hiker at the entrance gives you TM98 Rock Smash.', NULL, NULL),
  -- 20: Oreburgh City
  (21020, 21, 20, 279, NULL, 'A mining city. Barry has already won his badge. The Gym Leader, Roark, is down in the mine.', NULL, NULL),
  -- 21: Oreburgh Mine
  (21021, 21, 21, 281, NULL, 'Roark is at the far end, and goes back to his Gym once you talk to him.', NULL, NULL),
  -- 22: Coal Badge (milestone)
  (21022, 21, 22, NULL, 210003, NULL, NULL, NULL),
  -- 23: Oreburgh Mining Museum
  (21023, 21, 23, 282, NULL, 'A side trip in the northeast of Oreburgh City, free to enter. The scientist at the counter brings fossils you dig up in the Grand Underground back to life.', NULL, NULL),
  -- 24: Oreburgh Gate
  (21024, 21, 24, 280, NULL, 'Back the way you came.', NULL, NULL),
  -- 25: Route 203
  (21025, 21, 25, 291, NULL, 'West again to Jubilife City.', NULL, NULL),
  -- 26: Jubilife City
  (21026, 21, 26, 859, NULL, 'On the north side, two Team Galactic Grunts are bullying Professor Rowan and his assistant. Beat them in a Multi Battle beside Dawn or Lucas.', NULL, NULL),
  -- 27: Route 204
  (21027, 21, 27, 292, NULL, 'North of Jubilife City, through the Ravaged Path.', NULL, NULL),
  -- 28: Ravaged Path
  (21028, 21, 28, 285, NULL, 'Break the rocks with Rock Smash to get through to the north half of Route 204.', NULL, NULL),
  -- 29: Floaroma Town
  (21029, 21, 29, 263, NULL, 'A town full of flowers. Two Team Galactic Grunts block the way to Floaroma Meadow. A madame gives you a Mew if your Switch has Let''s Go save data, and a gentleman a Jirachi for Sword or Shield data.', NULL, NULL),
  -- 30: Route 205
  (21030, 21, 30, 293, NULL, 'East of Floaroma Town. A little girl asks you to save her father at the Valley Windworks. Grunts block the bridge north.', NULL, NULL),
  -- 31: Valley Windworks
  (21031, 21, 31, 335, NULL, 'A Grunt at the door battles you, then locks himself in. He lets slip that his friends in Floaroma Meadow have a second key.', NULL, NULL),
  -- 32: Floaroma Meadow
  (21032, 21, 32, 1014, NULL, 'North of Floaroma Town. Two Grunts are robbing a man of his Honey here. Beat both for the Works Key, and the man gives you some Honey.', NULL, NULL),
  -- 33: Valley Windworks (milestone)
  (21033, 21, 33, NULL, 210026, NULL, NULL, NULL),
  -- 34: Route 205
  (21034, 21, 34, 293, NULL, 'With Team Galactic gone the bridge is open. The road north runs into Eterna Forest.', NULL, NULL),
  -- 35: Eterna Forest
  (21035, 21, 35, 262, NULL, 'Cheryl asks to walk through the forest with you. Her Chansey fights beside your Pokémon and she heals your team after every battle. The Old Chateau stands behind trees that need Cut.', NULL, NULL),
  -- 36: Eterna City
  (21036, 21, 36, 260, NULL, 'An old city with a statue of a Pokémon of legend. Cynthia stops you near Team Galactic''s building and gives you TM93 Cut. The Underground Man, next to the Pokémon Center, gives you an Explorer Kit for the Grand Underground. Gardenia''s Gym uses Grass types.', NULL, NULL),
  -- 37: Eterna Condominiums
  (21037, 21, 37, 261, NULL, 'A side trip southeast of the bike shop. The Name Rater lives here, and a boy offers a trade.', NULL, NULL),
  -- 38: Forest Badge (milestone)
  (21038, 21, 38, NULL, 210004, NULL, NULL, NULL),
  -- 39: Grand Underground (milestone)
  (21039, 21, 39, NULL, 210032, NULL, NULL, NULL),
  -- 40: Team Galactic Eterna Building (milestone)
  (21040, 21, 40, NULL, 210027, NULL, NULL, NULL),
  -- 41: Old Chateau
  (21041, 21, 41, 278, NULL, 'A side trip back into Eterna Forest. Cut the trees in its northeast corner to reach this crumbling old house. After the National Pokédex, an old TV upstairs holds a Pokémon at night.', NULL, NULL),
  -- 42: Route 206
  (21042, 21, 42, 294, NULL, 'Cycling Road, south of Eterna City, for bikes only. Wayward Cave hides under it.', NULL, NULL),
  -- 43: Wayward Cave
  (21043, 21, 43, 340, NULL, 'A dark cave under Cycling Road. Rock Smash clears the way through its upper floor. The lower floor, through a hidden entrance west of the road, needs Strength, and a lost girl called Mira waits there.', NULL, NULL),
  -- 44: Route 207
  (21044, 21, 44, 295, NULL, 'Dawn or Lucas meets you at the bottom of Cycling Road and gives you a Vs. Seeker and the Dowsing Machine app for your Pokétch. Mt. Coronet is to the east.', NULL, NULL),
  -- 45: Mount Coronet
  (21045, 21, 45, 277, NULL, 'The mountain that splits Sinnoh in two. A man with blue hair talks to you about the beginning of the world, then walks on.', NULL, NULL),
  -- 46: Route 208
  (21046, 21, 46, 296, NULL, 'East of Mt. Coronet. The Berry Master''s house gives you a Berry every day.', NULL, NULL),
  -- 47: Hearthome City
  (21047, 21, 47, 269, NULL, 'A friendly city with the Contest Hall, Amity Square and the Poffin House. Fantina, the Gym Leader, is outside the Contest Hall and says you are not strong enough for her yet. A Hiker gives you a Happiny Egg if you have room for it. Barry stops you for a battle on your way out.', NULL, NULL),
  -- 48: Barry (battle)
  (21048, 21, 48, 269, NULL, NULL, NULL, 21006),
  -- 49: Route 209
  (21049, 21, 49, 297, NULL, 'Southeast of Hearthome City. A Fisherman gives you a Good Rod. The Lost Tower stands at the north end.', NULL, NULL),
  -- 50: Lost Tower
  (21050, 21, 50, 275, NULL, 'A tower of graves. Two old women at the top give you a Cleanse Tag and TM96 Strength.', NULL, NULL),
  -- 51: Solaceon Town
  (21051, 21, 51, 863, NULL, 'A farm town with the Pokémon Nursery. The Solaceon Ruins lie to the east.', NULL, NULL),
  -- 52: Solaceon Ruins
  (21052, 21, 52, 323, NULL, 'A side trip to the chambers in the mountain east of town. Their largest rooms are home to Pokémon shaped like letters.', NULL, NULL),
  -- 53: Route 210
  (21053, 21, 53, 298, NULL, 'North of Solaceon Town. A group of Psyduck with headaches blocks the road north of the Café Cabin, so turn east.', NULL, NULL),
  -- 54: Route 215
  (21054, 21, 54, 303, NULL, 'A road where it always rains, east to Veilstone City.', NULL, NULL),
  -- 55: Veilstone City
  (21055, 21, 55, 337, NULL, 'A city cut into rock, with Sinnoh''s Department Store and a clothes shop where the Game Corner used to be. Team Galactic''s headquarters looms on the hill. Maylene''s Gym uses Fighting types.', NULL, NULL),
  -- 56: Cobble Badge (milestone)
  (21056, 21, 56, NULL, 210005, NULL, NULL, NULL),
  -- 57: Veilstone City
  (21057, 21, 57, 337, NULL, 'Dawn or Lucas waits outside the Gym. Team Galactic has her or his Pokédex. Beat the two Grunts at the warehouse in a Multi Battle beside your friend. TM94 Fly is on the floor inside.', NULL, NULL),
  -- 58: Route 214
  (21058, 21, 58, 302, NULL, 'South of Veilstone City.', NULL, NULL),
  -- 59: Maniac Tunnel
  (21059, 21, 59, 276, NULL, 'A side trip to a small cave in the cliffs, where the Ruin Maniac digs. The more letter-shaped Pokémon you see in the Solaceon Ruins, the further he digs, until his tunnel reaches them.', NULL, NULL),
  -- 60: Valor Lakefront
  (21060, 21, 60, 336, NULL, 'Home of the Hotel Grand Lake. Two scientists keep everyone away from Lake Valor on the orders of a man named Cyrus.', NULL, NULL),
  -- 61: Route 213
  (21061, 21, 61, 301, NULL, 'A beach road west to Pastoria City.', NULL, NULL),
  -- 62: Pastoria City
  (21062, 21, 62, 283, NULL, 'A city by the Great Marsh. Crasher Wake''s Gym uses Water types. A Team Galactic Grunt hangs around by the marsh.', NULL, NULL),
  -- 63: Great Marsh
  (21063, 21, 63, 268, NULL, 'Sinnoh''s Safari Game. It costs 500 Pokédollars for 30 Safari Balls and 500 steps.', NULL, NULL),
  -- 64: Fen Badge (milestone)
  (21064, 21, 64, NULL, 210006, NULL, NULL, NULL),
  -- 65: Pastoria City
  (21065, 21, 65, 283, NULL, 'The Grunt brags about a package for the lake, then runs. Barry battles you at the east gate before you can follow.', NULL, NULL),
  -- 66: Barry (battle)
  (21066, 21, 66, 283, NULL, NULL, NULL, 21009),
  -- 67: Route 213
  (21067, 21, 67, 301, NULL, 'The Grunt stops on the beach to catch his breath, then runs on.', NULL, NULL),
  -- 68: Valor Lakefront
  (21068, 21, 68, 336, NULL, 'Corner the Grunt by the lake and beat him. Cynthia turns up and gives you the SecretPotion for the Psyduck on Route 210.', NULL, NULL),
  -- 69: Route 212
  (21069, 21, 69, 300, NULL, 'The road from Pastoria City to Hearthome City. Its south half is a swamp in the rain, and the Pokémon Mansion stands in its north half.', NULL, NULL),
  -- 70: Trophy Garden
  (21070, 21, 70, 331, NULL, 'A side trip behind the Pokémon Mansion. Mr. Backlot''s garden draws wild Pokémon. After the National Pokédex, his butler adds a new one every day.', NULL, NULL),
  -- 71: Route 210
  (21071, 21, 71, 298, NULL, 'Back north through Hearthome City and Solaceon Town. Use the SecretPotion on the Psyduck and they clear off. Cynthia asks you to take an Old Charm to her grandmother in Celestic Town. The road north is thick with fog, which Defog clears.', NULL, NULL),
  -- 72: Celestic Town (milestone)
  (21072, 21, 72, NULL, 210028, NULL, NULL, NULL),
  -- 73: Hearthome City
  (21073, 21, 73, 269, NULL, 'Fly back to Hearthome City. With Surf in hand, Fantina is ready for you. Her Gym uses Ghost types. After you win, Cynthia points you to the library in Canalave City. Bebe, next to the Pokémon Center, gives you an Eevee once you have the National Pokédex.', NULL, NULL),
  -- 74: Relic Badge (milestone)
  (21074, 21, 74, NULL, 210007, NULL, NULL, NULL),
  -- 75: Fuego Ironworks
  (21075, 21, 75, 265, NULL, 'A side trip with Surf. Fly to Floaroma Town and Surf up the river from the south half of Route 205. Mr. Fuego, in the boiler room, gives you a Fire Stone.', NULL, NULL),
  -- 76: Jubilife City
  (21076, 21, 76, 859, NULL, 'Fly to Jubilife City and head west for Canalave City.', NULL, NULL),
  -- 77: Route 218
  (21077, 21, 77, 306, NULL, 'West of Jubilife City. Surf across to Canalave City.', NULL, NULL),
  -- 78: Canalave City
  (21078, 21, 78, 257, NULL, 'A port city split by a canal. Barry battles you on the drawbridge. Byron''s Gym uses Steel types. Sailor Eldritch takes you to Iron Island and back.', NULL, NULL),
  -- 79: Barry (battle)
  (21079, 21, 79, 257, NULL, NULL, NULL, 21011),
  -- 80: Iron Island
  (21080, 21, 80, 271, NULL, 'An old mine. Riley teams up with you to drive off two Team Galactic Grunts, then gives you a Riolu Egg.', NULL, NULL),
  -- 81: Mine Badge (milestone)
  (21081, 21, 81, NULL, 210008, NULL, NULL, NULL),
  -- 82: Canalave City
  (21082, 21, 82, 257, NULL, 'Barry calls you to the library, where Professor Rowan sends the three of you to the three lakes. An explosion at Lake Valor shakes the city.', NULL, NULL),
  -- 83: Valor Lakefront
  (21083, 21, 83, 336, NULL, 'Fly to Pastoria City and walk east to the lake. The scientists are gone from its entrance.', NULL, NULL),
  -- 84: Lake Valor (milestone)
  (21084, 21, 84, NULL, 210029, NULL, NULL, NULL),
  -- 85: Lake Verity (milestone)
  (21085, 21, 85, NULL, 210030, NULL, NULL, NULL),
  -- 86: Route 211
  (21086, 21, 86, 299, NULL, 'Fly to Celestic Town. West of it into Mt. Coronet, on the way to Snowpoint City.', NULL, NULL),
  -- 87: Mount Coronet
  (21087, 21, 87, 277, NULL, 'Cross the north of the mountain and come out in the snow of Route 216.', NULL, NULL),
  -- 88: Route 216
  (21088, 21, 88, 304, NULL, 'Deep snow slows you down. The Snowbound Lodge heals your team.', NULL, NULL),
  -- 89: Route 217
  (21089, 21, 89, 305, NULL, 'A blizzard hides the way. TM100 Rock Climb lies in the snow near a Hiker''s cabin, and he gives you an Icicle Plate if you tell him you found it.', NULL, NULL),
  -- 90: Acuity Lakefront
  (21090, 21, 90, 254, NULL, 'Team Galactic Grunts block the path to Lake Acuity.', NULL, NULL),
  -- 91: Snowpoint City
  (21091, 21, 91, 321, NULL, 'Sinnoh''s northernmost city. Candice''s Gym uses Ice types. The Snowpoint Temple is closed to visitors.', NULL, NULL),
  -- 92: Icicle Badge (milestone)
  (21092, 21, 92, NULL, 210009, NULL, NULL, NULL),
  -- 93: Lake Acuity
  (21093, 21, 93, 272, NULL, 'The Grunts have left the lakefront. Barry has just lost to Commander Jupiter, who leaves for Veilstone City.', NULL, NULL),
  -- 94: Veilstone City
  (21094, 21, 94, 337, NULL, 'Fly to Veilstone City. A lone Grunt outside the headquarters drops the Storage Key as he runs. It opens the warehouse next door, which leads into the building.', NULL, NULL),
  -- 95: Team Galactic HQ (milestone)
  (21095, 21, 95, NULL, 210018, NULL, NULL, NULL),
  -- 96: Mount Coronet
  (21096, 21, 96, 277, NULL, 'Fly to Oreburgh City or Hearthome City. Go in from Route 207 or Route 208 and climb with Surf, Strength, Rock Smash and Rock Climb. Team Galactic Grunts guard the way up to the Spear Pillar.', NULL, NULL),
  -- 97: Spear Pillar (milestone)
  (21097, 21, 97, NULL, 210019, NULL, NULL, NULL),
  -- 98: Route 222
  (21098, 21, 98, 310, NULL, 'A beach road east from Valor Lakefront to Sunyshore City.', NULL, NULL),
  -- 99: Sunyshore City
  (21099, 21, 99, 329, NULL, 'A city of solar-panel walkways. Flint of the Elite Four asks you to fire up Volkner, the Gym Leader, who is brooding at the top of Vista Lighthouse. His Gym uses Electric types. After you win, Jasmine gives you TM99 Waterfall on the beach.', NULL, NULL),
  -- 100: Beacon Badge (milestone)
  (21100, 21, 100, NULL, 210010, NULL, NULL, NULL),
  -- 101: Route 223
  (21101, 21, 101, 311, NULL, 'North by sea from Sunyshore City to the Pokémon League.', NULL, NULL),
  -- 102: Pokémon League
  (21102, 21, 102, 284, NULL, 'You land at the island''s south end, where a Pokémon Center stands at the mouth of Victory Road.', NULL, NULL),
  -- 103: Victory Road
  (21103, 21, 103, 338, NULL, 'The last cave, with boulders to push, rocks to break and walls to climb.', NULL, NULL),
  -- 104: Pokémon League
  (21104, 21, 104, 284, NULL, 'Climb the waterfall to the castle and stock up at its Poké Mart. Barry runs in for one more battle. Once you go through the Elite Four''s door, there''s no way out until you win or lose.', NULL, NULL),
  -- 105: Pokémon League (milestone)
  (21105, 21, 105, NULL, 210015, NULL, NULL, NULL),
  -- 106: Sandgem Town
  (21106, 21, 106, 857, NULL, 'Fly to Sandgem Town. Once you have seen every Pokémon in the Sinnoh Pokédex, Professor Oak visits the lab and upgrades it to the National Pokédex. Professor Rowan then gives you the Poké Radar.', NULL, NULL),
  -- 107: Snowpoint City
  (21107, 21, 107, 321, NULL, 'Fly here and talk to the Sailor at the pier. The ship takes you to the Battle Zone.', NULL, NULL),
  -- 108: Fight Area (milestone)
  (21108, 21, 108, NULL, 210020, NULL, NULL, NULL),
  -- 109: Route 225
  (21109, 21, 109, 313, NULL, 'A hilly path north from the Fight Area to the Survival Area.', NULL, NULL),
  -- 110: Survival Area
  (21110, 21, 110, 1010, NULL, 'A training town for trainers who have lost at the Battle Tower.', NULL, NULL),
  -- 111: Route 226
  (21111, 21, 111, 314, NULL, 'Cliffs east of the Survival Area. The Meister, in the house on the island in the bay, adds foreign languages to your Pokédex.', NULL, NULL),
  -- 112: Route 227
  (21112, 21, 112, 315, NULL, 'An ash-covered path north to Stark Mountain. Crasher Wake and Barry are here, and a woman in the house heals your team.', NULL, NULL),
  -- 113: Heatran (milestone)
  (21113, 21, 113, NULL, 210024, NULL, NULL, NULL),
  -- 114: Route 228
  (21114, 21, 114, 316, NULL, 'Back down Route 227 to Route 226, then into the sandstorm of Route 228. An old man in the northern house teaches fully evolved first partners their strongest move.', NULL, NULL),
  -- 115: Route 229
  (21115, 21, 115, 317, NULL, 'An overgrown seaside path south to the Resort Area.', NULL, NULL),
  -- 116: Resort Area
  (21116, 21, 116, 286, NULL, 'A small town for trainers who enjoy Pokémon in ways beyond battling. The Ribbon Syndicate is here.', NULL, NULL),
  -- 117: Route 230
  (21117, 21, 117, 318, NULL, 'Back up Route 229, then west by sea to the Fight Area.', NULL, NULL),
  -- 118: Route 219
  (21118, 21, 118, 307, NULL, 'Fly to Sandgem Town and Surf south from its beach.', NULL, NULL),
  -- 119: Route 220
  (21119, 21, 119, 308, NULL, 'Open sea between Route 219 and Route 221.', NULL, NULL),
  -- 120: Route 221
  (21120, 21, 120, 309, NULL, 'A straight path east from Route 220. Ramanas Park waits at its end.', NULL, NULL),
  -- 121: Ramanas Park (milestone)
  (21121, 21, 121, NULL, 210017, NULL, NULL, NULL),
  -- 122: Uxie (milestone)
  (21122, 21, 122, NULL, 210033, NULL, NULL, NULL),
  -- 123: Azelf (milestone)
  (21123, 21, 123, NULL, 210034, NULL, NULL, NULL),
  -- 124: Roaming Mesprit (milestone)
  (21124, 21, 124, NULL, 210031, NULL, NULL, NULL),
  -- 125: Sendoff Spring
  (21125, 21, 125, 320, NULL, 'After the Hall of Fame, the Spring Path opens on the east side of Route 214. It ends at this rain-filled crater, the fourth lake of Sinnoh. Turnback Cave opens at the water''s edge.', NULL, NULL),
  -- 126: Giratina (milestone)
  (21126, 21, 126, NULL, 210022, NULL, NULL, NULL),
  -- 127: Roaming Cresselia (milestone)
  (21127, 21, 127, NULL, 210023, NULL, NULL, NULL),
  -- 128: Regigigas (milestone)
  (21128, 21, 128, NULL, 210025, NULL, NULL, NULL),
  -- 129: Victory Road
  (21129, 21, 129, 338, NULL, 'The east side of Victory Road, beyond the Pokémon League''s entrance, leads out to Route 224.', NULL, NULL),
  -- 130: Route 224
  (21130, 21, 130, 312, NULL, 'Grassy fields, sandbars and sea east of the Pokémon League. A polished white rock stands at the north end.', NULL, NULL),
  -- 131: Hall of Origin
  (21131, 21, 131, 1035, NULL, 'With the Azure Flute, which a finished Legends: Arceus save leaves in your room in Twinleaf Town, play it at the Spear Pillar. Stairs of light lead up to this hall, where a Pokémon of legend waits.', NULL, NULL),
  -- 132: Flower Paradise
  (21132, 21, 132, 1019, NULL, 'With Oak''s Letter, an event item, meet Professor Oak at the north end of Route 224. The Seabreak Path opens beyond him to this field of flowers, where a Pokémon of legend waits.', NULL, NULL),
  -- 133: Newmoon Island
  (21133, 21, 133, 1018, NULL, 'Sail from Canalave City with the Member Card, an event item. A Pokémon of legend waits deep in the island''s dark forest.', NULL, NULL);

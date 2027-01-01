-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Black 2 / White 2 walkthrough, all 22 parts (the
-- order the story passes each place and reaches each beat, and what happens
-- there), with its location pages for the places.
-- Scope: Pokémon Black 2 / White 2 Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Black 2 / White 2's Story roadmap, step by step, in Red / Blue's pattern: a
-- place the walkthrough passes (location_id) or a milestone (milestone_id),
-- which sits at its own place. Places repeat where the walkthrough comes
-- back. Every Black 2 / White 2 milestone is one step where the walkthrough
-- reaches it: the Swords of Justice from Route 13 on, and the rest of the
-- optional beats after the League.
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
  -- 1: Aspertia City
  (12001, 12, 1, 344, NULL, 'Your home town in the southwest of Unova. Your mom sends you to find Bianca, who has a Pokémon for you. Your rival Hugh comes along to the lookout at the top of town.', NULL, NULL),
  -- 2: Choose Starter (milestone)
  (12002, 12, 2, NULL, 120001, NULL, NULL, NULL),
  -- 3: Receive Pokédex (milestone)
  (12003, 12, 3, NULL, 120002, NULL, NULL, NULL),
  -- 4: Route 19
  (12004, 12, 4, 385, NULL, 'North of Aspertia City. Bianca shows you how to catch a Pokémon.', NULL, NULL),
  -- 5: Floccesy Town
  (12005, 12, 5, 358, NULL, 'A small town. Alder, the old Champion, drops in front of you and offers to train you once you have been out to Route 20 and the ranch. Much later, once you beat Benga in Black Tower or White Treehollow, he gives you a Shiny Gible in Black 2 or a Shiny Dratini in White 2 at Alder''s house.', NULL, NULL),
  -- 6: Route 20
  (12006, 12, 6, 387, NULL, 'East of Floccesy Town, with the ranch to the north.', NULL, NULL),
  -- 7: Floccesy Ranch
  (12007, 12, 7, 357, NULL, 'Hugh battles you at the gate. One of the owners'' two Herdier is missing. Find it in the trees, where a Team Plasma Grunt has cornered it. He throws TM21 Frustration at you and runs.', NULL, NULL),
  -- 8: Hugh (battle)
  (12008, 12, 8, 357, NULL, NULL, NULL, 12002),
  -- 9: Floccesy Town
  (12009, 12, 9, 358, NULL, 'Alder has you battle his two students, then tells you the Gym in Aspertia City is open.', NULL, NULL),
  -- 10: Route 19
  (12010, 12, 10, 385, NULL, 'Back down to Aspertia City.', NULL, NULL),
  -- 11: Aspertia City
  (12011, 12, 11, 344, NULL, 'The Gym is behind the Trainers'' School. Its new Leader is Cheren, and he uses Normal types. After you win, Bianca gives you the C-Gear.', NULL, NULL),
  -- 12: Basic Badge (milestone)
  (12012, 12, 12, NULL, 120003, NULL, NULL, NULL),
  -- 13: Route 19
  (12013, 12, 13, 385, NULL, 'North again.', NULL, NULL),
  -- 14: Floccesy Town
  (12014, 12, 14, 358, NULL, 'Through town to Route 20.', NULL, NULL),
  -- 15: Route 20
  (12015, 12, 15, 387, NULL, 'Back east, and on to Virbank City.', NULL, NULL),
  -- 16: Virbank City
  (12016, 12, 16, 408, NULL, 'A port town of factories. Roxie''s Gym is a music club and uses Poison types. Pokéstar Studios is just north of town.', NULL, NULL),
  -- 17: Virbank Complex
  (12017, 12, 17, 409, NULL, 'A side trip to the industrial zone by the town, with raised walkways over the tall grass. Its tanks and towers light up at night.', NULL, NULL),
  -- 18: Toxic Badge (milestone)
  (12018, 12, 18, NULL, 120004, NULL, NULL, NULL),
  -- 19: Virbank City
  (12019, 12, 19, 408, NULL, 'Roxie and Hugh are facing Team Plasma at the pier. Beat the Grunt in the middle, and Roxie gives you HM01 Cut. Chase the last one back to Route 20, then take the ship to Castelia City.', NULL, NULL),
  -- 20: Castelia City
  (12020, 12, 20, 345, NULL, 'Unova''s biggest city. A Harlequin gives you a Bicycle. Burgh is away from his Gym, which uses Bug types. Iris, who used to lead Opelucid Gym, thinks Team Plasma may be hiding in the sewers. After the credits, Amanita gives you an Eevee here.', NULL, NULL),
  -- 21: Castelia Sewers (milestone)
  (12021, 12, 21, NULL, 120029, NULL, NULL, NULL),
  -- 22: Insect Badge (milestone)
  (12022, 12, 22, NULL, 120005, NULL, NULL, NULL),
  -- 23: Castelia City
  (12023, 12, 23, 345, NULL, 'Bianca catches you at the north gate with a Dowsing Machine.', NULL, NULL),
  -- 24: Route 4
  (12024, 12, 24, 392, NULL, 'A desert road, with new buildings in Black 2 and old ruins in White 2. Colress is waiting to battle you.', NULL, NULL),
  -- 25: Colress (battle)
  (12025, 12, 25, 392, NULL, NULL, NULL, 12006),
  -- 26: Desert Resort
  (12026, 12, 26, 352, NULL, 'A desert of ruins west of Route 4. The Relic Castle lies half buried in it.', NULL, NULL),
  -- 27: Nimbasa City
  (12027, 12, 27, 368, NULL, 'A city of fun. Elesa''s Gym is now a fashion runway and uses Electric types. After you win, Hugh is squaring up to four Team Plasma Grunts outside Big Stadium, and they run off.', NULL, NULL),
  -- 28: Bolt Badge (milestone)
  (12028, 12, 28, NULL, 120006, NULL, NULL, NULL),
  -- 29: Route 16
  (12029, 12, 29, 382, NULL, 'A side trip east of Nimbasa City. The lift up to Marvelous Bridge is out of order for now.', NULL, NULL),
  -- 30: Lostlorn Forest
  (12030, 12, 30, 363, NULL, 'A small wood north of Route 16. Two years ago it looked far thicker, but that was an illusion.', NULL, NULL),
  -- 31: Route 5
  (12031, 12, 31, 393, NULL, 'Bianca catches up with you and gives you HM02 Fly, then shows you a Hidden Grotto.', NULL, NULL),
  -- 32: Hidden Grotto
  (12032, 12, 32, 360, NULL, 'A shadow under a group of trees. Grottoes like this one are scattered across Unova, each with a Pokémon or an item inside.', NULL, NULL),
  -- 33: Driftveil Drawbridge
  (12033, 12, 33, 356, NULL, 'A drawbridge over the river to Driftveil City.', NULL, NULL),
  -- 34: Driftveil City
  (12034, 12, 34, 355, NULL, 'A port and market town. On the hill by the Gym, old Team Plasma members led by Rood look after Pokémon the team once stole. Hugh comes looking for his sister''s Purrloin, and Rood asks you to take in a Zorua that was N''s. Clay''s Gym uses Ground types.', NULL, NULL),
  -- 35: Quake Badge (milestone)
  (12035, 12, 35, NULL, 120007, NULL, NULL, NULL),
  -- 36: Pokémon World Tournament (milestone)
  (12036, 12, 36, NULL, 120030, NULL, NULL, NULL),
  -- 37: Relic Passage
  (12037, 12, 37, 373, NULL, 'A side trip into a newly found tunnel from the Pokémon World Tournament to the Castelia Sewers. One branch leads to the Relic Castle.', NULL, NULL),
  -- 38: Relic Castle
  (12038, 12, 38, 372, NULL, 'The lowest floor of the castle buried under the desert, reached through the Relic Passage. Then back through the passage to Driftveil City.', NULL, NULL),
  -- 39: Route 6
  (12039, 12, 39, 394, NULL, 'Cheren is outside the Season Research Lab and gives you HM03 Surf. Cobalion jumps down in front of you on the last bridge, then leaves. A researcher inside gives you a Deerling.', NULL, NULL),
  -- 40: Mistralton Cave
  (12040, 12, 40, 365, NULL, 'A side trip into the cave off Route 6, once home to Cobalion. An old man deep inside is still searching for it.', NULL, NULL),
  -- 41: Chargestone Cave
  (12041, 12, 41, 349, NULL, 'A cave of floating magnetic stones. Bianca is inside, studying them.', NULL, NULL),
  -- 42: Mistralton City
  (12042, 12, 42, 884, NULL, 'A town around an airport runway. Professor Juniper gives you a Master Ball. Skyla''s Gym uses Flying types. After you win, she flies you, Juniper and Bianca to Lentimas Town.', NULL, NULL),
  -- 43: Route 7
  (12043, 12, 43, 395, NULL, 'North of Mistralton City on raised walkways. Professor Juniper has gone up Celestial Tower.', NULL, NULL),
  -- 44: Celestial Tower
  (12044, 12, 44, 347, NULL, 'A tower of graves with a bell on its roof. Catch up with Professor Juniper at the top and ring the bell. Then back down Route 7 to the Gym.', NULL, NULL),
  -- 45: Jet Badge (milestone)
  (12045, 12, 45, NULL, 120008, NULL, NULL, NULL),
  -- 46: Lentimas Town
  (12046, 12, 46, 894, NULL, 'A dusty town under a volcano. Professor Juniper tells you about the dragons before you go on. The Strange House stands to the east.', NULL, NULL),
  -- 47: Strange House
  (12047, 12, 47, 399, NULL, 'A side trip to an old house in the canyon east of town, known for a sad story. A ghost appears inside, and the furniture moves on its own.', NULL, NULL),
  -- 48: Reversal Mountain
  (12048, 12, 48, 374, NULL, 'A volcano between Lentimas Town and Undella Town. Bianca teams up with you inside and heals your team after every battle.', NULL, NULL),
  -- 49: Undella Town
  (12049, 12, 49, 403, NULL, 'A summer resort by the sea. Hugh catches up with you at the gate to Route 13 and battles you.', NULL, NULL),
  -- 50: Hugh (battle)
  (12050, 12, 50, 403, NULL, NULL, NULL, 12012),
  -- 51: Undella Bay
  (12051, 12, 51, 402, NULL, 'A side trip into the bay where people sunbathe. The Abyssal Ruins lie on the seabed far below, out of reach without Dive.', NULL, NULL),
  -- 52: Route 13
  (12052, 12, 52, 379, NULL, 'A beach under cliffs. Cobalion stands in a clearing past the trees that need Cut.', NULL, NULL),
  -- 53: Cobalion (milestone)
  (12053, 12, 53, NULL, 120032, NULL, NULL, NULL),
  -- 54: Virizion (milestone)
  (12054, 12, 54, NULL, 120033, NULL, NULL, NULL),
  -- 55: Terrakion (milestone)
  (12055, 12, 55, NULL, 120034, NULL, NULL, NULL),
  -- 56: Lacunosa Town
  (12056, 12, 56, 895, NULL, 'A town that shuts its doors at night for fear of a monster. Professor Juniper tells you its old legend. Zinzolin and a Team Plasma Grunt appear on the west side, and Hugh asks you to fight beside him.', NULL, NULL),
  -- 57: Zinzolin & Grunt (battle)
  (12057, 12, 57, 895, NULL, NULL, NULL, 12016),
  -- 58: Route 12
  (12058, 12, 58, 378, NULL, 'Rolling hills west of Lacunosa Town.', NULL, NULL),
  -- 59: Village Bridge
  (12059, 12, 59, 407, NULL, 'An old bridge with houses built on it.', NULL, NULL),
  -- 60: Route 11
  (12060, 12, 60, 377, NULL, 'A short road past a waterfall, where Virizion waits.', NULL, NULL),
  -- 61: Opelucid City
  (12061, 12, 61, 888, NULL, 'Iris greets you at the gate. Drayden, the mayor, leads the Gym alone now, and it uses Dragon types. After you win, he tells you the story of Kyurem and the DNA Splicers at his house.', NULL, NULL),
  -- 62: Route 9
  (12062, 12, 62, 397, NULL, 'A side trip east of Opelucid City to Shopping Mall Nine, the biggest shop in Unova.', NULL, NULL),
  -- 63: Legend Badge (milestone)
  (12063, 12, 63, NULL, 120009, NULL, NULL, NULL),
  -- 64: Opelucid City (milestone)
  (12064, 12, 64, NULL, 120031, NULL, NULL, NULL),
  -- 65: Humilau City
  (12065, 12, 65, 361, NULL, 'A resort on stilts over the sea, reached through the Marine Tube from Undella Town. Hugh waits by the exit. Marlon jumps out of the sea to meet you and goes back to his Gym, which uses Water types.', NULL, NULL),
  -- 66: Wave Badge (milestone)
  (12066, 12, 66, NULL, 120010, NULL, NULL, NULL),
  -- 67: Route 22
  (12067, 12, 67, 389, NULL, 'West of Humilau City. Colress gives you the Colress Machine. Terrakion waits in the middle of the route.', NULL, NULL),
  -- 68: Route 21
  (12068, 12, 68, 388, NULL, 'A sea route south of Humilau City, to Seaside Cave.', NULL, NULL),
  -- 69: Seaside Cave
  (12069, 12, 69, 398, NULL, 'Use the Colress Machine on the odd boulder at the exit. It is a Crustle, and it attacks. Beyond it, the Plasma Frigate lies at anchor, and Hugh is looking for a way aboard.', NULL, NULL),
  -- 70: Giant Chasm
  (12070, 12, 70, 359, NULL, 'The frigate lands in the crater after its crew throws you off at sea. Team Plasma Grunts hold the cave and the forest, and Hugh and Rood''s people help you through.', NULL, NULL),
  -- 71: Plasma Frigate (milestone)
  (12071, 12, 71, NULL, 120011, NULL, NULL, NULL),
  -- 72: Giant Chasm (milestone)
  (12072, 12, 72, NULL, 120012, NULL, NULL, NULL),
  -- 73: Route 23
  (12073, 12, 73, 390, NULL, 'The way from the Giant Chasm to Victory Road.', NULL, NULL),
  -- 74: Victory Road (Black 2 and White 2)
  (12074, 12, 74, 405, NULL, 'N waits at the entrance and gives you HM05 Waterfall. Hugh battles you inside, before the League.', NULL, NULL),
  -- 75: Hugh (battle)
  (12075, 12, 75, 405, NULL, NULL, NULL, 12029),
  -- 76: Pokémon League
  (12076, 12, 76, 890, NULL, 'The last Pokémon Center and shop. The Elite Four''s rooms can be taken in any order. Once you go in, there''s no way out until you win or lose.', NULL, NULL),
  -- 77: Pokémon League (milestone)
  (12077, 12, 77, NULL, 120017, NULL, NULL, NULL),
  -- 78: Undella Town (milestone)
  (12078, 12, 78, NULL, 120028, NULL, NULL, NULL),
  -- 79: Pinwheel Forest
  (12079, 12, 79, 371, NULL, 'Fly to Castelia City and cross Skyarrow Bridge into the forest.', NULL, NULL),
  -- 80: Nacrene City
  (12080, 12, 80, 367, NULL, 'A town of old warehouses, home of the Nacrene Museum and Loblolly''s studio. Someone in the Nacrene Gate gives you a Happiny Egg.', NULL, NULL),
  -- 81: Route 3
  (12081, 12, 81, 391, NULL, 'East toward Striaton City, past the Pokémon Day Care and the preschool.', NULL, NULL),
  -- 82: Wellspring Cave
  (12082, 12, 82, 410, NULL, 'A short cave off Route 3.', NULL, NULL),
  -- 83: Striaton City
  (12083, 12, 83, 400, NULL, 'Cilan, Chili and Cress now run the restaurant and battle you together. The Dreamyard is east of town.', NULL, NULL),
  -- 84: Latios or Latias (milestone)
  (12084, 12, 84, NULL, 120020, NULL, NULL, NULL),
  -- 85: Route 2
  (12085, 12, 85, 386, NULL, 'South to Accumula Town.', NULL, NULL),
  -- 86: Accumula Town
  (12086, 12, 86, 343, NULL, 'A quiet hillside town.', NULL, NULL),
  -- 87: Route 1
  (12087, 12, 87, 375, NULL, 'South toward Nuvema Town. Surf west from its shore to Route 17.', NULL, NULL),
  -- 88: Route 17
  (12088, 12, 88, 383, NULL, 'Fast sea currents west of Route 1.', NULL, NULL),
  -- 89: Route 18
  (12089, 12, 89, 384, NULL, 'A large island at the end of the currents. The Magma Stone lies here.', NULL, NULL),
  -- 90: P2 Laboratory
  (12090, 12, 90, 370, NULL, 'An old lab on a small island in the currents, where the Plasma Frigate is docked.', NULL, NULL),
  -- 91: Cave of Being (milestone)
  (12091, 12, 91, NULL, 120021, NULL, NULL, NULL),
  -- 92: Uxie (milestone)
  (12092, 12, 92, NULL, 120035, NULL, NULL, NULL),
  -- 93: Mesprit (milestone)
  (12093, 12, 93, NULL, 120036, NULL, NULL, NULL),
  -- 94: Azelf (milestone)
  (12094, 12, 94, NULL, 120037, NULL, NULL, NULL),
  -- 95: Route 8
  (12095, 12, 95, 396, NULL, 'Fly to Icirrus City. The marshy road east of town leads north to the Moor of Icirrus.', NULL, NULL),
  -- 96: Moor of Icirrus
  (12096, 12, 96, 366, NULL, 'A marsh once burned by a wildfire, now watched over by Rangers. Strength moves the boulder on its west side.', NULL, NULL),
  -- 97: Icirrus City
  (12097, 12, 97, 362, NULL, 'Back in town. The Pokémon Fan Club and Aha''s quizzes are here. Brycen, the old Gym Leader, now acts at Pokéstar Studios.', NULL, NULL),
  -- 98: Zekrom or Reshiram (milestone)
  (12098, 12, 98, NULL, 120022, NULL, NULL, NULL),
  -- 99: Kyurem (milestone)
  (12099, 12, 99, NULL, 120023, NULL, NULL, NULL),
  -- 100: Clay Tunnel
  (12100, 12, 100, 350, NULL, 'Fly to Driftveil City. Clay''s mining dug this tunnel under the western peninsula, linking Driftveil City, Mistralton Cave and Twist Mountain. The Underground Ruins lie at its deepest point.', NULL, NULL),
  -- 101: Regirock (milestone)
  (12101, 12, 101, NULL, 120038, NULL, NULL, NULL),
  -- 102: Registeel (milestone)
  (12102, 12, 102, NULL, 120039, NULL, NULL, NULL),
  -- 103: Regice (milestone)
  (12103, 12, 103, NULL, 120040, NULL, NULL, NULL),
  -- 104: Regigigas (milestone)
  (12104, 12, 104, NULL, 120025, NULL, NULL, NULL),
  -- 105: Heatran (milestone)
  (12105, 12, 105, NULL, 120026, NULL, NULL, NULL),
  -- 106: Route 14
  (12106, 12, 106, 380, NULL, 'Fly to Undella Town and head south. Mist from the waterfalls hangs over its rivers.', NULL, NULL),
  -- 107: Abundant Shrine
  (12107, 12, 107, 342, NULL, 'Far to the west, the only sign left of a village that once stood here. The shrine stands on a hill to the north.', NULL, NULL),
  -- 108: Route 15
  (12108, 12, 108, 381, NULL, 'Cliffs east of Route 14. The Poké Transfer Lab in the middle moves Pokémon over from older games.', NULL, NULL),
  -- 109: Cresselia (milestone)
  (12109, 12, 109, NULL, 120027, NULL, NULL, NULL),
  -- 110: Nature Preserve
  (12110, 12, 110, 1021, NULL, 'Fly from Mistralton City''s airport with the Permit, which Professor Juniper gives once you have seen every Pokémon in the Unova Pokédex. Pokémon from far away live in its woods.', NULL, NULL);

-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Scarlet / Violet story and location pages.
-- Scope: Pokémon Scarlet / Violet Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Scarlet / Violet's Story roadmap, step by step, in Red / Blue's pattern: a
-- place the stories pass (location_id) or a milestone (milestone_id). The
-- game lets you take its three stories in any order, so the route weaves
-- them together in the walkthrough's recommended order, from the easier
-- challenges to the harder ones: one suggested order, not the only one. A
-- shrine sits after the last beat in the part of Paldea its stakes are in.
-- A place step carries a note on what happens there, and never lists the
-- Pokémon found there.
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
  -- 1: Cabo Poco
  (23001, 23, 1, 741, NULL, 'Your home, a village on Paldea''s south coast. Director Clavell brings three Pokémon to your door, and your neighbour Nemona takes you to her beach to battle.', NULL, NULL),
  -- 2: Choose Starter (milestone)
  (23002, 23, 2, NULL, 230001, NULL, NULL, NULL),
  -- 3: Poco Path
  (23003, 23, 3, 774, NULL, 'The road north from Cabo Poco. Nemona gives you five Poké Balls and shows you how to catch a Pokémon. Near the lighthouse, a cry comes from the beach under the cliffs.', NULL, NULL),
  -- 4: Inlet Grotto
  (23004, 23, 4, 759, NULL, 'A hurt legendary Pokémon lies on the beach. Share your sandwich and it leads you up through the cave, then saves you from the pack that lives there. At the top, Nemona gives you TM032 Swift.', NULL, NULL),
  -- 5: Poco Path Lighthouse
  (23005, 23, 5, 969, NULL, 'Arven, the professor''s son, knows the legendary Pokémon. He battles you, then hands over its Poké Ball. From the top of the lighthouse, Nemona points out Mesagoza.', NULL, NULL),
  -- 6: Arven (battle)
  (23006, 23, 6, 969, NULL, NULL, NULL, 23002),
  -- 7: Los Platos
  (23007, 23, 7, 970, NULL, 'A small settlement with the first Pokémon Center. Nemona gives you League Points and TM Materials, and explains the Union Circle.', NULL, NULL),
  -- 8: South Province (Area One)
  (23008, 23, 8, 783, NULL, 'Fields and ponds on the way to Mesagoza. A Pokémon League representative at the Pokémon Center by the south gate rewards you for beating four Trainers here. Nemona battles you at the gate to show you Terastallizing.', NULL, NULL),
  -- 9: Nemona (battle)
  (23009, 23, 9, 783, NULL, NULL, NULL, 23003),
  -- 10: Mesagoza
  (23010, 23, 10, 951, NULL, 'Paldea''s largest city, with the academy at the top of its stairs. Two Team Star Grunts are bothering a girl with an Eevee backpack there. Beat the first one and Nemona sees the second off. Take all of Salvatore''s classes at the academy and he gives you a Galarian Meowth.', NULL, NULL),
  -- 11: Naranja Academy
  (23011, 23, 11, 766, NULL, 'The academy at the top of Mesagoza''s stairs is Naranja Academy in Scarlet. Your classes and the Treasure Hunt start here. After his own story, Salvatore gives you a Meowth.', 36, NULL),
  -- 12: Uva Academy
  (23012, 23, 12, 789, NULL, 'The academy at the top of Mesagoza''s stairs is Uva Academy in Violet. Your classes and the Treasure Hunt start here. After his own story, Salvatore gives you a Meowth.', 37, NULL),
  -- 13: Treasure Hunt (milestone)
  (23013, 23, 13, NULL, 230002, NULL, NULL, NULL),
  -- 14: South Province (Area Two)
  (23014, 23, 14, 786, NULL, 'A valley west of Mesagoza. Nemona phones at the west gate and points you to the Bug Gym in Cortondo. The watchtower has TM072 Electro Ball.', NULL, NULL),
  -- 15: South Province (Area Four)
  (23015, 23, 15, 782, NULL, 'A side trip southwest of Mesagoza, along the south coast. It links South Province (Areas One, Two and Six) and Poco Path.', NULL, NULL),
  -- 16: Cortondo
  (23016, 23, 16, 749, NULL, 'A farming town known for its olives. Katy''s Gym uses Bug types, and its test is on the Olive-Rolling Field north of town. A Pokémon League representative by the east Pokémon Center rewards you for beating five Trainers.', NULL, NULL),
  -- 17: Bug Badge (milestone)
  (23017, 23, 17, NULL, 230003, NULL, NULL, NULL),
  -- 18: South Province (Area Three)
  (23018, 23, 18, 785, NULL, 'Rocky country east of Mesagoza. Arven phones to say the Stony Cliff Titan is near. It clings to the cliff east of the watchtower and runs up the wall when you come close.', NULL, NULL),
  -- 19: Stony Cliff Titan (milestone)
  (23019, 23, 19, NULL, 230024, NULL, NULL, NULL),
  -- 20: Artazon
  (23020, 23, 20, 953, NULL, 'A town of art and flowers around a windmill. Brassius''s Gym uses Grass types, and its test is on the Sunflora Lawn east of the Gym. After you win, the academy''s art teacher stops you to say hello.', NULL, NULL),
  -- 21: Grass Badge (milestone)
  (23021, 23, 21, NULL, 230004, NULL, NULL, NULL),
  -- 22: South Province (Area Five)
  (23022, 23, 22, 781, NULL, 'A side trip south of Artazon, a rocky land split by a river. The Secluded Beach, one of the Ten Sights of Paldea, is on its coast.', NULL, NULL),
  -- 23: West Province (Area One)
  (23023, 23, 23, 791, NULL, 'Hills northwest of Cortondo. Arven phones on the mountain trail. The Open Sky Titan drops boulders down it from the top, so ride up behind the rocks.', NULL, NULL),
  -- 24: Open Sky Titan (milestone)
  (23024, 23, 24, NULL, 230025, NULL, NULL, NULL),
  -- 25: West Province (Area One)
  (23025, 23, 25, 791, NULL, 'Cassiopeia phones past the north Pokémon Center. Team Star''s Dark crew has its base at the next crossroads, and two Grunts guard the gate. A Pokémon League representative here rewards you for beating nine Trainers.', NULL, NULL),
  -- 26: Dark Crew (milestone)
  (23026, 23, 26, NULL, 230017, NULL, NULL, NULL),
  -- 27: East Province (Area One)
  (23027, 23, 27, 753, NULL, 'Grassland north of Artazon, on the way to Levincia. Team Star''s Fire crew has its base here.', NULL, NULL),
  -- 28: Levincia
  (23028, 23, 28, 763, NULL, 'A city of lights by the sea. Iono''s Gym uses Electric types. Nemona meets you inside the Gym and battles you before the test, in which you find Director Clavell in Iono''s stream.', NULL, NULL),
  -- 29: Electric Badge (milestone)
  (23029, 23, 29, NULL, 230005, NULL, NULL, NULL),
  -- 30: East Province (Area Two)
  (23030, 23, 30, 755, NULL, 'The grassland around Levincia, on the east coast. It links East Province (Area One) and (Area Three).', NULL, NULL),
  -- 31: East Province (Area One)
  (23031, 23, 31, 753, NULL, 'Back toward the Fire crew''s base. Clive stops you on the way in, worried about the students in Team Star.', NULL, NULL),
  -- 32: Fire Crew (milestone)
  (23032, 23, 32, NULL, 230018, NULL, NULL, NULL),
  -- 33: East Province (Area Three)
  (23033, 23, 33, 754, NULL, 'Mountains north of Levincia. Arven phones to say the Lurking Steel Titan hides near here. It waits past a tunnel through the mountain and burrows away when you come close.', NULL, NULL),
  -- 34: Lurking Steel Titan (milestone)
  (23034, 23, 34, NULL, 230026, NULL, NULL, NULL),
  -- 35: Cascarrafa
  (23035, 23, 35, 743, NULL, 'Fly back to West Province (Area One) and ride north. A city of waterfalls on the edge of the desert, with the Gym at the top. Kofu has left his wallet behind, and the Gym staff ask you to take it to him in Porto Marinada.', NULL, NULL),
  -- 36: Asado Desert
  (23036, 23, 36, 740, NULL, 'The desert between Cascarrafa and Porto Marinada.', NULL, NULL),
  -- 37: Porto Marinada
  (23037, 23, 37, 972, NULL, 'A market town on the west coast. Beat Kofu''s Gym Trainer, hand over the wallet and bid at the auction for the Gym test.', NULL, NULL),
  -- 38: West Province (Area Two)
  (23038, 23, 38, 793, NULL, 'The grassland around Porto Marinada, on the west coast, south of Casseroya Lake.', NULL, NULL),
  -- 39: Colonnade Hollow
  (23039, 23, 39, 748, NULL, 'One of the Ten Sights of Paldea, north of the Asado Desert and east of Porto Marinada.', NULL, NULL),
  -- 40: Cascarrafa
  (23040, 23, 40, 743, NULL, 'Back at the Gym, Hassel and Rika of the Elite Four look in on you before you face Kofu, who uses Water types.', NULL, NULL),
  -- 41: Water Badge (milestone)
  (23041, 23, 41, NULL, 230006, NULL, NULL, NULL),
  -- 42: Zapapico
  (23042, 23, 42, 971, NULL, 'A small mining town north of Levincia, at the foot of Dalizapa Passage.', NULL, NULL),
  -- 43: Tagtree Thicket
  (23043, 23, 43, 787, NULL, 'A dark wood east of Zapapico, with a Pokémon Center at its edge. Purple flags mark the way in to the Poison crew''s base.', NULL, NULL),
  -- 44: Poison Crew (milestone)
  (23044, 23, 44, NULL, 230019, NULL, NULL, NULL),
  -- 45: Dalizapa Passage
  (23045, 23, 45, 751, NULL, 'The mountain road west from Zapapico to Medali.', NULL, NULL),
  -- 46: Medali
  (23046, 23, 46, 957, NULL, 'A town of restaurants. Larry''s Gym uses Normal types, and its test is to work out a secret order at the Treasure Eatery. Nemona battles you after you beat Larry, and Top Champion Geeta comes to watch.', NULL, NULL),
  -- 47: Normal Badge (milestone)
  (23047, 23, 47, NULL, 230007, NULL, NULL, NULL),
  -- 48: West Province (Area Three)
  (23048, 23, 48, 792, NULL, 'Dry hills east of Medali, on the way up to Glaseado Mountain.', NULL, NULL),
  -- 49: Glaseado Mountain
  (23049, 23, 49, 757, NULL, 'Paldea''s snowy peak, up from Dalizapa Passage. Montenevera is on its north slope, and the Glaseado Gym is near the top.', NULL, NULL),
  -- 50: Montenevera
  (23050, 23, 50, 959, NULL, 'A snowed-in town with a stage. Ryme''s Gym uses Ghost types, and its test is a set of Double Battles in front of the crowd.', NULL, NULL),
  -- 51: Ghost Badge (milestone)
  (23051, 23, 51, NULL, 230008, NULL, NULL, NULL),
  -- 52: Asado Desert
  (23052, 23, 52, 740, NULL, 'Back in the desert west of Cascarrafa. The Quaking Earth Titan rolls around its middle.', NULL, NULL),
  -- 53: Quaking Earth Titan (milestone)
  (23053, 23, 53, NULL, 230027, NULL, NULL, NULL),
  -- 54: Chien-Pao (milestone)
  (23054, 23, 54, NULL, 230034, NULL, NULL, NULL),
  -- 55: South Province (Area Six)
  (23055, 23, 55, 784, NULL, 'High ground south of Cortondo, on the way to Alfornada.', NULL, NULL),
  -- 56: Alfornada
  (23056, 23, 56, 961, NULL, 'A hill town in the far southwest. Tulip''s Gym uses Psychic types, and its test is Emotional Spectrum Practice. Nemona battles you at your seventh Gym, whichever it is.', NULL, NULL),
  -- 57: Psychic Badge (milestone)
  (23057, 23, 57, NULL, 230009, NULL, NULL, NULL),
  -- 58: Alfornada Cavern
  (23058, 23, 58, 737, NULL, 'A side trip into the cave between South Province (Area Six) and Alfornada, a way into town on foot.', NULL, NULL),
  -- 59: Wo-Chien (milestone)
  (23059, 23, 59, NULL, 230033, NULL, NULL, NULL),
  -- 60: Glaseado Mountain
  (23060, 23, 60, 757, NULL, 'Back up the mountain from Montenevera. Grusha''s Gym, near the top, uses Ice types, and its test is a race down the slope.', NULL, NULL),
  -- 61: Ice Badge (milestone)
  (23061, 23, 61, NULL, 230010, NULL, NULL, NULL),
  -- 62: North Province (Area Three)
  (23062, 23, 62, 769, NULL, 'Hills north of Montenevera. Team Star''s Fairy crew has its base here.', NULL, NULL),
  -- 63: Fairy Crew (milestone)
  (23063, 23, 63, NULL, 230020, NULL, NULL, NULL),
  -- 64: Casseroya Lake
  (23064, 23, 64, 744, NULL, 'Paldea''s great lake, north of Medali. The False Dragon Titan hides in the water by one of its islands.', NULL, NULL),
  -- 65: False Dragon Titan (milestone)
  (23065, 23, 65, NULL, 230028, NULL, NULL, NULL),
  -- 66: Socarrat Trail
  (23066, 23, 66, 779, NULL, 'A high trail above the lake''s north shore. The Groundblight Shrine stands on it.', NULL, NULL),
  -- 67: Ting-Lu (milestone)
  (23067, 23, 67, NULL, 230035, NULL, NULL, NULL),
  -- 68: North Province (Area One)
  (23068, 23, 68, 768, NULL, 'The slopes north of Glaseado Mountain, on the way to the far north.', NULL, NULL),
  -- 69: North Province (Area Two)
  (23069, 23, 69, 770, NULL, 'Paldea''s far north. Team Star''s Fighting crew has its base here, and the Firescourge Shrine is here too.', NULL, NULL),
  -- 70: Fighting Crew (milestone)
  (23070, 23, 70, NULL, 230021, NULL, NULL, NULL),
  -- 71: Chi-Yu (milestone)
  (23071, 23, 71, NULL, 230036, NULL, NULL, NULL),
  -- 72: Pokémon League
  (23072, 23, 72, 775, NULL, 'On the hill northwest of Mesagoza. With eight badges, you can take the Champion Assessment: an interview, then the Elite Four and the Top Champion in a row.', NULL, NULL),
  -- 73: Pokémon League (milestone)
  (23073, 23, 73, NULL, 230015, NULL, NULL, NULL),
  -- 74: Mesagoza
  (23074, 23, 74, 951, NULL, 'Nemona is waiting in the city for a battle between two Champions.', NULL, NULL),
  -- 75: Poco Path Lighthouse
  (23075, 23, 75, 969, NULL, 'Arven is waiting at the lighthouse where you first met him, with his Mabosstiff well again.', NULL, NULL),
  -- 76: Arven (milestone)
  (23076, 23, 76, NULL, 230029, NULL, NULL, NULL),
  -- 77: Mesagoza
  (23077, 23, 77, 951, NULL, 'Back in Mesagoza, go to the academy''s schoolyard at night to meet Cassiopeia.', NULL, NULL),
  -- 78: Penny (milestone)
  (23078, 23, 78, NULL, 230023, NULL, NULL, NULL),
  -- 79: Area Zero
  (23079, 23, 79, 739, NULL, 'The Great Crater of Paldea. Nemona, Arven and Penny go down with you from the Zero Gate, through four research stations.', NULL, NULL),
  -- 80: Area Zero (milestone)
  (23080, 23, 80, NULL, 230030, NULL, NULL, NULL),
  -- 81: Zero Lab
  (23081, 23, 81, 795, NULL, 'The professor''s lab at the bottom of the crater.', NULL, NULL),
  -- 82: AI Professor (milestone)
  (23082, 23, 82, NULL, 230031, NULL, NULL, NULL),
  -- 83: Mesagoza
  (23083, 23, 83, 951, NULL, 'After the credits you are back at the academy. Geeta asks you to check on the eight Gym Leaders. Beat them all again and she opens the Academy Ace Tournament.', NULL, NULL),
  -- 84: Academy Ace Tournament (milestone)
  (23084, 23, 84, NULL, 230032, NULL, NULL, NULL),
  -- 85: Koraidon or Miraidon (milestone)
  (23085, 23, 85, NULL, 230037, NULL, NULL, NULL),
  -- 86: East Paldean Sea
  (23086, 23, 86, 752, NULL, 'Once your ride can swim, the sea off Paldea''s east coast.', NULL, NULL),
  -- 87: South Paldean Sea
  (23087, 23, 87, 780, NULL, 'The sea off the south coast.', NULL, NULL),
  -- 88: West Paldean Sea
  (23088, 23, 88, 790, NULL, 'The sea off the west coast, north from the South Paldean Sea.', NULL, NULL),
  -- 89: North Paldean Sea
  (23089, 23, 89, 767, NULL, 'The sea off the far north, past the West Paldean Sea.', NULL, NULL);

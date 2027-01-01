-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Crown Tundra story and location pages.
-- Scope: Pokémon Sword / Shield: The Crown Tundra Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- The Crown Tundra's Story roadmap, step by step, in Red / Blue's pattern: a
-- place the story passes (location_id) or a milestone (milestone_id). The
-- Legendary Clues can be done in any order, so they follow Peony's numbering.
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
  -- 1: Slippery Slope
  (20001, 20, 1, 637, NULL, 'The Crown Tundra''s station is at the foot of this slope. Peony and his daughter Peonia are arguing outside, and he battles you.', NULL, NULL),
  -- 2: Peony (milestone)
  (20002, 20, 2, NULL, 200002, NULL, NULL, NULL),
  -- 3: Max Lair
  (20003, 20, 3, 613, NULL, 'Peonia has slipped away into the Max Lair. Go in for a Dynamax Adventure, and she asks you to take her place on her father''s trip. Much later, catch five Ultra Beasts here and the attendant gives you a Poipole.', NULL, NULL),
  -- 4: Freezington
  (20004, 20, 4, 590, NULL, 'A village in the snow. Peony makes the Freeze Inn his base, names you chief of the expedition and hands you three Legendary Clues.', NULL, NULL),
  -- 5: Arrive at the Crown Tundra (milestone)
  (20005, 20, 5, NULL, 200001, NULL, NULL, NULL),
  -- 6: Freezington
  (20006, 20, 6, 590, NULL, 'Put Peony''s wooden crown back on the statue. Calyrex then speaks to you through Peony and asks for its lost steed. Buy Carrot Seeds in the village to lure it.', NULL, NULL),
  -- 7: Frostpoint Field
  (20007, 20, 7, 592, NULL, 'The snowfield outside the village, on the way to the two carrot fields.', NULL, NULL),
  -- 8: Giant's Bed
  (20008, 20, 8, 595, NULL, 'A wide plain below the village. The Old Cemetery is on it, and Snowslide Slope climbs away from it.', NULL, NULL),
  -- 9: Snowslide Slope
  (20009, 20, 9, 639, NULL, 'The field here grows an Iceroot Carrot from the Carrot Seeds. The Iceberg Ruins stand sealed further up.', NULL, NULL),
  -- 10: Old Cemetery
  (20010, 20, 10, 620, NULL, 'The field here grows a Shaderoot Carrot from the Carrot Seeds.', NULL, NULL),
  -- 11: Choose Steed (milestone)
  (20011, 20, 11, NULL, 200003, NULL, NULL, NULL),
  -- 12: Freezington
  (20012, 20, 12, 590, NULL, 'The steed smells its carrot and charges into the village. Drive it back. After that, an old woman in the village gives you a Cosmog.', NULL, NULL),
  -- 13: Glastrier (battle)
  (20013, 20, 13, 590, NULL, NULL, NULL, 20002),
  -- 14: Spectrier (battle)
  (20014, 20, 14, 590, NULL, NULL, NULL, 20003),
  -- 15: Tunnel to the Top
  (20015, 20, 15, 650, NULL, 'At the top of Snowslide Slope, a cave up the mountain toward the Crown Shrine.', NULL, NULL),
  -- 16: Path to the Peak
  (20016, 20, 16, 621, NULL, 'A snowy climb to the shrine at the top.', NULL, NULL),
  -- 17: Calyrex (milestone)
  (20017, 20, 17, NULL, 200004, NULL, NULL, NULL),
  -- 18: Rock Peak Ruins
  (20018, 20, 18, 625, NULL, 'The second clue. Sealed ruins south of the Old Cemetery, by the river. Peony phones the first time you reach one of the three.', NULL, NULL),
  -- 19: Iceberg Ruins
  (20019, 20, 19, 606, NULL, 'Sealed ruins at the top of Snowslide Slope.', NULL, NULL),
  -- 20: Giant's Bed
  (20020, 20, 20, 595, NULL, 'The Iron Ruins stand sealed on the plain.', NULL, NULL),
  -- 21: Regirock (milestone)
  (20021, 20, 21, NULL, 200011, NULL, NULL, NULL),
  -- 22: Regice (milestone)
  (20022, 20, 22, NULL, 200012, NULL, NULL, NULL),
  -- 23: Registeel (milestone)
  (20023, 20, 23, NULL, 200013, NULL, NULL, NULL),
  -- 24: Three-Point Pass
  (20024, 20, 24, 647, NULL, 'A pass at the edge of the tundra. The Split-Decision Ruins stand in it and open once you have the three giants.', NULL, NULL),
  -- 25: Choose Regieleki or Regidrago (milestone)
  (20025, 20, 25, NULL, 200005, NULL, NULL, NULL),
  -- 26: Ballimere Lake
  (20026, 20, 26, 574, NULL, 'The third clue. A lake at the south end of the tundra, around a hill with a great red tree.', NULL, NULL),
  -- 27: Roaming Galarian Articuno (milestone)
  (20027, 20, 27, NULL, 200014, NULL, NULL, NULL),
  -- 28: Roaming Galarian Zapdos (milestone)
  (20028, 20, 28, NULL, 200015, NULL, NULL, NULL),
  -- 29: Roaming Galarian Moltres (milestone)
  (20029, 20, 29, NULL, 200016, NULL, NULL, NULL),
  -- 30: Freezington
  (20030, 20, 30, 590, NULL, 'Back in the village, tell Peony about each clue you finish. With all three done, he calls the expedition a success.', NULL, NULL),
  -- 31: Finish Crown Tundra Expeditions (milestone)
  (20031, 20, 31, NULL, 200008, NULL, NULL, NULL),
  -- 32: Frostpoint Field
  (20032, 20, 32, 592, NULL, 'Footprints lead away from a tree by the village. Sonia is studying them and asks you to find more across the tundra.', NULL, NULL),
  -- 33: Giant's Foot
  (20033, 20, 33, 597, NULL, 'A side trip east of Giant''s Bed.', NULL, NULL),
  -- 34: Roaring-Sea Caves
  (20034, 20, 34, 624, NULL, 'Caves north of Giant''s Foot that open onto the Frigid Sea.', NULL, NULL),
  -- 35: Frigid Sea
  (20035, 20, 35, 591, NULL, 'Past Three-Point Pass, the cold sea off the tundra''s coast, with one big island.', NULL, NULL),
  -- 36: Lakeside Cave
  (20036, 20, 36, 610, NULL, 'A cave on the shore of Ballimere Lake.', NULL, NULL),
  -- 37: Cobalion (milestone)
  (20037, 20, 37, NULL, 200017, NULL, NULL, NULL),
  -- 38: Terrakion (milestone)
  (20038, 20, 38, NULL, 200018, NULL, NULL, NULL),
  -- 39: Virizion (milestone)
  (20039, 20, 39, NULL, 200019, NULL, NULL, NULL),
  -- 40: Ballimere Lake
  (20040, 20, 40, 574, NULL, 'A small island in the lake has an old cooking pot on it.', NULL, NULL),
  -- 41: Keldeo (milestone)
  (20041, 20, 41, NULL, 200010, NULL, NULL, NULL);

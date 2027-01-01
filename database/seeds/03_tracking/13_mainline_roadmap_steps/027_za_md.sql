-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Mega Dimension story page and its Hyperspace and side
-- mission pages.
-- Scope: Pokémon Mega Dimension Story roadmap.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_steps
-- Mega Dimension's Story roadmap, step by step, in Red / Blue's pattern: a
-- place the story passes (location_id) or a milestone (milestone_id).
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
  -- 1: Lumiose City
  (27001, 27, 1, 798, NULL, 'After the Ange crisis, with the city rebuilt, a girl called Ansha asks Team MZ to make a donut for her friend Hoopa.', NULL, NULL),
  -- 2: Coulant Waterway
  (27002, 27, 2, 1001, NULL, 'Ansha leads you to a distortion here and goes in through Hoopa''s ring. Team MZ follows her.', NULL, NULL),
  -- 3: Arrive in Hyperspace Lumiose (milestone)
  (27003, 27, 3, NULL, 270002, NULL, NULL, NULL),
  -- 4: Rust Syndicate Office
  (27004, 27, 4, 981, NULL, 'A black distortion has opened over what is left of Prism Tower. Corbeau, working with Vinnie, gives you survey work in Hyperspace Lumiose. Only three can go in at once, so he calls in Korrina, who battles you before she joins.', NULL, NULL),
  -- 5: Korrina (battle)
  (27005, 27, 5, 981, NULL, NULL, NULL, 27001),
  -- 6: Hyperspace Disaster Arena
  (27006, 27, 6, 1002, NULL, 'A survey finds this arena inside Hyperspace Lumiose, with a Rogue Mega Absol Z in it. Taunie or Urbain and Korrina go in with you.', NULL, NULL),
  -- 7: Rogue Mega Absol Z (milestone)
  (27007, 27, 7, NULL, 270012, NULL, NULL, NULL),
  -- 8: Hotel Z
  (27008, 27, 8, 437, NULL, 'Lebanne storms into the hotel with Gwynn, angry at how the surveys are run. Naveen steps in beside you for a Multi Battle in front of the hotel.', NULL, NULL),
  -- 9: Lebanne (battle)
  (27009, 27, 9, 437, NULL, NULL, NULL, 27003),
  -- 10: Gwynn (battle)
  (27010, 27, 10, 437, NULL, NULL, NULL, 27004),
  -- 11: Hyperspace Hunting Grounds
  (27011, 27, 11, 1003, NULL, 'A survey finds this arena inside Hyperspace Lumiose, with a Rogue Mega Staraptor in it. Taunie or Urbain and Korrina go in with you.', NULL, NULL),
  -- 12: Rogue Mega Staraptor (milestone)
  (27012, 27, 12, NULL, 270013, NULL, NULL, NULL),
  -- 13: Lumiose Museum
  (27013, 27, 13, 441, NULL, 'A break from the surveys. Ansha and Korrina take you sightseeing around the city, to the museum and a café, until Corbeau calls again.', NULL, NULL),
  -- 14: Hotel Z
  (27014, 27, 14, 437, NULL, 'A loud boom comes from Team MZ''s strategy room. Search it for the source of the noise.', NULL, NULL),
  -- 15: Hyperspace Sushi Paradise
  (27015, 27, 15, 1004, NULL, 'A survey finds this arena inside Hyperspace Lumiose, with a Rogue Mega Tatsugiri in it. Taunie or Urbain and Korrina go in with you.', NULL, NULL),
  -- 16: Rogue Mega Tatsugiri (milestone)
  (27016, 27, 16, NULL, 270014, NULL, NULL, NULL),
  -- 17: Hotel Z
  (27017, 27, 17, 437, NULL, 'Naveen misses breakfast. Only his Scrafty turns up, and it leads you to his room to check on him.', NULL, NULL),
  -- 18: Hotel Richissime
  (27018, 27, 18, 982, NULL, 'The survey points to this grand hotel. Jacinthe and Griselle are waiting, and Lida fights beside you in a Multi Battle.', NULL, NULL),
  -- 19: Jacinthe (battle)
  (27019, 27, 19, 982, NULL, NULL, NULL, 27007),
  -- 20: Griselle (battle)
  (27020, 27, 20, 982, NULL, NULL, NULL, 27008),
  -- 21: Hyperspace Second-Sight Arena
  (27021, 27, 21, 1005, NULL, 'A survey finds this arena inside Hyperspace Lumiose, with a Rogue Mega Meowstic in it. Taunie or Urbain and Korrina go in with you.', NULL, NULL),
  -- 22: Rogue Mega Meowstic (milestone)
  (27022, 27, 22, NULL, 270015, NULL, NULL, NULL),
  -- 23: Hyperspace Infernal Arena
  (27023, 27, 23, 1006, NULL, 'The fifth arena the surveys find.', NULL, NULL),
  -- 24: Heatran (battle)
  (27024, 27, 24, 1006, NULL, NULL, NULL, 27010),
  -- 25: Hotel Z
  (27025, 27, 25, 437, NULL, 'At midnight, Lida''s shouting wakes the whole hotel. Go and see what is going on.', NULL, NULL),
  -- 26: Lumiose City
  (27026, 27, 26, 798, NULL, 'One Pokémon is holding Hyperspace Lumiose together. Ansha bakes the Bad Dreams Cruller, and the Trainers of the Z-A Royale lend their Key Stones to send you to it.', NULL, NULL),
  -- 27: Rogue Mega Darkrai (milestone)
  (27027, 27, 27, NULL, 270003, NULL, NULL, NULL),
  -- 28: Hyperspace Lumiose
  (27028, 27, 28, 806, NULL, 'Hyperspace Lumiose has stopped growing. Ansha still wants a Rayquaza as a gift for her mother, Diantha.', NULL, NULL),
  -- 29: Rogue Primal Groudon (milestone)
  (27029, 27, 29, NULL, 270004, NULL, NULL, NULL),
  -- 30: Rogue Primal Kyogre (milestone)
  (27030, 27, 30, NULL, 270005, NULL, NULL, NULL),
  -- 31: Pokémon Research Lab
  (27031, 27, 31, 445, NULL, 'Mable studies the Red and Blue Orbs and works out what Ansha has to do for Rayquaza''s realm to appear.', NULL, NULL),
  -- 32: Rogue Mega Rayquaza (milestone)
  (27032, 27, 32, NULL, 270006, NULL, NULL, NULL),
  -- 33: Wild Zone 13
  (27033, 27, 33, 488, NULL, 'A distortion opens at the wall of this Wild Zone once you own all four Drives.', NULL, NULL),
  -- 34: Genesect (milestone)
  (27034, 27, 34, NULL, 270007, NULL, NULL, NULL),
  -- 35: Rouge Sector 1
  (27035, 27, 35, 804, NULL, 'At dusk, the shadow of Prism Tower reaches the battle court here. A bank in this sector has a small visitor it cannot get rid of. Thelo gives you a Gimmighoul at the start of his side mission here.', NULL, NULL),
  -- 36: Marshadow (milestone)
  (27036, 27, 36, NULL, 270008, NULL, NULL, NULL),
  -- 37: Meltan (milestone)
  (27037, 27, 37, NULL, 270009, NULL, NULL, NULL),
  -- 38: Pokémon Research Lab
  (27038, 27, 38, 445, NULL, 'Mable has a hacked Poké Ball in the basement that she cannot open alone.', NULL, NULL),
  -- 39: Volcanion (milestone)
  (27039, 27, 39, NULL, 270010, NULL, NULL, NULL),
  -- 40: Hoopa (milestone)
  (27040, 27, 40, NULL, 270011, NULL, NULL, NULL),
  -- 41: Rust Syndicate Office
  (27041, 27, 41, 981, NULL, 'The Rust Syndicate runs Special Scans of Hyperspace Lumiose for 25,000 Hyperspace Survey Points each.', NULL, NULL),
  -- 42: Special Scans (milestone)
  (27042, 27, 42, NULL, 270016, NULL, NULL, NULL),
  -- 43: Quasartico Inc. (building)
  (27043, 27, 43, 448, NULL, 'Jett has something that will not wake without a great many Mega Shards.', NULL, NULL),
  -- 44: Magearna (milestone)
  (27044, 27, 44, NULL, 270023, NULL, NULL, NULL),
  -- 45: Rogue Mega Zeraora (milestone)
  (27045, 27, 45, NULL, 270024, NULL, NULL, NULL),
  -- 46: Hyperspace Wild Zones (milestone)
  (27046, 27, 46, NULL, 270025, NULL, NULL, NULL),
  -- 47: Bleu Sector 6
  (27047, 27, 47, 805, NULL, 'A side trip to a sector of the Bleu District, north of Bleu Sector 8. The Passage de la Félicité arcade runs through it, with boutiques such as Kickspin and DEFOG Eyewear.', NULL, NULL);

-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Mega Dimension story page and its Hyperspace and side
-- mission pages.
-- Scope: Pokémon Mega Dimension story and decision milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Mega Dimension's story milestones, each at the place it happens
-- (location_id), in Red / Blue's pattern.
-- ============================================================================

INSERT INTO tracking.mainline_milestones (
  id,
  version_group_id,
  game_id,
  category_id,
  milestone_type_id,
  snapshot_policy_id,
  parent_milestone_id,
  slug,
  name,
  description,
  history_title,
  sort_order,
  is_required_for_completion,
  location_id
) VALUES
  -- Arrive in Hyperspace Lumiose (Hyperspace Lumiose)
  (270002, 27, NULL, 2701, 1, 1, NULL, 'arrive-in-hyperspace-lumiose', 'Arrive in Hyperspace Lumiose', 'After the Ange crisis, a girl called Ansha asks Team MZ for a donut for her friend Hoopa, then goes into a distortion at Coulant Waterway. Follow her into Hyperspace Lumiose and bring her back.', 'Went into Hyperspace Lumiose', 1, true, 806),
  -- Rogue Mega Absol Z (Hyperspace Disaster Arena)
  (270012, 27, NULL, 2701, 6, 3, NULL, 'rogue-mega-absol-z', 'Rogue Mega Absol Z', 'Battle and catch the Rogue Mega Absol Z in the Hyperspace Disaster Arena with Taunie or Urbain and Korrina beside you. It leaves you its Absolite Z.', NULL, 2, true, 1002),
  -- Rogue Mega Staraptor (Hyperspace Hunting Grounds)
  (270013, 27, NULL, 2701, 6, 3, NULL, 'rogue-mega-staraptor', 'Rogue Mega Staraptor', 'Battle and catch the Rogue Mega Staraptor in the Hyperspace Hunting Grounds with Taunie or Urbain and Korrina beside you. It leaves you its Staraptite.', NULL, 3, true, 1003),
  -- Rogue Mega Tatsugiri (Hyperspace Sushi Paradise)
  (270014, 27, NULL, 2701, 6, 3, NULL, 'rogue-mega-tatsugiri', 'Rogue Mega Tatsugiri', 'Battle and catch the Rogue Mega Tatsugiri in the Hyperspace Sushi Paradise with Taunie or Urbain and Korrina beside you. It leaves you its Tatsugirinite.', NULL, 4, true, 1004),
  -- Rogue Mega Meowstic (Hyperspace Second-Sight Arena)
  (270015, 27, NULL, 2701, 6, 3, NULL, 'rogue-mega-meowstic', 'Rogue Mega Meowstic', 'Battle and catch the Rogue Mega Meowstic in the Hyperspace Second-Sight Arena with Taunie or Urbain and Korrina beside you. It leaves you its Meowsticite.', NULL, 5, true, 1005),
  -- Rogue Mega Darkrai (Hyperspace Newmoon Nightmare)
  (270003, 27, NULL, 2701, 6, 3, NULL, 'rogue-mega-darkrai', 'Rogue Mega Darkrai', 'Clear the fifth arena, then feed Hoopa the Bad Dreams Cruller with the Key Stones of the city''s Trainers behind it. It opens the way to Hyperspace Newmoon Nightmare, where Darkrai holds Hyperspace Lumiose together. Battle and catch it.', NULL, 6, true, 1007),
  -- Rogue Primal Groudon (Hyperspace Lumiose)
  (270004, 27, NULL, 2701, 6, 3, NULL, 'rogue-primal-groudon', 'Rogue Primal Groudon', 'Ansha wants a Rayquaza for her mother, and the way to it runs through two more Pokémon. Battle and catch the Rogue Primal Groudon for its Red Orb.', NULL, 7, true, 806),
  -- Rogue Primal Kyogre (Hyperspace Lumiose)
  (270005, 27, NULL, 2701, 6, 3, NULL, 'rogue-primal-kyogre', 'Rogue Primal Kyogre', 'Battle and catch the Rogue Primal Kyogre for its Blue Orb.', NULL, 8, true, 806),
  -- Rogue Mega Rayquaza (Hyperspace Sky Pillar)
  (270006, 27, NULL, 2701, 6, 3, NULL, 'rogue-mega-rayquaza', 'Rogue Mega Rayquaza', 'With the two orbs studied, bake the Delta Old-Fashioned Donut to open Hyperspace Sky Pillar. Battle and catch the Rogue Mega Rayquaza there, and look after it for Ansha.', NULL, 9, true, 1008),
  -- Genesect (Wild Zone 13)
  (270007, 27, NULL, 2702, 15, 2, NULL, 'genesect', 'Genesect', 'In the side mission Collecting Four Drives, buy all four Drives for Mega Shards, then enter the distortion at the Wild Zone 13 wall to find Genesect.', NULL, 1, false, 488),
  -- Marshadow (Rouge Sector 1)
  (270008, 27, NULL, 2702, 15, 2, NULL, 'marshadow', 'Marshadow', 'In the side mission The Stealthy Shadow, call out Marshadow at dusk, when Prism Tower''s shadow touches the Rouge Sector 1 battle court.', NULL, 2, false, 804),
  -- Meltan (Rouge Sector 1)
  (270009, 27, NULL, 2702, 15, 2, NULL, 'meltan', 'Meltan', 'In the side mission Dreams of Meltan, catch the Meltan bothering a bank in Rouge Sector 1, then follow the distortion it leaves into Hyperspace Lumiose.', NULL, 3, false, 804),
  -- Volcanion (Pokémon Research Lab)
  (270010, 27, NULL, 2702, 15, 2, NULL, 'volcanion', 'Volcanion', 'In the side mission Volcanion Unleashed, help Mable open a hacked Poké Ball at the Pokémon Research Lab and catch Volcanion.', NULL, 4, false, 445),
  -- Hoopa (Hyperspace Lumiose)
  (270011, 27, NULL, 2702, 15, 2, NULL, 'hoopa', 'Hoopa', 'In the side mission The Djinn Unbound, take the Prison Bottle into a hyperspace distortion and battle Hoopa Unbound.', NULL, 5, false, 806),
  -- Special Scans (Rust Syndicate Office)
  (270016, 27, NULL, 2702, 15, 2, NULL, 'special-scans', 'Special Scans', 'Spend 25,000 Hyperspace Survey Points on a Special Scan at the Rust Syndicate Office. When it opens an unknown zone in Hyperspace Lumiose, one of seven Legendary Pokémon waits inside. Catch or defeat each one.', 'Ran the Special Scans', 6, false, 981),
  -- Magearna (Quasartico Inc. (building))
  (270023, 27, NULL, 2702, 15, 2, NULL, 'magearna', 'Magearna', 'In the side mission Restarting Magearna, gather the 999 Mega Shards Jett needs at Quasartico Inc. to wake Magearna, which joins you with its Magearnite.', 'Woke Magearna', 7, false, 448),
  -- Rogue Mega Zeraora (Gare de Lumiose)
  (270024, 27, NULL, 2702, 6, 2, NULL, 'rogue-mega-zeraora', 'Rogue Mega Zeraora', 'In the side mission Raging Lightning, make the Plasma-Glazed Donut with Ansha, then enter the distortion in front of the Gare de Lumiose with Emma and calm the Rogue Mega Zeraora.', NULL, 8, false, 976),
  -- Hyperspace Wild Zones (Hyperspace Lumiose)
  (270025, 27, NULL, 2702, 1, 1, NULL, 'hyperspace-wild-zones', 'Hyperspace Wild Zones', 'Hyperspace Lumiose has a Wild Zone for each of the 18 types, and each one holds Pokémon of its type. Find and explore them all.', 'Found the Hyperspace Wild Zones', 9, false, 806);

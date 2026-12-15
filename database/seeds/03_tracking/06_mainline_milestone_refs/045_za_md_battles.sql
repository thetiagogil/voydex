-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Mega Dimension, Hyperspace Lumiose, Darkrai, Groudon, Kyogre, and Rayquaza pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and data-mined game data.
-- Rogue Megas of Hyperspace Missions 1, 3, 6 and 8 and their partners: Bulbapedia Rogue Mega
-- Evolution page, places cross-checked with Serebii's Mega Stone locations.
-- Special Scan legendaries, Zeraora and Magearna (#115 audit): Bulbapedia's event list, cross-checked with Serebii.
-- Scope: Pokémon Mega Dimension Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Links Mega Dimension's battle milestones to their opponents. A battle that
-- is a milestone names it, in the order it is fought there. A battle fought
-- on the way sits on its own step of the route (13_mainline_roadmap_steps),
-- right after the place it is fought at, and leads to the next required
-- milestone.
-- ============================================================================

INSERT INTO tracking.mainline_battles (
  id,
  version_group_id,
  opponent_id,
  milestone_id,
  sort_order,
  player_side,
  team_size_limit,
  notes
) VALUES
  -- Rust Syndicate Office, on the way: Korrina
  (27001, 27, 27016, NULL, NULL, 'own-team', NULL, 'She tests your Mega Evolution before she joins you. The battle starts again if you do not Mega Evolve. Her Lucario Mega Evolves.'),
  -- Rogue Mega Absol Z: Rogue Mega Absol Z
  (27002, 27, 27011, 270012, 1, 'own-team', NULL, 'Taunie or Urbain and Korrina fight beside you'),
  -- Hotel Z, on the way: Lebanne
  (27003, 27, 27025, NULL, NULL, 'own-team', NULL, 'In front of the hotel, a Multi Battle with Gwynn (Hyperspace Mission 2). Naveen fights beside you. Their Pokémon are four levels higher once you have won 20 reward matches.'),
  -- Hotel Z, on the way: Gwynn
  (27004, 27, 27026, NULL, NULL, 'own-team', NULL, 'In front of the hotel, a Multi Battle with Lebanne (Hyperspace Mission 2). Naveen fights beside you. Their Pokémon are four levels higher once you have won 20 reward matches.'),
  -- Rogue Mega Staraptor: Rogue Mega Staraptor
  (27005, 27, 27012, 270013, 1, 'own-team', NULL, 'Taunie or Urbain and Korrina fight beside you'),
  -- Rogue Mega Tatsugiri: Rogue Mega Tatsugiri
  (27006, 27, 27013, 270014, 1, 'own-team', NULL, 'Taunie or Urbain and Korrina fight beside you'),
  -- Hotel Richissime, on the way: Jacinthe
  (27007, 27, 27027, NULL, NULL, 'own-team', NULL, 'A Multi Battle with Griselle (Hyperspace Mission 8). Lida fights beside you. Their Pokémon are four levels higher once you have won 20 reward matches.'),
  -- Hotel Richissime, on the way: Griselle
  (27008, 27, 27028, NULL, NULL, 'own-team', NULL, 'A Multi Battle with Jacinthe (Hyperspace Mission 8). Lida fights beside you. Their Pokémon are four levels higher once you have won 20 reward matches.'),
  -- Rogue Mega Meowstic: Rogue Mega Meowstic
  (27009, 27, 27014, 270015, 1, 'own-team', NULL, 'Taunie or Urbain and Korrina fight beside you'),
  -- Hyperspace Infernal Arena, on the way: Heatran
  (27010, 27, 27005, NULL, NULL, 'own-team', NULL, 'The fifth arena. Catch or defeat it.'),
  -- Rogue Mega Darkrai: Darkrai
  (27011, 27, 27001, 270003, 1, 'own-team', NULL, NULL),
  -- Rogue Primal Groudon: Groudon
  (27012, 27, 27002, 270004, 1, 'own-team', NULL, NULL),
  -- Rogue Primal Kyogre: Kyogre
  (27013, 27, 27003, 270005, 1, 'own-team', NULL, NULL),
  -- Rogue Mega Rayquaza: Rayquaza
  (27014, 27, 27004, 270006, 1, 'own-team', NULL, NULL),
  -- Genesect: Genesect
  (27015, 27, 27006, 270007, 1, 'own-team', NULL, 'In Hyperspace Lumiose, through the distortion at the wall. You can skip this battle.'),
  -- Marshadow: Marshadow
  (27016, 27, 27007, 270008, 1, 'own-team', NULL, 'On the battle court. You can skip this battle.'),
  -- Meltan: Meltan
  (27017, 27, 27008, 270009, 1, 'own-team', NULL, 'By the bank. You can skip this battle.'),
  -- Volcanion: Volcanion
  (27018, 27, 27009, 270010, 1, 'own-team', NULL, 'In the basement room. You can skip this battle.'),
  -- Hoopa: Hoopa
  (27019, 27, 27010, 270011, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Special Scans: Latias
  (27020, 27, 27017, 270016, 1, 'own-team', NULL, 'In an unknown zone a Special Scan opens. You can skip this battle.'),
  -- Special Scans: Latios
  (27021, 27, 27018, 270016, 2, 'own-team', NULL, 'In an unknown zone a Special Scan opens. You can skip this battle.'),
  -- Special Scans: Cobalion
  (27022, 27, 27019, 270016, 3, 'own-team', NULL, 'In an unknown zone a Special Scan opens. You can skip this battle.'),
  -- Special Scans: Terrakion
  (27023, 27, 27020, 270016, 4, 'own-team', NULL, 'In an unknown zone a Special Scan opens. You can skip this battle.'),
  -- Special Scans: Virizion
  (27024, 27, 27021, 270016, 5, 'own-team', NULL, 'In an unknown zone a Special Scan opens. You can skip this battle.'),
  -- Special Scans: Keldeo
  (27025, 27, 27022, 270016, 6, 'own-team', NULL, 'In an unknown zone a Special Scan opens. You can skip this battle.'),
  -- Special Scans: Meloetta
  (27026, 27, 27023, 270016, 7, 'own-team', NULL, 'In an unknown zone a Special Scan opens. You can skip this battle.'),
  -- Rogue Mega Zeraora: Rogue Mega Zeraora
  (27027, 27, 27024, 270024, 1, 'own-team', NULL, 'In Hyperspace Lumiose, through the distortion. You can skip this battle.');

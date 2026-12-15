-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge and Elite Four pages.
-- Cross-check: Pokémon Ruby / Sapphire source pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and the pret disassemblies.
-- Magma and Aqua Admins (Tabitha, Courtney, Matt, Shelly): the pret pokeruby
-- decompilation's trainer parties, cross-checked with Bulbapedia's trainer pages.
-- Their Pokémon have no set moves and get the game's default: the last four
-- level-up moves to their level, in the game's order; where Bulbapedia's reading
-- differs (Tabitha's Poochyena at Mt. Chimney) the game's own learnset wins.
-- Scope: Pokémon Ruby / Sapphire Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Ruby / Sapphire Story battle, in Red / Blue's pattern. The Pokémon
-- League holds its six battles in the order they are fought: Wally in Victory
-- Road, the Elite Four, then Champion Steven. A Gym lists only its own
-- battle, so the Admins of the Weather Institute and of the Lilycove hideout
-- are on those milestones. Team Magma's battles are Ruby's and Team Aqua's
-- are Sapphire's. A battle that is a milestone names it, in the order it is
-- fought there. A battle fought on the way sits on its own step of the route
-- (13_mainline_roadmap_steps), right after the place it is fought at, and
-- leads to the next required milestone.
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
  -- Route 103, on the way: May / Brendan
  (5001, 5, 5014, NULL, NULL, 'own-team', NULL, 'At the north end of the route, before you go back to the lab.'),
  -- Stone Badge: Roxanne
  (5002, 5, 5001, 50003, 1, 'own-team', NULL, NULL),
  -- Knuckle Badge: Brawly
  (5003, 5, 5002, 50004, 1, 'own-team', NULL, NULL),
  -- Route 110, on the way: May / Brendan
  (5004, 5, 5014, NULL, NULL, 'own-team', NULL, 'Near the Trick House. Your rival gives you an Itemfinder afterward.'),
  -- Mauville City, on the way: Wally
  (5005, 5, 5015, NULL, NULL, 'own-team', NULL, 'In front of the Gym.'),
  -- Dynamo Badge: Wattson
  (5006, 5, 5003, 50005, 1, 'own-team', NULL, NULL),
  -- Mt. Chimney: Tabitha
  (5007, 5, 5026, 50018, 1, 'own-team', NULL, 'Mt. Chimney summit, before Maxie (Ruby)'),
  -- Mt. Chimney: Maxie
  (5008, 5, 5016, 50018, 2, 'own-team', NULL, 'Mt. Chimney crater'),
  -- Mt. Chimney: Matt
  (5009, 5, 5028, 50018, 3, 'own-team', NULL, 'Mt. Chimney summit, before Archie (Sapphire)'),
  -- Mt. Chimney: Archie
  (5010, 5, 5017, 50018, 4, 'own-team', NULL, 'Mt. Chimney crater'),
  -- Heat Badge: Flannery
  (5011, 5, 5004, 50007, 1, 'own-team', NULL, NULL),
  -- Balance Badge: Norman
  (5012, 5, 5005, 50008, 1, 'own-team', NULL, NULL),
  -- Weather Institute: Courtney
  (5013, 5, 5027, 50027, 1, 'own-team', NULL, 'Weather Institute 2F (Ruby)'),
  -- Weather Institute: Shelly
  (5014, 5, 5029, 50027, 2, 'own-team', NULL, 'Weather Institute 2F (Sapphire)'),
  -- Route 119, on the way: May / Brendan
  (5015, 5, 5014, NULL, NULL, 'own-team', NULL, 'Past the Weather Institute. Your rival gives you HM02 Fly afterward.'),
  -- Feather Badge: Winona
  (5016, 5, 5006, 50009, 1, 'own-team', NULL, NULL),
  -- Team Magma or Aqua Hideout: May / Brendan
  (5017, 5, 5014, 50029, 1, 'own-team', NULL, 'In front of the Lilycove Department Store. You can skip this battle.'),
  -- Team Magma or Aqua Hideout: Tabitha
  (5018, 5, 5026, 50029, 2, 'own-team', NULL, 'Team Magma Hideout, by the submarine (Ruby)'),
  -- Team Magma or Aqua Hideout: Matt
  (5019, 5, 5028, 50029, 3, 'own-team', NULL, 'Team Aqua Hideout, by the submarine (Sapphire)'),
  -- Mind Badge: Tate & Liza
  (5020, 5, 5007, 50010, 1, 'own-team', NULL, NULL),
  -- Seafloor Cavern: Courtney
  (5021, 5, 5027, 50019, 1, 'own-team', NULL, 'Seafloor Cavern, before Maxie (Ruby)'),
  -- Seafloor Cavern: Maxie
  (5022, 5, 5016, 50019, 2, 'own-team', NULL, 'Seafloor Cavern, deepest chamber'),
  -- Seafloor Cavern: Shelly
  (5023, 5, 5029, 50019, 3, 'own-team', NULL, 'Seafloor Cavern, before Archie (Sapphire)'),
  -- Seafloor Cavern: Archie
  (5024, 5, 5017, 50019, 4, 'own-team', NULL, 'Seafloor Cavern, deepest chamber'),
  -- Cave of Origin: Groudon
  (5025, 5, 5018, 50023, 1, 'own-team', NULL, 'Cave of Origin B4F'),
  -- Cave of Origin: Kyogre
  (5026, 5, 5019, 50023, 2, 'own-team', NULL, 'Cave of Origin B4F'),
  -- Rain Badge: Wallace
  (5027, 5, 5008, 50011, 1, 'own-team', NULL, NULL),
  -- Regirock: Regirock
  (5028, 5, 5020, 50030, 1, 'own-team', NULL, 'Desert Ruins (Route 111). You can skip this battle.'),
  -- Regice: Regice
  (5029, 5, 5021, 50031, 1, 'own-team', NULL, 'Island Cave (Route 105). You can skip this battle.'),
  -- Registeel: Registeel
  (5030, 5, 5022, 50032, 1, 'own-team', NULL, 'Ancient Tomb (Route 120). You can skip this battle.'),
  -- Victory Road, on the way: Wally
  (5031, 5, 5015, NULL, NULL, 'own-team', NULL, NULL),
  -- Pokémon League: Sidney
  (5032, 5, 5009, 50016, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Phoebe
  (5033, 5, 5010, 50016, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Glacia
  (5034, 5, 5011, 50016, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Drake
  (5035, 5, 5012, 50016, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Steven
  (5036, 5, 5013, 50016, 5, 'own-team', NULL, NULL),
  -- Roaming Latios or Latias: Latios
  (5037, 5, 5024, 50022, 1, 'own-team', NULL, 'Roams Hoenn routes. You can skip this battle.'),
  -- Roaming Latios or Latias: Latias
  (5038, 5, 5025, 50022, 2, 'own-team', NULL, 'Roams Hoenn routes. You can skip this battle.'),
  -- Rayquaza: Rayquaza
  (5039, 5, 5023, 50021, 1, 'own-team', NULL, 'Sky Pillar summit. You can skip this battle.');

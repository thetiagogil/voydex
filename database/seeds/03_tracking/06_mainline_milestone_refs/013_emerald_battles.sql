-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, Emerald, and Steven Stone pages.
-- Cross-check: Pokémon Emerald source page.
-- Team size: the game's own script (pret pokeemerald, MossdeepCity_SpaceCenter_2F) has the player choose half the party, three Pokémon, for the Multi Battle beside Steven.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and the pret disassemblies.
-- Magma and Aqua Admins (Tabitha, Shelly, Matt): the pret pokeemerald decompilation's
-- trainer parties, cross-checked with Bulbapedia's trainer pages. Their Pokémon have
-- no set moves and get the game's default: the last four level-up moves to their
-- level, in the game's order. Shelly in the Seafloor Cavern is an ordinary trainer
-- the player can walk past, so her battle there is marked skippable.
-- Scope: Pokémon Emerald Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Emerald Story battle, in Red / Blue's pattern. The Pokémon League
-- holds its six battles in the order they are fought: Wally in Victory Road,
-- the Elite Four, then Champion Wallace. A Gym lists only its own battle, so
-- Shelly is on the Weather Institute and Matt on the Aqua Hideout. A battle
-- that is a milestone names it, in the order it is fought there. A battle
-- fought on the way sits on its own step of the route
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
  (7001, 7, 7015, NULL, NULL, 'own-team', NULL, 'At the north end of the route, before you go back to the lab.'),
  -- Stone Badge: Roxanne
  (7002, 7, 7001, 70003, 1, 'own-team', NULL, NULL),
  -- Rustboro City, on the way: May / Brendan
  (7003, 7, 7015, NULL, NULL, 'own-team', NULL, 'Outside the Poké Mart, after Mr. Stone''s errand. You can skip this battle.'),
  -- Knuckle Badge: Brawly
  (7004, 7, 7002, 70004, 1, 'own-team', NULL, NULL),
  -- Route 110, on the way: May / Brendan
  (7005, 7, 7015, NULL, NULL, 'own-team', NULL, 'Near the Trick House. Your rival gives you an Itemfinder afterward.'),
  -- Mauville City, on the way: Wally
  (7006, 7, 7016, NULL, NULL, 'own-team', NULL, 'In front of the Gym.'),
  -- Dynamo Badge: Wattson
  (7007, 7, 7003, 70005, 1, 'own-team', NULL, NULL),
  -- Mt. Chimney: Tabitha
  (7008, 7, 7028, 70020, 1, 'own-team', NULL, 'Mt. Chimney summit, before Maxie'),
  -- Mt. Chimney: Maxie
  (7009, 7, 7017, 70020, 2, 'own-team', NULL, 'Mt. Chimney crater'),
  -- Heat Badge: Flannery
  (7010, 7, 7004, 70007, 1, 'own-team', NULL, NULL),
  -- Balance Badge: Norman
  (7011, 7, 7005, 70008, 1, 'own-team', NULL, NULL),
  -- Weather Institute: Shelly
  (7012, 7, 7029, 70032, 1, 'own-team', NULL, 'Weather Institute 2F'),
  -- Route 119, on the way: May / Brendan
  (7013, 7, 7015, NULL, NULL, 'own-team', NULL, 'Past the Weather Institute. Your rival gives you HM02 Fly afterward.'),
  -- Feather Badge: Winona
  (7014, 7, 7006, 70009, 1, 'own-team', NULL, NULL),
  -- Team Magma Hideout: Tabitha
  (7015, 7, 7028, 70021, 1, 'own-team', NULL, 'Magma Hideout, before Maxie'),
  -- Team Magma Hideout: Maxie
  (7016, 7, 7017, 70021, 2, 'own-team', NULL, 'Magma Hideout, deepest chamber'),
  -- Lilycove City, on the way: May / Brendan
  (7017, 7, 7015, NULL, NULL, 'own-team', NULL, 'In front of the Lilycove Department Store. You can skip this battle.'),
  -- Team Aqua Hideout: Matt
  (7018, 7, 7030, 70034, 1, 'own-team', NULL, 'Aqua Hideout, by the submarine'),
  -- Mind Badge: Tate & Liza
  (7019, 7, 7007, 70010, 1, 'own-team', NULL, NULL),
  -- Mossdeep Space Center: Maxie & Tabitha
  (7020, 7, 7018, 70027, 1, 'own-team', 3, 'Mossdeep Space Center 2F, a Multi Battle beside Steven'),
  -- Seafloor Cavern: Shelly
  (7021, 7, 7029, 70022, 1, 'own-team', NULL, 'Seafloor Cavern. You can skip this battle.'),
  -- Seafloor Cavern: Archie
  (7022, 7, 7019, 70022, 2, 'own-team', NULL, 'Seafloor Cavern, deepest chamber'),
  -- Rain Badge: Juan
  (7023, 7, 7008, 70011, 1, 'own-team', NULL, NULL),
  -- Rayquaza: Rayquaza
  (7024, 7, 7023, 70024, 1, 'own-team', NULL, 'Sky Pillar summit. You can skip this battle.'),
  -- Regirock: Regirock
  (7025, 7, 7020, 70035, 1, 'own-team', NULL, 'Desert Ruins (Route 111). You can skip this battle.'),
  -- Regice: Regice
  (7026, 7, 7021, 70036, 1, 'own-team', NULL, 'Island Cave (Route 105). You can skip this battle.'),
  -- Registeel: Registeel
  (7027, 7, 7022, 70037, 1, 'own-team', NULL, 'Ancient Tomb (Route 120). You can skip this battle.'),
  -- Victory Road, on the way: Wally
  (7028, 7, 7016, NULL, NULL, 'own-team', NULL, NULL),
  -- Pokémon League: Sidney
  (7029, 7, 7009, 70016, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Phoebe
  (7030, 7, 7010, 70016, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Glacia
  (7031, 7, 7011, 70016, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Drake
  (7032, 7, 7012, 70016, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Wallace
  (7033, 7, 7013, 70016, 5, 'own-team', NULL, NULL),
  -- Roaming Latias or Latios: Latias
  (7034, 7, 7026, 70018, 1, 'own-team', NULL, 'Roams Hoenn routes. You can skip this battle.'),
  -- Roaming Latias or Latios: Latios
  (7035, 7, 7027, 70018, 2, 'own-team', NULL, 'Roams Hoenn routes. You can skip this battle.'),
  -- Steven: Steven
  (7036, 7, 7014, 70019, 1, 'own-team', NULL, NULL),
  -- Groudon: Groudon
  (7037, 7, 7024, 70025, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Kyogre: Kyogre
  (7038, 7, 7025, 70026, 1, 'own-team', NULL, 'You can skip this battle.');

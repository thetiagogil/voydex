-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, and FireRed / LeafGreen pages.
-- Cross-check: Pokémon FireRed / LeafGreen source pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii, Pokémon Database and the pret disassemblies.
-- Navel Rock and Birth Island: event-only on the original cartridges; the 2026 Switch release hands out their tickets after the Hall of Fame.
-- Rocket Warehouse Admins: the pret pokefirered decompilation's trainer parties and
-- set moves, cross-checked with Bulbapedia's Rocket Warehouse page. The game calls
-- both Admin and names neither, so each is told apart by its lead Pokémon.
-- Move order follows the game.
-- Gideon and the ghost Marowak: the pret pokefirered disassembly's trainer party, set moves and learnsets.
-- Scope: Pokémon FireRed / LeafGreen Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every FireRed / LeafGreen Story battle, in Red / Blue's pattern. The
-- Pokémon League holds its six battles in the order they are fought: Blue on
-- Route 22, the Elite Four, then Champion Blue. The Rocket Warehouse's two
-- Admins have no names, so only Gideon is listed there. A battle that is a
-- milestone names it, in the order it is fought there. A battle fought on the
-- way sits on its own step of the route (13_mainline_roadmap_steps), right
-- after the place it is fought at, and leads to the next required milestone.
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
  -- Choose Starter: Blue
  (6001, 6, 6014, 60001, 1, 'own-team', NULL, 'Oak''s Lab, Pallet Town'),
  -- Route 22, on the way: Blue
  (6002, 6, 6014, NULL, NULL, 'own-team', NULL, 'Skipped if you stay off Route 22 until you beat Brock.'),
  -- Boulder Badge: Brock
  (6003, 6, 6001, 60003, 1, 'own-team', NULL, NULL),
  -- Cerulean City, on the way: Blue
  (6004, 6, 6014, NULL, NULL, 'own-team', NULL, 'At the north exit, before Nugget Bridge. Blue gives you the Fame Checker afterward.'),
  -- Cascade Badge: Misty
  (6005, 6, 6002, 60005, 1, 'own-team', NULL, NULL),
  -- S.S. Anne: Blue
  (6006, 6, 6014, 60019, 1, 'own-team', NULL, 'S.S. Anne 2F, Vermilion City'),
  -- Thunder Badge: Lt. Surge
  (6007, 6, 6003, 60006, 1, 'own-team', NULL, NULL),
  -- Rainbow Badge: Erika
  (6008, 6, 6004, 60007, 1, 'own-team', NULL, NULL),
  -- Rocket Hideout: Giovanni
  (6009, 6, 6015, 60020, 1, 'own-team', NULL, 'Rocket Hideout B4F, Celadon City'),
  -- Pokémon Tower: Blue
  (6010, 6, 6014, 60021, 1, 'own-team', NULL, 'Pokémon Tower 2F, Lavender Town'),
  -- Pokémon Tower: Marowak
  (6011, 6, 6027, 60021, 2, 'own-team', NULL, 'Pokémon Tower 6F. You can''t catch it, so beat it to pass.'),
  -- Soul Badge: Koga
  (6012, 6, 6005, 60008, 1, 'own-team', NULL, NULL),
  -- Zapdos: Zapdos
  (6013, 6, 6016, 60023, 1, 'own-team', NULL, 'Power Plant. You can skip this battle.'),
  -- Silph Co.: Blue
  (6014, 6, 6014, 60022, 1, 'own-team', NULL, 'Silph Co. 7F, Saffron City'),
  -- Silph Co.: Giovanni
  (6015, 6, 6015, 60022, 2, 'own-team', NULL, 'Silph Co. 11F, Saffron City'),
  -- Marsh Badge: Sabrina
  (6016, 6, 6006, 60009, 1, 'own-team', NULL, NULL),
  -- Articuno: Articuno
  (6017, 6, 6017, 60024, 1, 'own-team', NULL, 'Seafoam Islands B4F. You can skip this battle.'),
  -- Volcano Badge: Blaine
  (6018, 6, 6007, 60011, 1, 'own-team', NULL, NULL),
  -- Moltres: Moltres
  (6019, 6, 6018, 60025, 1, 'own-team', NULL, 'Mt. Ember summit (One Island). You can skip this battle.'),
  -- Earth Badge: Giovanni
  (6020, 6, 6008, 60012, 1, 'own-team', NULL, NULL),
  -- Route 22, on the way: Blue
  (6021, 6, 6014, NULL, NULL, 'own-team', NULL, NULL),
  -- Pokémon League: Lorelei
  (6022, 6, 6009, 60017, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Bruno
  (6023, 6, 6010, 60017, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Agatha
  (6024, 6, 6011, 60017, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Lance
  (6025, 6, 6012, 60017, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Blue
  (6026, 6, 6013, 60017, 5, 'own-team', NULL, NULL),
  -- Rocket Warehouse: Gideon
  (6027, 6, 6028, 60037, 1, 'own-team', NULL, 'Rocket Warehouse, northeast room, after the two Admins'),
  -- Mewtwo: Mewtwo
  (6028, 6, 6026, 60029, 1, 'own-team', NULL, 'Cerulean Cave B1F. You can skip this battle.'),
  -- Roaming Legendary Beast: Raikou
  (6029, 6, 6023, 60028, 1, 'own-team', NULL, 'Roams Kanto routes. You can skip this battle.'),
  -- Roaming Legendary Beast: Entei
  (6030, 6, 6024, 60028, 2, 'own-team', NULL, 'Roams Kanto routes. You can skip this battle.'),
  -- Roaming Legendary Beast: Suicune
  (6031, 6, 6025, 60028, 3, 'own-team', NULL, 'Roams Kanto routes. You can skip this battle.'),
  -- Ho-Oh: Ho-Oh
  (6032, 6, 6019, 60041, 1, 'own-team', NULL, 'Navel Rock summit. You can skip this battle.'),
  -- Lugia: Lugia
  (6033, 6, 6020, 60042, 1, 'own-team', NULL, 'Navel Rock base. You can skip this battle.'),
  -- Deoxys: Deoxys
  (6034, 6, 6021, 60027, 1, 'own-team', NULL, 'Birth Island. You can skip this battle.'),
  -- Deoxys: Deoxys
  (6035, 6, 6022, 60027, 2, 'own-team', NULL, 'Birth Island. You can skip this battle.');

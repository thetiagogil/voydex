-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia First partner Pokémon, Gift Pokémon and Fighting Dojo
-- pages, Pokémon Legends: Z-A side mission list.
-- Scope: decision options added after user data moved onto the device (#548).
-- ============================================================================
-- File Scope
-- ============================================================================
-- An option's ID comes from insert order, and a Play's saved choice points at
-- it, so options added since then load last and never shift earlier IDs:
-- Emerald's and Omega Ruby / Alpha Sapphire's later starters, Let's Go's
-- Fighting Dojo prize and Legends: Z-A's Kanto starters from Mable.
-- ============================================================================

INSERT INTO tracking.mainline_milestone_decision_options (
  milestone_id,
  slug,
  label,
  description,
  pokemon_species_id,
  pokemon_form_id,
  item_id,
  sort_order
) VALUES
  -- Choose Johto Starter -> Chikorita
  (70038, 'chikorita', 'Chikorita', 'Choose Chikorita from Professor Birch after you complete the Hoenn Pokédex.', 152, 15200, NULL, 1),
  -- Choose Johto Starter -> Cyndaquil
  (70038, 'cyndaquil', 'Cyndaquil', 'Choose Cyndaquil from Professor Birch after you complete the Hoenn Pokédex.', 155, 15500, NULL, 2),
  -- Choose Johto Starter -> Totodile
  (70038, 'totodile', 'Totodile', 'Choose Totodile from Professor Birch after you complete the Hoenn Pokédex.', 158, 15800, NULL, 3),
  -- Choose Johto Starter -> Chikorita
  (140058, 'chikorita', 'Chikorita', 'Choose Chikorita from Professor Birch after the Hall of Fame.', 152, 15200, NULL, 1),
  -- Choose Johto Starter -> Cyndaquil
  (140058, 'cyndaquil', 'Cyndaquil', 'Choose Cyndaquil from Professor Birch after the Hall of Fame.', 155, 15500, NULL, 2),
  -- Choose Johto Starter -> Totodile
  (140058, 'totodile', 'Totodile', 'Choose Totodile from Professor Birch after the Hall of Fame.', 158, 15800, NULL, 3),
  -- Choose Unova Starter -> Snivy
  (140059, 'snivy', 'Snivy', 'Choose Snivy from Professor Birch after the Delta Episode.', 495, 49500, NULL, 1),
  -- Choose Unova Starter -> Tepig
  (140059, 'tepig', 'Tepig', 'Choose Tepig from Professor Birch after the Delta Episode.', 498, 49800, NULL, 2),
  -- Choose Unova Starter -> Oshawott
  (140059, 'oshawott', 'Oshawott', 'Choose Oshawott from Professor Birch after the Delta Episode.', 501, 50100, NULL, 3),
  -- Choose Sinnoh Starter -> Turtwig
  (140060, 'turtwig', 'Turtwig', 'Choose Turtwig from Professor Birch after your second Hall of Fame.', 387, 38700, NULL, 1),
  -- Choose Sinnoh Starter -> Chimchar
  (140060, 'chimchar', 'Chimchar', 'Choose Chimchar from Professor Birch after your second Hall of Fame.', 390, 39000, NULL, 2),
  -- Choose Sinnoh Starter -> Piplup
  (140060, 'piplup', 'Piplup', 'Choose Piplup from Professor Birch after your second Hall of Fame.', 393, 39300, NULL, 3),
  -- Choose Dojo Pokémon -> Hitmonlee
  (170031, 'hitmonlee', 'Hitmonlee', 'Choose Hitmonlee as the Fighting Dojo prize Pokémon.', 106, 10600, NULL, 1),
  -- Choose Dojo Pokémon -> Hitmonchan
  (170031, 'hitmonchan', 'Hitmonchan', 'Choose Hitmonchan as the Fighting Dojo prize Pokémon.', 107, 10700, NULL, 2),
  -- Choose Kanto Starter -> Bulbasaur
  (260037, 'bulbasaur', 'Bulbasaur', 'Choose Bulbasaur from Mable in the side mission A Call from Mable.', 1, 100, NULL, 1),
  -- Choose Kanto Starter -> Charmander
  (260037, 'charmander', 'Charmander', 'Choose Charmander from Mable in the side mission A Call from Mable.', 4, 400, NULL, 2),
  -- Choose Kanto Starter -> Squirtle
  (260037, 'squirtle', 'Squirtle', 'Choose Squirtle from Mable in the side mission A Call from Mable.', 7, 700, NULL, 3);

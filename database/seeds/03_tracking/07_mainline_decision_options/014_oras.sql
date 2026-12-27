-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, Omega Ruby / Alpha Sapphire, Fossil, Delta Episode, and First partner Pokémon pages.
-- Scope: Pokémon Omega Ruby / Alpha Sapphire decision options.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Static decision options for Omega Ruby / Alpha Sapphire curated decision milestones.
-- ============================================================================

INSERT INTO tracking.mainline_milestone_decision_options (
  id,
  milestone_id,
  slug,
  label,
  description,
  pokemon_species_id,
  pokemon_form_id,
  item_id,
  sort_order
) VALUES
  -- Choose Starter -> Treecko
  (14000101, 140001, 'treecko', 'Treecko', 'Choose Treecko as the first partner Pokémon.', 252, 25200, NULL, 1),
  -- Choose Starter -> Torchic
  (14000102, 140001, 'torchic', 'Torchic', 'Choose Torchic as the first partner Pokémon.', 255, 25500, NULL, 2),
  -- Choose Starter -> Mudkip
  (14000103, 140001, 'mudkip', 'Mudkip', 'Choose Mudkip as the first partner Pokémon.', 258, 25800, NULL, 3),
  -- Fossil Choice -> Root Fossil (Lileep)
  (14000601, 140006, 'root-fossil', 'Root Fossil (Lileep)', 'Choose the Root Fossil and restore Lileep.', 345, 34500, 156, 1),
  -- Fossil Choice -> Claw Fossil (Anorith)
  (14000602, 140006, 'claw-fossil', 'Claw Fossil (Anorith)', 'Choose the Claw Fossil and restore Anorith.', 347, 34700, 157, 2),
  -- Choose Johto Starter -> Chikorita
  (14005801, 140058, 'chikorita', 'Chikorita', 'Choose Chikorita from Professor Birch after the Hall of Fame.', 152, 15200, NULL, 1),
  -- Choose Johto Starter -> Cyndaquil
  (14005802, 140058, 'cyndaquil', 'Cyndaquil', 'Choose Cyndaquil from Professor Birch after the Hall of Fame.', 155, 15500, NULL, 2),
  -- Choose Johto Starter -> Totodile
  (14005803, 140058, 'totodile', 'Totodile', 'Choose Totodile from Professor Birch after the Hall of Fame.', 158, 15800, NULL, 3),
  -- Choose Unova Starter -> Snivy
  (14005901, 140059, 'snivy', 'Snivy', 'Choose Snivy from Professor Birch after the Delta Episode.', 495, 49500, NULL, 1),
  -- Choose Unova Starter -> Tepig
  (14005902, 140059, 'tepig', 'Tepig', 'Choose Tepig from Professor Birch after the Delta Episode.', 498, 49800, NULL, 2),
  -- Choose Unova Starter -> Oshawott
  (14005903, 140059, 'oshawott', 'Oshawott', 'Choose Oshawott from Professor Birch after the Delta Episode.', 501, 50100, NULL, 3),
  -- Choose Sinnoh Starter -> Turtwig
  (14006001, 140060, 'turtwig', 'Turtwig', 'Choose Turtwig from Professor Birch after your second Hall of Fame.', 387, 38700, NULL, 1),
  -- Choose Sinnoh Starter -> Chimchar
  (14006002, 140060, 'chimchar', 'Chimchar', 'Choose Chimchar from Professor Birch after your second Hall of Fame.', 390, 39000, NULL, 2),
  -- Choose Sinnoh Starter -> Piplup
  (14006003, 140060, 'piplup', 'Piplup', 'Choose Piplup from Professor Birch after your second Hall of Fame.', 393, 39300, NULL, 3);

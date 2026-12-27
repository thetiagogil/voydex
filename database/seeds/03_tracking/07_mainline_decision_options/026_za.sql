-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Pokémon Legends: Z-A, Z-A Royale, Rogue Mega Evolution, Zygarde, and First partner Pokémon pages.
-- Scope: Pokémon Legends: Z-A decision options.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Static decision options for Pokémon Legends: Z-A curated decision milestones.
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
  -- Choose Starter -> Chikorita
  (26000101, 260001, 'chikorita', 'Chikorita', 'Choose Chikorita as the first partner Pokémon.', 152, 15200, NULL, 1),
  -- Choose Starter -> Tepig
  (26000102, 260001, 'tepig', 'Tepig', 'Choose Tepig as the first partner Pokémon.', 498, 49800, NULL, 2),
  -- Choose Starter -> Totodile
  (26000103, 260001, 'totodile', 'Totodile', 'Choose Totodile as the first partner Pokémon.', 158, 15800, NULL, 3),
  -- Choose Kanto Starter -> Bulbasaur
  (26003701, 260037, 'bulbasaur', 'Bulbasaur', 'Choose Bulbasaur from Mable in the side mission A Call from Mable.', 1, 100, NULL, 1),
  -- Choose Kanto Starter -> Charmander
  (26003702, 260037, 'charmander', 'Charmander', 'Choose Charmander from Mable in the side mission A Call from Mable.', 4, 400, NULL, 2),
  -- Choose Kanto Starter -> Squirtle
  (26003703, 260037, 'squirtle', 'Squirtle', 'Choose Squirtle from Mable in the side mission A Call from Mable.', 7, 700, NULL, 3);

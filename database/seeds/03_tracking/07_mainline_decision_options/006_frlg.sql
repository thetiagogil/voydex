-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia First partner Pokémon, Gift Pokémon, Fossil, and Fighting Dojo pages.
-- Cross-check: legacy Voydex FireRed / LeafGreen decision option seed.
-- Scope: Pokémon FireRed / LeafGreen decision options.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Static decision options for FireRed / LeafGreen starter, fossil, and Fighting
-- Dojo choices.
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
  -- Choose Starter -> Bulbasaur
  (6000101, 60001, 'bulbasaur', 'Bulbasaur', 'Choose Bulbasaur as the first partner Pokémon.', 1, 100, NULL, 1),
  -- Choose Starter -> Charmander
  (6000102, 60001, 'charmander', 'Charmander', 'Choose Charmander as the first partner Pokémon.', 4, 400, NULL, 2),
  -- Choose Starter -> Squirtle
  (6000103, 60001, 'squirtle', 'Squirtle', 'Choose Squirtle as the first partner Pokémon.', 7, 700, NULL, 3),
  -- Fossil Choice -> Helix Fossil
  (6000401, 60004, 'helix-fossil', 'Helix Fossil (Omanyte)', 'Choose the Helix Fossil, which restores into Omanyte.', 138, 13800, 153, 1),
  -- Fossil Choice -> Dome Fossil
  (6000402, 60004, 'dome-fossil', 'Dome Fossil (Kabuto)', 'Choose the Dome Fossil, which restores into Kabuto.', 140, 14000, 154, 2),
  -- Fighting Dojo Choice -> Hitmonlee
  (6001001, 60010, 'hitmonlee', 'Hitmonlee', 'Choose Hitmonlee as the Fighting Dojo prize Pokémon.', 106, 10600, NULL, 1),
  -- Fighting Dojo Choice -> Hitmonchan
  (6001002, 60010, 'hitmonchan', 'Hitmonchan', 'Choose Hitmonchan as the Fighting Dojo prize Pokémon.', 107, 10700, NULL, 2);

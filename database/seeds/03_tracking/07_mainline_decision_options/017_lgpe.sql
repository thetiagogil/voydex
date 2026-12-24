-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Fighting Dojo and Gift Pokémon pages.
-- Scope: Pokémon Let's Go, Pikachu! / Let's Go, Eevee! decision options.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Static decision options for the Let's Go Fighting Dojo prize.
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
  -- Choose Dojo Pokémon -> Hitmonlee
  (17003101, 170031, 'hitmonlee', 'Hitmonlee', 'Choose Hitmonlee as the Fighting Dojo prize Pokémon.', 106, 10600, NULL, 1),
  -- Choose Dojo Pokémon -> Hitmonchan
  (17003102, 170031, 'hitmonchan', 'Hitmonchan', 'Choose Hitmonchan as the Fighting Dojo prize Pokémon.', 107, 10700, NULL, 2);

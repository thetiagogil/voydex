-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Red / Blue moves a Pokémon only knows from an event, a set
-- encounter, a linked spin-off game or a form change.
-- Rules: docs/database/reference-data.md.
-- ============================================================================

INSERT INTO reference.pokemon_learnsets (
  species_id,
  form_id,
  move_id,
  version_group_id,
  game_id,
  learn_method_id,
  level_learned_at,
  source_item_id,
  move_machine_id,
  condition_summary,
  sort_order
) VALUES
  -- Pikachu - Surf - Event
  (25, 2500, 57, 1, NULL, 10, NULL, NULL, NULL, 'From Pokémon Stadium.', 30),
  -- Psyduck - Amnesia - Event
  (54, 5400, 133, 1, NULL, 10, NULL, NULL, NULL, 'From a Pokémon Stadium gift.', 32);

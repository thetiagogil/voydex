-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Brilliant Diamond / Shining Pearl moves a Pokémon only knows from an event, a set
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
  -- Clefairy - Zen Headbutt - Event
  (35, 3500, 428, 21, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Regigigas - Icy Wind - Event
  (486, 48600, 196, 21, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Regigigas - Iron Head - Event
  (486, 48600, 442, 21, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52);

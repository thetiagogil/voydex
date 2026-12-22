-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- The Teal Mask moves a Pokémon only knows from an event, a set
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
  -- Probopass - Harden - Special
  (476, 47600, 106, 24, NULL, 12, NULL, NULL, NULL, 'From a Tera Raid Battle in Kitakami.', 5),
  -- Leavanny - Sticky Web - Special
  (542, 54200, 564, 24, NULL, 12, NULL, NULL, NULL, 'From a Tera Raid Battle in Kitakami.', 5);

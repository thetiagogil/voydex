-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Legends: Arceus moves a Pokémon only knows from an event, a set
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
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 22, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 15),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 22, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 15),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 22, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 15),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 22, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 15),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 22, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 15);

-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Scarlet / Violet moves a Pokémon only knows from an event, a set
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
  -- Pikachu - Fly - Event
  (25, 2500, 19, 23, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Pikachu - Celebrate - Event
  (25, 2500, 606, 23, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 70),
  -- Sunflora - Synthesis - Special
  (192, 19200, 235, 23, NULL, 12, NULL, NULL, NULL, 'From a set encounter.', 53),
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 23, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 47),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 23, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 47),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 23, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 47),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 23, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 47),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 23, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 47),
  -- Hisuian Zoroark - Happy Hour - Event
  (571, 57101, 603, 23, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 71),
  -- Flabebe - Celebrate - Event
  (669, 66900, 606, 23, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Steenee - Celebrate - Event
  (762, 76200, 606, 23, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Necrozma (Dusk Mane) - Sunsteel Strike - Special
  (800, 80001, 713, 23, NULL, 12, NULL, NULL, NULL, 'Learned when Necrozma takes this form.', 69),
  -- Necrozma (Dawn Wings) - Moongeist Beam - Special
  (800, 80002, 714, 23, NULL, 12, NULL, NULL, NULL, 'Learned when Necrozma takes this form.', 69),
  -- Pawmi - Celebrate - Event
  (921, 92100, 606, 23, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Tandemaus - Celebrate - Event
  (924, 92400, 606, 23, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Fidough - Celebrate - Event
  (926, 92600, 606, 23, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Charcadet - Celebrate - Event
  (935, 93500, 606, 23, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Toedscool - Celebrate - Event
  (948, 94800, 606, 23, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Klawf - Block - Special
  (950, 95000, 335, 23, NULL, 12, NULL, NULL, NULL, 'From a set encounter.', 58),
  -- Orthworm - Headbutt - Special
  (968, 96800, 29, 23, NULL, 12, NULL, NULL, NULL, 'From a set encounter.', 49),
  -- Tatsugiri - Celebrate - Event
  (978, 97800, 606, 23, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40);

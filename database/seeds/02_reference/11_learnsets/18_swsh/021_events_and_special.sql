-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Sword / Shield moves a Pokémon only knows from an event, a set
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
  -- Charizard - Seismic Toss - Event
  (6, 600, 69, 18, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 86),
  -- Pikachu - Sing - Event
  (25, 2500, 47, 18, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 71),
  -- Pikachu - Celebrate - Event
  (25, 2500, 606, 18, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon or a Max Raid Battle event.', 72),
  -- Eevee - Celebrate - Event
  (133, 13300, 606, 18, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon or a Max Raid Battle event.', 52),
  -- Latias - Sweet Kiss - Event
  (380, 38000, 186, 18, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 18, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 48),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 18, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 48),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 18, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 48),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 18, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 48),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 18, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 48),
  -- Necrozma (Dusk Mane) - Sunsteel Strike - Special
  (800, 80001, 713, 18, NULL, 12, NULL, NULL, NULL, 'Learned when Necrozma takes this form.', 72),
  -- Necrozma (Dawn Wings) - Moongeist Beam - Special
  (800, 80002, 714, 18, NULL, 12, NULL, NULL, NULL, 'Learned when Necrozma takes this form.', 72),
  -- Sizzlipede - X-Scissor - Event
  (850, 85000, 404, 18, NULL, 10, NULL, NULL, NULL, 'From a Max Raid Battle event.', 38),
  -- Sinistea - Celebrate - Event
  (854, 85400, 606, 18, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Milcery - Celebrate - Event
  (868, 86800, 606, 18, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 31);

-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Platinum moves a Pokémon only knows from an event, a set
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
  -- Charmander - Quick Attack - Event
  (4, 400, 98, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Charmander - Howl - Event
  (4, 400, 336, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Pikachu - Surf - Event
  (25, 2500, 57, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Pikachu - Present - Event
  (25, 2500, 217, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Pikachu - Yawn - Event
  (25, 2500, 281, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Pikachu - Volt Tackle - Event
  (25, 2500, 344, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Pikachu - Last Resort - Event
  (25, 2500, 387, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Arcanine - Crunch - Event
  (59, 5900, 242, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Arcanine - Flare Blitz - Event
  (59, 5900, 394, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Mew - Hypnosis - Event
  (151, 15100, 95, 9, NULL, 10, NULL, NULL, NULL, 'From My Pokémon Ranch.', 151),
  -- Mew - Teleport - Event
  (151, 15100, 100, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon or My Pokémon Ranch.', 152),
  -- Crobat - Super Fang - Event
  (169, 16900, 162, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Pichu - Endeavor - Event
  (172, 17200, 283, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Raikou - Zap Cannon - Event
  (243, 24300, 192, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Raikou - Extreme Speed - Event
  (243, 24300, 245, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Raikou - Weather Ball - Event
  (243, 24300, 311, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Raikou - Aura Sphere - Event
  (243, 24300, 396, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Entei - Extreme Speed - Event
  (244, 24400, 245, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Entei - Crush Claw - Event
  (244, 24400, 306, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Entei - Howl - Event
  (244, 24400, 336, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Entei - Flare Blitz - Event
  (244, 24400, 394, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Suicune - Extreme Speed - Event
  (245, 24500, 245, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Suicune - Sheer Cold - Event
  (245, 24500, 329, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Suicune - Aqua Ring - Event
  (245, 24500, 392, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Suicune - Air Slash - Event
  (245, 24500, 403, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Celebi - Nasty Plot - Event
  (251, 25100, 417, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 74),
  -- Shedinja - Swords Dance - Evolution
  (292, 29200, 14, 9, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 50),
  -- Shedinja - Agility - Evolution
  (292, 29200, 97, 9, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 51),
  -- Shedinja - Screech - Evolution
  (292, 29200, 103, 9, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 52),
  -- Shedinja - Slash - Evolution
  (292, 29200, 163, 9, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 53),
  -- Shedinja - Baton Pass - Evolution
  (292, 29200, 226, 9, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 54),
  -- Salamence - Hydro Pump - Event
  (373, 37300, 56, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Jirachi - Draco Meteor - Event
  (385, 38500, 434, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Deoxys - Zap Cannon - Event
  (386, 38600, 192, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 84),
  -- Deoxys - Detect - Event
  (386, 38600, 197, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 85),
  -- Deoxys - Extreme Speed - Event
  (386, 38600, 245, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 86),
  -- Deoxys - Meteor Mash - Event
  (386, 38600, 309, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 87),
  -- Deoxys - Iron Defense - Event
  (386, 38600, 334, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 88),
  -- Deoxys (Attack) - Detect - Event
  (386, 38601, 197, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 79),
  -- Deoxys (Attack) - Extreme Speed - Event
  (386, 38601, 245, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Deoxys (Attack) - Meteor Mash - Event
  (386, 38601, 309, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Deoxys (Attack) - Iron Defense - Event
  (386, 38601, 334, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 82),
  -- Deoxys (Defense) - Zap Cannon - Event
  (386, 38602, 192, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 82),
  -- Deoxys (Defense) - Detect - Event
  (386, 38602, 197, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 83),
  -- Deoxys (Defense) - Extreme Speed - Event
  (386, 38602, 245, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 84),
  -- Deoxys (Defense) - Meteor Mash - Event
  (386, 38602, 309, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 85),
  -- Deoxys (Speed) - Zap Cannon - Event
  (386, 38603, 192, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Deoxys (Speed) - Detect - Event
  (386, 38603, 197, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Deoxys (Speed) - Meteor Mash - Event
  (386, 38603, 309, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 82),
  -- Deoxys (Speed) - Iron Defense - Event
  (386, 38603, 334, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 83),
  -- Riolu - Aura Sphere - Event
  (447, 44700, 396, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 70),
  -- Lucario - Blaze Kick - Event
  (448, 44800, 299, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 75),
  -- Weavile - Fake Out - Event
  (461, 46100, 252, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 77),
  -- Weavile - Ice Shard - Event
  (461, 46100, 420, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Tangrowth - Morning Sun - Event
  (465, 46500, 234, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Electivire - Cross Chop - Event
  (466, 46600, 238, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 9, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 53),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 9, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 53),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 9, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 53),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 9, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 53),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 9, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 53),
  -- Heatran - Eruption - Event
  (485, 48500, 284, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Darkrai - Roar of Time - Event
  (491, 49100, 459, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 79),
  -- Darkrai - Spacial Rend - Event
  (491, 49100, 460, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Arceus - Roar of Time - Event
  (493, 49300, 459, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 114),
  -- Arceus - Spacial Rend - Event
  (493, 49300, 460, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 115),
  -- Arceus - Shadow Force - Event
  (493, 49300, 467, 9, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 116);

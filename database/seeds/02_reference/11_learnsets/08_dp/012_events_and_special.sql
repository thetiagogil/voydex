-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Diamond / Pearl moves a Pokémon only knows from an event, a set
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
  (4, 400, 98, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Charmander - Howl - Event
  (4, 400, 336, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Pikachu - Surf - Event
  (25, 2500, 57, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Pikachu - Snore - Event
  (25, 2500, 173, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Pikachu - Present - Event
  (25, 2500, 217, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Pikachu - Yawn - Event
  (25, 2500, 281, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Pikachu - Volt Tackle - Event
  (25, 2500, 344, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Pikachu - Last Resort - Event
  (25, 2500, 387, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Arcanine - Crunch - Event
  (59, 5900, 242, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Arcanine - Flare Blitz - Event
  (59, 5900, 394, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Mew - Hypnosis - Event
  (151, 15100, 95, 8, NULL, 10, NULL, NULL, NULL, 'From My Pokémon Ranch.', 113),
  -- Mew - Teleport - Event
  (151, 15100, 100, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon or My Pokémon Ranch.', 114),
  -- Mew - Synthesis - Event
  (151, 15100, 235, 8, NULL, 10, NULL, NULL, NULL, 'From My Pokémon Ranch.', 115),
  -- Crobat - Super Fang - Event
  (169, 16900, 162, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Crobat - Heat Wave - Event
  (169, 16900, 257, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Pichu - Endeavor - Event
  (172, 17200, 283, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Raikou - Zap Cannon - Event
  (243, 24300, 192, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Raikou - Extreme Speed - Event
  (243, 24300, 245, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Raikou - Weather Ball - Event
  (243, 24300, 311, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Raikou - Aura Sphere - Event
  (243, 24300, 396, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Entei - Extreme Speed - Event
  (244, 24400, 245, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Entei - Crush Claw - Event
  (244, 24400, 306, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Entei - Howl - Event
  (244, 24400, 336, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Entei - Flare Blitz - Event
  (244, 24400, 394, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Suicune - Extreme Speed - Event
  (245, 24500, 245, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Suicune - Sheer Cold - Event
  (245, 24500, 329, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Suicune - Aqua Ring - Event
  (245, 24500, 392, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Suicune - Air Slash - Event
  (245, 24500, 403, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Celebi - Nasty Plot - Event
  (251, 25100, 417, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Shedinja - Swords Dance - Evolution
  (292, 29200, 14, 8, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 44),
  -- Shedinja - Agility - Evolution
  (292, 29200, 97, 8, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 45),
  -- Shedinja - Screech - Evolution
  (292, 29200, 103, 8, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 46),
  -- Shedinja - Slash - Evolution
  (292, 29200, 163, 8, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 47),
  -- Shedinja - Fury Cutter - Evolution
  (292, 29200, 210, 8, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 48),
  -- Shedinja - Baton Pass - Evolution
  (292, 29200, 226, 8, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 49),
  -- Milotic - Icy Wind - Event
  (350, 35000, 196, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Salamence - Hydro Pump - Event
  (373, 37300, 56, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Jirachi - Draco Meteor - Event
  (385, 38500, 434, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Deoxys - Zap Cannon - Event
  (386, 38600, 192, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Deoxys - Detect - Event
  (386, 38600, 197, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 74),
  -- Deoxys - Extreme Speed - Event
  (386, 38600, 245, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 75),
  -- Deoxys - Meteor Mash - Event
  (386, 38600, 309, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 76),
  -- Deoxys - Iron Defense - Event
  (386, 38600, 334, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 77),
  -- Deoxys (Attack) - Detect - Event
  (386, 38601, 197, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Deoxys (Attack) - Extreme Speed - Event
  (386, 38601, 245, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 74),
  -- Deoxys (Attack) - Meteor Mash - Event
  (386, 38601, 309, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 75),
  -- Deoxys (Attack) - Iron Defense - Event
  (386, 38601, 334, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 76),
  -- Deoxys (Defense) - Zap Cannon - Event
  (386, 38602, 192, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 75),
  -- Deoxys (Defense) - Detect - Event
  (386, 38602, 197, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 76),
  -- Deoxys (Defense) - Extreme Speed - Event
  (386, 38602, 245, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 77),
  -- Deoxys (Defense) - Meteor Mash - Event
  (386, 38602, 309, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Deoxys (Speed) - Zap Cannon - Event
  (386, 38603, 192, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Deoxys (Speed) - Detect - Event
  (386, 38603, 197, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 74),
  -- Deoxys (Speed) - Meteor Mash - Event
  (386, 38603, 309, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 75),
  -- Deoxys (Speed) - Iron Defense - Event
  (386, 38603, 334, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 76),
  -- Riolu - Aura Sphere - Event
  (447, 44700, 396, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Lucario - Blaze Kick - Event
  (448, 44800, 299, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Weavile - Fake Out - Event
  (461, 46100, 252, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Weavile - Ice Shard - Event
  (461, 46100, 420, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 70),
  -- Tangrowth - Morning Sun - Event
  (465, 46500, 234, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Electivire - Ice Punch - Event
  (466, 46600, 8, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Electivire - Cross Chop - Event
  (466, 46600, 238, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Heatran - Eruption - Event
  (485, 48500, 284, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Regigigas - Icy Wind - Event
  (486, 48600, 196, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Regigigas - Iron Head - Event
  (486, 48600, 442, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Darkrai - Roar of Time - Event
  (491, 49100, 459, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Darkrai - Spacial Rend - Event
  (491, 49100, 460, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 70),
  -- Shaymin - Growth - Event
  (492, 49200, 74, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Arceus - Roar of Time - Event
  (493, 49300, 459, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 95),
  -- Arceus - Spacial Rend - Event
  (493, 49300, 460, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 96),
  -- Arceus - Shadow Force - Event
  (493, 49300, 467, 8, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 97);

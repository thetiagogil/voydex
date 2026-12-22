-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- HeartGold / SoulSilver moves a Pokémon only knows from an event, a set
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
  (4, 400, 98, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Charmander - Howl - Event
  (4, 400, 336, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Pikachu - Present - Event
  (25, 2500, 217, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Pikachu - Yawn - Event
  (25, 2500, 281, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Pikachu - Last Resort - Event
  (25, 2500, 387, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Pikachu - Fly - Special
  (25, 2500, 19, 10, NULL, 12, NULL, NULL, NULL, 'From the Pokéwalker.', 59),
  -- Pikachu - Surf - Special
  (25, 2500, 57, 10, NULL, 12, NULL, NULL, NULL, 'From an event Pokémon or the Pokéwalker.', 60),
  -- Pikachu - Flail - Special
  (25, 2500, 175, 10, NULL, 12, NULL, NULL, NULL, 'From the Pokéwalker.', 61),
  -- Pikachu - Fake Out - Special
  (25, 2500, 252, 10, NULL, 12, NULL, NULL, NULL, 'From the Pokéwalker.', 62),
  -- Pikachu - Volt Tackle - Special
  (25, 2500, 344, 10, NULL, 12, NULL, NULL, NULL, 'From an event Pokémon or the Pokéwalker.', 63),
  -- Arcanine - Crunch - Event
  (59, 5900, 242, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Arcanine - Flare Blitz - Event
  (59, 5900, 394, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Mew - Hypnosis - Event
  (151, 15100, 95, 10, NULL, 10, NULL, NULL, NULL, 'From My Pokémon Ranch.', 165),
  -- Mew - Teleport - Event
  (151, 15100, 100, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon or My Pokémon Ranch.', 166),
  -- Pichu - Endeavor - Event
  (172, 17200, 283, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Pichu - Pain Split - Special
  (172, 17200, 220, 10, NULL, 12, NULL, NULL, NULL, 'From the gift in Ilex Forest. Pichu (Spiky-eared) only.', 56),
  -- Raikou - Zap Cannon - Event
  (243, 24300, 192, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Raikou - Extreme Speed - Event
  (243, 24300, 245, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Raikou - Weather Ball - Event
  (243, 24300, 311, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Raikou - Aura Sphere - Event
  (243, 24300, 396, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Entei - Extreme Speed - Event
  (244, 24400, 245, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Entei - Crush Claw - Event
  (244, 24400, 306, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Entei - Howl - Event
  (244, 24400, 336, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Entei - Flare Blitz - Event
  (244, 24400, 394, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Suicune - Extreme Speed - Event
  (245, 24500, 245, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Suicune - Sheer Cold - Event
  (245, 24500, 329, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Suicune - Aqua Ring - Event
  (245, 24500, 392, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Suicune - Air Slash - Event
  (245, 24500, 403, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Celebi - Nasty Plot - Event
  (251, 25100, 417, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 77),
  -- Shedinja - Swords Dance - Evolution
  (292, 29200, 14, 10, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 52),
  -- Shedinja - Agility - Evolution
  (292, 29200, 97, 10, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 53),
  -- Shedinja - Screech - Evolution
  (292, 29200, 103, 10, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 54),
  -- Shedinja - Slash - Evolution
  (292, 29200, 163, 10, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 55),
  -- Shedinja - Baton Pass - Evolution
  (292, 29200, 226, 10, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 56),
  -- Salamence - Hydro Pump - Event
  (373, 37300, 56, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 74),
  -- Jirachi - Draco Meteor - Event
  (385, 38500, 434, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Deoxys - Zap Cannon - Event
  (386, 38600, 192, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 89),
  -- Deoxys - Detect - Event
  (386, 38600, 197, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 90),
  -- Deoxys - Extreme Speed - Event
  (386, 38600, 245, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 91),
  -- Deoxys - Meteor Mash - Event
  (386, 38600, 309, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 92),
  -- Deoxys - Iron Defense - Event
  (386, 38600, 334, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 93),
  -- Deoxys (Attack) - Detect - Event
  (386, 38601, 197, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 84),
  -- Deoxys (Attack) - Extreme Speed - Event
  (386, 38601, 245, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 85),
  -- Deoxys (Attack) - Meteor Mash - Event
  (386, 38601, 309, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 86),
  -- Deoxys (Attack) - Iron Defense - Event
  (386, 38601, 334, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 87),
  -- Deoxys (Defense) - Zap Cannon - Event
  (386, 38602, 192, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 87),
  -- Deoxys (Defense) - Detect - Event
  (386, 38602, 197, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 88),
  -- Deoxys (Defense) - Extreme Speed - Event
  (386, 38602, 245, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 89),
  -- Deoxys (Defense) - Meteor Mash - Event
  (386, 38602, 309, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 90),
  -- Deoxys (Speed) - Zap Cannon - Event
  (386, 38603, 192, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 85),
  -- Deoxys (Speed) - Detect - Event
  (386, 38603, 197, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 86),
  -- Deoxys (Speed) - Meteor Mash - Event
  (386, 38603, 309, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 87),
  -- Deoxys (Speed) - Iron Defense - Event
  (386, 38603, 334, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 88),
  -- Munchlax - Self-Destruct - Special
  (446, 44600, 120, 10, NULL, 12, NULL, NULL, NULL, 'From the Pokéwalker.', 81),
  -- Riolu - Aura Sphere - Event
  (447, 44700, 396, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 74),
  -- Lucario - Blaze Kick - Event
  (448, 44800, 299, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Weavile - Fake Out - Event
  (461, 46100, 252, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Weavile - Ice Shard - Event
  (461, 46100, 420, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Tangrowth - Morning Sun - Event
  (465, 46500, 234, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 72),
  -- Electivire - Cross Chop - Event
  (466, 46600, 238, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 71),
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 10, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 54),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 10, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 54),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 10, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 54),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 10, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 54),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 10, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 54),
  -- Heatran - Eruption - Event
  (485, 48500, 284, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Darkrai - Roar of Time - Event
  (491, 49100, 459, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Darkrai - Spacial Rend - Event
  (491, 49100, 460, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Arceus - Roar of Time - Event
  (493, 49300, 459, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 118),
  -- Arceus - Spacial Rend - Event
  (493, 49300, 460, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 119),
  -- Arceus - Shadow Force - Event
  (493, 49300, 467, 10, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 120);

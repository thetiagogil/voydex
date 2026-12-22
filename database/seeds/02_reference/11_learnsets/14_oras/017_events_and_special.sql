-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Omega Ruby / Alpha Sapphire moves a Pokémon only knows from an event, a set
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
  -- Bulbasaur - Celebrate - Event
  (1, 100, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Charmander - Celebrate - Event
  (4, 400, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 72),
  -- Charizard - Hold Hands - Event
  (6, 600, 607, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 83),
  -- Squirtle - Celebrate - Event
  (7, 700, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Pikachu - Fly - Event
  (25, 2500, 19, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Pikachu - Mega Kick - Event
  (25, 2500, 25, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Pikachu - Surf - Event
  (25, 2500, 57, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Pikachu - Sweet Kiss - Event
  (25, 2500, 186, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Pikachu - Charm - Event
  (25, 2500, 204, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Pikachu - Encore - Event
  (25, 2500, 227, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Pikachu - Fake Out - Event
  (25, 2500, 252, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Pikachu - Endeavor - Event
  (25, 2500, 283, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Pikachu - Teeter Dance - Event
  (25, 2500, 298, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Pikachu - Volt Tackle - Event
  (25, 2500, 344, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 70),
  -- Pikachu - Bestow - Event
  (25, 2500, 516, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 71),
  -- Pikachu - Heart Stamp - Event
  (25, 2500, 531, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 72),
  -- Pikachu - Happy Hour - Event
  (25, 2500, 603, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Pikachu - Celebrate - Event
  (25, 2500, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 74),
  -- Pikachu - Hold Hands - Event
  (25, 2500, 607, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 75),
  -- Meowth - Happy Hour - Event
  (52, 5200, 603, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Gengar - Astonish - Event
  (94, 9400, 310, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 83),
  -- Gengar - Sludge Wave - Event
  (94, 9400, 482, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 84),
  -- Magikarp - Happy Hour - Event
  (129, 12900, 603, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 5),
  -- Magikarp - Celebrate - Event
  (129, 12900, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 6),
  -- Eevee - Celebrate - Event
  (133, 13300, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Vaporeon - Celebrate - Event
  (134, 13400, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Jolteon - Celebrate - Event
  (135, 13500, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Flareon - Celebrate - Event
  (136, 13600, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Dragonite - Barrier - Event
  (149, 14900, 112, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 96),
  -- Dragonite - Extreme Speed - Event
  (149, 14900, 245, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 97),
  -- Mareep - Hold Back - Event
  (179, 17900, 610, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Espeon - Celebrate - Event
  (196, 19600, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Umbreon - Celebrate - Event
  (197, 19700, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Delibird - Happy Hour - Event
  (225, 22500, 603, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Smeargle - Flamethrower - Event
  (235, 23500, 53, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 11),
  -- Smeargle - Seismic Toss - Event
  (235, 23500, 69, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 12),
  -- Smeargle - Fury Swipes - Event
  (235, 23500, 154, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 13),
  -- Ho-Oh - Celebrate - Event
  (250, 25000, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Celebi - Hold Back - Event
  (251, 25100, 610, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 77),
  -- Linoone - Extreme Speed - Event
  (264, 26400, 245, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Linoone - Baby-Doll Eyes - Event
  (264, 26400, 608, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 74),
  -- Aggron - Head Smash - Event
  (306, 30600, 457, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 99),
  -- Sharpedo - Destiny Bond - Event
  (319, 31900, 194, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Altaria - Agility - Event
  (334, 33400, 97, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 76),
  -- Beldum - Hold Back - Event
  (374, 37400, 610, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 5),
  -- Rayquaza - Celebrate - Event
  (384, 38400, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 86),
  -- Jirachi - Meteor Mash - Event
  (385, 38500, 309, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Jirachi - Heart Stamp - Event
  (385, 38500, 531, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 82),
  -- Jirachi - Play Rough - Event
  (385, 38500, 583, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 83),
  -- Jirachi - Moonblast - Event
  (385, 38500, 585, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 84),
  -- Jirachi - Happy Hour - Event
  (385, 38500, 603, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 85),
  -- Leafeon - Celebrate - Event
  (470, 47000, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Glaceon - Celebrate - Event
  (471, 47100, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Mamoswine - Icicle Spear - Event
  (473, 47300, 333, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Mamoswine - Icicle Crash - Event
  (473, 47300, 556, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 14, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 57),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 14, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 57),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 14, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 57),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 14, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 57),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 14, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 57),
  -- Darkrai - Phantom Force - Event
  (491, 49100, 566, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Shaymin - Air Slash - Event
  (492, 49200, 403, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Arceus - Blast Burn - Event
  (493, 49300, 307, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 114),
  -- Arceus - Hydro Cannon - Event
  (493, 49300, 308, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 115),
  -- Victini - V-create - Event
  (494, 49400, 557, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Serperior - Hold Back - Event
  (497, 49700, 610, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Emboar - Hold Back - Event
  (500, 50000, 610, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 84),
  -- Samurott - Hold Back - Event
  (503, 50300, 610, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 71),
  -- Simisear - Work Up - Event
  (514, 51400, 526, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Zoroark - Sludge Bomb - Event
  (571, 57100, 188, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 79),
  -- Zoroark - Sucker Punch - Event
  (571, 57100, 389, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Greninja - Happy Hour - Event
  (658, 65800, 603, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 75),
  -- Vivillon - Hold Hands - Event
  (666, 66600, 607, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon. Vivillon (Fancy Pattern) only.', 59),
  -- Aegislash - Wide Guard - Event
  (681, 68100, 469, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Aromatisse - Disable - Event
  (683, 68300, 50, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Inkay - Happy Hour - Event
  (686, 68600, 603, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Sylveon - Celebrate - Event
  (700, 70000, 606, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Sylveon - Baby-Doll Eyes - Event
  (700, 70000, 608, 14, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58);

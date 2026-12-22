-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- X / Y moves a Pokémon only knows from an event, a set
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
  (1, 100, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Charmander - Celebrate - Event
  (4, 400, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Charizard - Hold Hands - Event
  (6, 600, 607, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Squirtle - Celebrate - Event
  (7, 700, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Pikachu - Fly - Event
  (25, 2500, 19, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Pikachu - Mega Kick - Event
  (25, 2500, 25, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Pikachu - Surf - Event
  (25, 2500, 57, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Pikachu - Sweet Kiss - Event
  (25, 2500, 186, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Pikachu - Charm - Event
  (25, 2500, 204, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Pikachu - Encore - Event
  (25, 2500, 227, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Pikachu - Iron Tail - Event
  (25, 2500, 231, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Pikachu - Fake Out - Event
  (25, 2500, 252, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Pikachu - Endeavor - Event
  (25, 2500, 283, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Pikachu - Teeter Dance - Event
  (25, 2500, 298, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Pikachu - Volt Tackle - Event
  (25, 2500, 344, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Pikachu - Bestow - Event
  (25, 2500, 516, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Pikachu - Heart Stamp - Event
  (25, 2500, 531, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Pikachu - Happy Hour - Event
  (25, 2500, 603, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Pikachu - Celebrate - Event
  (25, 2500, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Pikachu - Hold Hands - Event
  (25, 2500, 607, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Meowth - Happy Hour - Event
  (52, 5200, 603, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Machamp - Knock Off - Event
  (68, 6800, 282, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Slowbro - Iron Tail - Event
  (80, 8000, 231, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Gengar - Astonish - Event
  (94, 9400, 310, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Gengar - Sludge Wave - Event
  (94, 9400, 482, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Magikarp - Happy Hour - Event
  (129, 12900, 603, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 4),
  -- Magikarp - Celebrate - Event
  (129, 12900, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 5),
  -- Gyarados - Iron Head - Event
  (130, 13000, 442, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Eevee - Celebrate - Event
  (133, 13300, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Vaporeon - Celebrate - Event
  (134, 13400, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Jolteon - Celebrate - Event
  (135, 13500, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Flareon - Celebrate - Event
  (136, 13600, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Dragonite - Barrier - Event
  (149, 14900, 112, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 77),
  -- Dragonite - Extreme Speed - Event
  (149, 14900, 245, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Feraligatr - Ice Punch - Event
  (160, 16000, 8, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Mareep - Hold Back - Event
  (179, 17900, 610, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Espeon - Celebrate - Event
  (196, 19600, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Umbreon - Celebrate - Event
  (197, 19700, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Delibird - Happy Hour - Event
  (225, 22500, 603, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Smeargle - Flamethrower - Event
  (235, 23500, 53, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 11),
  -- Smeargle - Seismic Toss - Event
  (235, 23500, 69, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 12),
  -- Smeargle - Fury Swipes - Event
  (235, 23500, 154, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 13),
  -- Tyranitar - Ice Punch - Event
  (248, 24800, 8, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 76),
  -- Tyranitar - Low Kick - Event
  (248, 24800, 67, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 77),
  -- Ho-Oh - Celebrate - Event
  (250, 25000, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Celebi - Hold Back - Event
  (251, 25100, 610, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Linoone - Extreme Speed - Event
  (264, 26400, 245, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Linoone - Helping Hand - Event
  (264, 26400, 270, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Linoone - Baby-Doll Eyes - Event
  (264, 26400, 608, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Sableye - Shock Wave - Event
  (302, 30200, 351, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Aggron - Head Smash - Event
  (306, 30600, 457, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Sharpedo - Destiny Bond - Event
  (319, 31900, 194, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Sharpedo - Poison Fang - Event
  (319, 31900, 305, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Altaria - Agility - Event
  (334, 33400, 97, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Altaria - Hyper Voice - Event
  (334, 33400, 304, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Beldum - Iron Defense - Event
  (374, 37400, 334, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 2),
  -- Beldum - Zen Headbutt - Event
  (374, 37400, 428, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 3),
  -- Beldum - Iron Head - Event
  (374, 37400, 442, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 4),
  -- Beldum - Hold Back - Event
  (374, 37400, 610, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 5),
  -- Regirock - Ice Punch - Event
  (377, 37700, 8, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Registeel - Gravity - Event
  (379, 37900, 356, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Groudon - Fire Punch - Event
  (383, 38300, 7, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Rayquaza - Celebrate - Event
  (384, 38400, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Jirachi - Meteor Mash - Event
  (385, 38500, 309, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Jirachi - Heart Stamp - Event
  (385, 38500, 531, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Jirachi - Play Rough - Event
  (385, 38500, 583, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Jirachi - Moonblast - Event
  (385, 38500, 585, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Jirachi - Happy Hour - Event
  (385, 38500, 603, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Infernape - Fire Punch - Event
  (392, 39200, 7, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 72),
  -- Infernape - Focus Punch - Event
  (392, 39200, 264, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Weavile - Ice Punch - Event
  (461, 46100, 8, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 72),
  -- Leafeon - Celebrate - Event
  (470, 47000, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Glaceon - Celebrate - Event
  (471, 47100, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Mamoswine - Icicle Spear - Event
  (473, 47300, 333, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Mamoswine - Icicle Crash - Event
  (473, 47300, 556, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 13, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 46),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 13, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 46),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 13, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 46),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 13, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 46),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 13, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 46),
  -- Giratina - Iron Head - Event
  (487, 48700, 442, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Giratina (Origin) - Iron Head - Event
  (487, 48701, 442, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Darkrai - Phantom Force - Event
  (491, 49100, 566, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Shaymin - Air Slash - Event
  (492, 49200, 403, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Arceus - Blast Burn - Event
  (493, 49300, 307, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 89),
  -- Arceus - Hydro Cannon - Event
  (493, 49300, 308, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 90),
  -- Victini - V-create - Event
  (494, 49400, 557, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Serperior - Hold Back - Event
  (497, 49700, 610, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Emboar - Hold Back - Event
  (500, 50000, 610, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Samurott - Hold Back - Event
  (503, 50300, 610, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Simisear - Work Up - Event
  (514, 51400, 526, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Zoroark - Sludge Bomb - Event
  (571, 57100, 188, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Zoroark - Sucker Punch - Event
  (571, 57100, 389, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Landorus - Knock Off - Event
  (645, 64500, 282, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Landorus (Therian) - Knock Off - Event
  (645, 64501, 282, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Kyurem - Iron Head - Event
  (646, 64600, 442, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Kyurem (White) - Iron Head - Event
  (646, 64601, 442, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Kyurem (Black) - Iron Head - Event
  (646, 64602, 442, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Greninja - Gunk Shot - Event
  (658, 65800, 441, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Greninja - Happy Hour - Event
  (658, 65800, 603, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Vivillon - Hold Hands - Event
  (666, 66600, 607, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon. Vivillon (Fancy Pattern) only.', 51),
  -- Aegislash - Wide Guard - Event
  (681, 68100, 469, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Aromatisse - Disable - Event
  (683, 68300, 50, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Inkay - Happy Hour - Event
  (686, 68600, 603, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Malamar - Knock Off - Event
  (687, 68700, 282, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Sylveon - Celebrate - Event
  (700, 70000, 606, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Sylveon - Baby-Doll Eyes - Event
  (700, 70000, 608, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Hoopa - Nasty Plot - Event
  (720, 72000, 417, 13, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61);

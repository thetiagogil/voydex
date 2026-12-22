-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Ultra Sun / Ultra Moon moves a Pokémon only knows from an event, a set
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
  (6, 600, 69, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Charizard - Dragon Dance - Event
  (6, 600, 349, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 79),
  -- Pikachu - Fly - Event
  (25, 2500, 19, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Pikachu - Counter - Event
  (25, 2500, 68, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Pikachu - Sweet Scent - Event
  (25, 2500, 230, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Pikachu - Refresh - Event
  (25, 2500, 287, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Pikachu - Teeter Dance - Event
  (25, 2500, 298, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Pikachu - Bestow - Event
  (25, 2500, 516, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Pikachu - Happy Hour - Event
  (25, 2500, 603, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Pikachu - Celebrate - Event
  (25, 2500, 606, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Pikachu - Hold Hands - Event
  (25, 2500, 607, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Pikachu - Surf - Special
  (25, 2500, 57, 16, NULL, 12, NULL, NULL, NULL, 'From an event Pokémon or the surfing gift in Heahea City.', 67),
  -- Alolan Vulpix - Celebrate - Event
  (37, 3701, 606, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 71),
  -- Golduck - Encore - Event
  (55, 5500, 227, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 71),
  -- Arcanine - Flare Blitz - Event
  (59, 5900, 394, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Machamp - Double-Edge - Event
  (68, 6800, 38, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 72),
  -- Machamp - Quick Guard - Event
  (68, 6800, 501, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Alolan Exeggutor - Power Swap - Event
  (103, 10301, 384, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Alolan Exeggutor - Celebrate - Event
  (103, 10301, 606, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 70),
  -- Eevee - Celebrate - Event
  (133, 13300, 606, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Aerodactyl - Celebrate - Event
  (142, 14200, 606, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Snorlax - Celebrate - Event
  (143, 14300, 606, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 91),
  -- Lugia - Hurricane - Event
  (249, 24900, 542, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 84),
  -- Ho-Oh - Burn Up - Special
  (250, 25000, 682, 16, NULL, 12, NULL, NULL, NULL, 'From an event Pokémon or the Ultra Wormhole.', 75),
  -- Grovyle - Grassy Terrain - Special
  (253, 25300, 580, 16, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 63),
  -- Marshtomp - Counter - Special
  (259, 25900, 68, 16, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 61),
  -- Aggron - Reversal - Special
  (306, 30600, 179, 16, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 94),
  -- Grotle - Heavy Slam - Special
  (388, 38800, 484, 16, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 49),
  -- Monferno - Power-Up Punch - Special
  (391, 39100, 612, 16, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 69),
  -- Prinplup - Power Trip - Special
  (394, 39400, 681, 16, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 56),
  -- Munchlax - Happy Hour - Event
  (446, 44600, 603, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 87),
  -- Munchlax - Hold Back - Event
  (446, 44600, 610, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 88),
  -- Lucario - High Jump Kick - Event
  (448, 44800, 136, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 77),
  -- Rotom - Disarming Voice - Event
  (479, 47900, 574, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Rotom (Heat) - Disarming Voice - Event
  (479, 47901, 574, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 16, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 59),
  -- Rotom (Wash) - Disarming Voice - Event
  (479, 47902, 574, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 16, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 59),
  -- Rotom (Frost) - Disarming Voice - Event
  (479, 47903, 574, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 16, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 59),
  -- Rotom (Fan) - Disarming Voice - Event
  (479, 47904, 574, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 16, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 59),
  -- Rotom (Mow) - Disarming Voice - Event
  (479, 47905, 574, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 16, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 59),
  -- Shaymin - Celebrate - Event
  (492, 49200, 606, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Shaymin (Sky) - Celebrate - Event
  (492, 49201, 606, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Victini - V-create - Event
  (494, 49400, 557, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 79),
  -- Victini - Celebrate - Event
  (494, 49400, 606, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Leavanny - Grassy Terrain - Special
  (542, 54200, 580, 16, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 67),
  -- Meloetta - Celebrate - Event
  (648, 64800, 606, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 95),
  -- Chesnaught - Spikes - Special
  (652, 65200, 191, 16, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 92),
  -- Delphox - Wish - Special
  (655, 65500, 273, 16, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 89),
  -- Greninja - Bestow - Special
  (658, 65800, 516, 16, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 73),
  -- Zygarde - Extreme Speed - Tutor
  (718, 71800, 245, 16, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 59),
  -- Zygarde - Dragon Dance - Tutor
  (718, 71800, 349, 16, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 60),
  -- Zygarde - Thousand Arrows - Tutor
  (718, 71800, 614, 16, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 61),
  -- Zygarde - Thousand Waves - Tutor
  (718, 71800, 615, 16, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 62),
  -- Zygarde - Core Enforcer - Tutor
  (718, 71800, 687, 16, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 63),
  -- Zygarde (10% Forme) - Extreme Speed - Tutor
  (718, 71801, 245, 16, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 59),
  -- Zygarde (10% Forme) - Dragon Dance - Tutor
  (718, 71801, 349, 16, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 60),
  -- Zygarde (10% Forme) - Thousand Arrows - Tutor
  (718, 71801, 614, 16, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 61),
  -- Zygarde (10% Forme) - Thousand Waves - Tutor
  (718, 71801, 615, 16, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 62),
  -- Zygarde (10% Forme) - Core Enforcer - Tutor
  (718, 71801, 687, 16, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 63),
  -- Incineroar - Fake Out - Event
  (727, 72700, 252, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 87),
  -- Primarina - Perish Song - Event
  (730, 73000, 195, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Rockruff - Happy Hour - Event
  (744, 74400, 603, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Lycanroc (Midnight) - Sucker Punch - Event
  (745, 74501, 389, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Lycanroc (Midnight) - Fire Fang - Event
  (745, 74501, 424, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Salazzle - Fake Out - Event
  (758, 75800, 252, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Comfey - Celebrate - Event
  (764, 76400, 606, 16, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 74),
  -- Necrozma (Dusk Mane) - Sunsteel Strike - Special
  (800, 80001, 713, 16, NULL, 12, NULL, NULL, NULL, 'Learned when Necrozma takes this form.', 80),
  -- Necrozma (Dawn Wings) - Moongeist Beam - Special
  (800, 80002, 714, 16, NULL, 12, NULL, NULL, NULL, 'Learned when Necrozma takes this form.', 80);

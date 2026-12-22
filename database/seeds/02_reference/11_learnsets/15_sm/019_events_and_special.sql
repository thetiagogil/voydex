-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Sun / Moon moves a Pokémon only knows from an event, a set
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
  (6, 600, 69, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Charizard - Dragon Dance - Event
  (6, 600, 349, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Pikachu - Fly - Event
  (25, 2500, 19, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Pikachu - Surf - Event
  (25, 2500, 57, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Pikachu - Counter - Event
  (25, 2500, 68, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Pikachu - Sweet Scent - Event
  (25, 2500, 230, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Pikachu - Iron Tail - Event
  (25, 2500, 231, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon. Pikachu in a cap only.', 50),
  -- Pikachu - Refresh - Event
  (25, 2500, 287, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Pikachu - Teeter Dance - Event
  (25, 2500, 298, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Pikachu - Bestow - Event
  (25, 2500, 516, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Pikachu - Happy Hour - Event
  (25, 2500, 603, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Pikachu - Celebrate - Event
  (25, 2500, 606, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Pikachu - Hold Hands - Event
  (25, 2500, 607, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Nidoking - Aqua Tail - Event
  (34, 3400, 401, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Nidoking - Throat Chop - Event
  (34, 3400, 675, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Alolan Vulpix - Celebrate - Event
  (37, 3701, 606, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Golduck - Encore - Event
  (55, 5500, 227, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Arcanine - Flare Blitz - Event
  (59, 5900, 394, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Machamp - Double-Edge - Event
  (68, 6800, 38, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Machamp - Quick Guard - Event
  (68, 6800, 501, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Alolan Exeggutor - Power Swap - Event
  (103, 10301, 384, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Alolan Exeggutor - Celebrate - Event
  (103, 10301, 606, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Magikarp - Bounce - Event
  (129, 12900, 340, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 4),
  -- Eevee - Celebrate - Event
  (133, 13300, 606, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Aerodactyl - Celebrate - Event
  (142, 14200, 606, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Snorlax - Celebrate - Event
  (143, 14300, 606, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Entei - Iron Head - Event
  (244, 24400, 442, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Lugia - Skill Swap - Event
  (249, 24900, 285, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Lugia - Tailwind - Event
  (249, 24900, 366, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Lugia - Earth Power - Event
  (249, 24900, 414, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Lugia - Defog - Event
  (249, 24900, 432, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Lugia - Hurricane - Event
  (249, 24900, 542, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Ho-Oh - Tailwind - Event
  (250, 25000, 366, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Ho-Oh - Burn Up - Event
  (250, 25000, 682, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Vigoroth - Hammer Arm - Special
  (288, 28800, 359, 15, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 53),
  -- Metagross - Ice Punch - Event
  (376, 37600, 8, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Metagross - Iron Head - Event
  (376, 37600, 442, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Metagross - Stomping Tantrum - Event
  (376, 37600, 707, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Latias - Tailwind - Event
  (380, 38000, 366, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Latios - Tailwind - Event
  (381, 38100, 366, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 69),
  -- Groudon - Fire Punch - Event
  (383, 38300, 7, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Luxio - Eerie Impulse - Special
  (404, 40400, 598, 15, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 39),
  -- Gastrodon - Earth Power - Event
  (423, 42300, 414, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Honchkrow - Sky Attack - Event
  (430, 43000, 143, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Honchkrow - Icy Wind - Event
  (430, 43000, 196, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Honchkrow - Heat Wave - Event
  (430, 43000, 257, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Munchlax - Happy Hour - Event
  (446, 44600, 603, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Munchlax - Hold Back - Event
  (446, 44600, 610, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Lucario - High Jump Kick - Event
  (448, 44800, 136, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Togekiss - Future Sight - Special
  (468, 46800, 248, 15, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 46),
  -- Rotom - Disarming Voice - Event
  (479, 47900, 574, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Rotom (Heat) - Disarming Voice - Event
  (479, 47901, 574, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 15, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 46),
  -- Rotom (Wash) - Disarming Voice - Event
  (479, 47902, 574, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 15, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 46),
  -- Rotom (Frost) - Disarming Voice - Event
  (479, 47903, 574, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 15, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 46),
  -- Rotom (Fan) - Disarming Voice - Event
  (479, 47904, 574, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 15, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 46),
  -- Rotom (Mow) - Disarming Voice - Event
  (479, 47905, 574, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 15, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 46),
  -- Regigigas - Drain Punch - Event
  (486, 48600, 409, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Shaymin - Celebrate - Event
  (492, 49200, 606, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Shaymin (Sky) - Celebrate - Event
  (492, 49201, 606, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Victini - V-create - Event
  (494, 49400, 557, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Victini - Celebrate - Event
  (494, 49400, 606, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Serperior - Glare - Special
  (497, 49700, 137, 15, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 53),
  -- Emboar - Superpower - Special
  (500, 50000, 276, 15, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 66),
  -- Samurott - Brine - Special
  (503, 50300, 362, 15, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 57),
  -- Conkeldurr - Drain Punch - Special
  (534, 53400, 409, 15, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 54),
  -- Leavanny - Me First - Special
  (542, 54200, 382, 15, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 52),
  -- Duosion - Night Shade - Special
  (578, 57800, 101, 15, NULL, 12, NULL, NULL, NULL, 'From an Island Scan.', 55),
  -- Mienshao - Dual Chop - Event
  (620, 62000, 530, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Tornadus - Heat Wave - Event
  (641, 64100, 257, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Tornadus (Therian) - Heat Wave - Event
  (641, 64101, 257, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Reshiram - Earth Power - Event
  (643, 64300, 414, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Meloetta - Celebrate - Event
  (648, 64800, 606, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Yveltal - Heat Wave - Event
  (717, 71700, 257, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Yveltal - Tailwind - Event
  (717, 71700, 366, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Zygarde - Extreme Speed - Tutor
  (718, 71800, 245, 15, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 45),
  -- Zygarde - Dragon Dance - Tutor
  (718, 71800, 349, 15, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 46),
  -- Zygarde - Thousand Arrows - Tutor
  (718, 71800, 614, 15, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 47),
  -- Zygarde - Thousand Waves - Tutor
  (718, 71800, 615, 15, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 48),
  -- Zygarde - Core Enforcer - Tutor
  (718, 71800, 687, 15, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 49),
  -- Zygarde (10% Forme) - Extreme Speed - Tutor
  (718, 71801, 245, 15, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 45),
  -- Zygarde (10% Forme) - Dragon Dance - Tutor
  (718, 71801, 349, 15, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 46),
  -- Zygarde (10% Forme) - Thousand Arrows - Tutor
  (718, 71801, 614, 15, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 47),
  -- Zygarde (10% Forme) - Thousand Waves - Tutor
  (718, 71801, 615, 15, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 48),
  -- Zygarde (10% Forme) - Core Enforcer - Tutor
  (718, 71801, 687, 15, NULL, 6, NULL, NULL, NULL, 'Taught with the Zygarde Cube.', 49),
  -- Decidueye - Shadow Sneak - Event
  (724, 72400, 425, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Decidueye - Phantom Force - Event
  (724, 72400, 566, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Incineroar - Fake Out - Event
  (727, 72700, 252, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Primarina - Perish Song - Event
  (730, 73000, 195, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Primarina - Icy Wind - Event
  (730, 73000, 196, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Lycanroc (Midnight) - Sucker Punch - Event
  (745, 74501, 389, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Lycanroc (Midnight) - Fire Fang - Event
  (745, 74501, 424, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Salazzle - Fake Out - Event
  (758, 75800, 252, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Comfey - Celebrate - Event
  (764, 76400, 606, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Oranguru - Ally Switch - Event
  (765, 76500, 502, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Passimian - Knock Off - Event
  (766, 76600, 282, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Passimian - Gunk Shot - Event
  (766, 76600, 441, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Mimikyu - Trick - Event
  (778, 77800, 271, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Mimikyu - Snatch - Event
  (778, 77800, 289, 15, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63);

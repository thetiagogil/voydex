-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Black / White moves a Pokémon only knows from an event, a set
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
  -- Bulbasaur - False Swipe - Event
  (1, 100, 206, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Bulbasaur - Weather Ball - Event
  (1, 100, 311, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Bulbasaur - Block - Event
  (1, 100, 335, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Bulbasaur - Frenzy Plant - Event
  (1, 100, 338, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Charmander - False Swipe - Event
  (4, 400, 206, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Charmander - Blast Burn - Event
  (4, 400, 307, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Charmander - Block - Event
  (4, 400, 335, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Charmander - Acrobatics - Event
  (4, 400, 512, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Squirtle - False Swipe - Event
  (7, 700, 206, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Squirtle - Follow Me - Event
  (7, 700, 266, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Squirtle - Hydro Cannon - Event
  (7, 700, 308, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Squirtle - Block - Event
  (7, 700, 335, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Butterfree - Air Cutter - Event
  (12, 1200, 314, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 47),
  -- Butterfree - Roost - Event
  (12, 1200, 355, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Beedrill - Fury Cutter - Event
  (15, 1500, 210, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 45),
  -- Beedrill - Air Cutter - Event
  (15, 1500, 314, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 46),
  -- Pidgey - Secret Power - Event
  (16, 1600, 290, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 44),
  -- Pidgeot - Sky Attack - Event
  (18, 1800, 143, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Rattata - Iron Tail - Event
  (19, 1900, 231, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Ekans - Dark Pulse - Event
  (23, 2300, 399, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Pikachu - Fly - Event
  (25, 2500, 19, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Pikachu - Sing - Event
  (25, 2500, 47, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Pikachu - Encore - Event
  (25, 2500, 227, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Pikachu - Iron Tail - Event
  (25, 2500, 231, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Pikachu - Extreme Speed - Event
  (25, 2500, 245, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Pikachu - Teeter Dance - Event
  (25, 2500, 298, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Pikachu - Volt Tackle - Event
  (25, 2500, 344, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Sandshrew - Super Fang - Event
  (27, 2700, 162, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Nidoran F - Super Fang - Event
  (29, 2900, 162, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Nidoran F - Sucker Punch - Event
  (29, 2900, 389, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Nidoran M - Super Fang - Event
  (32, 3200, 162, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Vulpix - Dark Pulse - Event
  (37, 3700, 399, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Ninetales - Heat Wave - Event
  (38, 3800, 257, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Zubat - Super Fang - Event
  (41, 4100, 162, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 52),
  -- Paras - Synthesis - Event
  (46, 4600, 235, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Diglett - Stealth Rock - Event
  (50, 5000, 446, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 55),
  -- Meowth - Sing - Event
  (52, 5200, 47, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Meowth - Secret Power - Event
  (52, 5200, 290, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 63),
  -- Psyduck - Brine - Event
  (54, 5400, 362, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 64),
  -- Mankey - Thunder Punch - Event
  (56, 5600, 9, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 68),
  -- Growlithe - Endure - Event
  (58, 5800, 203, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 60),
  -- Poliwag - Sleep Talk - Event
  (60, 6000, 214, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 50),
  -- Poliwhirl - Haze - Event
  (61, 6100, 114, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 45),
  -- Poliwhirl - Water Pulse - Event
  (61, 6100, 352, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 46),
  -- Abra - Gravity - Event
  (63, 6300, 356, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Machop - Helping Hand - Event
  (66, 6600, 270, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 65),
  -- Bellsprout - Seed Bomb - Event
  (69, 6900, 402, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 50),
  -- Tentacool - Giga Drain - Event
  (72, 7200, 202, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Ponyta - Heat Wave - Event
  (77, 7700, 257, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Slowpoke - Brine - Event
  (79, 7900, 362, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 68),
  -- Magnemite - Recycle - Event
  (81, 8100, 278, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 43),
  -- Magnemite - Gravity - Event
  (81, 8100, 356, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 44),
  -- Doduo - Roost - Event
  (84, 8400, 355, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 43),
  -- Shellder - Icy Wind - Event
  (90, 9000, 196, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 49),
  -- Cloyster - Icicle Spear - Event
  (91, 9100, 333, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Cloyster - Rock Blast - Event
  (91, 9100, 350, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Cloyster - Razor Shell - Event
  (91, 9100, 534, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Gastly - Sludge Wave - Event
  (92, 9200, 482, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 59),
  -- Drowzee - Drain Punch - Event
  (96, 9600, 409, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 64),
  -- Krabby - Secret Power - Event
  (98, 9800, 290, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 59),
  -- Voltorb - Signal Beam - Event
  (100, 10000, 324, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 41),
  -- Voltorb - Natural Gift - Event
  (100, 10000, 363, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 42),
  -- Cubone - Low Kick - Event
  (104, 10400, 67, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 61),
  -- Lickitung - Rock Climb - Event
  (108, 10800, 431, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 71),
  -- Koffing - Dark Pulse - Event
  (109, 10900, 399, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Koffing - Sludge Wave - Event
  (109, 10900, 482, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Rhyhorn - Double-Edge - Event
  (111, 11100, 38, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 64),
  -- Tangela - Seed Bomb - Event
  (114, 11400, 402, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Kangaskhan - Drain Punch - Event
  (115, 11500, 409, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 75),
  -- Seaking - Endure - Event
  (119, 11900, 203, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 40),
  -- Seaking - Sleep Talk - Event
  (119, 11900, 214, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 41),
  -- Staryu - Icy Wind - Event
  (120, 12000, 196, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 45),
  -- Staryu - Recycle - Event
  (120, 12000, 278, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 46),
  -- Mr. Mime - Skill Swap - Event
  (122, 12200, 285, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 78),
  -- Scyther - Tailwind - Event
  (123, 12300, 366, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Tauros - Iron Tail - Event
  (128, 12800, 231, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 52),
  -- Tauros - Rock Climb - Event
  (128, 12800, 431, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 53),
  -- Magikarp - Hydro Pump - Event
  (129, 12900, 56, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 4),
  -- Magikarp - Bounce - Event
  (129, 12900, 340, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon or the Dream World.', 5),
  -- Lapras - Icy Wind - Event
  (131, 13100, 196, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 61),
  -- Eevee - Sing - Event
  (133, 13300, 47, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Eevee - Swift - Event
  (133, 13300, 129, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 45),
  -- Omanyte - Icy Wind - Event
  (138, 13800, 196, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Kabuto - Stealth Rock - Event
  (140, 14000, 446, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 52),
  -- Aerodactyl - Stealth Rock - Event
  (142, 14200, 446, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 66),
  -- Snorlax - Fire Punch - Event
  (143, 14300, 7, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 68),
  -- Snorlax - Recycle - Event
  (143, 14300, 278, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 69),
  -- Dragonite - Extreme Speed - Event
  (149, 14900, 245, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon or the Dream World.', 72),
  -- Mewtwo - Electro Ball - Event
  (150, 15000, 486, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Mewtwo - Heal Pulse - Event
  (150, 15000, 505, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 79),
  -- Mewtwo - Hurricane - Event
  (150, 15000, 542, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Sentret - Endure - Event
  (161, 16100, 203, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 60),
  -- Hoothoot - Recycle - Event
  (163, 16300, 278, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 53),
  -- Ledyba - Thunder Punch - Event
  (165, 16500, 9, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 52),
  -- Spinarak - Bug Bite - Event
  (167, 16700, 450, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 50),
  -- Cleffa - Sleep Talk - Event
  (173, 17300, 214, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 54),
  -- Igglybuff - Helping Hand - Event
  (174, 17400, 270, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 51),
  -- Togepi - Uproar - Event
  (175, 17500, 253, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 62),
  -- Natu - Giga Drain - Event
  (177, 17700, 202, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 62),
  -- Mareep - Reflect - Event
  (179, 17900, 115, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 46),
  -- Mareep - Shock Wave - Event
  (179, 17900, 351, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 47),
  -- Marill - Ice Punch - Event
  (183, 18300, 8, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 52),
  -- Sudowoodo - Role Play - Event
  (185, 18500, 272, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 59),
  -- Jumpluff - False Swipe - Event
  (189, 18900, 206, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 47),
  -- Aipom - Fire Punch - Event
  (190, 19000, 7, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 66),
  -- Sunkern - Earth Power - Event
  (191, 19100, 414, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Yanma - Giga Drain - Event
  (193, 19300, 202, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Wooper - Aqua Tail - Event
  (194, 19400, 401, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Misdreavus - Inferno - Event
  (200, 20000, 517, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 61),
  -- Wobbuffet - Charm - Event
  (202, 20200, 204, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 5),
  -- Wobbuffet - Encore - Event
  (202, 20200, 227, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 6),
  -- Pineco - Gravity - Event
  (204, 20400, 356, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 55),
  -- Dunsparce - Stealth Rock - Event
  (206, 20600, 446, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 69),
  -- Gligar - Tailwind - Event
  (207, 20700, 366, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 71),
  -- Qwilfish - Secret Power - Event
  (211, 21100, 290, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 59),
  -- Scizor - Steel Wing - Event
  (212, 21200, 211, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 53),
  -- Scizor - Roost - Event
  (212, 21200, 355, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Scizor - Bug Bite - Event
  (212, 21200, 450, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Shuckle - Shell Smash - Event
  (213, 21300, 504, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 55),
  -- Sneasel - Low Kick - Event
  (215, 21500, 67, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 73),
  -- Teddiursa - Focus Punch - Event
  (216, 21600, 264, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 65),
  -- Corsola - Stealth Rock - Event
  (222, 22200, 446, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 64),
  -- Remoraid - Brine - Event
  (223, 22300, 362, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 55),
  -- Delibird - Focus Punch - Event
  (225, 22500, 264, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 36),
  -- Mantine - Air Cutter - Event
  (226, 22600, 314, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Skarmory - Roost - Event
  (227, 22700, 355, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Houndour - Dark Pulse - Event
  (228, 22800, 399, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 62),
  -- Kingdra - Muddy Water - Event
  (230, 23000, 330, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Phanpy - Seed Bomb - Event
  (231, 23100, 402, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 47),
  -- Stantler - Skill Swap - Event
  (234, 23400, 285, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 65),
  -- Smeargle - Spore - Event
  (235, 23500, 147, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 11),
  -- Smeargle - False Swipe - Event
  (235, 23500, 206, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 12),
  -- Smeargle - Mean Look - Event
  (235, 23500, 212, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 13),
  -- Smeargle - Sleep Talk - Event
  (235, 23500, 214, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 14),
  -- Smeargle - Odor Sleuth - Event
  (235, 23500, 316, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 15),
  -- Smeargle - Captivate - Event
  (235, 23500, 445, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 16),
  -- Hitmontop - Fake Out - Event
  (237, 23700, 252, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Hitmontop - Helping Hand - Event
  (237, 23700, 270, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Hitmontop - Sucker Punch - Event
  (237, 23700, 389, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Smoochum - Skill Swap - Event
  (238, 23800, 285, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Elekid - Magnet Rise - Event
  (239, 23900, 393, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 51),
  -- Magby - Heat Wave - Event
  (240, 24000, 257, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 50),
  -- Miltank - Iron Tail - Event
  (241, 24100, 231, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 66),
  -- Larvitar - Superpower - Event
  (246, 24600, 276, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Tyranitar - Seismic Toss - Event
  (248, 24800, 69, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 72),
  -- Sceptile - Dragon Pulse - Event
  (254, 25400, 406, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Blaziken - Thunder Punch - Event
  (257, 25700, 9, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Swampert - Hydro Pump - Event
  (260, 26000, 56, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Poochyena - Dark Pulse - Event
  (261, 26100, 399, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 53),
  -- Zigzagoon - Last Resort - Event
  (263, 26300, 387, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Wurmple - Snore - Event
  (265, 26500, 173, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 5),
  -- Lotad - Water Pulse - Event
  (270, 27000, 352, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Ludicolo - Hydro Pump - Event
  (272, 27200, 56, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Ludicolo - Giga Drain - Event
  (272, 27200, 202, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Ludicolo - Fake Out - Event
  (272, 27200, 252, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Taillow - Endure - Event
  (276, 27600, 203, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 43),
  -- Taillow - Tailwind - Event
  (276, 27600, 366, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 44),
  -- Wingull - Shock Wave - Event
  (278, 27800, 351, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 46),
  -- Ralts - Helping Hand - Event
  (280, 28000, 270, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 63),
  -- Surskit - Giga Drain - Event
  (283, 28300, 202, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 42),
  -- Slakoth - Sucker Punch - Event
  (287, 28700, 389, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 58),
  -- Whismur - Zen Headbutt - Event
  (293, 29300, 428, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Makuhita - Ice Punch - Event
  (296, 29600, 8, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 63),
  -- Nosepass - Ancient Power - Event
  (299, 29900, 246, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 51),
  -- Sableye - Spite - Event
  (302, 30200, 180, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 71),
  -- Sableye - Octazooka - Event
  (302, 30200, 190, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 72),
  -- Sableye - Tickle - Event
  (302, 30200, 321, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Mawile - Ice Punch - Event
  (303, 30300, 8, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 69),
  -- Meditite - Endure - Event
  (307, 30700, 203, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 66),
  -- Electrike - Signal Beam - Event
  (309, 30900, 324, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 54),
  -- Plusle - Signal Beam - Event
  (311, 31100, 324, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Minun - Signal Beam - Event
  (312, 31200, 324, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Volbeat - Tailwind - Event
  (313, 31300, 366, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 51),
  -- Illumise - Tailwind - Event
  (314, 31400, 366, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 51),
  -- Roselia - Swift - Event
  (315, 31500, 129, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 54),
  -- Gulpin - Giga Drain - Event
  (316, 31600, 202, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 47),
  -- Carvanha - Dark Pulse - Event
  (318, 31800, 399, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 46),
  -- Torkoal - Stealth Rock - Event
  (324, 32400, 446, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 58),
  -- Spoink - Recycle - Event
  (325, 32500, 278, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 58),
  -- Spinda - Superpower - Event
  (327, 32700, 276, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 61),
  -- Trapinch - Giga Drain - Event
  (328, 32800, 202, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 47),
  -- Cacnea - Thunder Punch - Event
  (331, 33100, 9, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Altaria - False Swipe - Event
  (334, 33400, 206, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Zangoose - Low Kick - Event
  (335, 33500, 67, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 73),
  -- Seviper - Aqua Tail - Event
  (336, 33600, 401, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 58),
  -- Lunatone - Moonlight - Event
  (337, 33700, 236, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Lunatone - Earth Power - Event
  (337, 33700, 414, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 58),
  -- Solrock - Morning Sun - Event
  (338, 33800, 234, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 61),
  -- Solrock - Zen Headbutt - Event
  (338, 33800, 428, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 62),
  -- Barboach - Sleep Talk - Event
  (339, 33900, 214, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 49),
  -- Baltoy - Gravity - Event
  (343, 34300, 356, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 58),
  -- Baltoy - Zen Headbutt - Event
  (343, 34300, 428, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 59),
  -- Lileep - Giga Drain - Event
  (345, 34500, 202, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 47),
  -- Anorith - Stealth Rock - Event
  (347, 34700, 446, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 49),
  -- Milotic - Mirror Coat - Event
  (350, 35000, 243, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Castform - Water Pulse - Event
  (351, 35100, 352, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 53),
  -- Kecleon - Reflect Type - Event
  (352, 35200, 513, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 72),
  -- Shuppet - Pain Split - Event
  (353, 35300, 220, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 58),
  -- Banette - Cotton Guard - Event
  (354, 35400, 538, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 55),
  -- Duskull - Trick - Event
  (355, 35500, 271, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Tropius - Silver Wind - Event
  (357, 35700, 318, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 58),
  -- Chimecho - Hyper Voice - Event
  (358, 35800, 304, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Absol - Superpower - Event
  (359, 35900, 276, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 85),
  -- Snorunt - Water Pulse - Event
  (361, 36100, 352, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 43),
  -- Spheal - Aqua Tail - Event
  (363, 36300, 401, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 53),
  -- Walrein - Brine - Event
  (365, 36500, 362, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Clamperl - Captivate - Event
  (366, 36600, 445, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 37),
  -- Relicanth - Earth Power - Event
  (369, 36900, 414, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 60),
  -- Luvdisc - Icy Wind - Event
  (370, 37000, 196, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 46),
  -- Bagon - Outrage - Event
  (371, 37100, 200, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 52),
  -- Salamence - Outrage - Event
  (373, 37300, 200, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Salamence - Dragon Dance - Event
  (373, 37300, 349, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Beldum - Zen Headbutt - Event
  (374, 37400, 428, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 2),
  -- Beldum - Iron Head - Event
  (374, 37400, 442, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 3),
  -- Metagross - Ice Punch - Event
  (376, 37600, 8, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Metagross - Double-Edge - Event
  (376, 37600, 38, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 58),
  -- Rayquaza - V-create - Event
  (384, 38400, 557, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Jirachi - Follow Me - Event
  (385, 38500, 266, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Jirachi - Meteor Mash - Event
  (385, 38500, 309, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Jirachi - Draco Meteor - Event
  (385, 38500, 434, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Deoxys - Dark Pulse - Event
  (386, 38600, 399, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Deoxys - Nasty Plot - Event
  (386, 38600, 417, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Deoxys (Attack) - Dark Pulse - Event
  (386, 38601, 399, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Deoxys (Attack) - Nasty Plot - Event
  (386, 38601, 417, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Deoxys (Defense) - Dark Pulse - Event
  (386, 38602, 399, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Deoxys (Defense) - Nasty Plot - Event
  (386, 38602, 417, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Deoxys (Speed) - Dark Pulse - Event
  (386, 38603, 399, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Deoxys (Speed) - Nasty Plot - Event
  (386, 38603, 417, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Torterra - Outrage - Event
  (389, 38900, 200, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Piplup - Sing - Event
  (393, 39300, 47, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Staravia - Feather Dance - Event
  (397, 39700, 297, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 36),
  -- Staravia - Tailwind - Event
  (397, 39700, 366, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 37),
  -- Bidoof - Secret Power - Event
  (399, 39900, 290, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 56),
  -- Kricketot - Uproar - Event
  (401, 40100, 253, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 5),
  -- Kricketot - Endeavor - Event
  (401, 40100, 283, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 6),
  -- Shinx - Magnet Rise - Event
  (403, 40300, 393, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 50),
  -- Cranidos - Fire Punch - Event
  (408, 40800, 7, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 61),
  -- Burmy - Snore - Event
  (412, 41200, 173, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 5),
  -- Combee - Air Cutter - Event
  (415, 41500, 314, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 4),
  -- Combee - Tailwind - Event
  (415, 41500, 366, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 5),
  -- Pachirisu - Shock Wave - Event
  (417, 41700, 351, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 53),
  -- Buizel - Water Pulse - Event
  (418, 41800, 352, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 53),
  -- Cherubi - Bullet Seed - Event
  (420, 42000, 331, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 44),
  -- Shellos - Secret Power - Event
  (422, 42200, 290, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 45),
  -- Drifloon - Skill Swap - Event
  (425, 42500, 285, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Buneary - Drain Punch - Event
  (427, 42700, 409, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 59),
  -- Glameow - Secret Power - Event
  (431, 43100, 290, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Stunky - Sucker Punch - Event
  (434, 43400, 389, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 58),
  -- Bronzor - Skill Swap - Event
  (436, 43600, 285, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 52),
  -- Bronzor - Gravity - Event
  (436, 43600, 356, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 53),
  -- Chatot - Role Play - Event
  (441, 44100, 272, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 48),
  -- Spiritomb - Icy Wind - Event
  (442, 44200, 196, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 54),
  -- Spiritomb - Silver Wind - Event
  (442, 44200, 318, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Gible - Endure - Event
  (443, 44300, 203, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 57),
  -- Garchomp - Outrage - Event
  (445, 44500, 200, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Riolu - Focus Punch - Event
  (447, 44700, 264, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 60),
  -- Lucario - Bullet Punch - Event
  (448, 44800, 418, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon or the Dream World.', 61),
  -- Hippopotas - Superpower - Event
  (449, 44900, 276, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 44),
  -- Skorupi - Aqua Tail - Event
  (451, 45100, 401, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 63),
  -- Croagunk - Gunk Shot - Event
  (453, 45300, 441, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 69),
  -- Carnivine - Gastro Acid - Event
  (455, 45500, 380, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 51),
  -- Snover - Giga Drain - Event
  (459, 45900, 202, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 49),
  -- Togekiss - Present - Event
  (468, 46800, 217, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 46),
  -- Rotom - Signal Beam - Event
  (479, 47900, 324, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 42),
  -- Rotom (Heat) - Signal Beam - Event
  (479, 47901, 324, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 42),
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 11, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 43),
  -- Rotom (Wash) - Signal Beam - Event
  (479, 47902, 324, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 42),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 11, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 43),
  -- Rotom (Frost) - Signal Beam - Event
  (479, 47903, 324, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 42),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 11, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 43),
  -- Rotom (Fan) - Signal Beam - Event
  (479, 47904, 324, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 42),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 11, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 43),
  -- Rotom (Mow) - Signal Beam - Event
  (479, 47905, 324, 11, NULL, 10, NULL, NULL, NULL, 'From the Dream World.', 42),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 11, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 43),
  -- Dialga - Dragon Pulse - Event
  (483, 48300, 406, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Giratina - Dragon Pulse - Event
  (487, 48700, 406, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Giratina (Origin) - Dragon Pulse - Event
  (487, 48701, 406, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Victini - Glaciate - Event
  (494, 49400, 549, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Victini - Bolt Strike - Event
  (494, 49400, 550, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Victini - Blue Flare - Event
  (494, 49400, 551, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 65),
  -- Victini - V-create - Event
  (494, 49400, 557, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Victini - Fusion Flare - Event
  (494, 49400, 558, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Victini - Fusion Bolt - Event
  (494, 49400, 559, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Snivy - Synthesis - Event
  (495, 49500, 235, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Snivy - Aromatherapy - Event
  (495, 49500, 312, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Samurott - Superpower - Event
  (503, 50300, 276, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Liepard - Encore - Event
  (510, 51000, 227, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Liepard - Foul Play - Event
  (510, 51000, 492, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Audino - Present - Event
  (531, 53100, 217, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 70),
  -- Whimsicott - Giga Drain - Event
  (547, 54700, 202, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Whimsicott - Beat Up - Event
  (547, 54700, 251, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Whimsicott - Helping Hand - Event
  (547, 54700, 270, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Scrafty - Fire Punch - Event
  (560, 56000, 7, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Scrafty - Drain Punch - Event
  (560, 56000, 409, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Chandelure - Heat Wave - Event
  (609, 60900, 257, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Volcarona - Morning Sun - Event
  (637, 63700, 234, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Reshiram - Mist - Event
  (643, 64300, 54, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Zekrom - Haze - Event
  (644, 64400, 114, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Genesect - Extreme Speed - Event
  (649, 64900, 245, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Genesect - Blaze Kick - Event
  (649, 64900, 299, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Genesect - Shift Gear - Event
  (649, 64900, 508, 11, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59);

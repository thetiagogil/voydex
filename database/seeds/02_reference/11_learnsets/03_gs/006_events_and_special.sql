-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Gold / Silver moves a Pokémon only knows from an event, a set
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
  -- Bulbasaur - Ancient Power - Event
  (1, 100, 246, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Charmander - Crunch - Event
  (4, 400, 242, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Squirtle - Zap Cannon - Event
  (7, 700, 192, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Spearow - Sonic Boom - Event
  (21, 2100, 49, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Nidoran F - Lovely Kiss - Event
  (29, 2900, 142, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Nidoran F - Sweet Kiss - Event
  (29, 2900, 186, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Nidoran F - Moonlight - Event
  (29, 2900, 236, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Nidoran M - Lovely Kiss - Event
  (32, 3200, 142, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Nidoran M - Sweet Kiss - Event
  (32, 3200, 186, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Nidoran M - Morning Sun - Event
  (32, 3200, 234, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Zubat - Flail - Event
  (41, 4100, 175, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 32),
  -- Oddish - Leech Seed - Event
  (43, 4300, 73, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 33),
  -- Paras - Synthesis - Event
  (46, 4600, 235, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Psyduck - Petal Dance - Event
  (54, 5400, 80, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Psyduck - Tri Attack - Event
  (54, 5400, 161, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Poliwag - Growth - Event
  (60, 6000, 74, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Poliwag - Lovely Kiss - Event
  (60, 6000, 142, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Poliwag - Sweet Kiss - Event
  (60, 6000, 186, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Abra - Foresight - Event
  (63, 6300, 193, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 33),
  -- Machop - Thrash - Event
  (66, 6600, 37, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Machop - False Swipe - Event
  (66, 6600, 206, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Bellsprout - Lovely Kiss - Event
  (69, 6900, 142, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Bellsprout - Sweet Kiss - Event
  (69, 6900, 186, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Tentacool - Confuse Ray - Event
  (72, 7200, 109, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Geodude - Rapid Spin - Event
  (74, 7400, 229, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Ponyta - Low Kick - Event
  (77, 7700, 67, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Magnemite - Agility - Event
  (81, 8100, 97, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 28),
  -- Farfetch'd - Fury Cutter - Event
  (83, 8300, 210, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Farfetch'd - Baton Pass - Event
  (83, 8300, 226, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Doduo - Low Kick - Event
  (84, 8400, 67, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 33),
  -- Seel - Flail - Event
  (86, 8600, 175, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Onix - Sharpen - Event
  (95, 9500, 159, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Drowzee - Amnesia - Event
  (96, 9600, 133, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Krabby - Metal Claw - Event
  (98, 9800, 232, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Voltorb - Agility - Event
  (100, 10000, 97, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 29),
  -- Exeggcute - Sweet Scent - Event
  (102, 10200, 230, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Cubone - Fury Attack - Event
  (104, 10400, 31, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Lickitung - Double Slap - Event
  (108, 10800, 3, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Chansey - Sweet Scent - Event
  (113, 11300, 230, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Tangela - Synthesis - Event
  (114, 11400, 235, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Kangaskhan - Feint Attack - Event
  (115, 11500, 185, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Horsea - Haze - Event
  (116, 11600, 114, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Goldeen - Swords Dance - Event
  (118, 11800, 14, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 32),
  -- Staryu - Twister - Event
  (120, 12000, 239, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Mr. Mime - Mind Reader - Event
  (122, 12200, 170, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Scyther - Sonic Boom - Event
  (123, 12300, 49, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Pinsir - Rock Throw - Event
  (127, 12700, 88, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 32),
  -- Tauros - Quick Attack - Event
  (128, 12800, 98, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Magikarp - Bubble - Event
  (129, 12900, 145, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 4),
  -- Magikarp - Reversal - Event
  (129, 12900, 179, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 5),
  -- Lapras - Bite - Event
  (131, 13100, 44, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Lapras - Future Sight - Event
  (131, 13100, 248, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Eevee - Growth - Event
  (133, 13300, 74, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 32),
  -- Porygon - Barrier - Event
  (137, 13700, 112, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Omanyte - Rock Throw - Event
  (138, 13800, 88, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Kabuto - Rock Throw - Event
  (140, 14000, 88, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Aerodactyl - Rock Throw - Event
  (142, 14200, 88, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Snorlax - Lovely Kiss - Event
  (143, 14300, 142, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Snorlax - Splash - Event
  (143, 14300, 150, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Snorlax - Sweet Kiss - Event
  (143, 14300, 186, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Dratini - Hydro Pump - Event
  (147, 14700, 56, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Chikorita - Petal Dance - Event
  (152, 15200, 80, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Cyndaquil - Double-Edge - Event
  (155, 15500, 38, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Totodile - Submission - Event
  (158, 15800, 66, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Sentret - Dizzy Punch - Event
  (161, 16100, 146, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Hoothoot - Night Shade - Event
  (163, 16300, 101, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Ledyba - Barrier - Event
  (165, 16500, 112, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Spinarak - Growth - Event
  (167, 16700, 74, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Chinchou - Light Screen - Event
  (170, 17000, 113, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 33),
  -- Pichu - Sing - Event
  (172, 17200, 47, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Pichu - Petal Dance - Event
  (172, 17200, 80, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Pichu - Dizzy Punch - Event
  (172, 17200, 146, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Pichu - Scary Face - Event
  (172, 17200, 184, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Cleffa - Petal Dance - Event
  (173, 17300, 80, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Cleffa - Swift - Event
  (173, 17300, 129, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Cleffa - Scary Face - Event
  (173, 17300, 184, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Igglybuff - Petal Dance - Event
  (174, 17400, 80, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Igglybuff - Mimic - Event
  (174, 17400, 102, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Igglybuff - Scary Face - Event
  (174, 17400, 184, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Natu - Safeguard - Event
  (177, 17700, 219, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Marill - Hydro Pump - Event
  (183, 18300, 56, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Marill - Dizzy Punch - Event
  (183, 18300, 146, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Marill - Scary Face - Event
  (183, 18300, 184, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Sudowoodo - Substitute - Event
  (185, 18500, 164, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Hoppip - Agility - Event
  (187, 18700, 97, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Aipom - Mimic - Event
  (190, 19000, 102, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Sunkern - Splash - Event
  (191, 19100, 150, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 27),
  -- Yanma - Sweet Kiss - Event
  (193, 19300, 186, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Yanma - Steel Wing - Event
  (193, 19300, 211, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Wooper - Scary Face - Event
  (194, 19400, 184, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Wooper - Belly Drum - Event
  (194, 19400, 187, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Murkrow - Beat Up - Event
  (198, 19800, 251, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Misdreavus - Hypnosis - Event
  (200, 20000, 95, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Wobbuffet - Mimic - Event
  (202, 20200, 102, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 5),
  -- Pineco - Substitute - Event
  (204, 20400, 164, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Dunsparce - Fury Attack - Event
  (206, 20600, 31, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Dunsparce - Horn Drill - Event
  (206, 20600, 32, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Gligar - Earthquake - Event
  (207, 20700, 89, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Snubbull - Lovely Kiss - Event
  (209, 20900, 142, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Qwilfish - Double-Edge - Event
  (211, 21100, 38, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Heracross - Seismic Toss - Event
  (214, 21400, 69, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Sneasel - Moonlight - Event
  (215, 21500, 236, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Teddiursa - Sweet Scent - Event
  (216, 21600, 230, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Swinub - Whirlwind - Event
  (220, 22000, 18, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Remoraid - Mist - Event
  (223, 22300, 54, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Remoraid - Amnesia - Event
  (223, 22300, 133, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Delibird - Pay Day - Event
  (225, 22500, 6, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 29),
  -- Delibird - Spikes - Event
  (225, 22500, 191, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 30),
  -- Mantine - Gust - Event
  (226, 22600, 16, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Skarmory - Fury Cutter - Event
  (227, 22700, 210, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 33),
  -- Phanpy - Absorb - Event
  (231, 23100, 71, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Phanpy - Encore - Event
  (231, 23100, 227, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Stantler - Safeguard - Event
  (234, 23400, 219, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Tyrogue - Rage - Event
  (236, 23600, 99, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 27),
  -- Smoochum - Petal Dance - Event
  (238, 23800, 80, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Smoochum - Metronome - Event
  (238, 23800, 118, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Elekid - Dizzy Punch - Event
  (239, 23900, 146, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Elekid - Pursuit - Event
  (239, 23900, 228, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Magby - Feint Attack - Event
  (240, 24000, 185, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Miltank - Mega Kick - Event
  (241, 24100, 25, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Larvitar - Rage - Event
  (246, 24600, 99, 3, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38);

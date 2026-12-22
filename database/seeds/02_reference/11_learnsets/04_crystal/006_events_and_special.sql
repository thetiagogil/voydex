-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Crystal moves a Pokémon only knows from an event, a set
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
  (1, 100, 246, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Charmander - Crunch - Event
  (4, 400, 242, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Squirtle - Zap Cannon - Event
  (7, 700, 192, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Spearow - Sonic Boom - Event
  (21, 2100, 49, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Nidoran F - Lovely Kiss - Event
  (29, 2900, 142, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Nidoran F - Sweet Kiss - Event
  (29, 2900, 186, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Nidoran F - Moonlight - Event
  (29, 2900, 236, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Nidoran M - Lovely Kiss - Event
  (32, 3200, 142, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Nidoran M - Sweet Kiss - Event
  (32, 3200, 186, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Nidoran M - Morning Sun - Event
  (32, 3200, 234, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Zubat - Flail - Event
  (41, 4100, 175, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 32),
  -- Oddish - Leech Seed - Event
  (43, 4300, 73, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 33),
  -- Paras - Synthesis - Event
  (46, 4600, 235, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Psyduck - Petal Dance - Event
  (54, 5400, 80, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Psyduck - Tri Attack - Event
  (54, 5400, 161, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Poliwag - Growth - Event
  (60, 6000, 74, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Poliwag - Lovely Kiss - Event
  (60, 6000, 142, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Poliwag - Sweet Kiss - Event
  (60, 6000, 186, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Abra - Foresight - Event
  (63, 6300, 193, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 33),
  -- Machop - Thrash - Event
  (66, 6600, 37, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Machop - False Swipe - Event
  (66, 6600, 206, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Bellsprout - Lovely Kiss - Event
  (69, 6900, 142, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Bellsprout - Sweet Kiss - Event
  (69, 6900, 186, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Tentacool - Confuse Ray - Event
  (72, 7200, 109, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Geodude - Rapid Spin - Event
  (74, 7400, 229, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Ponyta - Low Kick - Event
  (77, 7700, 67, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Magnemite - Agility - Event
  (81, 8100, 97, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 29),
  -- Farfetch'd - Fury Cutter - Event
  (83, 8300, 210, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Farfetch'd - Baton Pass - Event
  (83, 8300, 226, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Doduo - Low Kick - Event
  (84, 8400, 67, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 33),
  -- Seel - Flail - Event
  (86, 8600, 175, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Onix - Sharpen - Event
  (95, 9500, 159, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Drowzee - Amnesia - Event
  (96, 9600, 133, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Krabby - Metal Claw - Event
  (98, 9800, 232, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Voltorb - Agility - Event
  (100, 10000, 97, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 30),
  -- Exeggcute - Sweet Scent - Event
  (102, 10200, 230, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Cubone - Fury Attack - Event
  (104, 10400, 31, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Lickitung - Double Slap - Event
  (108, 10800, 3, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Chansey - Sweet Scent - Event
  (113, 11300, 230, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Tangela - Synthesis - Event
  (114, 11400, 235, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Kangaskhan - Feint Attack - Event
  (115, 11500, 185, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Horsea - Haze - Event
  (116, 11600, 114, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Goldeen - Swords Dance - Event
  (118, 11800, 14, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 33),
  -- Staryu - Twister - Event
  (120, 12000, 239, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Mr. Mime - Mind Reader - Event
  (122, 12200, 170, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Scyther - Sonic Boom - Event
  (123, 12300, 49, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Pinsir - Rock Throw - Event
  (127, 12700, 88, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 32),
  -- Tauros - Quick Attack - Event
  (128, 12800, 98, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Magikarp - Bubble - Event
  (129, 12900, 145, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 4),
  -- Magikarp - Reversal - Event
  (129, 12900, 179, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 5),
  -- Lapras - Bite - Event
  (131, 13100, 44, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Lapras - Future Sight - Event
  (131, 13100, 248, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Eevee - Growth - Event
  (133, 13300, 74, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 32),
  -- Porygon - Barrier - Event
  (137, 13700, 112, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Omanyte - Rock Throw - Event
  (138, 13800, 88, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Kabuto - Rock Throw - Event
  (140, 14000, 88, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Aerodactyl - Rock Throw - Event
  (142, 14200, 88, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Snorlax - Lovely Kiss - Event
  (143, 14300, 142, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Snorlax - Splash - Event
  (143, 14300, 150, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Snorlax - Sweet Kiss - Event
  (143, 14300, 186, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Dratini - Hydro Pump - Event
  (147, 14700, 56, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Dratini - Extreme Speed - Special
  (147, 14700, 245, 4, NULL, 12, NULL, NULL, NULL, 'From the Dragon''s Den gift.', 45),
  -- Chikorita - Petal Dance - Event
  (152, 15200, 80, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Cyndaquil - Double-Edge - Event
  (155, 15500, 38, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Totodile - Submission - Event
  (158, 15800, 66, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Sentret - Dizzy Punch - Event
  (161, 16100, 146, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Hoothoot - Night Shade - Event
  (163, 16300, 101, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Ledyba - Barrier - Event
  (165, 16500, 112, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Spinarak - Growth - Event
  (167, 16700, 74, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Chinchou - Light Screen - Event
  (170, 17000, 113, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Pichu - Sing - Event
  (172, 17200, 47, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Pichu - Petal Dance - Event
  (172, 17200, 80, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Pichu - Scary Face - Event
  (172, 17200, 184, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Pichu - Dizzy Punch - Special
  (172, 17200, 146, 4, NULL, 12, NULL, NULL, NULL, 'From an event Pokémon or the Odd Egg.', 39),
  -- Cleffa - Petal Dance - Event
  (173, 17300, 80, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Cleffa - Swift - Event
  (173, 17300, 129, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Cleffa - Scary Face - Event
  (173, 17300, 184, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Cleffa - Dizzy Punch - Special
  (173, 17300, 146, 4, NULL, 12, NULL, NULL, NULL, 'From the Odd Egg.', 47),
  -- Igglybuff - Petal Dance - Event
  (174, 17400, 80, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Igglybuff - Mimic - Event
  (174, 17400, 102, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Igglybuff - Scary Face - Event
  (174, 17400, 184, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Igglybuff - Dizzy Punch - Special
  (174, 17400, 146, 4, NULL, 12, NULL, NULL, NULL, 'From the Odd Egg.', 43),
  -- Natu - Safeguard - Event
  (177, 17700, 219, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Marill - Hydro Pump - Event
  (183, 18300, 56, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Marill - Dizzy Punch - Event
  (183, 18300, 146, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Marill - Scary Face - Event
  (183, 18300, 184, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Sudowoodo - Substitute - Event
  (185, 18500, 164, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Hoppip - Agility - Event
  (187, 18700, 97, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Aipom - Mimic - Event
  (190, 19000, 102, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Sunkern - Splash - Event
  (191, 19100, 150, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 27),
  -- Yanma - Sweet Kiss - Event
  (193, 19300, 186, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Yanma - Steel Wing - Event
  (193, 19300, 211, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Wooper - Scary Face - Event
  (194, 19400, 184, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Wooper - Belly Drum - Event
  (194, 19400, 187, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Murkrow - Beat Up - Event
  (198, 19800, 251, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Misdreavus - Hypnosis - Event
  (200, 20000, 95, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Wobbuffet - Mimic - Event
  (202, 20200, 102, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 5),
  -- Pineco - Substitute - Event
  (204, 20400, 164, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Dunsparce - Fury Attack - Event
  (206, 20600, 31, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Dunsparce - Horn Drill - Event
  (206, 20600, 32, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Gligar - Earthquake - Event
  (207, 20700, 89, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Snubbull - Lovely Kiss - Event
  (209, 20900, 142, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Qwilfish - Double-Edge - Event
  (211, 21100, 38, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Heracross - Seismic Toss - Event
  (214, 21400, 69, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Sneasel - Moonlight - Event
  (215, 21500, 236, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Teddiursa - Sweet Scent - Event
  (216, 21600, 230, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Swinub - Whirlwind - Event
  (220, 22000, 18, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Remoraid - Mist - Event
  (223, 22300, 54, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Remoraid - Amnesia - Event
  (223, 22300, 133, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Delibird - Pay Day - Event
  (225, 22500, 6, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 30),
  -- Delibird - Spikes - Event
  (225, 22500, 191, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 31),
  -- Mantine - Gust - Event
  (226, 22600, 16, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Skarmory - Fury Cutter - Event
  (227, 22700, 210, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Phanpy - Absorb - Event
  (231, 23100, 71, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Phanpy - Encore - Event
  (231, 23100, 227, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Stantler - Safeguard - Event
  (234, 23400, 219, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Tyrogue - Rage - Event
  (236, 23600, 99, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 27),
  -- Tyrogue - Dizzy Punch - Special
  (236, 23600, 146, 4, NULL, 12, NULL, NULL, NULL, 'From the Odd Egg.', 28),
  -- Smoochum - Petal Dance - Event
  (238, 23800, 80, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Smoochum - Metronome - Event
  (238, 23800, 118, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Smoochum - Dizzy Punch - Special
  (238, 23800, 146, 4, NULL, 12, NULL, NULL, NULL, 'From the Odd Egg.', 41),
  -- Elekid - Pursuit - Event
  (239, 23900, 228, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Elekid - Dizzy Punch - Special
  (239, 23900, 146, 4, NULL, 12, NULL, NULL, NULL, 'From an event Pokémon or the Odd Egg.', 43),
  -- Magby - Feint Attack - Event
  (240, 24000, 185, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Magby - Dizzy Punch - Special
  (240, 24000, 146, 4, NULL, 12, NULL, NULL, NULL, 'From the Odd Egg.', 41),
  -- Miltank - Mega Kick - Event
  (241, 24100, 25, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Suicune - Water Gun - Event
  (245, 24500, 55, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Larvitar - Rage - Event
  (246, 24600, 99, 4, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38);

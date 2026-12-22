-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- FireRed / LeafGreen moves a Pokémon only knows from an event, a set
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
  -- Butterfree - Morning Sun - Event
  (12, 1200, 234, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 38),
  -- Beedrill - Baton Pass - Event
  (15, 1500, 226, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Pidgeotto - Refresh - Event
  (17, 1700, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 31),
  -- Raticate - Refresh - Event
  (20, 2000, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Spearow - Baton Pass - Event
  (21, 2100, 226, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Arbok - Refresh - Event
  (24, 2400, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 41),
  -- Pikachu - Fly - Event
  (25, 2500, 19, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Pikachu - Surf - Event
  (25, 2500, 57, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Vulpix - Charm - Event
  (37, 3700, 204, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Oddish - Leech Seed - Event
  (43, 4300, 73, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Paras - Refresh - Event
  (46, 4600, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Venomoth - Refresh - Event
  (49, 4900, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 38),
  -- Dugtrio - Sandstorm - Event
  (51, 5100, 201, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Dugtrio - Charm - Event
  (51, 5100, 204, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Meowth - Sing - Event
  (52, 5200, 47, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 48),
  -- Meowth - Petal Dance - Event
  (52, 5200, 80, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Psyduck - Mud Sport - Event
  (54, 5400, 300, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Golduck - Charm - Event
  (55, 5500, 204, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 47),
  -- Primeape - Reversal - Event
  (57, 5700, 179, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 53),
  -- Primeape - Helping Hand - Event
  (57, 5700, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 54),
  -- Growlithe - Charm - Event
  (58, 5800, 204, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Poliwag - Sweet Kiss - Event
  (60, 6000, 186, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Poliwrath - Hydro Pump - Event
  (62, 6200, 56, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Poliwrath - Helping Hand - Event
  (62, 6200, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Bellsprout - Teeter Dance - Event
  (69, 6900, 298, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Weepinbell - Morning Sun - Event
  (70, 7000, 234, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Weepinbell - Magical Leaf - Event
  (70, 7000, 345, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Rapidash - Baton Pass - Event
  (78, 7800, 226, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Magneton - Refresh - Event
  (82, 8200, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Farfetch'd - Baton Pass - Event
  (83, 8300, 226, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 41),
  -- Farfetch'd - Wish - Event
  (83, 8300, 273, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Farfetch'd - Yawn - Event
  (83, 8300, 281, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Dodrio - Baton Pass - Event
  (85, 8500, 226, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Seel - Helping Hand - Event
  (86, 8600, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Grimer - Helping Hand - Event
  (88, 8800, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Shellder - Refresh - Event
  (90, 9000, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Drowzee - Belly Drum - Event
  (96, 9600, 187, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Drowzee - Wish - Event
  (96, 9600, 273, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Hypno - Baton Pass - Event
  (97, 9700, 226, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 53),
  -- Voltorb - Refresh - Event
  (100, 10000, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Exeggcute - Sweet Scent - Event
  (102, 10200, 230, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Exeggcute - Wish - Event
  (102, 10200, 273, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Exeggutor - Ancient Power - Event
  (103, 10300, 246, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Exeggutor - Refresh - Event
  (103, 10300, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Marowak - Sing - Event
  (105, 10500, 47, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 53),
  -- Hitmonlee - Refresh - Event
  (106, 10600, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Hitmonchan - Mind Reader - Event
  (107, 10700, 170, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Hitmonchan - Helping Hand - Event
  (107, 10700, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Lickitung - Rollout - Event
  (108, 10800, 205, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 65),
  -- Lickitung - Heal Bell - Event
  (108, 10800, 215, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 66),
  -- Lickitung - Helping Hand - Event
  (108, 10800, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 67),
  -- Lickitung - Wish - Event
  (108, 10800, 273, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Rhydon - Helping Hand - Event
  (112, 11200, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 56),
  -- Chansey - Sweet Kiss - Event
  (113, 11300, 186, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 69),
  -- Chansey - Sweet Scent - Event
  (113, 11300, 230, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 70),
  -- Chansey - Wish - Event
  (113, 11300, 273, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 71),
  -- Tangela - Morning Sun - Event
  (114, 11400, 234, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Kangaskhan - Sing - Event
  (115, 11500, 47, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 66),
  -- Kangaskhan - Wish - Event
  (115, 11500, 273, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 67),
  -- Kangaskhan - Yawn - Event
  (115, 11500, 281, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 68),
  -- Seadra - Dragon Rage - Event
  (117, 11700, 82, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 33),
  -- Starmie - Refresh - Event
  (121, 12100, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Mr. Mime - Thunder Punch - Event
  (122, 12200, 9, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 65),
  -- Mr. Mime - Follow Me - Event
  (122, 12200, 266, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 66),
  -- Scyther - Morning Sun - Event
  (123, 12300, 234, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Electabuzz - Cross Chop - Event
  (125, 12500, 238, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Electabuzz - Follow Me - Event
  (125, 12500, 266, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Magmar - Thunder Punch - Event
  (126, 12600, 9, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Magmar - Cross Chop - Event
  (126, 12600, 238, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Magmar - Follow Me - Event
  (126, 12600, 266, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Pinsir - Helping Hand - Event
  (127, 12700, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Tauros - Refresh - Event
  (128, 12800, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Lapras - Heal Bell - Event
  (131, 13100, 215, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 53),
  -- Snorlax - Refresh - Event
  (143, 14300, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 62),
  -- Articuno - Haze - Event
  (144, 14400, 114, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Articuno - Heal Bell - Event
  (144, 14400, 215, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Articuno - Extrasensory - Event
  (144, 14400, 326, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 38),
  -- Zapdos - Baton Pass - Event
  (145, 14500, 226, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Zapdos - Metal Sound - Event
  (145, 14500, 319, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 38),
  -- Zapdos - Extrasensory - Event
  (145, 14500, 326, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Moltres - Morning Sun - Event
  (146, 14600, 234, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Moltres - Will-O-Wisp - Event
  (146, 14600, 261, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Moltres - Extrasensory - Event
  (146, 14600, 326, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Dragonite - Heal Bell - Event
  (149, 14900, 215, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 58),
  -- Dragonite - Dragon Dance - Event
  (149, 14900, 349, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 59),
  -- Mew - Hypnosis - Event
  (151, 15100, 95, 6, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 79),
  -- Mew - Night Shade - Event
  (151, 15100, 101, 6, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 80),
  -- Mew - Feint Attack - Event
  (151, 15100, 185, 6, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 81),
  -- Mew - Zap Cannon - Event
  (151, 15100, 192, 6, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 82),
  -- Mew - Fake Out - Event
  (151, 15100, 252, 6, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 83),
  -- Mew - Role Play - Event
  (151, 15100, 272, 6, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 84),
  -- Chikorita - Frenzy Plant - Event
  (152, 15200, 338, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Cyndaquil - Blast Burn - Event
  (155, 15500, 307, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 38),
  -- Totodile - Hydro Cannon - Event
  (158, 15800, 308, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 51),
  -- Ledyba - Refresh - Event
  (165, 16500, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 41),
  -- Spinarak - Refresh - Event
  (167, 16700, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Pichu - Surf - Event
  (172, 17200, 57, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Pichu - Follow Me - Event
  (172, 17200, 266, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Pichu - Teeter Dance - Event
  (172, 17200, 298, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Igglybuff - Tickle - Event
  (174, 17400, 321, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Togepi - Tri Attack - Event
  (175, 17500, 161, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 56),
  -- Togepi - Helping Hand - Event
  (175, 17500, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 57),
  -- Natu - Baton Pass - Event
  (177, 17700, 226, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Mareep - Heal Bell - Event
  (179, 17900, 215, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Umbreon - Bite - Event
  (197, 19700, 44, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 39),
  -- Pineco - Refresh - Event
  (204, 20400, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Teddiursa - Refresh - Event
  (216, 21600, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 54),
  -- Magcargo - Heat Wave - Event
  (219, 21900, 257, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Magcargo - Refresh - Event
  (219, 21900, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Swinub - Charm - Event
  (220, 22000, 204, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Corsola - Mud Sport - Event
  (222, 22200, 300, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Houndour - Charm - Event
  (228, 22800, 204, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 49),
  -- Smeargle - Double Slap - Event
  (235, 23500, 3, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 11),
  -- Smeargle - Tail Whip - Event
  (235, 23500, 39, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 12),
  -- Smeargle - Iron Tail - Event
  (235, 23500, 231, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 13),
  -- Lugia - Feather Dance - Event
  (249, 24900, 297, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 55),
  -- Lugia - Psycho Boost - Event
  (249, 24900, 354, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 56),
  -- Poochyena - Heal Bell - Event
  (261, 26100, 215, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Zigzagoon - Extreme Speed - Event
  (263, 26300, 245, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Seedot - Refresh - Event
  (273, 27300, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 38),
  -- Taillow - Feather Dance - Event
  (276, 27600, 297, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Swellow - Sky Attack - Event
  (277, 27700, 143, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 33),
  -- Swellow - Baton Pass - Event
  (277, 27700, 226, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Ralts - Sing - Event
  (280, 28000, 47, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 48),
  -- Ralts - Charm - Event
  (280, 28000, 204, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Ralts - Wish - Event
  (280, 28000, 273, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Surskit - Mud Sport - Event
  (283, 28300, 300, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Shroomish - Refresh - Event
  (285, 28500, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Shedinja - Swords Dance - Evolution
  (292, 29200, 14, 6, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 35),
  -- Shedinja - Agility - Evolution
  (292, 29200, 97, 6, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 36),
  -- Shedinja - Screech - Evolution
  (292, 29200, 103, 6, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 37),
  -- Shedinja - Slash - Evolution
  (292, 29200, 163, 6, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 38),
  -- Shedinja - Fury Cutter - Evolution
  (292, 29200, 210, 6, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 39),
  -- Shedinja - Baton Pass - Evolution
  (292, 29200, 226, 6, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 40),
  -- Whismur - Teeter Dance - Event
  (293, 29300, 298, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Makuhita - Refresh - Event
  (296, 29600, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 53),
  -- Nosepass - Helping Hand - Event
  (299, 29900, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Skitty - Pay Day - Event
  (300, 30000, 6, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Skitty - Rollout - Event
  (300, 30000, 205, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Delcatty - Sweet Kiss - Event
  (301, 30100, 186, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Sableye - Helping Hand - Event
  (302, 30200, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 56),
  -- Mawile - Sing - Event
  (303, 30300, 47, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 55),
  -- Manectric - Refresh - Event
  (310, 31000, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Plusle - Water Sport - Event
  (311, 31100, 346, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Minun - Mud Sport - Event
  (312, 31200, 300, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Roselia - Sweet Kiss - Event
  (315, 31500, 186, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Gulpin - Sing - Event
  (316, 31600, 47, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Carvanha - Refresh - Event
  (318, 31800, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Numel - Charm - Event
  (322, 32200, 204, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Spoink - Uproar - Event
  (325, 32500, 253, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Spinda - Sing - Event
  (327, 32700, 47, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Cacnea - Encore - Event
  (331, 33100, 227, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Swablu - False Swipe - Event
  (333, 33300, 206, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Altaria - Heal Bell - Event
  (334, 33400, 215, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 48),
  -- Zangoose - Refresh - Event
  (335, 33500, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 62),
  -- Lunatone - Baton Pass - Event
  (337, 33700, 226, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 41),
  -- Solrock - Baton Pass - Event
  (338, 33800, 226, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Corphish - Water Sport - Event
  (341, 34100, 346, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Baltoy - Refresh - Event
  (343, 34300, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 41),
  -- Banette - Helping Hand - Event
  (354, 35400, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Duskull - Helping Hand - Event
  (355, 35500, 270, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Absol - Spite - Event
  (359, 35900, 180, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Absol - Wish - Event
  (359, 35900, 273, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Wynaut - Tickle - Event
  (360, 36000, 321, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 8),
  -- Snorunt - Sing - Event
  (361, 36100, 47, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Spheal - Mud-Slap - Event
  (363, 36300, 189, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 49),
  -- Spheal - Charm - Event
  (363, 36300, 204, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 50),
  -- Bagon - Wish - Event
  (371, 37100, 273, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Bagon - Iron Defense - Event
  (371, 37100, 334, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Salamence - Thrash - Event
  (373, 37300, 37, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Salamence - Refresh - Event
  (373, 37300, 287, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 50),
  -- Salamence - Dragon Dance - Event
  (373, 37300, 349, 6, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 51),
  -- Metang - Refresh - Event
  (375, 37500, 287, 6, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43);

-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Emerald moves a Pokémon only knows from an event, a set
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
  (12, 1200, 234, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Beedrill - Baton Pass - Event
  (15, 1500, 226, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Pidgeotto - Refresh - Event
  (17, 1700, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Raticate - Refresh - Event
  (20, 2000, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 51),
  -- Spearow - Baton Pass - Event
  (21, 2100, 226, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Arbok - Refresh - Event
  (24, 2400, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Pikachu - Fly - Event
  (25, 2500, 19, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Pikachu - Surf - Event
  (25, 2500, 57, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Vulpix - Charm - Event
  (37, 3700, 204, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 47),
  -- Oddish - Leech Seed - Event
  (43, 4300, 73, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Paras - Refresh - Event
  (46, 4600, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 50),
  -- Venomoth - Refresh - Event
  (49, 4900, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Dugtrio - Sandstorm - Event
  (51, 5100, 201, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Dugtrio - Charm - Event
  (51, 5100, 204, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Meowth - Sing - Event
  (52, 5200, 47, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 56),
  -- Meowth - Petal Dance - Event
  (52, 5200, 80, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57),
  -- Psyduck - Mud Sport - Event
  (54, 5400, 300, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Golduck - Charm - Event
  (55, 5500, 204, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 59),
  -- Primeape - Reversal - Event
  (57, 5700, 179, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 64),
  -- Primeape - Helping Hand - Event
  (57, 5700, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 65),
  -- Growlithe - Charm - Event
  (58, 5800, 204, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 48),
  -- Poliwag - Sweet Kiss - Event
  (60, 6000, 186, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Poliwrath - Hydro Pump - Event
  (62, 6200, 56, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 54),
  -- Poliwrath - Helping Hand - Event
  (62, 6200, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 55),
  -- Bellsprout - Teeter Dance - Event
  (69, 6900, 298, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Weepinbell - Morning Sun - Event
  (70, 7000, 234, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Weepinbell - Magical Leaf - Event
  (70, 7000, 345, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Rapidash - Baton Pass - Event
  (78, 7800, 226, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Magneton - Refresh - Event
  (82, 8200, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 41),
  -- Farfetch'd - Baton Pass - Event
  (83, 8300, 226, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 48),
  -- Farfetch'd - Wish - Event
  (83, 8300, 273, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Farfetch'd - Yawn - Event
  (83, 8300, 281, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Dodrio - Baton Pass - Event
  (85, 8500, 226, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Seel - Helping Hand - Event
  (86, 8600, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Grimer - Helping Hand - Event
  (88, 8800, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 55),
  -- Shellder - Refresh - Event
  (90, 9000, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Drowzee - Belly Drum - Event
  (96, 9600, 187, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 63),
  -- Drowzee - Wish - Event
  (96, 9600, 273, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 64),
  -- Hypno - Baton Pass - Event
  (97, 9700, 226, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 60),
  -- Voltorb - Refresh - Event
  (100, 10000, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Exeggcute - Sweet Scent - Event
  (102, 10200, 230, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Exeggcute - Wish - Event
  (102, 10200, 273, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 52),
  -- Exeggutor - Ancient Power - Event
  (103, 10300, 246, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Exeggutor - Refresh - Event
  (103, 10300, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 41),
  -- Marowak - Sing - Event
  (105, 10500, 47, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 62),
  -- Hitmonlee - Refresh - Event
  (106, 10600, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 51),
  -- Hitmonchan - Mind Reader - Event
  (107, 10700, 170, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 53),
  -- Hitmonchan - Helping Hand - Event
  (107, 10700, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 54),
  -- Lickitung - Heal Bell - Event
  (108, 10800, 215, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Lickitung - Helping Hand - Event
  (108, 10800, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 79),
  -- Lickitung - Wish - Event
  (108, 10800, 273, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Rhydon - Helping Hand - Event
  (112, 11200, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 67),
  -- Chansey - Sweet Kiss - Event
  (113, 11300, 186, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 79),
  -- Chansey - Sweet Scent - Event
  (113, 11300, 230, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 80),
  -- Chansey - Wish - Event
  (113, 11300, 273, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 81),
  -- Tangela - Morning Sun - Event
  (114, 11400, 234, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 50),
  -- Kangaskhan - Sing - Event
  (115, 11500, 47, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 77),
  -- Kangaskhan - Wish - Event
  (115, 11500, 273, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 78),
  -- Kangaskhan - Yawn - Event
  (115, 11500, 281, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 79),
  -- Seadra - Dragon Rage - Event
  (117, 11700, 82, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Starmie - Refresh - Event
  (121, 12100, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Mr. Mime - Follow Me - Event
  (122, 12200, 266, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 73),
  -- Scyther - Morning Sun - Event
  (123, 12300, 234, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 49),
  -- Electabuzz - Cross Chop - Event
  (125, 12500, 238, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 53),
  -- Electabuzz - Follow Me - Event
  (125, 12500, 266, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 54),
  -- Magmar - Cross Chop - Event
  (126, 12600, 238, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 50),
  -- Magmar - Follow Me - Event
  (126, 12600, 266, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 51),
  -- Pinsir - Helping Hand - Event
  (127, 12700, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 50),
  -- Tauros - Refresh - Event
  (128, 12800, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 48),
  -- Lapras - Heal Bell - Event
  (131, 13100, 215, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 59),
  -- Snorlax - Refresh - Event
  (143, 14300, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 74),
  -- Articuno - Haze - Event
  (144, 14400, 114, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Articuno - Heal Bell - Event
  (144, 14400, 215, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Articuno - Extrasensory - Event
  (144, 14400, 326, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Zapdos - Baton Pass - Event
  (145, 14500, 226, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Zapdos - Metal Sound - Event
  (145, 14500, 319, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Zapdos - Extrasensory - Event
  (145, 14500, 326, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Moltres - Morning Sun - Event
  (146, 14600, 234, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 41),
  -- Moltres - Will-O-Wisp - Event
  (146, 14600, 261, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Moltres - Extrasensory - Event
  (146, 14600, 326, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Dragonite - Heal Bell - Event
  (149, 14900, 215, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 71),
  -- Dragonite - Dragon Dance - Event
  (149, 14900, 349, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 72),
  -- Mew - Hypnosis - Event
  (151, 15100, 95, 7, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 95),
  -- Mew - Night Shade - Event
  (151, 15100, 101, 7, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 96),
  -- Mew - Feint Attack - Event
  (151, 15100, 185, 7, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 97),
  -- Mew - Zap Cannon - Event
  (151, 15100, 192, 7, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 98),
  -- Mew - Fake Out - Event
  (151, 15100, 252, 7, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 99),
  -- Mew - Role Play - Event
  (151, 15100, 272, 7, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 100),
  -- Chikorita - Frenzy Plant - Event
  (152, 15200, 338, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 50),
  -- Cyndaquil - Blast Burn - Event
  (155, 15500, 307, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Totodile - Hydro Cannon - Event
  (158, 15800, 308, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 60),
  -- Ledyba - Refresh - Event
  (165, 16500, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 50),
  -- Spinarak - Refresh - Event
  (167, 16700, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Pichu - Surf - Event
  (172, 17200, 57, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Pichu - Follow Me - Event
  (172, 17200, 266, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 49),
  -- Pichu - Teeter Dance - Event
  (172, 17200, 298, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Igglybuff - Tickle - Event
  (174, 17400, 321, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Togepi - Tri Attack - Event
  (175, 17500, 161, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 63),
  -- Togepi - Ancient Power - Event
  (175, 17500, 246, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 64),
  -- Togepi - Helping Hand - Event
  (175, 17500, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 65),
  -- Natu - Baton Pass - Event
  (177, 17700, 226, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 52),
  -- Mareep - Heal Bell - Event
  (179, 17900, 215, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Umbreon - Bite - Event
  (197, 19700, 44, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 46),
  -- Pineco - Refresh - Event
  (204, 20400, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 49),
  -- Teddiursa - Refresh - Event
  (216, 21600, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 67),
  -- Magcargo - Heat Wave - Event
  (219, 21900, 257, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Magcargo - Refresh - Event
  (219, 21900, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 47),
  -- Swinub - Charm - Event
  (220, 22000, 204, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 52),
  -- Corsola - Mud Sport - Event
  (222, 22200, 300, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Houndour - Charm - Event
  (228, 22800, 204, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 55),
  -- Smeargle - Double Slap - Event
  (235, 23500, 3, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 11),
  -- Smeargle - Tail Whip - Event
  (235, 23500, 39, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 12),
  -- Smeargle - Iron Tail - Event
  (235, 23500, 231, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 13),
  -- Lugia - Feather Dance - Event
  (249, 24900, 297, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 64),
  -- Lugia - Psycho Boost - Event
  (249, 24900, 354, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 65),
  -- Poochyena - Heal Bell - Event
  (261, 26100, 215, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 50),
  -- Zigzagoon - Extreme Speed - Event
  (263, 26300, 245, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Seedot - Refresh - Event
  (273, 27300, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Taillow - Feather Dance - Event
  (276, 27600, 297, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Swellow - Sky Attack - Event
  (277, 27700, 143, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Swellow - Baton Pass - Event
  (277, 27700, 226, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Ralts - Sing - Event
  (280, 28000, 47, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 59),
  -- Ralts - Charm - Event
  (280, 28000, 204, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 60),
  -- Ralts - Wish - Event
  (280, 28000, 273, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 61),
  -- Surskit - Mud Sport - Event
  (283, 28300, 300, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Shroomish - Refresh - Event
  (285, 28500, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Shedinja - Swords Dance - Evolution
  (292, 29200, 14, 7, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 41),
  -- Shedinja - Agility - Evolution
  (292, 29200, 97, 7, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 42),
  -- Shedinja - Screech - Evolution
  (292, 29200, 103, 7, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 43),
  -- Shedinja - Slash - Evolution
  (292, 29200, 163, 7, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 44),
  -- Shedinja - Baton Pass - Evolution
  (292, 29200, 226, 7, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 45),
  -- Whismur - Teeter Dance - Event
  (293, 29300, 298, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Makuhita - Refresh - Event
  (296, 29600, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 62),
  -- Nosepass - Helping Hand - Event
  (299, 29900, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 53),
  -- Skitty - Pay Day - Event
  (300, 30000, 6, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 62),
  -- Delcatty - Sweet Kiss - Event
  (301, 30100, 186, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 49),
  -- Sableye - Helping Hand - Event
  (302, 30200, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 67),
  -- Mawile - Sing - Event
  (303, 30300, 47, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 65),
  -- Manectric - Refresh - Event
  (310, 31000, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Plusle - Water Sport - Event
  (311, 31100, 346, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Minun - Mud Sport - Event
  (312, 31200, 300, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Roselia - Sweet Kiss - Event
  (315, 31500, 186, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 51),
  -- Gulpin - Sing - Event
  (316, 31600, 47, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 57),
  -- Carvanha - Refresh - Event
  (318, 31800, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Numel - Charm - Event
  (322, 32200, 204, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 49),
  -- Spoink - Uproar - Event
  (325, 32500, 253, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Spinda - Sing - Event
  (327, 32700, 47, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 73),
  -- Cacnea - Encore - Event
  (331, 33100, 227, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Swablu - False Swipe - Event
  (333, 33300, 206, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Altaria - Heal Bell - Event
  (334, 33400, 215, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 55),
  -- Zangoose - Refresh - Event
  (335, 33500, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 76),
  -- Lunatone - Baton Pass - Event
  (337, 33700, 226, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 49),
  -- Solrock - Baton Pass - Event
  (338, 33800, 226, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 52),
  -- Corphish - Water Sport - Event
  (341, 34100, 346, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 55),
  -- Baltoy - Refresh - Event
  (343, 34300, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 47),
  -- Banette - Helping Hand - Event
  (354, 35400, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 53),
  -- Duskull - Helping Hand - Event
  (355, 35500, 270, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 52),
  -- Absol - Spite - Event
  (359, 35900, 180, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 71),
  -- Absol - Wish - Event
  (359, 35900, 273, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 72),
  -- Wynaut - Tickle - Event
  (360, 36000, 321, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 8),
  -- Snorunt - Sing - Event
  (361, 36100, 47, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Spheal - Charm - Event
  (363, 36300, 204, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 57),
  -- Bagon - Wish - Event
  (371, 37100, 273, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 50),
  -- Bagon - Iron Defense - Event
  (371, 37100, 334, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 51),
  -- Salamence - Thrash - Event
  (373, 37300, 37, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Salamence - Refresh - Event
  (373, 37300, 287, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 59),
  -- Salamence - Dragon Dance - Event
  (373, 37300, 349, 7, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 60),
  -- Metang - Refresh - Event
  (375, 37500, 287, 7, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 57);

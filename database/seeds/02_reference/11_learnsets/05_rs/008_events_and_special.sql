-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX event, gift, static, raid and learn source tables.
-- Cross-check: Serebii special move lists and Pokemon Showdown event sources.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Ruby / Sapphire moves a Pokémon only knows from an event, a set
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
  (12, 1200, 234, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Beedrill - Swords Dance - Event
  (15, 1500, 14, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 30),
  -- Beedrill - Baton Pass - Event
  (15, 1500, 226, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 31),
  -- Pidgeotto - Refresh - Event
  (17, 1700, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 28),
  -- Raticate - Refresh - Event
  (20, 2000, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Spearow - Baton Pass - Event
  (21, 2100, 226, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 33),
  -- Arbok - Refresh - Event
  (24, 2400, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Pikachu - Fly - Event
  (25, 2500, 19, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Pikachu - Surf - Event
  (25, 2500, 57, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Vulpix - Charm - Event
  (37, 3700, 204, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 38),
  -- Oddish - Leech Seed - Event
  (43, 4300, 73, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 32),
  -- Paras - Refresh - Event
  (46, 4600, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Venomoth - Substitute - Event
  (49, 4900, 164, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Venomoth - Refresh - Event
  (49, 4900, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Dugtrio - Sandstorm - Event
  (51, 5100, 201, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 33),
  -- Dugtrio - Charm - Event
  (51, 5100, 204, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Meowth - Sing - Event
  (52, 5200, 47, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Meowth - Petal Dance - Event
  (52, 5200, 80, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Psyduck - Mud Sport - Event
  (54, 5400, 300, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 45),
  -- Golduck - Charm - Event
  (55, 5500, 204, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Primeape - Reversal - Event
  (57, 5700, 179, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Primeape - Helping Hand - Event
  (57, 5700, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Growlithe - Charm - Event
  (58, 5800, 204, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Poliwag - Sweet Kiss - Event
  (60, 6000, 186, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Poliwrath - Hydro Pump - Event
  (62, 6200, 56, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Poliwrath - Helping Hand - Event
  (62, 6200, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Bellsprout - Teeter Dance - Event
  (69, 6900, 298, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 36),
  -- Weepinbell - Morning Sun - Event
  (70, 7000, 234, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 31),
  -- Weepinbell - Magical Leaf - Event
  (70, 7000, 345, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 32),
  -- Rapidash - Baton Pass - Event
  (78, 7800, 226, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 33),
  -- Magneton - Double-Edge - Event
  (82, 8200, 38, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 31),
  -- Magneton - Refresh - Event
  (82, 8200, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 32),
  -- Farfetch'd - Baton Pass - Event
  (83, 8300, 226, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Farfetch'd - Wish - Event
  (83, 8300, 273, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Farfetch'd - Yawn - Event
  (83, 8300, 281, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Dodrio - Baton Pass - Event
  (85, 8500, 226, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 30),
  -- Seel - Helping Hand - Event
  (86, 8600, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Grimer - Helping Hand - Event
  (88, 8800, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Shellder - Refresh - Event
  (90, 9000, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 32),
  -- Drowzee - Belly Drum - Event
  (96, 9600, 187, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Drowzee - Wish - Event
  (96, 9600, 273, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Hypno - Baton Pass - Event
  (97, 9700, 226, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Voltorb - Refresh - Event
  (100, 10000, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 30),
  -- Exeggcute - Sweet Scent - Event
  (102, 10200, 230, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Exeggcute - Wish - Event
  (102, 10200, 273, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Exeggutor - Ancient Power - Event
  (103, 10300, 246, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 29),
  -- Exeggutor - Refresh - Event
  (103, 10300, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 30),
  -- Marowak - Swords Dance - Event
  (105, 10500, 14, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Marowak - Sing - Event
  (105, 10500, 47, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Marowak - Rock Slide - Event
  (105, 10500, 157, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Hitmonlee - Refresh - Event
  (106, 10600, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Hitmonchan - Mind Reader - Event
  (107, 10700, 170, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 33),
  -- Hitmonchan - Helping Hand - Event
  (107, 10700, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Lickitung - Double-Edge - Event
  (108, 10800, 38, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 54),
  -- Lickitung - Rollout - Event
  (108, 10800, 205, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 55),
  -- Lickitung - Heal Bell - Event
  (108, 10800, 215, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 56),
  -- Lickitung - Helping Hand - Event
  (108, 10800, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 57),
  -- Lickitung - Wish - Event
  (108, 10800, 273, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Rhydon - Helping Hand - Event
  (112, 11200, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Chansey - Sweet Kiss - Event
  (113, 11300, 186, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 57),
  -- Chansey - Sweet Scent - Event
  (113, 11300, 230, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Chansey - Wish - Event
  (113, 11300, 273, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Tangela - Morning Sun - Event
  (114, 11400, 234, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Kangaskhan - Sing - Event
  (115, 11500, 47, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 57),
  -- Kangaskhan - Wish - Event
  (115, 11500, 273, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 58),
  -- Kangaskhan - Yawn - Event
  (115, 11500, 281, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 59),
  -- Seadra - Dragon Rage - Event
  (117, 11700, 82, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 31),
  -- Starmie - Refresh - Event
  (121, 12100, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 31),
  -- Mr. Mime - Thunder Punch - Event
  (122, 12200, 9, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 53),
  -- Mr. Mime - Follow Me - Event
  (122, 12200, 266, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 54),
  -- Scyther - Morning Sun - Event
  (123, 12300, 234, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 38),
  -- Electabuzz - Thunder Wave - Event
  (125, 12500, 86, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Electabuzz - Cross Chop - Event
  (125, 12500, 238, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Electabuzz - Follow Me - Event
  (125, 12500, 266, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Magmar - Thunder Punch - Event
  (126, 12600, 9, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Magmar - Cross Chop - Event
  (126, 12600, 238, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Magmar - Follow Me - Event
  (126, 12600, 266, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Pinsir - Helping Hand - Event
  (127, 12700, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 38),
  -- Tauros - Body Slam - Event
  (128, 12800, 34, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Tauros - Refresh - Event
  (128, 12800, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Lapras - Heal Bell - Event
  (131, 13100, 215, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 49),
  -- Snorlax - Refresh - Event
  (143, 14300, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 51),
  -- Articuno - Haze - Event
  (144, 14400, 114, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 33),
  -- Articuno - Heal Bell - Event
  (144, 14400, 215, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Articuno - Extrasensory - Event
  (144, 14400, 326, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Zapdos - Baton Pass - Event
  (145, 14500, 226, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 33),
  -- Zapdos - Metal Sound - Event
  (145, 14500, 319, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Zapdos - Extrasensory - Event
  (145, 14500, 326, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Moltres - Morning Sun - Event
  (146, 14600, 234, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 32),
  -- Moltres - Will-O-Wisp - Event
  (146, 14600, 261, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 33),
  -- Moltres - Extrasensory - Event
  (146, 14600, 326, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Dragonite - Heal Bell - Event
  (149, 14900, 215, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 54),
  -- Dragonite - Dragon Dance - Event
  (149, 14900, 349, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 55),
  -- Mew - Hypnosis - Event
  (151, 15100, 95, 5, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 65),
  -- Mew - Night Shade - Event
  (151, 15100, 101, 5, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 66),
  -- Mew - Feint Attack - Event
  (151, 15100, 185, 5, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 67),
  -- Mew - Zap Cannon - Event
  (151, 15100, 192, 5, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 68),
  -- Mew - Fake Out - Event
  (151, 15100, 252, 5, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 69),
  -- Mew - Role Play - Event
  (151, 15100, 272, 5, NULL, 10, NULL, NULL, NULL, 'From the Move Tutor in Pokémon XD.', 70),
  -- Chikorita - Frenzy Plant - Event
  (152, 15200, 338, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Cyndaquil - Blast Burn - Event
  (155, 15500, 307, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Totodile - Hydro Cannon - Event
  (158, 15800, 308, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Ledyba - Refresh - Event
  (165, 16500, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Spinarak - Refresh - Event
  (167, 16700, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Pichu - Surf - Event
  (172, 17200, 57, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 30),
  -- Pichu - Follow Me - Event
  (172, 17200, 266, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 31),
  -- Pichu - Teeter Dance - Event
  (172, 17200, 298, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 32),
  -- Igglybuff - Tickle - Event
  (174, 17400, 321, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Togepi - Tri Attack - Event
  (175, 17500, 161, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Togepi - Ancient Power - Event
  (175, 17500, 246, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Togepi - Helping Hand - Event
  (175, 17500, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Natu - Baton Pass - Event
  (177, 17700, 226, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 41),
  -- Mareep - Heal Bell - Event
  (179, 17900, 215, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 32),
  -- Umbreon - Bite - Event
  (197, 19700, 44, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 34),
  -- Pineco - Refresh - Event
  (204, 20400, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 36),
  -- Shuckle - Substitute - Event
  (213, 21300, 164, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 29),
  -- Teddiursa - Refresh - Event
  (216, 21600, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Magcargo - Heat Wave - Event
  (219, 21900, 257, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Magcargo - Refresh - Event
  (219, 21900, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Swinub - Charm - Event
  (220, 22000, 204, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 40),
  -- Corsola - Mud Sport - Event
  (222, 22200, 300, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Houndour - Charm - Event
  (228, 22800, 204, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Smeargle - Double Slap - Event
  (235, 23500, 3, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 11),
  -- Smeargle - Tail Whip - Event
  (235, 23500, 39, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 12),
  -- Smeargle - Iron Tail - Event
  (235, 23500, 231, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon Colosseum.', 13),
  -- Lugia - Feather Dance - Event
  (249, 24900, 297, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 50),
  -- Lugia - Psycho Boost - Event
  (249, 24900, 354, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 51),
  -- Poochyena - Heal Bell - Event
  (261, 26100, 215, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Zigzagoon - Extreme Speed - Event
  (263, 26300, 245, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Seedot - Refresh - Event
  (273, 27300, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 32),
  -- Taillow - Feather Dance - Event
  (276, 27600, 297, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 32),
  -- Swellow - Sky Attack - Event
  (277, 27700, 143, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 29),
  -- Swellow - Baton Pass - Event
  (277, 27700, 226, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 30),
  -- Ralts - Sing - Event
  (280, 28000, 47, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 42),
  -- Ralts - Charm - Event
  (280, 28000, 204, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 43),
  -- Ralts - Wish - Event
  (280, 28000, 273, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Surskit - Mud Sport - Event
  (283, 28300, 300, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 34),
  -- Shroomish - Refresh - Event
  (285, 28500, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Shedinja - Swords Dance - Evolution
  (292, 29200, 14, 5, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 31),
  -- Shedinja - Agility - Evolution
  (292, 29200, 97, 5, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 32),
  -- Shedinja - Screech - Evolution
  (292, 29200, 103, 5, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 33),
  -- Shedinja - Slash - Evolution
  (292, 29200, 163, 5, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 34),
  -- Shedinja - Fury Cutter - Evolution
  (292, 29200, 210, 5, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 35),
  -- Shedinja - Baton Pass - Evolution
  (292, 29200, 226, 5, NULL, 7, NULL, NULL, NULL, 'Shedinja keeps the move Ninjask learns at the level Nincada evolves.', 36),
  -- Whismur - Teeter Dance - Event
  (293, 29300, 298, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 38),
  -- Makuhita - Refresh - Event
  (296, 29600, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Nosepass - Helping Hand - Event
  (299, 29900, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Skitty - Pay Day - Event
  (300, 30000, 6, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 46),
  -- Skitty - Rollout - Event
  (300, 30000, 205, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 47),
  -- Delcatty - Sweet Kiss - Event
  (301, 30100, 186, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 33),
  -- Sableye - Helping Hand - Event
  (302, 30200, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Mawile - Sing - Event
  (303, 30300, 47, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Manectric - Refresh - Event
  (310, 31000, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Plusle - Water Sport - Event
  (311, 31100, 346, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 31),
  -- Minun - Mud Sport - Event
  (312, 31200, 300, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 31),
  -- Roselia - Sweet Kiss - Event
  (315, 31500, 186, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 38),
  -- Gulpin - Sing - Event
  (316, 31600, 47, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Carvanha - Refresh - Event
  (318, 31800, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Numel - Charm - Event
  (322, 32200, 204, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Spoink - Uproar - Event
  (325, 32500, 253, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 41),
  -- Spinda - Sing - Event
  (327, 32700, 47, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 48),
  -- Cacnea - Encore - Event
  (331, 33100, 227, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37),
  -- Swablu - False Swipe - Event
  (333, 33300, 206, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 35),
  -- Altaria - Heal Bell - Event
  (334, 33400, 215, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 43),
  -- Zangoose - Refresh - Event
  (335, 33500, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 51),
  -- Lunatone - Baton Pass - Event
  (337, 33700, 226, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 34),
  -- Solrock - Baton Pass - Event
  (338, 33800, 226, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 37),
  -- Corphish - Water Sport - Event
  (341, 34100, 346, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 42),
  -- Baltoy - Refresh - Event
  (343, 34300, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 35),
  -- Banette - Helping Hand - Event
  (354, 35400, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 39),
  -- Duskull - Helping Hand - Event
  (355, 35500, 270, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 41),
  -- Absol - Spite - Event
  (359, 35900, 180, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 53),
  -- Absol - Wish - Event
  (359, 35900, 273, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 54),
  -- Wynaut - Tickle - Event
  (360, 36000, 321, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 8),
  -- Snorunt - Sing - Event
  (361, 36100, 47, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 33),
  -- Spheal - Mud-Slap - Event
  (363, 36300, 189, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 44),
  -- Spheal - Charm - Event
  (363, 36300, 204, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Bagon - Wish - Event
  (371, 37100, 273, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 39),
  -- Bagon - Iron Defense - Event
  (371, 37100, 334, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 40),
  -- Salamence - Thrash - Event
  (373, 37300, 37, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 44),
  -- Salamence - Refresh - Event
  (373, 37300, 287, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 45),
  -- Salamence - Dragon Dance - Event
  (373, 37300, 349, 5, NULL, 10, NULL, NULL, NULL, 'From Pokémon XD.', 46),
  -- Metang - Refresh - Event
  (375, 37500, 287, 5, NULL, 10, NULL, NULL, NULL, 'From an event Pokémon.', 37);

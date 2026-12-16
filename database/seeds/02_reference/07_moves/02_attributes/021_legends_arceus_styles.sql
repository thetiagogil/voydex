-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Pokemon Legends: Arceus game data (its move files), read
-- through a public decoded dump of its waza tables.
-- Cross-check: Bulbapedia List of moves in Pokemon Legends: Arceus, Move mastery
-- and Action speed pages (every value matches); Serebii Legends: Arceus move
-- mastery page.
-- Scope note: Legends: Arceus's own move numbers.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Legends: Arceus move numbers in each style: standard, agile and strong.
-- Teleport, Mimic, Splash and Struggle can never be mastered, so they have
-- only their standard row. Bulbapedia's Move mastery table leaves out the
-- added effects of ten moves (Ancient Power, Close Combat, Rest and others):
-- their chance and turns are the game's alone.
-- Table: reference.move_style_attributes
-- ============================================================================

INSERT INTO reference.move_style_attributes (move_id, version_group_id, style, power, accuracy, user_wait, target_wait, effect_chance, effect_turns, crit_stage, damage_hp_percent, max_hp_percent)
VALUES
  -- Fire Punch, standard style, in Legends: Arceus
  (7, 22, 'standard', 75, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Fire Punch, agile style, in Legends: Arceus
  (7, 22, 'agile', 60, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Fire Punch, strong style, in Legends: Arceus
  (7, 22, 'strong', 90, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Ice Punch, standard style, in Legends: Arceus
  (8, 22, 'standard', 75, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Ice Punch, agile style, in Legends: Arceus
  (8, 22, 'agile', 60, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Ice Punch, strong style, in Legends: Arceus
  (8, 22, 'strong', 90, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Thunder Punch, standard style, in Legends: Arceus
  (9, 22, 'standard', 75, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Thunder Punch, agile style, in Legends: Arceus
  (9, 22, 'agile', 60, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Thunder Punch, strong style, in Legends: Arceus
  (9, 22, 'strong', 90, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Swords Dance, standard style, in Legends: Arceus
  (14, 22, 'standard', NULL, NULL, -3, 0, NULL, 5, 0, NULL, NULL),
  -- Swords Dance, agile style, in Legends: Arceus
  (14, 22, 'agile', NULL, NULL, -4, 0, NULL, 4, 0, NULL, NULL),
  -- Swords Dance, strong style, in Legends: Arceus
  (14, 22, 'strong', NULL, NULL, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Gust, standard style, in Legends: Arceus
  (16, 22, 'standard', 40, 100, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Gust, agile style, in Legends: Arceus
  (16, 22, 'agile', 30, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Gust, strong style, in Legends: Arceus
  (16, 22, 'strong', 50, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Tackle, standard style, in Legends: Arceus
  (33, 22, 'standard', 40, 100, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Tackle, agile style, in Legends: Arceus
  (33, 22, 'agile', 30, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Tackle, strong style, in Legends: Arceus
  (33, 22, 'strong', 50, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Double-Edge, standard style, in Legends: Arceus
  (38, 22, 'standard', 100, 100, 0, 0, NULL, NULL, 0, -33, NULL),
  -- Double-Edge, agile style, in Legends: Arceus
  (38, 22, 'agile', 80, 100, 0, 3, NULL, NULL, 0, -33, NULL),
  -- Double-Edge, strong style, in Legends: Arceus
  (38, 22, 'strong', 120, 100, 5, 0, NULL, NULL, 0, -50, NULL),
  -- Poison Sting, standard style, in Legends: Arceus
  (40, 22, 'standard', 30, 100, 0, 0, 50, 5, 0, NULL, NULL),
  -- Poison Sting, agile style, in Legends: Arceus
  (40, 22, 'agile', 20, 100, 0, 3, 50, 3, 0, NULL, NULL),
  -- Poison Sting, strong style, in Legends: Arceus
  (40, 22, 'strong', 40, 100, 5, 0, 100, 7, 0, NULL, NULL),
  -- Pin Missile, standard style, in Legends: Arceus
  (42, 22, 'standard', 40, 100, 0, 0, 100, 3, 0, NULL, NULL),
  -- Pin Missile, agile style, in Legends: Arceus
  (42, 22, 'agile', 30, 100, 0, 3, 100, 2, 0, NULL, NULL),
  -- Pin Missile, strong style, in Legends: Arceus
  (42, 22, 'strong', 50, 100, 5, 0, 100, 4, 0, NULL, NULL),
  -- Bite, standard style, in Legends: Arceus
  (44, 22, 'standard', 60, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Bite, agile style, in Legends: Arceus
  (44, 22, 'agile', 45, 100, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Bite, strong style, in Legends: Arceus
  (44, 22, 'strong', 75, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Ember, standard style, in Legends: Arceus
  (52, 22, 'standard', 40, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Ember, agile style, in Legends: Arceus
  (52, 22, 'agile', 30, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Ember, strong style, in Legends: Arceus
  (52, 22, 'strong', 50, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Flamethrower, standard style, in Legends: Arceus
  (53, 22, 'standard', 80, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Flamethrower, agile style, in Legends: Arceus
  (53, 22, 'agile', 60, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Flamethrower, strong style, in Legends: Arceus
  (53, 22, 'strong', 100, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Hydro Pump, standard style, in Legends: Arceus
  (56, 22, 'standard', 100, 85, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Hydro Pump, agile style, in Legends: Arceus
  (56, 22, 'agile', 80, 85, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Hydro Pump, strong style, in Legends: Arceus
  (56, 22, 'strong', 120, 95, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Ice Beam, standard style, in Legends: Arceus
  (58, 22, 'standard', 80, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Ice Beam, agile style, in Legends: Arceus
  (58, 22, 'agile', 60, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Ice Beam, strong style, in Legends: Arceus
  (58, 22, 'strong', 100, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Blizzard, standard style, in Legends: Arceus
  (59, 22, 'standard', 100, 75, 0, 0, 30, 3, 0, NULL, NULL),
  -- Blizzard, agile style, in Legends: Arceus
  (59, 22, 'agile', 80, 75, 0, 3, 30, 2, 0, NULL, NULL),
  -- Blizzard, strong style, in Legends: Arceus
  (59, 22, 'strong', 120, 90, 5, 0, 50, 4, 0, NULL, NULL),
  -- Hyper Beam, standard style, in Legends: Arceus
  (63, 22, 'standard', 120, 90, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Hyper Beam, agile style, in Legends: Arceus
  (63, 22, 'agile', 100, 90, 2, 3, NULL, NULL, 0, NULL, NULL),
  -- Hyper Beam, strong style, in Legends: Arceus
  (63, 22, 'strong', 150, 95, 8, 0, NULL, NULL, 0, NULL, NULL),
  -- Absorb, standard style, in Legends: Arceus
  (71, 22, 'standard', 30, 100, 0, 0, NULL, NULL, 0, 50, NULL),
  -- Absorb, agile style, in Legends: Arceus
  (71, 22, 'agile', 20, 100, 0, 3, NULL, NULL, 0, 50, NULL),
  -- Absorb, strong style, in Legends: Arceus
  (71, 22, 'strong', 40, 100, 5, 0, NULL, NULL, 0, 75, NULL),
  -- Poison Powder, standard style, in Legends: Arceus
  (77, 22, 'standard', NULL, 80, 0, 0, NULL, 5, 0, NULL, NULL),
  -- Poison Powder, agile style, in Legends: Arceus
  (77, 22, 'agile', NULL, 80, 0, 3, NULL, 3, 0, NULL, NULL),
  -- Poison Powder, strong style, in Legends: Arceus
  (77, 22, 'strong', NULL, 100, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Stun Spore, standard style, in Legends: Arceus
  (78, 22, 'standard', NULL, 80, 0, 0, NULL, 5, 0, NULL, NULL),
  -- Stun Spore, agile style, in Legends: Arceus
  (78, 22, 'agile', NULL, 80, 0, 3, NULL, 3, 0, NULL, NULL),
  -- Stun Spore, strong style, in Legends: Arceus
  (78, 22, 'strong', NULL, 100, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Sleep Powder, standard style, in Legends: Arceus
  (79, 22, 'standard', NULL, 80, 0, 0, NULL, 5, 0, NULL, NULL),
  -- Sleep Powder, agile style, in Legends: Arceus
  (79, 22, 'agile', NULL, 80, 0, 3, NULL, 3, 0, NULL, NULL),
  -- Sleep Powder, strong style, in Legends: Arceus
  (79, 22, 'strong', NULL, 100, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Petal Dance, standard style, in Legends: Arceus
  (80, 22, 'standard', 90, 85, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Petal Dance, agile style, in Legends: Arceus
  (80, 22, 'agile', 60, 85, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Petal Dance, strong style, in Legends: Arceus
  (80, 22, 'strong', 120, 95, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Thunder Shock, standard style, in Legends: Arceus
  (84, 22, 'standard', 40, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Thunder Shock, agile style, in Legends: Arceus
  (84, 22, 'agile', 30, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Thunder Shock, strong style, in Legends: Arceus
  (84, 22, 'strong', 50, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Thunderbolt, standard style, in Legends: Arceus
  (85, 22, 'standard', 80, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Thunderbolt, agile style, in Legends: Arceus
  (85, 22, 'agile', 60, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Thunderbolt, strong style, in Legends: Arceus
  (85, 22, 'strong', 100, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Thunder Wave, standard style, in Legends: Arceus
  (86, 22, 'standard', NULL, 90, 0, 0, NULL, 5, 0, NULL, NULL),
  -- Thunder Wave, agile style, in Legends: Arceus
  (86, 22, 'agile', NULL, 90, 0, 3, NULL, 3, 0, NULL, NULL),
  -- Thunder Wave, strong style, in Legends: Arceus
  (86, 22, 'strong', NULL, 100, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Thunder, standard style, in Legends: Arceus
  (87, 22, 'standard', 100, 75, 0, 0, 30, 3, 0, NULL, NULL),
  -- Thunder, agile style, in Legends: Arceus
  (87, 22, 'agile', 80, 75, 0, 3, 30, 2, 0, NULL, NULL),
  -- Thunder, strong style, in Legends: Arceus
  (87, 22, 'strong', 120, 90, 5, 0, 50, 4, 0, NULL, NULL),
  -- Confusion, standard style, in Legends: Arceus
  (93, 22, 'standard', 50, 100, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Confusion, agile style, in Legends: Arceus
  (93, 22, 'agile', 40, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Confusion, strong style, in Legends: Arceus
  (93, 22, 'strong', 60, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Psychic, standard style, in Legends: Arceus
  (94, 22, 'standard', 80, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Psychic, agile style, in Legends: Arceus
  (94, 22, 'agile', 60, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Psychic, strong style, in Legends: Arceus
  (94, 22, 'strong', 100, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Hypnosis, standard style, in Legends: Arceus
  (95, 22, 'standard', NULL, 70, 0, 0, NULL, 5, 0, NULL, NULL),
  -- Hypnosis, agile style, in Legends: Arceus
  (95, 22, 'agile', NULL, 70, 0, 3, NULL, 3, 0, NULL, NULL),
  -- Hypnosis, strong style, in Legends: Arceus
  (95, 22, 'strong', NULL, 90, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Quick Attack, standard style, in Legends: Arceus
  (98, 22, 'standard', 40, 100, -4, 0, NULL, NULL, 0, NULL, NULL),
  -- Quick Attack, agile style, in Legends: Arceus
  (98, 22, 'agile', 30, 100, -4, 3, NULL, NULL, 0, NULL, NULL),
  -- Quick Attack, strong style, in Legends: Arceus
  (98, 22, 'strong', 50, 100, 2, 0, NULL, NULL, 0, NULL, NULL),
  -- Teleport, standard style, in Legends: Arceus
  (100, 22, 'standard', NULL, NULL, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Mimic, standard style, in Legends: Arceus
  (102, 22, 'standard', NULL, NULL, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Recover, standard style, in Legends: Arceus
  (105, 22, 'standard', NULL, NULL, 0, 0, NULL, NULL, 0, NULL, 50),
  -- Recover, agile style, in Legends: Arceus
  (105, 22, 'agile', NULL, NULL, -3, 0, NULL, NULL, 0, NULL, 30),
  -- Recover, strong style, in Legends: Arceus
  (105, 22, 'strong', NULL, NULL, 5, 0, NULL, NULL, 0, NULL, 70),
  -- Focus Energy, standard style, in Legends: Arceus
  (116, 22, 'standard', NULL, NULL, -3, 0, NULL, 5, 0, NULL, NULL),
  -- Focus Energy, agile style, in Legends: Arceus
  (116, 22, 'agile', NULL, NULL, -4, 0, NULL, 4, 0, NULL, NULL),
  -- Focus Energy, strong style, in Legends: Arceus
  (116, 22, 'strong', NULL, NULL, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Self-Destruct, standard style, in Legends: Arceus
  (120, 22, 'standard', 150, 100, 0, 0, NULL, NULL, 0, NULL, -80),
  -- Self-Destruct, agile style, in Legends: Arceus
  (120, 22, 'agile', 120, 100, 0, 3, NULL, NULL, 0, NULL, -70),
  -- Self-Destruct, strong style, in Legends: Arceus
  (120, 22, 'strong', 200, 100, 5, 0, NULL, NULL, 0, NULL, -90),
  -- Fire Blast, standard style, in Legends: Arceus
  (126, 22, 'standard', 100, 85, 0, 0, 20, 3, 0, NULL, NULL),
  -- Fire Blast, agile style, in Legends: Arceus
  (126, 22, 'agile', 80, 85, 0, 3, 20, 2, 0, NULL, NULL),
  -- Fire Blast, strong style, in Legends: Arceus
  (126, 22, 'strong', 120, 95, 5, 0, 40, 4, 0, NULL, NULL),
  -- Swift, standard style, in Legends: Arceus
  (129, 22, 'standard', 60, NULL, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Swift, agile style, in Legends: Arceus
  (129, 22, 'agile', 45, NULL, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Swift, strong style, in Legends: Arceus
  (129, 22, 'strong', 75, NULL, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Soft-Boiled, standard style, in Legends: Arceus
  (135, 22, 'standard', NULL, NULL, 0, 0, NULL, NULL, 0, NULL, 50),
  -- Soft-Boiled, agile style, in Legends: Arceus
  (135, 22, 'agile', NULL, NULL, -3, 0, NULL, NULL, 0, NULL, 30),
  -- Soft-Boiled, strong style, in Legends: Arceus
  (135, 22, 'strong', NULL, NULL, 5, 0, NULL, NULL, 0, NULL, 70),
  -- Poison Gas, standard style, in Legends: Arceus
  (139, 22, 'standard', NULL, 90, 0, 0, NULL, 5, 0, NULL, NULL),
  -- Poison Gas, agile style, in Legends: Arceus
  (139, 22, 'agile', NULL, 90, 0, 3, NULL, 3, 0, NULL, NULL),
  -- Poison Gas, strong style, in Legends: Arceus
  (139, 22, 'strong', NULL, 100, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Leech Life, standard style, in Legends: Arceus
  (141, 22, 'standard', 75, 100, 0, 0, NULL, NULL, 0, 50, NULL),
  -- Leech Life, agile style, in Legends: Arceus
  (141, 22, 'agile', 60, 100, 0, 3, NULL, NULL, 0, 50, NULL),
  -- Leech Life, strong style, in Legends: Arceus
  (141, 22, 'strong', 90, 100, 5, 0, NULL, NULL, 0, 75, NULL),
  -- Bubble, standard style, in Legends: Arceus
  (145, 22, 'standard', 40, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Bubble, agile style, in Legends: Arceus
  (145, 22, 'agile', 30, 100, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Bubble, strong style, in Legends: Arceus
  (145, 22, 'strong', 50, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Spore, standard style, in Legends: Arceus
  (147, 22, 'standard', NULL, 100, 0, 0, NULL, 5, 0, NULL, NULL),
  -- Spore, agile style, in Legends: Arceus
  (147, 22, 'agile', NULL, 100, 0, 3, NULL, 3, 0, NULL, NULL),
  -- Spore, strong style, in Legends: Arceus
  (147, 22, 'strong', NULL, 100, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Splash, standard style, in Legends: Arceus
  (150, 22, 'standard', NULL, NULL, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Acid Armor, standard style, in Legends: Arceus
  (151, 22, 'standard', NULL, NULL, -3, 0, NULL, 5, 0, NULL, NULL),
  -- Acid Armor, agile style, in Legends: Arceus
  (151, 22, 'agile', NULL, NULL, -4, 0, NULL, 4, 0, NULL, NULL),
  -- Acid Armor, strong style, in Legends: Arceus
  (151, 22, 'strong', NULL, NULL, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Rest, standard style, in Legends: Arceus
  (156, 22, 'standard', NULL, NULL, 0, 0, NULL, 4, 0, NULL, 75),
  -- Rest, agile style, in Legends: Arceus
  (156, 22, 'agile', NULL, NULL, -3, 0, NULL, 4, 0, NULL, 50),
  -- Rest, strong style, in Legends: Arceus
  (156, 22, 'strong', NULL, NULL, 5, 0, NULL, 4, 0, NULL, 100),
  -- Rock Slide, standard style, in Legends: Arceus
  (157, 22, 'standard', 75, 90, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Rock Slide, agile style, in Legends: Arceus
  (157, 22, 'agile', 60, 90, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Rock Slide, strong style, in Legends: Arceus
  (157, 22, 'strong', 90, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Tri Attack, standard style, in Legends: Arceus
  (161, 22, 'standard', 80, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Tri Attack, agile style, in Legends: Arceus
  (161, 22, 'agile', 60, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Tri Attack, strong style, in Legends: Arceus
  (161, 22, 'strong', 100, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Slash, standard style, in Legends: Arceus
  (163, 22, 'standard', 70, 100, 0, 0, NULL, NULL, 1, NULL, NULL),
  -- Slash, agile style, in Legends: Arceus
  (163, 22, 'agile', 55, 100, 0, 3, NULL, NULL, 1, NULL, NULL),
  -- Slash, strong style, in Legends: Arceus
  (163, 22, 'strong', 85, 100, 5, 0, NULL, NULL, 2, NULL, NULL),
  -- Struggle, standard style, in Legends: Arceus
  (165, 22, 'standard', 50, NULL, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Flame Wheel, standard style, in Legends: Arceus
  (172, 22, 'standard', 60, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Flame Wheel, agile style, in Legends: Arceus
  (172, 22, 'agile', 45, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Flame Wheel, strong style, in Legends: Arceus
  (172, 22, 'strong', 75, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Powder Snow, standard style, in Legends: Arceus
  (181, 22, 'standard', 40, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Powder Snow, agile style, in Legends: Arceus
  (181, 22, 'agile', 30, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Powder Snow, strong style, in Legends: Arceus
  (181, 22, 'strong', 50, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Mach Punch, standard style, in Legends: Arceus
  (183, 22, 'standard', 40, 100, -4, 0, NULL, NULL, 0, NULL, NULL),
  -- Mach Punch, agile style, in Legends: Arceus
  (183, 22, 'agile', 30, 100, -4, 3, NULL, NULL, 0, NULL, NULL),
  -- Mach Punch, strong style, in Legends: Arceus
  (183, 22, 'strong', 50, 100, 2, 0, NULL, NULL, 0, NULL, NULL),
  -- Sludge Bomb, standard style, in Legends: Arceus
  (188, 22, 'standard', 80, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Sludge Bomb, agile style, in Legends: Arceus
  (188, 22, 'agile', 60, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Sludge Bomb, strong style, in Legends: Arceus
  (188, 22, 'strong', 100, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Mud-Slap, standard style, in Legends: Arceus
  (189, 22, 'standard', 30, 100, 0, 0, NULL, 3, 0, NULL, NULL),
  -- Mud-Slap, agile style, in Legends: Arceus
  (189, 22, 'agile', 20, 100, 0, 3, NULL, 2, 0, NULL, NULL),
  -- Mud-Slap, strong style, in Legends: Arceus
  (189, 22, 'strong', 40, 100, 5, 0, NULL, 4, 0, NULL, NULL),
  -- Octazooka, standard style, in Legends: Arceus
  (190, 22, 'standard', 65, 85, 0, 0, NULL, 3, 0, NULL, NULL),
  -- Octazooka, agile style, in Legends: Arceus
  (190, 22, 'agile', 40, 85, 0, 3, NULL, 2, 0, NULL, NULL),
  -- Octazooka, strong style, in Legends: Arceus
  (190, 22, 'strong', 100, 95, 8, 0, NULL, 4, 0, NULL, NULL),
  -- Spikes, standard style, in Legends: Arceus
  (191, 22, 'standard', 40, 100, 0, 0, 100, 3, 0, NULL, NULL),
  -- Spikes, agile style, in Legends: Arceus
  (191, 22, 'agile', 30, 100, 0, 3, 100, 2, 0, NULL, NULL),
  -- Spikes, strong style, in Legends: Arceus
  (191, 22, 'strong', 50, 100, 5, 0, 100, 4, 0, NULL, NULL),
  -- Icy Wind, standard style, in Legends: Arceus
  (196, 22, 'standard', 60, 95, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Icy Wind, agile style, in Legends: Arceus
  (196, 22, 'agile', 45, 95, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Icy Wind, strong style, in Legends: Arceus
  (196, 22, 'strong', 75, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Outrage, standard style, in Legends: Arceus
  (200, 22, 'standard', 90, 85, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Outrage, agile style, in Legends: Arceus
  (200, 22, 'agile', 60, 85, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Outrage, strong style, in Legends: Arceus
  (200, 22, 'strong', 120, 95, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Rollout, standard style, in Legends: Arceus
  (205, 22, 'standard', 40, 90, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Rollout, agile style, in Legends: Arceus
  (205, 22, 'agile', 30, 90, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Rollout, strong style, in Legends: Arceus
  (205, 22, 'strong', 50, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- False Swipe, standard style, in Legends: Arceus
  (206, 22, 'standard', 40, 100, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- False Swipe, agile style, in Legends: Arceus
  (206, 22, 'agile', 30, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- False Swipe, strong style, in Legends: Arceus
  (206, 22, 'strong', 50, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Spark, standard style, in Legends: Arceus
  (209, 22, 'standard', 65, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Spark, agile style, in Legends: Arceus
  (209, 22, 'agile', 50, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Spark, strong style, in Legends: Arceus
  (209, 22, 'strong', 80, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Megahorn, standard style, in Legends: Arceus
  (224, 22, 'standard', 100, 85, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Megahorn, agile style, in Legends: Arceus
  (224, 22, 'agile', 80, 85, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Megahorn, strong style, in Legends: Arceus
  (224, 22, 'strong', 120, 95, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Iron Tail, standard style, in Legends: Arceus
  (231, 22, 'standard', 100, 75, 0, 0, 20, 3, 0, NULL, NULL),
  -- Iron Tail, agile style, in Legends: Arceus
  (231, 22, 'agile', 80, 75, 0, 3, 20, 2, 0, NULL, NULL),
  -- Iron Tail, strong style, in Legends: Arceus
  (231, 22, 'strong', 120, 90, 5, 0, 40, 4, 0, NULL, NULL),
  -- Hidden Power, standard style, in Legends: Arceus
  (237, 22, 'standard', 50, 100, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Hidden Power, agile style, in Legends: Arceus
  (237, 22, 'agile', 30, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Hidden Power, strong style, in Legends: Arceus
  (237, 22, 'strong', 70, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Twister, standard style, in Legends: Arceus
  (239, 22, 'standard', 40, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Twister, agile style, in Legends: Arceus
  (239, 22, 'agile', 30, 100, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Twister, strong style, in Legends: Arceus
  (239, 22, 'strong', 50, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Crunch, standard style, in Legends: Arceus
  (242, 22, 'standard', 80, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Crunch, agile style, in Legends: Arceus
  (242, 22, 'agile', 60, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Crunch, strong style, in Legends: Arceus
  (242, 22, 'strong', 100, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Ancient Power, standard style, in Legends: Arceus
  (246, 22, 'standard', 60, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Ancient Power, agile style, in Legends: Arceus
  (246, 22, 'agile', 45, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Ancient Power, strong style, in Legends: Arceus
  (246, 22, 'strong', 75, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Shadow Ball, standard style, in Legends: Arceus
  (247, 22, 'standard', 80, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Shadow Ball, agile style, in Legends: Arceus
  (247, 22, 'agile', 60, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Shadow Ball, strong style, in Legends: Arceus
  (247, 22, 'strong', 100, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Rock Smash, standard style, in Legends: Arceus
  (249, 22, 'standard', 40, 100, 0, 0, 50, 3, 0, NULL, NULL),
  -- Rock Smash, agile style, in Legends: Arceus
  (249, 22, 'agile', 30, 100, 0, 3, 50, 2, 0, NULL, NULL),
  -- Rock Smash, strong style, in Legends: Arceus
  (249, 22, 'strong', 50, 100, 5, 0, 100, 4, 0, NULL, NULL),
  -- Ice Ball, standard style, in Legends: Arceus
  (301, 22, 'standard', 40, 90, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Ice Ball, agile style, in Legends: Arceus
  (301, 22, 'agile', 30, 90, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Ice Ball, strong style, in Legends: Arceus
  (301, 22, 'strong', 50, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Astonish, standard style, in Legends: Arceus
  (310, 22, 'standard', 30, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Astonish, agile style, in Legends: Arceus
  (310, 22, 'agile', 20, 100, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Astonish, strong style, in Legends: Arceus
  (310, 22, 'strong', 40, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Air Cutter, standard style, in Legends: Arceus
  (314, 22, 'standard', 60, 95, 0, 0, NULL, NULL, 1, NULL, NULL),
  -- Air Cutter, agile style, in Legends: Arceus
  (314, 22, 'agile', 45, 95, 0, 3, NULL, NULL, 1, NULL, NULL),
  -- Air Cutter, strong style, in Legends: Arceus
  (314, 22, 'strong', 75, 100, 5, 0, NULL, NULL, 2, NULL, NULL),
  -- Overheat, standard style, in Legends: Arceus
  (315, 22, 'standard', 110, 90, 0, 0, 100, 3, 0, NULL, NULL),
  -- Overheat, agile style, in Legends: Arceus
  (315, 22, 'agile', 90, 90, 0, 3, 100, 3, 0, NULL, NULL),
  -- Overheat, strong style, in Legends: Arceus
  (315, 22, 'strong', 130, 100, 5, 0, 100, 3, 0, NULL, NULL),
  -- Silver Wind, standard style, in Legends: Arceus
  (318, 22, 'standard', 60, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Silver Wind, agile style, in Legends: Arceus
  (318, 22, 'agile', 45, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Silver Wind, strong style, in Legends: Arceus
  (318, 22, 'strong', 75, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Extrasensory, standard style, in Legends: Arceus
  (326, 22, 'standard', 70, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Extrasensory, agile style, in Legends: Arceus
  (326, 22, 'agile', 55, 100, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Extrasensory, strong style, in Legends: Arceus
  (326, 22, 'strong', 85, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Aerial Ace, standard style, in Legends: Arceus
  (332, 22, 'standard', 60, NULL, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Aerial Ace, agile style, in Legends: Arceus
  (332, 22, 'agile', 45, NULL, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Aerial Ace, strong style, in Legends: Arceus
  (332, 22, 'strong', 75, NULL, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Iron Defense, standard style, in Legends: Arceus
  (334, 22, 'standard', NULL, NULL, -3, 0, NULL, 5, 0, NULL, NULL),
  -- Iron Defense, agile style, in Legends: Arceus
  (334, 22, 'agile', NULL, NULL, -4, 0, NULL, 4, 0, NULL, NULL),
  -- Iron Defense, strong style, in Legends: Arceus
  (334, 22, 'strong', NULL, NULL, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Dragon Claw, standard style, in Legends: Arceus
  (337, 22, 'standard', 80, 100, 0, 0, NULL, NULL, 1, NULL, NULL),
  -- Dragon Claw, agile style, in Legends: Arceus
  (337, 22, 'agile', 60, 100, 0, 3, NULL, NULL, 1, NULL, NULL),
  -- Dragon Claw, strong style, in Legends: Arceus
  (337, 22, 'strong', 100, 100, 5, 0, NULL, NULL, 2, NULL, NULL),
  -- Bulk Up, standard style, in Legends: Arceus
  (339, 22, 'standard', NULL, NULL, -2, 0, NULL, 4, 0, NULL, NULL),
  -- Bulk Up, agile style, in Legends: Arceus
  (339, 22, 'agile', NULL, NULL, -3, 0, NULL, 3, 0, NULL, NULL),
  -- Bulk Up, strong style, in Legends: Arceus
  (339, 22, 'strong', NULL, NULL, 5, 0, NULL, 5, 0, NULL, NULL),
  -- Volt Tackle, standard style, in Legends: Arceus
  (344, 22, 'standard', 120, 100, 0, 0, 30, 3, 0, -33, NULL),
  -- Volt Tackle, agile style, in Legends: Arceus
  (344, 22, 'agile', 100, 100, 0, 3, 30, 2, 0, -33, NULL),
  -- Volt Tackle, strong style, in Legends: Arceus
  (344, 22, 'strong', 140, 100, 5, 0, 50, 4, 0, -50, NULL),
  -- Magical Leaf, standard style, in Legends: Arceus
  (345, 22, 'standard', 60, NULL, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Magical Leaf, agile style, in Legends: Arceus
  (345, 22, 'agile', 45, NULL, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Magical Leaf, strong style, in Legends: Arceus
  (345, 22, 'strong', 75, NULL, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Calm Mind, standard style, in Legends: Arceus
  (347, 22, 'standard', NULL, NULL, -2, 0, NULL, 4, 0, NULL, NULL),
  -- Calm Mind, agile style, in Legends: Arceus
  (347, 22, 'agile', NULL, NULL, -3, 0, NULL, 3, 0, NULL, NULL),
  -- Calm Mind, strong style, in Legends: Arceus
  (347, 22, 'strong', NULL, NULL, 5, 0, NULL, 5, 0, NULL, NULL),
  -- Leaf Blade, standard style, in Legends: Arceus
  (348, 22, 'standard', 85, 100, 0, 0, NULL, NULL, 1, NULL, NULL),
  -- Leaf Blade, agile style, in Legends: Arceus
  (348, 22, 'agile', 65, 100, 0, 3, NULL, NULL, 1, NULL, NULL),
  -- Leaf Blade, strong style, in Legends: Arceus
  (348, 22, 'strong', 105, 100, 5, 0, NULL, NULL, 2, NULL, NULL),
  -- Water Pulse, standard style, in Legends: Arceus
  (352, 22, 'standard', 60, NULL, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Water Pulse, agile style, in Legends: Arceus
  (352, 22, 'agile', 45, NULL, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Water Pulse, strong style, in Legends: Arceus
  (352, 22, 'strong', 75, NULL, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Roost, standard style, in Legends: Arceus
  (355, 22, 'standard', NULL, NULL, 0, 0, NULL, NULL, 0, NULL, 50),
  -- Roost, agile style, in Legends: Arceus
  (355, 22, 'agile', NULL, NULL, -3, 0, NULL, NULL, 0, NULL, 30),
  -- Roost, strong style, in Legends: Arceus
  (355, 22, 'strong', NULL, NULL, 5, 0, NULL, NULL, 0, NULL, 70),
  -- Close Combat, standard style, in Legends: Arceus
  (370, 22, 'standard', 100, 100, 0, 0, 100, 3, 0, NULL, NULL),
  -- Close Combat, agile style, in Legends: Arceus
  (370, 22, 'agile', 80, 100, 0, 3, 100, 3, 0, NULL, NULL),
  -- Close Combat, strong style, in Legends: Arceus
  (370, 22, 'strong', 120, 100, 5, 0, 100, 3, 0, NULL, NULL),
  -- Flare Blitz, standard style, in Legends: Arceus
  (394, 22, 'standard', 100, 100, 0, 0, 20, 3, 0, -33, NULL),
  -- Flare Blitz, agile style, in Legends: Arceus
  (394, 22, 'agile', 80, 100, 0, 3, 20, 2, 0, -33, NULL),
  -- Flare Blitz, strong style, in Legends: Arceus
  (394, 22, 'strong', 120, 100, 5, 0, 40, 4, 0, -50, NULL),
  -- Aura Sphere, standard style, in Legends: Arceus
  (396, 22, 'standard', 80, NULL, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Aura Sphere, agile style, in Legends: Arceus
  (396, 22, 'agile', 60, NULL, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Aura Sphere, strong style, in Legends: Arceus
  (396, 22, 'strong', 100, NULL, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Poison Jab, standard style, in Legends: Arceus
  (398, 22, 'standard', 80, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Poison Jab, agile style, in Legends: Arceus
  (398, 22, 'agile', 60, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Poison Jab, strong style, in Legends: Arceus
  (398, 22, 'strong', 100, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Dark Pulse, standard style, in Legends: Arceus
  (399, 22, 'standard', 80, NULL, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Dark Pulse, agile style, in Legends: Arceus
  (399, 22, 'agile', 60, NULL, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Dark Pulse, strong style, in Legends: Arceus
  (399, 22, 'strong', 100, NULL, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Night Slash, standard style, in Legends: Arceus
  (400, 22, 'standard', 70, 100, 0, 0, NULL, NULL, 1, NULL, NULL),
  -- Night Slash, agile style, in Legends: Arceus
  (400, 22, 'agile', 55, 100, 0, 3, NULL, NULL, 1, NULL, NULL),
  -- Night Slash, strong style, in Legends: Arceus
  (400, 22, 'strong', 85, 100, 5, 0, NULL, NULL, 2, NULL, NULL),
  -- Aqua Tail, standard style, in Legends: Arceus
  (401, 22, 'standard', 85, 90, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Aqua Tail, agile style, in Legends: Arceus
  (401, 22, 'agile', 65, 90, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Aqua Tail, strong style, in Legends: Arceus
  (401, 22, 'strong', 105, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Air Slash, standard style, in Legends: Arceus
  (403, 22, 'standard', 75, 95, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Air Slash, agile style, in Legends: Arceus
  (403, 22, 'agile', 60, 95, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Air Slash, strong style, in Legends: Arceus
  (403, 22, 'strong', 90, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- X-Scissor, standard style, in Legends: Arceus
  (404, 22, 'standard', 80, 100, 0, 0, NULL, NULL, 1, NULL, NULL),
  -- X-Scissor, agile style, in Legends: Arceus
  (404, 22, 'agile', 60, 100, 0, 3, NULL, NULL, 1, NULL, NULL),
  -- X-Scissor, strong style, in Legends: Arceus
  (404, 22, 'strong', 100, 100, 5, 0, NULL, NULL, 2, NULL, NULL),
  -- Bug Buzz, standard style, in Legends: Arceus
  (405, 22, 'standard', 80, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Bug Buzz, agile style, in Legends: Arceus
  (405, 22, 'agile', 60, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Bug Buzz, strong style, in Legends: Arceus
  (405, 22, 'strong', 100, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Dragon Pulse, standard style, in Legends: Arceus
  (406, 22, 'standard', 80, NULL, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Dragon Pulse, agile style, in Legends: Arceus
  (406, 22, 'agile', 60, NULL, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Dragon Pulse, strong style, in Legends: Arceus
  (406, 22, 'strong', 100, NULL, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Power Gem, standard style, in Legends: Arceus
  (408, 22, 'standard', 80, 100, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Power Gem, agile style, in Legends: Arceus
  (408, 22, 'agile', 60, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Power Gem, strong style, in Legends: Arceus
  (408, 22, 'strong', 100, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Drain Punch, standard style, in Legends: Arceus
  (409, 22, 'standard', 75, 100, 0, 0, NULL, NULL, 0, 50, NULL),
  -- Drain Punch, agile style, in Legends: Arceus
  (409, 22, 'agile', 60, 100, 0, 3, NULL, NULL, 0, 50, NULL),
  -- Drain Punch, strong style, in Legends: Arceus
  (409, 22, 'strong', 90, 100, 5, 0, NULL, NULL, 0, 75, NULL),
  -- Energy Ball, standard style, in Legends: Arceus
  (412, 22, 'standard', 80, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Energy Ball, agile style, in Legends: Arceus
  (412, 22, 'agile', 60, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Energy Ball, strong style, in Legends: Arceus
  (412, 22, 'strong', 100, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Brave Bird, standard style, in Legends: Arceus
  (413, 22, 'standard', 100, 100, 0, 0, NULL, NULL, 0, -33, NULL),
  -- Brave Bird, agile style, in Legends: Arceus
  (413, 22, 'agile', 80, 100, 0, 3, NULL, NULL, 0, -33, NULL),
  -- Brave Bird, strong style, in Legends: Arceus
  (413, 22, 'strong', 120, 100, 5, 0, NULL, NULL, 0, -50, NULL),
  -- Earth Power, standard style, in Legends: Arceus
  (414, 22, 'standard', 80, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Earth Power, agile style, in Legends: Arceus
  (414, 22, 'agile', 60, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Earth Power, strong style, in Legends: Arceus
  (414, 22, 'strong', 100, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Giga Impact, standard style, in Legends: Arceus
  (416, 22, 'standard', 120, 90, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Giga Impact, agile style, in Legends: Arceus
  (416, 22, 'agile', 100, 90, 2, 3, NULL, NULL, 0, NULL, NULL),
  -- Giga Impact, strong style, in Legends: Arceus
  (416, 22, 'strong', 150, 95, 8, 0, NULL, NULL, 0, NULL, NULL),
  -- Nasty Plot, standard style, in Legends: Arceus
  (417, 22, 'standard', NULL, NULL, -3, 0, NULL, 5, 0, NULL, NULL),
  -- Nasty Plot, agile style, in Legends: Arceus
  (417, 22, 'agile', NULL, NULL, -4, 0, NULL, 4, 0, NULL, NULL),
  -- Nasty Plot, strong style, in Legends: Arceus
  (417, 22, 'strong', NULL, NULL, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Bullet Punch, standard style, in Legends: Arceus
  (418, 22, 'standard', 40, 100, -4, 0, NULL, NULL, 0, NULL, NULL),
  -- Bullet Punch, agile style, in Legends: Arceus
  (418, 22, 'agile', 30, 100, -4, 3, NULL, NULL, 0, NULL, NULL),
  -- Bullet Punch, strong style, in Legends: Arceus
  (418, 22, 'strong', 50, 100, 2, 0, NULL, NULL, 0, NULL, NULL),
  -- Ice Shard, standard style, in Legends: Arceus
  (420, 22, 'standard', 40, 100, -4, 0, NULL, NULL, 0, NULL, NULL),
  -- Ice Shard, agile style, in Legends: Arceus
  (420, 22, 'agile', 30, 100, -4, 3, NULL, NULL, 0, NULL, NULL),
  -- Ice Shard, strong style, in Legends: Arceus
  (420, 22, 'strong', 50, 100, 2, 0, NULL, NULL, 0, NULL, NULL),
  -- Shadow Claw, standard style, in Legends: Arceus
  (421, 22, 'standard', 70, 100, 0, 0, NULL, NULL, 1, NULL, NULL),
  -- Shadow Claw, agile style, in Legends: Arceus
  (421, 22, 'agile', 55, 100, 0, 3, NULL, NULL, 1, NULL, NULL),
  -- Shadow Claw, strong style, in Legends: Arceus
  (421, 22, 'strong', 85, 100, 5, 0, NULL, NULL, 2, NULL, NULL),
  -- Thunder Fang, standard style, in Legends: Arceus
  (422, 22, 'standard', 65, 95, 0, 3, 20, 3, 0, NULL, NULL),
  -- Thunder Fang, agile style, in Legends: Arceus
  (422, 22, 'agile', 50, 95, 0, 5, 20, 2, 0, NULL, NULL),
  -- Thunder Fang, strong style, in Legends: Arceus
  (422, 22, 'strong', 80, 100, 5, 3, 40, 4, 0, NULL, NULL),
  -- Ice Fang, standard style, in Legends: Arceus
  (423, 22, 'standard', 65, 95, 0, 3, 20, 3, 0, NULL, NULL),
  -- Ice Fang, agile style, in Legends: Arceus
  (423, 22, 'agile', 50, 95, 0, 5, 20, 2, 0, NULL, NULL),
  -- Ice Fang, strong style, in Legends: Arceus
  (423, 22, 'strong', 80, 100, 5, 3, 40, 4, 0, NULL, NULL),
  -- Fire Fang, standard style, in Legends: Arceus
  (424, 22, 'standard', 65, 95, 0, 3, 20, 3, 0, NULL, NULL),
  -- Fire Fang, agile style, in Legends: Arceus
  (424, 22, 'agile', 50, 95, 0, 5, 20, 2, 0, NULL, NULL),
  -- Fire Fang, strong style, in Legends: Arceus
  (424, 22, 'strong', 80, 100, 5, 3, 40, 4, 0, NULL, NULL),
  -- Shadow Sneak, standard style, in Legends: Arceus
  (425, 22, 'standard', 40, 100, -4, 0, NULL, NULL, 0, NULL, NULL),
  -- Shadow Sneak, agile style, in Legends: Arceus
  (425, 22, 'agile', 30, 100, -4, 3, NULL, NULL, 0, NULL, NULL),
  -- Shadow Sneak, strong style, in Legends: Arceus
  (425, 22, 'strong', 50, 100, 2, 0, NULL, NULL, 0, NULL, NULL),
  -- Mud Bomb, standard style, in Legends: Arceus
  (426, 22, 'standard', 65, 85, 0, 0, NULL, 3, 0, NULL, NULL),
  -- Mud Bomb, agile style, in Legends: Arceus
  (426, 22, 'agile', 50, 85, 0, 3, NULL, 2, 0, NULL, NULL),
  -- Mud Bomb, strong style, in Legends: Arceus
  (426, 22, 'strong', 80, 95, 5, 0, NULL, 4, 0, NULL, NULL),
  -- Psycho Cut, standard style, in Legends: Arceus
  (427, 22, 'standard', 70, 100, 0, 0, NULL, NULL, 1, NULL, NULL),
  -- Psycho Cut, agile style, in Legends: Arceus
  (427, 22, 'agile', 55, 100, 0, 3, NULL, NULL, 1, NULL, NULL),
  -- Psycho Cut, strong style, in Legends: Arceus
  (427, 22, 'strong', 85, 100, 5, 0, NULL, NULL, 2, NULL, NULL),
  -- Zen Headbutt, standard style, in Legends: Arceus
  (428, 22, 'standard', 80, 90, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Zen Headbutt, agile style, in Legends: Arceus
  (428, 22, 'agile', 60, 90, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Zen Headbutt, strong style, in Legends: Arceus
  (428, 22, 'strong', 100, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Flash Cannon, standard style, in Legends: Arceus
  (430, 22, 'standard', 80, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Flash Cannon, agile style, in Legends: Arceus
  (430, 22, 'agile', 60, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Flash Cannon, strong style, in Legends: Arceus
  (430, 22, 'strong', 100, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Draco Meteor, standard style, in Legends: Arceus
  (434, 22, 'standard', 110, 90, 0, 0, 100, 3, 0, NULL, NULL),
  -- Draco Meteor, agile style, in Legends: Arceus
  (434, 22, 'agile', 90, 90, 0, 3, 100, 3, 0, NULL, NULL),
  -- Draco Meteor, strong style, in Legends: Arceus
  (434, 22, 'strong', 130, 100, 5, 0, 100, 3, 0, NULL, NULL),
  -- Leaf Storm, standard style, in Legends: Arceus
  (437, 22, 'standard', 110, 90, 0, 0, 100, 3, 0, NULL, NULL),
  -- Leaf Storm, agile style, in Legends: Arceus
  (437, 22, 'agile', 90, 90, 0, 3, 100, 3, 0, NULL, NULL),
  -- Leaf Storm, strong style, in Legends: Arceus
  (437, 22, 'strong', 130, 100, 5, 0, 100, 3, 0, NULL, NULL),
  -- Cross Poison, standard style, in Legends: Arceus
  (440, 22, 'standard', 70, 100, 0, 0, 20, 3, 1, NULL, NULL),
  -- Cross Poison, agile style, in Legends: Arceus
  (440, 22, 'agile', 55, 100, 0, 3, 20, 2, 1, NULL, NULL),
  -- Cross Poison, strong style, in Legends: Arceus
  (440, 22, 'strong', 85, 100, 5, 0, 40, 4, 2, NULL, NULL),
  -- Iron Head, standard style, in Legends: Arceus
  (442, 22, 'standard', 80, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Iron Head, agile style, in Legends: Arceus
  (442, 22, 'agile', 60, 100, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Iron Head, strong style, in Legends: Arceus
  (442, 22, 'strong', 100, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Stone Edge, standard style, in Legends: Arceus
  (444, 22, 'standard', 100, 80, 0, 0, NULL, NULL, 1, NULL, NULL),
  -- Stone Edge, agile style, in Legends: Arceus
  (444, 22, 'agile', 80, 80, 0, 3, NULL, NULL, 1, NULL, NULL),
  -- Stone Edge, strong style, in Legends: Arceus
  (444, 22, 'strong', 120, 90, 5, 0, NULL, NULL, 2, NULL, NULL),
  -- Stealth Rock, standard style, in Legends: Arceus
  (446, 22, 'standard', 40, 100, 0, 0, 100, 3, 0, NULL, NULL),
  -- Stealth Rock, agile style, in Legends: Arceus
  (446, 22, 'agile', 30, 100, 0, 3, 100, 2, 0, NULL, NULL),
  -- Stealth Rock, strong style, in Legends: Arceus
  (446, 22, 'strong', 50, 100, 5, 0, 100, 4, 0, NULL, NULL),
  -- Judgment, standard style, in Legends: Arceus
  (449, 22, 'standard', 100, 100, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Judgment, agile style, in Legends: Arceus
  (449, 22, 'agile', 80, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Judgment, strong style, in Legends: Arceus
  (449, 22, 'strong', 120, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Charge Beam, standard style, in Legends: Arceus
  (451, 22, 'standard', 50, 90, 0, 0, 50, 3, 0, NULL, NULL),
  -- Charge Beam, agile style, in Legends: Arceus
  (451, 22, 'agile', 40, 90, 0, 3, 50, 2, 0, NULL, NULL),
  -- Charge Beam, strong style, in Legends: Arceus
  (451, 22, 'strong', 60, 100, 5, 0, 100, 4, 0, NULL, NULL),
  -- Wood Hammer, standard style, in Legends: Arceus
  (452, 22, 'standard', 100, 100, 0, 0, NULL, NULL, 0, -33, NULL),
  -- Wood Hammer, agile style, in Legends: Arceus
  (452, 22, 'agile', 80, 100, 0, 3, NULL, NULL, 0, -33, NULL),
  -- Wood Hammer, strong style, in Legends: Arceus
  (452, 22, 'strong', 120, 100, 5, 0, NULL, NULL, 0, -50, NULL),
  -- Aqua Jet, standard style, in Legends: Arceus
  (453, 22, 'standard', 40, 100, -4, 0, NULL, NULL, 0, NULL, NULL),
  -- Aqua Jet, agile style, in Legends: Arceus
  (453, 22, 'agile', 30, 100, -4, 3, NULL, NULL, 0, NULL, NULL),
  -- Aqua Jet, strong style, in Legends: Arceus
  (453, 22, 'strong', 50, 100, 2, 0, NULL, NULL, 0, NULL, NULL),
  -- Head Smash, standard style, in Legends: Arceus
  (457, 22, 'standard', 120, 80, 0, 0, NULL, NULL, 0, -50, NULL),
  -- Head Smash, agile style, in Legends: Arceus
  (457, 22, 'agile', 100, 80, 0, 3, NULL, NULL, 0, -50, NULL),
  -- Head Smash, strong style, in Legends: Arceus
  (457, 22, 'strong', 150, 90, 5, 0, NULL, NULL, 0, -75, NULL),
  -- Double Hit, standard style, in Legends: Arceus
  (458, 22, 'standard', NULL, NULL, -3, 0, NULL, 5, 0, NULL, NULL),
  -- Double Hit, agile style, in Legends: Arceus
  (458, 22, 'agile', NULL, NULL, -4, 0, NULL, 4, 0, NULL, NULL),
  -- Double Hit, strong style, in Legends: Arceus
  (458, 22, 'strong', NULL, NULL, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Roar of Time, standard style, in Legends: Arceus
  (459, 22, 'standard', 120, 90, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Roar of Time, agile style, in Legends: Arceus
  (459, 22, 'agile', 100, 90, 2, 3, NULL, NULL, 0, NULL, NULL),
  -- Roar of Time, strong style, in Legends: Arceus
  (459, 22, 'strong', 150, 100, 8, 0, NULL, NULL, 0, NULL, NULL),
  -- Spacial Rend, standard style, in Legends: Arceus
  (460, 22, 'standard', 90, 95, 0, 0, NULL, NULL, 1, NULL, NULL),
  -- Spacial Rend, agile style, in Legends: Arceus
  (460, 22, 'agile', 75, 95, 0, 3, NULL, NULL, 1, NULL, NULL),
  -- Spacial Rend, strong style, in Legends: Arceus
  (460, 22, 'strong', 110, 100, 5, 0, NULL, NULL, 2, NULL, NULL),
  -- Crush Grip, standard style, in Legends: Arceus
  (462, 22, 'standard', 100, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Crush Grip, agile style, in Legends: Arceus
  (462, 22, 'agile', 80, 100, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Crush Grip, strong style, in Legends: Arceus
  (462, 22, 'strong', 120, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Magma Storm, standard style, in Legends: Arceus
  (463, 22, 'standard', 90, 75, 0, 0, 100, 3, 0, NULL, NULL),
  -- Magma Storm, agile style, in Legends: Arceus
  (463, 22, 'agile', 70, 75, 0, 3, 100, 2, 0, NULL, NULL),
  -- Magma Storm, strong style, in Legends: Arceus
  (463, 22, 'strong', 110, 90, 5, 0, 100, 4, 0, NULL, NULL),
  -- Dark Void, standard style, in Legends: Arceus
  (464, 22, 'standard', NULL, 90, 5, 0, NULL, 3, 0, NULL, NULL),
  -- Dark Void, agile style, in Legends: Arceus
  (464, 22, 'agile', NULL, 90, 2, 3, NULL, 2, 0, NULL, NULL),
  -- Dark Void, strong style, in Legends: Arceus
  (464, 22, 'strong', NULL, 100, 8, 0, NULL, 4, 0, NULL, NULL),
  -- Seed Flare, standard style, in Legends: Arceus
  (465, 22, 'standard', 100, 85, 0, 0, 20, 3, 0, NULL, NULL),
  -- Seed Flare, agile style, in Legends: Arceus
  (465, 22, 'agile', 80, 85, 0, 3, 20, 2, 0, NULL, NULL),
  -- Seed Flare, strong style, in Legends: Arceus
  (465, 22, 'strong', 120, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Ominous Wind, standard style, in Legends: Arceus
  (466, 22, 'standard', 60, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Ominous Wind, agile style, in Legends: Arceus
  (466, 22, 'agile', 45, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Ominous Wind, strong style, in Legends: Arceus
  (466, 22, 'strong', 75, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Shadow Force, standard style, in Legends: Arceus
  (467, 22, 'standard', 100, 100, 3, 0, NULL, 3, 0, NULL, NULL),
  -- Shadow Force, agile style, in Legends: Arceus
  (467, 22, 'agile', 80, 100, 1, 3, NULL, 2, 0, NULL, NULL),
  -- Shadow Force, strong style, in Legends: Arceus
  (467, 22, 'strong', 120, 100, 5, 0, NULL, 4, 0, NULL, NULL),
  -- Venoshock, standard style, in Legends: Arceus
  (474, 22, 'standard', 65, 100, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Venoshock, agile style, in Legends: Arceus
  (474, 22, 'agile', 50, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Venoshock, strong style, in Legends: Arceus
  (474, 22, 'strong', 80, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Acid Spray, standard style, in Legends: Arceus
  (491, 22, 'standard', 40, 100, 0, 0, 50, 3, 0, NULL, NULL),
  -- Acid Spray, agile style, in Legends: Arceus
  (491, 22, 'agile', 30, 100, 0, 3, 50, 2, 0, NULL, NULL),
  -- Acid Spray, strong style, in Legends: Arceus
  (491, 22, 'strong', 50, 100, 5, 0, 100, 4, 0, NULL, NULL),
  -- Hex, standard style, in Legends: Arceus
  (506, 22, 'standard', 65, 100, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Hex, agile style, in Legends: Arceus
  (506, 22, 'agile', 50, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Hex, strong style, in Legends: Arceus
  (506, 22, 'strong', 80, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Struggle Bug, standard style, in Legends: Arceus
  (522, 22, 'standard', 40, 100, 0, 0, 100, 3, 0, NULL, NULL),
  -- Struggle Bug, agile style, in Legends: Arceus
  (522, 22, 'agile', 30, 100, 0, 3, 100, 2, 0, NULL, NULL),
  -- Struggle Bug, strong style, in Legends: Arceus
  (522, 22, 'strong', 50, 100, 5, 0, 100, 4, 0, NULL, NULL),
  -- Bulldoze, standard style, in Legends: Arceus
  (523, 22, 'standard', 60, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Bulldoze, agile style, in Legends: Arceus
  (523, 22, 'agile', 45, 100, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Bulldoze, strong style, in Legends: Arceus
  (523, 22, 'strong', 75, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Wild Charge, standard style, in Legends: Arceus
  (528, 22, 'standard', 85, 100, 0, 0, 20, 3, 0, -25, NULL),
  -- Wild Charge, agile style, in Legends: Arceus
  (528, 22, 'agile', 65, 100, 0, 3, 20, 2, 0, -25, NULL),
  -- Wild Charge, strong style, in Legends: Arceus
  (528, 22, 'strong', 105, 100, 5, 0, 40, 4, 0, -50, NULL),
  -- Hurricane, standard style, in Legends: Arceus
  (542, 22, 'standard', 100, 75, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Hurricane, agile style, in Legends: Arceus
  (542, 22, 'agile', 80, 75, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Hurricane, strong style, in Legends: Arceus
  (542, 22, 'strong', 120, 90, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Snarl, standard style, in Legends: Arceus
  (555, 22, 'standard', 60, 100, 0, 0, 100, 3, 0, NULL, NULL),
  -- Snarl, agile style, in Legends: Arceus
  (555, 22, 'agile', 45, 100, 0, 3, 100, 2, 0, NULL, NULL),
  -- Snarl, strong style, in Legends: Arceus
  (555, 22, 'strong', 75, 100, 5, 0, 100, 4, 0, NULL, NULL),
  -- Icicle Crash, standard style, in Legends: Arceus
  (556, 22, 'standard', 80, 90, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Icicle Crash, agile style, in Legends: Arceus
  (556, 22, 'agile', 60, 90, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Icicle Crash, strong style, in Legends: Arceus
  (556, 22, 'strong', 100, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Draining Kiss, standard style, in Legends: Arceus
  (577, 22, 'standard', 50, 100, 0, 0, NULL, NULL, 0, 75, NULL),
  -- Draining Kiss, agile style, in Legends: Arceus
  (577, 22, 'agile', 40, 100, 0, 3, NULL, NULL, 0, 75, NULL),
  -- Draining Kiss, strong style, in Legends: Arceus
  (577, 22, 'strong', 60, 100, 5, 0, NULL, NULL, 0, 100, NULL),
  -- Play Rough, standard style, in Legends: Arceus
  (583, 22, 'standard', 85, 90, 0, 0, 20, 3, 0, NULL, NULL),
  -- Play Rough, agile style, in Legends: Arceus
  (583, 22, 'agile', 65, 90, 0, 3, 20, 2, 0, NULL, NULL),
  -- Play Rough, strong style, in Legends: Arceus
  (583, 22, 'strong', 105, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Fairy Wind, standard style, in Legends: Arceus
  (584, 22, 'standard', 40, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Fairy Wind, agile style, in Legends: Arceus
  (584, 22, 'agile', 30, 100, 0, 5, NULL, NULL, 0, NULL, NULL),
  -- Fairy Wind, strong style, in Legends: Arceus
  (584, 22, 'strong', 50, 100, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Moonblast, standard style, in Legends: Arceus
  (585, 22, 'standard', 85, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Moonblast, agile style, in Legends: Arceus
  (585, 22, 'agile', 65, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Moonblast, strong style, in Legends: Arceus
  (585, 22, 'strong', 105, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Mystical Fire, standard style, in Legends: Arceus
  (595, 22, 'standard', 70, 100, 0, 0, 100, 3, 0, NULL, NULL),
  -- Mystical Fire, agile style, in Legends: Arceus
  (595, 22, 'agile', 55, 100, 0, 3, 100, 2, 0, NULL, NULL),
  -- Mystical Fire, strong style, in Legends: Arceus
  (595, 22, 'strong', 85, 100, 5, 0, 100, 4, 0, NULL, NULL),
  -- Dazzling Gleam, standard style, in Legends: Arceus
  (605, 22, 'standard', 75, 100, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Dazzling Gleam, agile style, in Legends: Arceus
  (605, 22, 'agile', 60, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Dazzling Gleam, strong style, in Legends: Arceus
  (605, 22, 'strong', 90, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Baby-Doll Eyes, standard style, in Legends: Arceus
  (608, 22, 'standard', NULL, 100, -3, 0, NULL, 5, 0, NULL, NULL),
  -- Baby-Doll Eyes, agile style, in Legends: Arceus
  (608, 22, 'agile', NULL, 100, -4, 3, NULL, 4, 0, NULL, NULL),
  -- Baby-Doll Eyes, strong style, in Legends: Arceus
  (608, 22, 'strong', NULL, 100, 5, 0, NULL, 7, 0, NULL, NULL),
  -- High Horsepower, standard style, in Legends: Arceus
  (667, 22, 'standard', 85, 95, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- High Horsepower, agile style, in Legends: Arceus
  (667, 22, 'agile', 65, 95, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- High Horsepower, strong style, in Legends: Arceus
  (667, 22, 'strong', 105, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Leafage, standard style, in Legends: Arceus
  (670, 22, 'standard', 40, 100, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Leafage, agile style, in Legends: Arceus
  (670, 22, 'agile', 30, 100, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Leafage, strong style, in Legends: Arceus
  (670, 22, 'strong', 50, 100, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Liquidation, standard style, in Legends: Arceus
  (710, 22, 'standard', 80, 100, 0, 0, 20, 3, 0, NULL, NULL),
  -- Liquidation, agile style, in Legends: Arceus
  (710, 22, 'agile', 60, 100, 0, 3, 20, 2, 0, NULL, NULL),
  -- Liquidation, strong style, in Legends: Arceus
  (710, 22, 'strong', 100, 100, 5, 0, 40, 4, 0, NULL, NULL),
  -- Steel Beam, standard style, in Legends: Arceus
  (796, 22, 'standard', 120, 95, 0, 0, NULL, NULL, 0, NULL, -50),
  -- Steel Beam, agile style, in Legends: Arceus
  (796, 22, 'agile', 100, 95, 0, 3, NULL, NULL, 0, NULL, -33),
  -- Steel Beam, strong style, in Legends: Arceus
  (796, 22, 'strong', 140, 100, 5, 0, NULL, NULL, 0, NULL, -66),
  -- Dire Claw, standard style, in Legends: Arceus
  (827, 22, 'standard', 60, 100, 0, 0, 50, 3, 1, NULL, NULL),
  -- Dire Claw, agile style, in Legends: Arceus
  (827, 22, 'agile', 45, 100, 0, 3, 50, 2, 1, NULL, NULL),
  -- Dire Claw, strong style, in Legends: Arceus
  (827, 22, 'strong', 75, 100, 5, 0, 80, 4, 2, NULL, NULL),
  -- Psyshield Bash, standard style, in Legends: Arceus
  (828, 22, 'standard', 70, 90, 0, 0, 100, 3, 0, NULL, NULL),
  -- Psyshield Bash, agile style, in Legends: Arceus
  (828, 22, 'agile', 55, 90, 0, 3, 100, 2, 0, NULL, NULL),
  -- Psyshield Bash, strong style, in Legends: Arceus
  (828, 22, 'strong', 85, 100, 5, 0, 100, 4, 0, NULL, NULL),
  -- Power Shift, standard style, in Legends: Arceus
  (829, 22, 'standard', NULL, NULL, -3, 0, NULL, 5, 0, NULL, NULL),
  -- Power Shift, agile style, in Legends: Arceus
  (829, 22, 'agile', NULL, NULL, -4, 0, NULL, 4, 0, NULL, NULL),
  -- Power Shift, strong style, in Legends: Arceus
  (829, 22, 'strong', NULL, NULL, 5, 0, NULL, 7, 0, NULL, NULL),
  -- Stone Axe, standard style, in Legends: Arceus
  (830, 22, 'standard', 65, 90, 0, 0, 100, 3, 1, NULL, NULL),
  -- Stone Axe, agile style, in Legends: Arceus
  (830, 22, 'agile', 50, 90, 0, 3, 100, 2, 1, NULL, NULL),
  -- Stone Axe, strong style, in Legends: Arceus
  (830, 22, 'strong', 80, 100, 5, 0, 100, 4, 2, NULL, NULL),
  -- Springtide Storm, standard style, in Legends: Arceus
  (831, 22, 'standard', 95, 80, 0, 0, 30, 3, 0, NULL, NULL),
  -- Springtide Storm, agile style, in Legends: Arceus
  (831, 22, 'agile', 75, 80, 0, 3, 30, 2, 0, NULL, NULL),
  -- Springtide Storm, strong style, in Legends: Arceus
  (831, 22, 'strong', 115, 90, 5, 0, 50, 4, 0, NULL, NULL),
  -- Mystical Power, standard style, in Legends: Arceus
  (832, 22, 'standard', 70, 90, 0, 0, 100, 3, 0, NULL, NULL),
  -- Mystical Power, agile style, in Legends: Arceus
  (832, 22, 'agile', 55, 90, 0, 3, 100, 2, 0, NULL, NULL),
  -- Mystical Power, strong style, in Legends: Arceus
  (832, 22, 'strong', 85, 100, 5, 0, 100, 4, 0, NULL, NULL),
  -- Raging Fury, standard style, in Legends: Arceus
  (833, 22, 'standard', 90, 85, 0, 0, NULL, NULL, 0, NULL, NULL),
  -- Raging Fury, agile style, in Legends: Arceus
  (833, 22, 'agile', 60, 85, 0, 3, NULL, NULL, 0, NULL, NULL),
  -- Raging Fury, strong style, in Legends: Arceus
  (833, 22, 'strong', 120, 95, 5, 0, NULL, NULL, 0, NULL, NULL),
  -- Wave Crash, standard style, in Legends: Arceus
  (834, 22, 'standard', 75, 100, -4, 0, NULL, NULL, 0, -33, NULL),
  -- Wave Crash, agile style, in Legends: Arceus
  (834, 22, 'agile', 60, 100, -4, 3, NULL, NULL, 0, -33, NULL),
  -- Wave Crash, strong style, in Legends: Arceus
  (834, 22, 'strong', 90, 100, 2, 0, NULL, NULL, 0, -50, NULL),
  -- Chloroblast, standard style, in Legends: Arceus
  (835, 22, 'standard', 120, 95, 5, 0, NULL, NULL, 0, NULL, -50),
  -- Chloroblast, agile style, in Legends: Arceus
  (835, 22, 'agile', 100, 95, 2, 3, NULL, NULL, 0, NULL, -33),
  -- Chloroblast, strong style, in Legends: Arceus
  (835, 22, 'strong', 140, 100, 8, 0, NULL, NULL, 0, NULL, -66),
  -- Mountain Gale, standard style, in Legends: Arceus
  (836, 22, 'standard', 100, 85, 5, 3, NULL, NULL, 0, NULL, NULL),
  -- Mountain Gale, agile style, in Legends: Arceus
  (836, 22, 'agile', 80, 85, 2, 5, NULL, NULL, 0, NULL, NULL),
  -- Mountain Gale, strong style, in Legends: Arceus
  (836, 22, 'strong', 120, 95, 8, 3, NULL, NULL, 0, NULL, NULL),
  -- Victory Dance, standard style, in Legends: Arceus
  (837, 22, 'standard', NULL, NULL, -2, 0, NULL, 4, 0, NULL, NULL),
  -- Victory Dance, agile style, in Legends: Arceus
  (837, 22, 'agile', NULL, NULL, -3, 0, NULL, 3, 0, NULL, NULL),
  -- Victory Dance, strong style, in Legends: Arceus
  (837, 22, 'strong', NULL, NULL, 5, 0, NULL, 5, 0, NULL, NULL),
  -- Headlong Rush, standard style, in Legends: Arceus
  (838, 22, 'standard', 100, 100, 0, 0, 100, 3, 0, NULL, NULL),
  -- Headlong Rush, agile style, in Legends: Arceus
  (838, 22, 'agile', 80, 100, 0, 3, 100, 3, 0, NULL, NULL),
  -- Headlong Rush, strong style, in Legends: Arceus
  (838, 22, 'strong', 120, 100, 5, 0, 100, 3, 0, NULL, NULL),
  -- Barb Barrage, standard style, in Legends: Arceus
  (839, 22, 'standard', 60, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Barb Barrage, agile style, in Legends: Arceus
  (839, 22, 'agile', 45, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Barb Barrage, strong style, in Legends: Arceus
  (839, 22, 'strong', 75, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Esper Wing, standard style, in Legends: Arceus
  (840, 22, 'standard', 75, 90, -4, 0, NULL, NULL, 1, NULL, NULL),
  -- Esper Wing, agile style, in Legends: Arceus
  (840, 22, 'agile', 60, 90, -4, 3, NULL, NULL, 1, NULL, NULL),
  -- Esper Wing, strong style, in Legends: Arceus
  (840, 22, 'strong', 90, 100, 2, 0, NULL, NULL, 2, NULL, NULL),
  -- Bitter Malice, standard style, in Legends: Arceus
  (841, 22, 'standard', 60, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Bitter Malice, agile style, in Legends: Arceus
  (841, 22, 'agile', 45, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Bitter Malice, strong style, in Legends: Arceus
  (841, 22, 'strong', 75, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Shelter, standard style, in Legends: Arceus
  (842, 22, 'standard', NULL, NULL, -2, 0, NULL, 4, 0, NULL, NULL),
  -- Shelter, agile style, in Legends: Arceus
  (842, 22, 'agile', NULL, NULL, -3, 0, NULL, 3, 0, NULL, NULL),
  -- Shelter, strong style, in Legends: Arceus
  (842, 22, 'strong', NULL, NULL, 5, 0, NULL, 5, 0, NULL, NULL),
  -- Triple Arrows, standard style, in Legends: Arceus
  (843, 22, 'standard', 50, 100, 0, 3, 100, 3, 0, NULL, NULL),
  -- Triple Arrows, agile style, in Legends: Arceus
  (843, 22, 'agile', 40, 100, 0, 5, 100, 2, 0, NULL, NULL),
  -- Triple Arrows, strong style, in Legends: Arceus
  (843, 22, 'strong', 60, 100, 5, 3, 100, 4, 0, NULL, NULL),
  -- Infernal Parade, standard style, in Legends: Arceus
  (844, 22, 'standard', 60, 100, 0, 0, 30, 3, 0, NULL, NULL),
  -- Infernal Parade, agile style, in Legends: Arceus
  (844, 22, 'agile', 45, 100, 0, 3, 30, 2, 0, NULL, NULL),
  -- Infernal Parade, strong style, in Legends: Arceus
  (844, 22, 'strong', 75, 100, 5, 0, 50, 4, 0, NULL, NULL),
  -- Ceaseless Edge, standard style, in Legends: Arceus
  (845, 22, 'standard', 65, 90, 0, 0, 100, 3, 1, NULL, NULL),
  -- Ceaseless Edge, agile style, in Legends: Arceus
  (845, 22, 'agile', 50, 90, 0, 3, 100, 2, 1, NULL, NULL),
  -- Ceaseless Edge, strong style, in Legends: Arceus
  (845, 22, 'strong', 80, 100, 5, 0, 100, 4, 2, NULL, NULL),
  -- Bleakwind Storm, standard style, in Legends: Arceus
  (846, 22, 'standard', 95, 80, 0, 0, 30, 3, 0, NULL, NULL),
  -- Bleakwind Storm, agile style, in Legends: Arceus
  (846, 22, 'agile', 75, 80, 0, 3, 30, 2, 0, NULL, NULL),
  -- Bleakwind Storm, strong style, in Legends: Arceus
  (846, 22, 'strong', 115, 90, 5, 0, 50, 4, 0, NULL, NULL),
  -- Wildbolt Storm, standard style, in Legends: Arceus
  (847, 22, 'standard', 95, 80, 0, 0, 30, 3, 0, NULL, NULL),
  -- Wildbolt Storm, agile style, in Legends: Arceus
  (847, 22, 'agile', 75, 80, 0, 3, 30, 2, 0, NULL, NULL),
  -- Wildbolt Storm, strong style, in Legends: Arceus
  (847, 22, 'strong', 115, 90, 5, 0, 50, 4, 0, NULL, NULL),
  -- Sandsear Storm, standard style, in Legends: Arceus
  (848, 22, 'standard', 95, 80, 0, 0, 30, 3, 0, NULL, NULL),
  -- Sandsear Storm, agile style, in Legends: Arceus
  (848, 22, 'agile', 75, 80, 0, 3, 30, 2, 0, NULL, NULL),
  -- Sandsear Storm, strong style, in Legends: Arceus
  (848, 22, 'strong', 115, 90, 5, 0, 50, 4, 0, NULL, NULL),
  -- Lunar Blessing, standard style, in Legends: Arceus
  (849, 22, 'standard', NULL, NULL, 0, 0, NULL, 4, 0, NULL, 50),
  -- Lunar Blessing, agile style, in Legends: Arceus
  (849, 22, 'agile', NULL, NULL, -3, 0, NULL, 3, 0, NULL, 30),
  -- Lunar Blessing, strong style, in Legends: Arceus
  (849, 22, 'strong', NULL, NULL, 5, 0, NULL, 5, 0, NULL, 70),
  -- Take Heart, standard style, in Legends: Arceus
  (850, 22, 'standard', NULL, NULL, -2, 0, NULL, 4, 0, NULL, NULL),
  -- Take Heart, agile style, in Legends: Arceus
  (850, 22, 'agile', NULL, NULL, -3, 0, NULL, 3, 0, NULL, NULL),
  -- Take Heart, strong style, in Legends: Arceus
  (850, 22, 'strong', NULL, NULL, 5, 0, NULL, 5, 0, NULL, NULL);

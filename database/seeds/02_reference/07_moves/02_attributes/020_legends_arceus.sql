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
-- Legends: Arceus move attributes where the game differs from its Generation VIII row.
-- Its standard style; its agile and strong styles are in 021_legends_arceus_styles.sql.
-- Table: reference.move_version_group_attributes
-- ============================================================================

INSERT INTO reference.move_version_group_attributes (move_id, version_group_id, type_id, power, accuracy, pp, priority, damage_class)
VALUES
  -- Fire Punch in Legends: Arceus
  (7, 22, 2, 75, 100, 10, 0, 'physical'),
  -- Ice Punch in Legends: Arceus
  (8, 22, 6, 75, 100, 10, 0, 'physical'),
  -- Thunder Punch in Legends: Arceus
  (9, 22, 4, 75, 100, 10, 0, 'physical'),
  -- Gust in Legends: Arceus
  (16, 22, 10, 40, 100, 25, 0, 'special'),
  -- Tackle in Legends: Arceus
  (33, 22, 1, 40, 100, 30, 0, 'physical'),
  -- Double-Edge in Legends: Arceus
  (38, 22, 1, 100, 100, 5, 0, 'physical'),
  -- Poison Sting in Legends: Arceus
  (40, 22, 8, 30, 100, 20, 0, 'physical'),
  -- Pin Missile in Legends: Arceus
  (42, 22, 12, 40, 100, 20, 0, 'physical'),
  -- Bite in Legends: Arceus
  (44, 22, 16, 60, 100, 20, 0, 'physical'),
  -- Flamethrower in Legends: Arceus
  (53, 22, 2, 80, 100, 10, 0, 'special'),
  -- Hydro Pump in Legends: Arceus
  (56, 22, 3, 100, 85, 5, 0, 'special'),
  -- Ice Beam in Legends: Arceus
  (58, 22, 6, 80, 100, 10, 0, 'special'),
  -- Blizzard in Legends: Arceus
  (59, 22, 6, 100, 75, 5, 0, 'special'),
  -- Hyper Beam in Legends: Arceus
  (63, 22, 1, 120, 90, 5, 0, 'special'),
  -- Absorb in Legends: Arceus
  (71, 22, 5, 30, 100, 20, 0, 'special'),
  -- Poison Powder in Legends: Arceus
  (77, 22, 8, NULL, 80, 20, 0, 'status'),
  -- Stun Spore in Legends: Arceus
  (78, 22, 5, NULL, 80, 20, 0, 'status'),
  -- Sleep Powder in Legends: Arceus
  (79, 22, 5, NULL, 80, 20, 0, 'status'),
  -- Petal Dance in Legends: Arceus
  (80, 22, 5, 90, 85, 10, 0, 'special'),
  -- Thunder Shock in Legends: Arceus
  (84, 22, 4, 40, 100, 25, 0, 'special'),
  -- Thunderbolt in Legends: Arceus
  (85, 22, 4, 80, 100, 10, 0, 'special'),
  -- Thunder in Legends: Arceus
  (87, 22, 4, 100, 75, 5, 0, 'special'),
  -- Confusion in Legends: Arceus
  (93, 22, 11, 50, 100, 20, 0, 'special'),
  -- Psychic in Legends: Arceus
  (94, 22, 11, 80, 100, 10, 0, 'special'),
  -- Hypnosis in Legends: Arceus
  (95, 22, 11, NULL, 70, 20, 0, 'status'),
  -- Quick Attack in Legends: Arceus
  (98, 22, 1, 40, 100, 20, 1, 'physical'),
  -- Recover in Legends: Arceus
  (105, 22, 1, NULL, NULL, 10, 0, 'status'),
  -- Focus Energy in Legends: Arceus
  (116, 22, 1, NULL, NULL, 20, 0, 'status'),
  -- Self-Destruct in Legends: Arceus
  (120, 22, 1, 150, 100, 5, 0, 'physical'),
  -- Fire Blast in Legends: Arceus
  (126, 22, 2, 100, 85, 5, 0, 'special'),
  -- Soft-Boiled in Legends: Arceus
  (135, 22, 1, NULL, NULL, 10, 0, 'status'),
  -- Poison Gas in Legends: Arceus
  (139, 22, 8, NULL, 90, 20, 0, 'status'),
  -- Leech Life in Legends: Arceus
  (141, 22, 12, 75, 100, 10, 0, 'physical'),
  -- Bubble in Legends: Arceus
  (145, 22, 3, 40, 100, 25, 0, 'special'),
  -- Spore in Legends: Arceus
  (147, 22, 5, NULL, 100, 10, 0, 'status'),
  -- Rest in Legends: Arceus
  (156, 22, 11, NULL, NULL, 10, 0, 'status'),
  -- Slash in Legends: Arceus
  (163, 22, 1, 70, 100, 15, 0, 'physical'),
  -- Flame Wheel in Legends: Arceus
  (172, 22, 2, 60, 100, 20, 0, 'physical'),
  -- Mach Punch in Legends: Arceus
  (183, 22, 7, 40, 100, 20, 1, 'physical'),
  -- Sludge Bomb in Legends: Arceus
  (188, 22, 8, 80, 100, 10, 0, 'special'),
  -- Mud-Slap in Legends: Arceus
  (189, 22, 9, 30, 100, 20, 0, 'special'),
  -- Octazooka in Legends: Arceus
  (190, 22, 3, 65, 85, 15, 0, 'special'),
  -- Spikes in Legends: Arceus
  (191, 22, 9, 40, 100, 20, 0, 'physical'),
  -- Icy Wind in Legends: Arceus
  (196, 22, 6, 60, 95, 20, 0, 'special'),
  -- Outrage in Legends: Arceus
  (200, 22, 15, 90, 85, 10, 0, 'physical'),
  -- Rollout in Legends: Arceus
  (205, 22, 13, 40, 90, 20, 0, 'physical'),
  -- False Swipe in Legends: Arceus
  (206, 22, 1, 40, 100, 30, 0, 'physical'),
  -- Megahorn in Legends: Arceus
  (224, 22, 12, 100, 85, 5, 0, 'physical'),
  -- Iron Tail in Legends: Arceus
  (231, 22, 17, 100, 75, 5, 0, 'physical'),
  -- Hidden Power in Legends: Arceus
  (237, 22, 1, 50, 100, 15, 0, 'special'),
  -- Twister in Legends: Arceus
  (239, 22, 15, 40, 100, 25, 0, 'special'),
  -- Crunch in Legends: Arceus
  (242, 22, 16, 80, 100, 10, 0, 'physical'),
  -- Ancient Power in Legends: Arceus
  (246, 22, 13, 60, 100, 15, 0, 'special'),
  -- Shadow Ball in Legends: Arceus
  (247, 22, 14, 80, 100, 10, 0, 'special'),
  -- Rock Smash in Legends: Arceus
  (249, 22, 7, 40, 100, 20, 0, 'physical'),
  -- Ice Ball in Legends: Arceus
  (301, 22, 6, 40, 90, 20, 0, 'physical'),
  -- Astonish in Legends: Arceus
  (310, 22, 14, 30, 100, 25, 0, 'physical'),
  -- Air Cutter in Legends: Arceus
  (314, 22, 10, 60, 95, 15, 0, 'special'),
  -- Overheat in Legends: Arceus
  (315, 22, 2, 110, 90, 5, 0, 'special'),
  -- Silver Wind in Legends: Arceus
  (318, 22, 12, 60, 100, 15, 0, 'special'),
  -- Extrasensory in Legends: Arceus
  (326, 22, 11, 70, 100, 15, 0, 'special'),
  -- Iron Defense in Legends: Arceus
  (334, 22, 17, NULL, NULL, 20, 0, 'status'),
  -- Dragon Claw in Legends: Arceus
  (337, 22, 15, 80, 100, 10, 0, 'physical'),
  -- Bulk Up in Legends: Arceus
  (339, 22, 7, NULL, NULL, 10, 0, 'status'),
  -- Volt Tackle in Legends: Arceus
  (344, 22, 4, 120, 100, 5, 0, 'physical'),
  -- Calm Mind in Legends: Arceus
  (347, 22, 11, NULL, NULL, 10, 0, 'status'),
  -- Leaf Blade in Legends: Arceus
  (348, 22, 5, 85, 100, 10, 0, 'physical'),
  -- Water Pulse in Legends: Arceus
  (352, 22, 3, 60, NULL, 20, 0, 'special'),
  -- Roost in Legends: Arceus
  (355, 22, 10, NULL, NULL, 10, 0, 'status'),
  -- Close Combat in Legends: Arceus
  (370, 22, 7, 100, 100, 5, 0, 'physical'),
  -- Flare Blitz in Legends: Arceus
  (394, 22, 2, 100, 100, 5, 0, 'physical'),
  -- Aura Sphere in Legends: Arceus
  (396, 22, 7, 80, NULL, 10, 0, 'special'),
  -- Poison Jab in Legends: Arceus
  (398, 22, 8, 80, 100, 10, 0, 'physical'),
  -- Dark Pulse in Legends: Arceus
  (399, 22, 16, 80, NULL, 10, 0, 'special'),
  -- Aqua Tail in Legends: Arceus
  (401, 22, 3, 85, 90, 10, 0, 'physical'),
  -- Air Slash in Legends: Arceus
  (403, 22, 10, 75, 95, 10, 0, 'special'),
  -- X-Scissor in Legends: Arceus
  (404, 22, 12, 80, 100, 10, 0, 'physical'),
  -- Bug Buzz in Legends: Arceus
  (405, 22, 12, 80, 100, 10, 0, 'special'),
  -- Dragon Pulse in Legends: Arceus
  (406, 22, 15, 80, NULL, 10, 0, 'special'),
  -- Power Gem in Legends: Arceus
  (408, 22, 13, 80, 100, 10, 0, 'special'),
  -- Energy Ball in Legends: Arceus
  (412, 22, 5, 80, 100, 10, 0, 'special'),
  -- Brave Bird in Legends: Arceus
  (413, 22, 10, 100, 100, 5, 0, 'physical'),
  -- Earth Power in Legends: Arceus
  (414, 22, 9, 80, 100, 10, 0, 'special'),
  -- Giga Impact in Legends: Arceus
  (416, 22, 1, 120, 90, 5, 0, 'physical'),
  -- Bullet Punch in Legends: Arceus
  (418, 22, 17, 40, 100, 20, 1, 'physical'),
  -- Ice Shard in Legends: Arceus
  (420, 22, 6, 40, 100, 20, 1, 'physical'),
  -- Shadow Sneak in Legends: Arceus
  (425, 22, 14, 40, 100, 20, 1, 'physical'),
  -- Mud Bomb in Legends: Arceus
  (426, 22, 9, 65, 85, 15, 0, 'special'),
  -- Psycho Cut in Legends: Arceus
  (427, 22, 11, 70, 100, 15, 0, 'physical'),
  -- Zen Headbutt in Legends: Arceus
  (428, 22, 11, 80, 90, 10, 0, 'physical'),
  -- Draco Meteor in Legends: Arceus
  (434, 22, 15, 110, 90, 5, 0, 'special'),
  -- Leaf Storm in Legends: Arceus
  (437, 22, 5, 110, 90, 5, 0, 'special'),
  -- Cross Poison in Legends: Arceus
  (440, 22, 8, 70, 100, 15, 0, 'physical'),
  -- Iron Head in Legends: Arceus
  (442, 22, 17, 80, 100, 10, 0, 'physical'),
  -- Stealth Rock in Legends: Arceus
  (446, 22, 13, 40, 100, 20, 0, 'physical'),
  -- Judgment in Legends: Arceus
  (449, 22, 1, 100, 100, 5, 0, 'special'),
  -- Charge Beam in Legends: Arceus
  (451, 22, 4, 50, 90, 15, 0, 'special'),
  -- Wood Hammer in Legends: Arceus
  (452, 22, 5, 100, 100, 5, 0, 'physical'),
  -- Head Smash in Legends: Arceus
  (457, 22, 13, 120, 80, 5, 0, 'physical'),
  -- Double Hit in Legends: Arceus
  (458, 22, 1, NULL, NULL, 10, 0, 'status'),
  -- Roar of Time in Legends: Arceus
  (459, 22, 15, 120, 90, 5, 0, 'special'),
  -- Spacial Rend in Legends: Arceus
  (460, 22, 15, 90, 95, 5, 0, 'special'),
  -- Crush Grip in Legends: Arceus
  (462, 22, 1, 100, 100, 5, 0, 'physical'),
  -- Magma Storm in Legends: Arceus
  (463, 22, 2, 90, 75, 5, 0, 'special'),
  -- Dark Void in Legends: Arceus
  (464, 22, 16, NULL, 90, 10, 0, 'status'),
  -- Seed Flare in Legends: Arceus
  (465, 22, 5, 100, 85, 5, 0, 'special'),
  -- Ominous Wind in Legends: Arceus
  (466, 22, 14, 60, 100, 15, 0, 'special'),
  -- Shadow Force in Legends: Arceus
  (467, 22, 14, 100, 100, 5, 0, 'physical'),
  -- Venoshock in Legends: Arceus
  (474, 22, 8, 65, 100, 15, 0, 'special'),
  -- Hex in Legends: Arceus
  (506, 22, 14, 65, 100, 15, 0, 'special'),
  -- Struggle Bug in Legends: Arceus
  (522, 22, 12, 40, 100, 20, 0, 'special'),
  -- Wild Charge in Legends: Arceus
  (528, 22, 4, 85, 100, 10, 0, 'physical'),
  -- Hurricane in Legends: Arceus
  (542, 22, 10, 100, 75, 5, 0, 'special'),
  -- Snarl in Legends: Arceus
  (555, 22, 16, 60, 100, 15, 0, 'special'),
  -- Icicle Crash in Legends: Arceus
  (556, 22, 6, 80, 90, 10, 0, 'physical'),
  -- Draining Kiss in Legends: Arceus
  (577, 22, 18, 50, 100, 15, 0, 'special'),
  -- Play Rough in Legends: Arceus
  (583, 22, 18, 85, 90, 10, 0, 'physical'),
  -- Fairy Wind in Legends: Arceus
  (584, 22, 18, 40, 100, 25, 0, 'special'),
  -- Moonblast in Legends: Arceus
  (585, 22, 18, 85, 100, 10, 0, 'special'),
  -- Mystical Fire in Legends: Arceus
  (595, 22, 2, 70, 100, 10, 0, 'special'),
  -- Dazzling Gleam in Legends: Arceus
  (605, 22, 18, 75, 100, 10, 0, 'special'),
  -- Baby-Doll Eyes in Legends: Arceus
  (608, 22, 18, NULL, 100, 20, 1, 'status'),
  -- High Horsepower in Legends: Arceus
  (667, 22, 9, 85, 95, 10, 0, 'physical'),
  -- Leafage in Legends: Arceus
  (670, 22, 5, 40, 100, 25, 0, 'physical'),
  -- Liquidation in Legends: Arceus
  (710, 22, 3, 80, 100, 10, 0, 'physical'),
  -- Steel Beam in Legends: Arceus
  (796, 22, 17, 120, 95, 5, 0, 'special'),
  -- Dire Claw in Legends: Arceus
  (827, 22, 8, 60, 100, 15, 0, 'physical'),
  -- Springtide Storm in Legends: Arceus
  (831, 22, 18, 95, 80, 5, 0, 'special'),
  -- Raging Fury in Legends: Arceus
  (833, 22, 2, 90, 85, 10, 0, 'physical'),
  -- Wave Crash in Legends: Arceus
  (834, 22, 3, 75, 100, 10, 0, 'physical'),
  -- Chloroblast in Legends: Arceus
  (835, 22, 5, 120, 95, 5, 0, 'special'),
  -- Mountain Gale in Legends: Arceus
  (836, 22, 6, 100, 85, 5, 0, 'physical'),
  -- Headlong Rush in Legends: Arceus
  (838, 22, 9, 100, 100, 5, 0, 'physical'),
  -- Barb Barrage in Legends: Arceus
  (839, 22, 8, 60, 100, 15, 0, 'physical'),
  -- Esper Wing in Legends: Arceus
  (840, 22, 11, 75, 90, 10, 0, 'special'),
  -- Bitter Malice in Legends: Arceus
  (841, 22, 14, 60, 100, 15, 0, 'special'),
  -- Triple Arrows in Legends: Arceus
  (843, 22, 7, 50, 100, 15, 0, 'physical'),
  -- Bleakwind Storm in Legends: Arceus
  (846, 22, 10, 95, 80, 5, 0, 'special'),
  -- Wildbolt Storm in Legends: Arceus
  (847, 22, 4, 95, 80, 5, 0, 'special'),
  -- Sandsear Storm in Legends: Arceus
  (848, 22, 9, 95, 80, 5, 0, 'special'),
  -- Lunar Blessing in Legends: Arceus
  (849, 22, 11, NULL, NULL, 10, 0, 'status');

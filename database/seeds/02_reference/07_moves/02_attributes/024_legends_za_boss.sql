-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Pokemon Legends: Z-A game data (its move parameter files), read
-- through a public decoded dump of its waza tables (version 2.0.2): the boss
-- versions of moves (ids 2000 above the move's own).
-- Cross-check: Bulbapedia List of moves in Pokemon Legends: Z-A, its rogue
-- variant rows (every power, cooldown, wind-up and execution matches).
-- Scope note: the moves rogue Mega Evolutions and other bosses use.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every boss version of a move in Legends: Z-A and Mega Dimension that has
-- both its power and its timing in the game data: its power, its cooldown
-- where the game sets one (NULL where the boss's attack pattern times it),
-- its wind-up and execution in frames (30 a second) and how many times it
-- hits. Seven moves with a boss power but no boss timing, and two with a boss
-- timing but no boss power, are left out.
-- Table: reference.move_boss_attributes
-- ============================================================================

INSERT INTO reference.move_boss_attributes (move_id, version_group_id, power, cooldown_seconds, wind_up_frames, execution_frames, hits)
VALUES
  -- Swords Dance, as a boss uses it
  (14, 26, 0, NULL, 15, 30, 1),
  -- Fly, as a boss uses it
  (19, 26, 45, NULL, 300, 60, 1),
  -- Vine Whip, as a boss uses it
  (22, 26, 30, NULL, 0, 40, 1),
  -- Headbutt, as a boss uses it
  (29, 26, 35, NULL, 0, 60, 1),
  -- Take Down, as a boss uses it
  (36, 26, 100, 5, 150, 150, 1),
  -- Double-Edge, as a boss uses it
  (38, 26, 75, NULL, 45, 30, 1),
  -- Pin Missile, as a boss uses it
  (42, 26, 10, NULL, 90, 30, 1),
  -- Bite, as a boss uses it
  (44, 26, 30, NULL, 240, 30, 1),
  -- Flamethrower, as a boss uses it
  (53, 26, 4, NULL, 15, 30, 1),
  -- Hydro Pump, as a boss uses it
  (56, 26, 60, 12, 90, 30, 1),
  -- Surf, as a boss uses it
  (57, 26, 50, NULL, 60, 60, 1),
  -- Ice Beam, as a boss uses it
  (58, 26, 50, NULL, 30, 45, 1),
  -- Blizzard, as a boss uses it
  (59, 26, 30, NULL, 120, 110, 1),
  -- Psybeam, as a boss uses it
  (60, 26, 30, NULL, 45, 45, 1),
  -- Hyper Beam, as a boss uses it
  (63, 26, 75, NULL, 30, 120, 1),
  -- Mega Drain, as a boss uses it
  (72, 26, 75, 10, 60, 10, 1),
  -- Leech Seed, as a boss uses it
  (73, 26, 0, 10, 30, 0, 1),
  -- Solar Beam, as a boss uses it
  (76, 26, 30, 12, 100, 90, 1),
  -- Thunderbolt, as a boss uses it
  (85, 26, 45, NULL, 0, 60, 1),
  -- Thunder, as a boss uses it
  (87, 26, 40, NULL, 90, 30, 1),
  -- Earthquake, as a boss uses it
  (89, 26, 25, NULL, 30, 240, 1),
  -- Psychic, as a boss uses it
  (94, 26, 200, NULL, 500, 30, 1),
  -- Quick Attack, as a boss uses it
  (98, 26, 40, NULL, 0, 0, 1),
  -- Teleport, as a boss uses it
  (100, 26, 0, NULL, 10, 0, 1),
  -- Confuse Ray, as a boss uses it
  (109, 26, 0, NULL, 60, 30, 1),
  -- Lick, as a boss uses it
  (122, 26, 15, NULL, 150, 30, 1),
  -- Fire Blast, as a boss uses it
  (126, 26, 65, NULL, 45, 45, 1),
  -- Waterfall, as a boss uses it
  (127, 26, 40, 8, 15, 40, 1),
  -- Rock Slide, as a boss uses it
  (157, 26, 45, NULL, 20, 30, 1),
  -- Slash, as a boss uses it
  (163, 26, 30, 9, 1, 1, 1),
  -- Mach Punch, as a boss uses it
  (183, 26, 30, NULL, 150, 30, 1),
  -- Sludge Bomb, as a boss uses it
  (188, 26, 40, NULL, 120, 60, 1),
  -- Icy Wind, as a boss uses it
  (196, 26, 30, NULL, 60, 30, 1),
  -- Outrage, as a boss uses it
  (200, 26, 17, NULL, 30, 30, 1),
  -- Spark, as a boss uses it
  (209, 26, 0, NULL, 0, 20, 1),
  -- Dynamic Punch, as a boss uses it
  (223, 26, 60, NULL, 30, 30, 1),
  -- Dragon Breath, as a boss uses it
  (225, 26, 7, NULL, 150, 30, 1),
  -- Twister, as a boss uses it
  (239, 26, 45, NULL, 90, 30, 1),
  -- Crunch, as a boss uses it
  (242, 26, 45, NULL, 15, 30, 1),
  -- Extreme Speed, as a boss uses it
  (245, 26, 50, NULL, 15, 0, 1),
  -- Shadow Ball, as a boss uses it
  (247, 26, 35, NULL, 60, 30, 1),
  -- Future Sight, as a boss uses it
  (248, 26, 30, NULL, 0, 30, 1),
  -- Rock Smash, as a boss uses it
  (249, 26, 90, 8, 300, 60, 1),
  -- Whirlpool, as a boss uses it
  (250, 26, 40, NULL, 120, 70, 1),
  -- Will-O-Wisp, as a boss uses it
  (261, 26, 0, NULL, 60, 30, 1),
  -- Charge, as a boss uses it
  (268, 26, 0, NULL, 30, 15, 1),
  -- Brick Break, as a boss uses it
  (280, 26, 40, 7, 10, 0, 1),
  -- Knock Off, as a boss uses it
  (282, 26, 40, NULL, 0, 30, 1),
  -- Hyper Voice, as a boss uses it
  (304, 26, 40, 8, 60, 25, 1),
  -- Overheat, as a boss uses it
  (315, 26, 20, NULL, 150, 10, 1),
  -- Sand Tomb, as a boss uses it
  (328, 26, 10, NULL, 0, 30, 1),
  -- Bullet Seed, as a boss uses it
  (331, 26, 7, NULL, 40, 40, 1),
  -- Aerial Ace, as a boss uses it
  (332, 26, 35, 6, 10, 0, 1),
  -- Bulk Up, as a boss uses it
  (339, 26, 0, 9, 0, 20, 1),
  -- Water Pulse, as a boss uses it
  (352, 26, 7, NULL, 30, 40, 6),
  -- Close Combat, as a boss uses it
  (370, 26, 10, 8, 300, 60, 1),
  -- Poison Jab, as a boss uses it
  (398, 26, 40, NULL, 30, 30, 1),
  -- Dark Pulse, as a boss uses it
  (399, 26, 10, NULL, 90, 120, 1),
  -- Air Slash, as a boss uses it
  (403, 26, 25, 7, 30, 10, 1),
  -- Dragon Pulse, as a boss uses it
  (406, 26, 7, NULL, 30, 36, 1),
  -- Dragon Rush, as a boss uses it
  (407, 26, 50, NULL, 0, 90, 1),
  -- Focus Blast, as a boss uses it
  (411, 26, 50, NULL, 30, 30, 1),
  -- Brave Bird, as a boss uses it
  (413, 26, 60, NULL, 10, 28, 1),
  -- Earth Power, as a boss uses it
  (414, 26, 30, 9, 30, 10, 1),
  -- Giga Impact, as a boss uses it
  (416, 26, 80, NULL, 30, 15, 1),
  -- Shadow Claw, as a boss uses it
  (421, 26, 40, NULL, 60, 15, 1),
  -- Shadow Sneak, as a boss uses it
  (425, 26, 30, NULL, 60, 30, 1),
  -- Zen Headbutt, as a boss uses it
  (428, 26, 45, 8, 10, 0, 1),
  -- Flash Cannon, as a boss uses it
  (430, 26, 50, NULL, 30, 30, 1),
  -- Draco Meteor, as a boss uses it
  (434, 26, 50, 15, 90, 80, 1),
  -- Discharge, as a boss uses it
  (435, 26, 10, NULL, 90, 60, 1),
  -- Lava Plume, as a boss uses it
  (436, 26, 60, 9, 100, 60, 1),
  -- Power Whip, as a boss uses it
  (438, 26, 35, 12, 20, 0, 1),
  -- Iron Head, as a boss uses it
  (442, 26, 30, NULL, 15, 30, 1),
  -- Stone Edge, as a boss uses it
  (444, 26, 25, NULL, 90, 30, 1),
  -- Aqua Jet, as a boss uses it
  (453, 26, 45, 4, 0, 0, 1),
  -- Magma Storm, as a boss uses it
  (463, 26, 20, NULL, 30, 30, 1),
  -- Dark Void, as a boss uses it
  (464, 26, 5, NULL, 120, 0, 1),
  -- Sludge Wave, as a boss uses it
  (482, 26, 10, 9, 60, 60, 1),
  -- Bulldoze, as a boss uses it
  (523, 26, 50, NULL, 60, 30, 1),
  -- Electroweb, as a boss uses it
  (527, 26, 20, NULL, 0, 30, 1),
  -- Wild Charge, as a boss uses it
  (528, 26, 70, NULL, 45, 10, 1),
  -- Hurricane, as a boss uses it
  (542, 26, 40, NULL, 120, 0, 1),
  -- Snarl, as a boss uses it
  (555, 26, 50, NULL, 45, 30, 1),
  -- Icicle Crash, as a boss uses it
  (556, 26, 40, NULL, 90, 90, 1),
  -- Flying Press, as a boss uses it
  (560, 26, 75, 8, 300, 60, 1),
  -- Phantom Force, as a boss uses it
  (566, 26, 30, NULL, 0, 30, 1),
  -- Play Rough, as a boss uses it
  (583, 26, 30, NULL, 30, 0, 1),
  -- Moonblast, as a boss uses it
  (585, 26, 40, NULL, 60, 30, 1),
  -- Dazzling Gleam, as a boss uses it
  (605, 26, 25, NULL, 90, 30, 1),
  -- Power-Up Punch, as a boss uses it
  (612, 26, 30, 6, 10, 0, 1),
  -- Thousand Arrows, as a boss uses it
  (614, 26, 50, NULL, 60, 30, 1),
  -- Thousand Waves, as a boss uses it
  (615, 26, 50, NULL, 10, 30, 1),
  -- Land's Wrath, as a boss uses it
  (616, 26, 60, NULL, 60, 30, 1),
  -- Origin Pulse, as a boss uses it
  (618, 26, 150, NULL, 90, 30, 1),
  -- Precipice Blades, as a boss uses it
  (619, 26, 200, NULL, 60, 60, 1),
  -- Dragon Ascent, as a boss uses it
  (620, 26, 250, 12, 300, 20, 1),
  -- Lunge, as a boss uses it
  (679, 26, 40, NULL, 30, 0, 1),
  -- Core Enforcer, as a boss uses it
  (687, 26, 200, NULL, 60, 60, 1),
  -- Brutal Swing, as a boss uses it
  (693, 26, 50, NULL, 30, 0, 1),
  -- Plasma Fists, as a boss uses it
  (721, 26, 50, NULL, 90, 60, 1),
  -- Breaking Swipe, as a boss uses it
  (784, 26, 40, NULL, 30, 30, 1),
  -- Meteor Beam, as a boss uses it
  (800, 26, 30, 12, 70, 23, 1),
  -- Dual Wingbeat, as a boss uses it
  (814, 26, 30, NULL, 0, 30, 1),
  -- Scorching Sands, as a boss uses it
  (815, 26, 30, NULL, 30, 60, 1);

-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Pokemon Legends: Z-A game data (its move parameter files), read
-- through a public decoded dump of its waza tables (version 2.0.2).
-- Cross-check: Bulbapedia List of moves in Pokemon Legends: Z-A (every value
-- matches); Serebii Legends: Z-A usable attacks page (every cooldown matches).
-- Scope note: Legends: Z-A's real-time move numbers.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every move Pokemon can use in Legends: Z-A and Mega Dimension: its base
-- cooldown in seconds, its wind-up and execution in frames (30 a second), how
-- many times it hits and how long its timed effect lasts. Plus Moves are left
-- out, and the boss versions rogue Megas use are in 024_legends_za_boss.sql.
-- Table: reference.move_real_time_attributes
-- ============================================================================

INSERT INTO reference.move_real_time_attributes (move_id, version_group_id, cooldown_seconds, wind_up_frames, execution_frames, hits, effect_seconds)
VALUES
  -- Comet Punch in Legends: Z-A
  (4, 26, 6, 10, 20, 5, 15),
  -- Pay Day in Legends: Z-A
  (6, 26, 6, 20, 15, 1, NULL),
  -- Fire Punch in Legends: Z-A
  (7, 26, 7, 10, 20, 1, NULL),
  -- Ice Punch in Legends: Z-A
  (8, 26, 7, 10, 20, 1, NULL),
  -- Thunder Punch in Legends: Z-A
  (9, 26, 7, 10, 20, 1, NULL),
  -- Razor Wind in Legends: Z-A
  (13, 26, 12, 70, 15, 5, NULL),
  -- Swords Dance in Legends: Z-A
  (14, 26, 15, 25, 20, 1, 20),
  -- Gust in Legends: Z-A
  (16, 26, 6, 12, 10, 1, NULL),
  -- Wing Attack in Legends: Z-A
  (17, 26, 6, 10, 20, 1, NULL),
  -- Whirlwind in Legends: Z-A
  (18, 26, 7, 25, 20, 1, NULL),
  -- Fly in Legends: Z-A
  (19, 26, 12, 40, 20, 1, NULL),
  -- Vine Whip in Legends: Z-A
  (22, 26, 6, 10, 20, 1, NULL),
  -- Headbutt in Legends: Z-A
  (29, 26, 7, 15, 20, 1, NULL),
  -- Tackle in Legends: Z-A
  (33, 26, 4, 1, 20, 1, NULL),
  -- Body Slam in Legends: Z-A
  (34, 26, 8, 15, 20, 1, NULL),
  -- Take Down in Legends: Z-A
  (36, 26, 8, 15, 24, 1, NULL),
  -- Double-Edge in Legends: Z-A
  (38, 26, 10, 15, 20, 1, NULL),
  -- Tail Whip in Legends: Z-A
  (39, 26, 7, 30, 20, 1, 12),
  -- Poison Sting in Legends: Z-A
  (40, 26, 6, 10, 20, 1, NULL),
  -- Pin Missile in Legends: Z-A
  (42, 26, 6, 20, 30, 5, NULL),
  -- Leer in Legends: Z-A
  (43, 26, 6, 30, 20, 1, 12),
  -- Bite in Legends: Z-A
  (44, 26, 6, 10, 20, 1, NULL),
  -- Growl in Legends: Z-A
  (45, 26, 6, 30, 20, 1, 12),
  -- Roar in Legends: Z-A
  (46, 26, 6, 30, 20, 1, NULL),
  -- Sing in Legends: Z-A
  (47, 26, 6, 30, 20, 1, NULL),
  -- Supersonic in Legends: Z-A
  (48, 26, 6, 10, 30, 1, NULL),
  -- Ember in Legends: Z-A
  (52, 26, 6, 20, 15, 1, NULL),
  -- Flamethrower in Legends: Z-A
  (53, 26, 8, 20, 30, 1, NULL),
  -- Mist in Legends: Z-A
  (54, 26, 10, 20, 20, 1, 10),
  -- Water Gun in Legends: Z-A
  (55, 26, 6, 20, 15, 1, NULL),
  -- Hydro Pump in Legends: Z-A
  (56, 26, 12, 50, 50, 1, NULL),
  -- Surf in Legends: Z-A
  (57, 26, 8, 20, 43, 1, NULL),
  -- Ice Beam in Legends: Z-A
  (58, 26, 8, 30, 45, 1, NULL),
  -- Blizzard in Legends: Z-A
  (59, 26, 12, 35, 30, 1, NULL),
  -- Psybeam in Legends: Z-A
  (60, 26, 6, 30, 30, 1, NULL),
  -- Bubble Beam in Legends: Z-A
  (61, 26, 6, 15, 20, 1, 8),
  -- Hyper Beam in Legends: Z-A
  (63, 26, 20, 35, 60, 1, NULL),
  -- Peck in Legends: Z-A
  (64, 26, 6, 10, 20, 1, NULL),
  -- Absorb in Legends: Z-A
  (71, 26, 7, 10, 25, 1, NULL),
  -- Leech Seed in Legends: Z-A
  (73, 26, 12, 20, 10, 1, NULL),
  -- Growth in Legends: Z-A
  (74, 26, 15, 40, 20, 1, 12),
  -- Razor Leaf in Legends: Z-A
  (75, 26, 6, 15, 20, 1, NULL),
  -- Solar Beam in Legends: Z-A
  (76, 26, 12, 70, 30, 1, NULL),
  -- Poison Powder in Legends: Z-A
  (77, 26, 10, 15, 30, 1, NULL),
  -- Stun Spore in Legends: Z-A
  (78, 26, 10, 15, 30, 1, NULL),
  -- Sleep Powder in Legends: Z-A
  (79, 26, 10, 15, 30, 1, NULL),
  -- Petal Dance in Legends: Z-A
  (80, 26, 10, 18, 33, 3, NULL),
  -- String Shot in Legends: Z-A
  (81, 26, 9, 20, 20, 1, 15),
  -- Fire Spin in Legends: Z-A
  (83, 26, 7, 10, 30, 1, NULL),
  -- Thunder Shock in Legends: Z-A
  (84, 26, 6, 25, 15, 1, NULL),
  -- Thunderbolt in Legends: Z-A
  (85, 26, 8, 25, 20, 1, NULL),
  -- Thunder Wave in Legends: Z-A
  (86, 26, 10, 15, 30, 1, NULL),
  -- Thunder in Legends: Z-A
  (87, 26, 10, 30, 10, 1, NULL),
  -- Rock Throw in Legends: Z-A
  (88, 26, 6, 20, 30, 1, NULL),
  -- Earthquake in Legends: Z-A
  (89, 26, 10, 18, 33, 1, NULL),
  -- Fissure in Legends: Z-A
  (90, 26, 20, 100, 30, 1, NULL),
  -- Dig in Legends: Z-A
  (91, 26, 12, 40, 20, 1, NULL),
  -- Toxic in Legends: Z-A
  (92, 26, 10, 20, 20, 1, NULL),
  -- Confusion in Legends: Z-A
  (93, 26, 6, 20, 30, 1, NULL),
  -- Psychic in Legends: Z-A
  (94, 26, 8, 20, 30, 1, 15),
  -- Hypnosis in Legends: Z-A
  (95, 26, 10, 20, 30, 1, NULL),
  -- Agility in Legends: Z-A
  (97, 26, 12, 30, 10, 1, 15),
  -- Quick Attack in Legends: Z-A
  (98, 26, 3, 0, 20, 1, NULL),
  -- Teleport in Legends: Z-A
  (100, 26, 7, 40, 0, 1, NULL),
  -- Mimic in Legends: Z-A
  (102, 26, 6, 10, 30, 1, NULL),
  -- Screech in Legends: Z-A
  (103, 26, 10, 1, 20, 1, 30),
  -- Double Team in Legends: Z-A
  (104, 26, 15, 40, 10, 1, NULL),
  -- Recover in Legends: Z-A
  (105, 26, 15, 25, 30, 1, NULL),
  -- Harden in Legends: Z-A
  (106, 26, 6, 30, 10, 1, 15),
  -- Smokescreen in Legends: Z-A
  (108, 26, 10, 1, 20, 1, NULL),
  -- Confuse Ray in Legends: Z-A
  (109, 26, 6, 20, 40, 1, NULL),
  -- Light Screen in Legends: Z-A
  (113, 26, 12, 40, 20, 1, 35),
  -- Haze in Legends: Z-A
  (114, 26, 15, 20, 20, 1, 10),
  -- Reflect in Legends: Z-A
  (115, 26, 12, 40, 20, 1, 35),
  -- Focus Energy in Legends: Z-A
  (116, 26, 10, 30, 20, 1, 30),
  -- Metronome in Legends: Z-A
  (118, 26, 4, 1, 20, 1, NULL),
  -- Self-Destruct in Legends: Z-A
  (120, 26, 15, 60, 30, 1, NULL),
  -- Lick in Legends: Z-A
  (122, 26, 6, 10, 20, 1, NULL),
  -- Fire Blast in Legends: Z-A
  (126, 26, 10, 35, 30, 1, NULL),
  -- Waterfall in Legends: Z-A
  (127, 26, 8, 15, 24, 1, NULL),
  -- Swift in Legends: Z-A
  (129, 26, 5, 10, 15, 1, NULL),
  -- Skull Bash in Legends: Z-A
  (130, 26, 12, 70, 22, 1, 15),
  -- Amnesia in Legends: Z-A
  (133, 26, 9, 1, 20, 1, 30),
  -- Glare in Legends: Z-A
  (137, 26, 8, 10, 20, 1, NULL),
  -- Dream Eater in Legends: Z-A
  (138, 26, 7, 15, 25, 1, NULL),
  -- Leech Life in Legends: Z-A
  (141, 26, 9, 10, 0, 1, NULL),
  -- Sky Attack in Legends: Z-A
  (143, 26, 10, 70, 30, 1, NULL),
  -- Spore in Legends: Z-A
  (147, 26, 10, 20, 30, 1, NULL),
  -- Splash in Legends: Z-A
  (150, 26, 4, 30, 30, 1, NULL),
  -- Acid Armor in Legends: Z-A
  (151, 26, 9, 1, 20, 1, 30),
  -- Explosion in Legends: Z-A
  (153, 26, 15, 50, 30, 1, NULL),
  -- Bonemerang in Legends: Z-A
  (155, 26, 7, 20, 45, 2, NULL),
  -- Rock Slide in Legends: Z-A
  (157, 26, 7, 20, 30, 1, NULL),
  -- Conversion in Legends: Z-A
  (160, 26, 15, 25, 20, 1, NULL),
  -- Tri Attack in Legends: Z-A
  (161, 26, 7, 20, 15, 3, NULL),
  -- Super Fang in Legends: Z-A
  (162, 26, 9, 20, 20, 1, NULL),
  -- Slash in Legends: Z-A
  (163, 26, 7, 10, 20, 1, NULL),
  -- Substitute in Legends: Z-A
  (164, 26, 10, 1, 30, 1, NULL),
  -- Flame Wheel in Legends: Z-A
  (172, 26, 6, 15, 20, 1, NULL),
  -- Curse in Legends: Z-A
  (174, 26, 15, 1, 20, 1, 15),
  -- Conversion 2 in Legends: Z-A
  (176, 26, 15, 15, 25, 1, NULL),
  -- Protect in Legends: Z-A
  (182, 26, 15, 0, 45, 1, NULL),
  -- Mach Punch in Legends: Z-A
  (183, 26, 3, 0, 20, 1, NULL),
  -- Sludge Bomb in Legends: Z-A
  (188, 26, 7, 15, 20, 1, NULL),
  -- Spikes in Legends: Z-A
  (191, 26, 7, 1, 20, 1, NULL),
  -- Zap Cannon in Legends: Z-A
  (192, 26, 15, 50, 30, 1, NULL),
  -- Perish Song in Legends: Z-A
  (195, 26, 20, 30, 20, 1, NULL),
  -- Icy Wind in Legends: Z-A
  (196, 26, 7, 20, 15, 1, 8),
  -- Detect in Legends: Z-A
  (197, 26, 13, 0, 18, 1, NULL),
  -- Outrage in Legends: Z-A
  (200, 26, 15, 30, 0, 1, NULL),
  -- Giga Drain in Legends: Z-A
  (202, 26, 9, 10, 25, 1, NULL),
  -- Endure in Legends: Z-A
  (203, 26, 12, 0, 15, 1, NULL),
  -- Charm in Legends: Z-A
  (204, 26, 10, 1, 20, 1, 30),
  -- Rollout in Legends: Z-A
  (205, 26, 6, 15, 20, 1, NULL),
  -- False Swipe in Legends: Z-A
  (206, 26, 6, 10, 20, 1, NULL),
  -- Swagger in Legends: Z-A
  (207, 26, 10, 30, 20, 1, 20),
  -- Spark in Legends: Z-A
  (209, 26, 6, 15, 24, 1, NULL),
  -- Steel Wing in Legends: Z-A
  (211, 26, 7, 10, 20, 1, 15),
  -- Safeguard in Legends: Z-A
  (219, 26, 12, 20, 20, 1, NULL),
  -- Dynamic Punch in Legends: Z-A
  (223, 26, 12, 35, 15, 1, NULL),
  -- Megahorn in Legends: Z-A
  (224, 26, 10, 17, 24, 1, NULL),
  -- Dragon Breath in Legends: Z-A
  (225, 26, 6, 20, 30, 1, NULL),
  -- Iron Tail in Legends: Z-A
  (231, 26, 10, 15, 20, 1, 15),
  -- Metal Claw in Legends: Z-A
  (232, 26, 6, 10, 20, 1, 8),
  -- Morning Sun in Legends: Z-A
  (234, 26, 15, 45, 30, 1, NULL),
  -- Synthesis in Legends: Z-A
  (235, 26, 15, 45, 30, 1, NULL),
  -- Moonlight in Legends: Z-A
  (236, 26, 15, 45, 40, 1, NULL),
  -- Twister in Legends: Z-A
  (239, 26, 6, 12, 10, 1, NULL),
  -- Crunch in Legends: Z-A
  (242, 26, 8, 10, 20, 1, 15),
  -- Extreme Speed in Legends: Z-A
  (245, 26, 3, 0, 20, 1, NULL),
  -- Ancient Power in Legends: Z-A
  (246, 26, 6, 15, 33, 1, 15),
  -- Shadow Ball in Legends: Z-A
  (247, 26, 8, 10, 30, 1, 15),
  -- Future Sight in Legends: Z-A
  (248, 26, 10, 10, 30, 1, NULL),
  -- Rock Smash in Legends: Z-A
  (249, 26, 6, 10, 20, 1, 8),
  -- Whirlpool in Legends: Z-A
  (250, 26, 7, 10, 30, 1, NULL),
  -- Fake Out in Legends: Z-A
  (252, 26, 3, 0, 20, 1, NULL),
  -- Heat Wave in Legends: Z-A
  (257, 26, 9, 30, 40, 1, NULL),
  -- Torment in Legends: Z-A
  (259, 26, 12, 30, 20, 1, NULL),
  -- Will-O-Wisp in Legends: Z-A
  (261, 26, 10, 20, 40, 1, NULL),
  -- Facade in Legends: Z-A
  (263, 26, 7, 10, 20, 1, NULL),
  -- Charge in Legends: Z-A
  (268, 26, 10, 30, 20, 1, 15),
  -- Taunt in Legends: Z-A
  (269, 26, 12, 10, 20, 1, NULL),
  -- Wish in Legends: Z-A
  (273, 26, 12, 60, 30, 1, NULL),
  -- Brick Break in Legends: Z-A
  (280, 26, 7, 10, 20, 1, NULL),
  -- Knock Off in Legends: Z-A
  (282, 26, 10, 10, 20, 1, NULL),
  -- Luster Purge in Legends: Z-A
  (295, 26, 8, 15, 20, 1, 15),
  -- Mist Ball in Legends: Z-A
  (296, 26, 8, 15, 20, 1, 15),
  -- Feather Dance in Legends: Z-A
  (297, 26, 10, 1, 20, 1, 30),
  -- Blaze Kick in Legends: Z-A
  (299, 26, 7, 10, 20, 1, NULL),
  -- Hyper Voice in Legends: Z-A
  (304, 26, 8, 15, 25, 1, NULL),
  -- Poison Fang in Legends: Z-A
  (305, 26, 6, 10, 20, 1, NULL),
  -- Blast Burn in Legends: Z-A
  (307, 26, 20, 35, 30, 1, NULL),
  -- Hydro Cannon in Legends: Z-A
  (308, 26, 20, 35, 15, 1, NULL),
  -- Fake Tears in Legends: Z-A
  (313, 26, 10, 1, 20, 1, 30),
  -- Overheat in Legends: Z-A
  (315, 26, 10, 15, 30, 1, 30),
  -- Rock Tomb in Legends: Z-A
  (317, 26, 10, 25, 30, 1, 8),
  -- Silver Wind in Legends: Z-A
  (318, 26, 6, 15, 33, 1, 15),
  -- Metal Sound in Legends: Z-A
  (319, 26, 10, 1, 20, 1, 30),
  -- Shadow Punch in Legends: Z-A
  (325, 26, 6, 1, 20, 1, NULL),
  -- Sand Tomb in Legends: Z-A
  (328, 26, 7, 10, 30, 1, NULL),
  -- Sheer Cold in Legends: Z-A
  (329, 26, 20, 100, 55, 1, NULL),
  -- Muddy Water in Legends: Z-A
  (330, 26, 8, 20, 70, 1, 15),
  -- Bullet Seed in Legends: Z-A
  (331, 26, 6, 20, 20, 5, NULL),
  -- Aerial Ace in Legends: Z-A
  (332, 26, 9, 1, 20, 1, NULL),
  -- Icicle Spear in Legends: Z-A
  (333, 26, 6, 20, 30, 5, NULL),
  -- Iron Defense in Legends: Z-A
  (334, 26, 9, 1, 20, 1, 30),
  -- Dragon Claw in Legends: Z-A
  (337, 26, 8, 10, 20, 1, NULL),
  -- Frenzy Plant in Legends: Z-A
  (338, 26, 20, 35, 30, 1, NULL),
  -- Bulk Up in Legends: Z-A
  (339, 26, 18, 40, 20, 1, 12),
  -- Bounce in Legends: Z-A
  (340, 26, 12, 40, 20, 1, NULL),
  -- Mud Shot in Legends: Z-A
  (341, 26, 6, 20, 20, 1, 8),
  -- Volt Tackle in Legends: Z-A
  (344, 26, 9, 10, 15, 1, NULL),
  -- Magical Leaf in Legends: Z-A
  (345, 26, 6, 20, 30, 1, NULL),
  -- Calm Mind in Legends: Z-A
  (347, 26, 18, 40, 20, 1, 12),
  -- Leaf Blade in Legends: Z-A
  (348, 26, 8, 10, 20, 1, NULL),
  -- Rock Blast in Legends: Z-A
  (350, 26, 6, 20, 20, 5, NULL),
  -- Water Pulse in Legends: Z-A
  (352, 26, 6, 15, 15, 1, NULL),
  -- U-turn in Legends: Z-A
  (369, 26, 12, 10, 0, 1, NULL),
  -- Close Combat in Legends: Z-A
  (370, 26, 12, 30, 10, 1, 15),
  -- Heal Block in Legends: Z-A
  (377, 26, 12, 15, 30, 1, NULL),
  -- Toxic Spikes in Legends: Z-A
  (390, 26, 7, 1, 20, 1, NULL),
  -- Aqua Ring in Legends: Z-A
  (392, 26, 10, 50, 20, 1, NULL),
  -- Flare Blitz in Legends: Z-A
  (394, 26, 8, 15, 18, 1, NULL),
  -- Aura Sphere in Legends: Z-A
  (396, 26, 8, 20, 30, 1, NULL),
  -- Poison Jab in Legends: Z-A
  (398, 26, 8, 10, 20, 1, NULL),
  -- Dark Pulse in Legends: Z-A
  (399, 26, 8, 20, 20, 1, NULL),
  -- Night Slash in Legends: Z-A
  (400, 26, 7, 10, 20, 1, NULL),
  -- Seed Bomb in Legends: Z-A
  (402, 26, 7, 15, 20, 4, NULL),
  -- Air Slash in Legends: Z-A
  (403, 26, 7, 20, 20, 1, NULL),
  -- X-Scissor in Legends: Z-A
  (404, 26, 8, 10, 20, 1, NULL),
  -- Bug Buzz in Legends: Z-A
  (405, 26, 8, 20, 20, 1, 15),
  -- Dragon Pulse in Legends: Z-A
  (406, 26, 8, 20, 15, 1, NULL),
  -- Dragon Rush in Legends: Z-A
  (407, 26, 12, 25, 20, 1, NULL),
  -- Power Gem in Legends: Z-A
  (408, 26, 8, 30, 60, 1, NULL),
  -- Drain Punch in Legends: Z-A
  (409, 26, 7, 10, 20, 1, NULL),
  -- Vacuum Wave in Legends: Z-A
  (410, 26, 3, 0, 15, 1, NULL),
  -- Focus Blast in Legends: Z-A
  (411, 26, 12, 25, 30, 1, 15),
  -- Energy Ball in Legends: Z-A
  (412, 26, 8, 20, 30, 1, 15),
  -- Brave Bird in Legends: Z-A
  (413, 26, 10, 15, 19, 1, NULL),
  -- Earth Power in Legends: Z-A
  (414, 26, 8, 35, 30, 1, 15),
  -- Giga Impact in Legends: Z-A
  (416, 26, 20, 20, 0, 1, NULL),
  -- Nasty Plot in Legends: Z-A
  (417, 26, 15, 25, 20, 1, 20),
  -- Bullet Punch in Legends: Z-A
  (418, 26, 3, 0, 20, 1, NULL),
  -- Ice Shard in Legends: Z-A
  (420, 26, 3, 0, 20, 1, NULL),
  -- Shadow Claw in Legends: Z-A
  (421, 26, 7, 10, 20, 1, NULL),
  -- Thunder Fang in Legends: Z-A
  (422, 26, 6, 10, 20, 1, NULL),
  -- Ice Fang in Legends: Z-A
  (423, 26, 6, 10, 20, 1, NULL),
  -- Fire Fang in Legends: Z-A
  (424, 26, 6, 10, 20, 1, NULL),
  -- Shadow Sneak in Legends: Z-A
  (425, 26, 3, 0, 10, 1, NULL),
  -- Psycho Cut in Legends: Z-A
  (427, 26, 7, 10, 20, 1, NULL),
  -- Zen Headbutt in Legends: Z-A
  (428, 26, 8, 15, 20, 1, NULL),
  -- Flash Cannon in Legends: Z-A
  (430, 26, 8, 20, 20, 1, 15),
  -- Draco Meteor in Legends: Z-A
  (434, 26, 10, 40, 80, 1, 30),
  -- Discharge in Legends: Z-A
  (435, 26, 8, 12, 30, 1, NULL),
  -- Lava Plume in Legends: Z-A
  (436, 26, 8, 12, 30, 1, NULL),
  -- Leaf Storm in Legends: Z-A
  (437, 26, 10, 20, 10, 1, 30),
  -- Power Whip in Legends: Z-A
  (438, 26, 12, 20, 0, 1, NULL),
  -- Gunk Shot in Legends: Z-A
  (441, 26, 10, 30, 20, 1, NULL),
  -- Iron Head in Legends: Z-A
  (442, 26, 8, 15, 20, 1, NULL),
  -- Magnet Bomb in Legends: Z-A
  (443, 26, 8, 20, 20, 1, NULL),
  -- Stone Edge in Legends: Z-A
  (444, 26, 10, 15, 20, 1, NULL),
  -- Stealth Rock in Legends: Z-A
  (446, 26, 10, 30, 30, 1, NULL),
  -- Charge Beam in Legends: Z-A
  (451, 26, 6, 30, 30, 1, 15),
  -- Wood Hammer in Legends: Z-A
  (452, 26, 10, 15, 0, 1, NULL),
  -- Aqua Jet in Legends: Z-A
  (453, 26, 3, 0, 20, 1, NULL),
  -- Head Smash in Legends: Z-A
  (457, 26, 10, 15, 24, 1, NULL),
  -- Double Hit in Legends: Z-A
  (458, 26, 6, 10, 15, 2, NULL),
  -- Magma Storm in Legends: Z-A
  (463, 26, 12, 35, 30, 1, NULL),
  -- Dark Void in Legends: Z-A
  (464, 26, 12, 35, 15, 1, NULL),
  -- Ominous Wind in Legends: Z-A
  (466, 26, 6, 15, 33, 1, 15),
  -- Psyshock in Legends: Z-A
  (473, 26, 8, 20, 30, 1, NULL),
  -- Storm Throw in Legends: Z-A
  (480, 26, 7, 10, 20, 1, NULL),
  -- Sludge Wave in Legends: Z-A
  (482, 26, 8, 15, 40, 1, NULL),
  -- Heavy Slam in Legends: Z-A
  (484, 26, 10, 25, 20, 1, NULL),
  -- Flame Charge in Legends: Z-A
  (488, 26, 6, 20, 18, 1, 8),
  -- Low Sweep in Legends: Z-A
  (490, 26, 6, 10, 20, 1, 8),
  -- Acid Spray in Legends: Z-A
  (491, 26, 7, 20, 20, 1, 30),
  -- Scald in Legends: Z-A
  (503, 26, 7, 30, 30, 1, NULL),
  -- Circle Throw in Legends: Z-A
  (509, 26, 6, 10, 20, 1, 15),
  -- Volt Switch in Legends: Z-A
  (521, 26, 12, 10, 0, 1, NULL),
  -- Bulldoze in Legends: Z-A
  (523, 26, 6, 15, 20, 1, 8),
  -- Frost Breath in Legends: Z-A
  (524, 26, 7, 20, 15, 1, NULL),
  -- Work Up in Legends: Z-A
  (526, 26, 15, 40, 20, 1, 12),
  -- Electroweb in Legends: Z-A
  (527, 26, 7, 10, 30, 1, 5.1),
  -- Wild Charge in Legends: Z-A
  (528, 26, 8, 15, 20, 1, NULL),
  -- Drill Run in Legends: Z-A
  (529, 26, 8, 15, 20, 1, NULL),
  -- Dual Chop in Legends: Z-A
  (530, 26, 6, 10, 15, 2, NULL),
  -- Horn Leech in Legends: Z-A
  (532, 26, 9, 10, 0, 1, NULL),
  -- Sacred Sword in Legends: Z-A
  (533, 26, 8, 10, 20, 1, NULL),
  -- Heat Crash in Legends: Z-A
  (535, 26, 10, 25, 20, 1, NULL),
  -- Cotton Guard in Legends: Z-A
  (538, 26, 10, 1, 20, 1, 40),
  -- Psystrike in Legends: Z-A
  (540, 26, 9, 20, 30, 1, NULL),
  -- Hurricane in Legends: Z-A
  (542, 26, 10, 30, 50, 1, NULL),
  -- Techno Blast in Legends: Z-A
  (546, 26, 12, 20, 15, 1, NULL),
  -- Relic Song in Legends: Z-A
  (547, 26, 30, 0, 60, 1, NULL),
  -- Secret Sword in Legends: Z-A
  (548, 26, 8, 10, 20, 1, NULL),
  -- Snarl in Legends: Z-A
  (555, 26, 9, 10, 20, 1, 8),
  -- Icicle Crash in Legends: Z-A
  (556, 26, 8, 20, 30, 1, NULL),
  -- Flying Press in Legends: Z-A
  (560, 26, 9, 30, 20, 1, NULL),
  -- Sticky Web in Legends: Z-A
  (564, 26, 7, 1, 30, 1, 5.1),
  -- Phantom Force in Legends: Z-A
  (566, 26, 12, 40, 20, 1, NULL),
  -- Trick-or-Treat in Legends: Z-A
  (567, 26, 10, 10, 30, 1, NULL),
  -- Parabolic Charge in Legends: Z-A
  (570, 26, 9, 10, 25, 1, NULL),
  -- Forest's Curse in Legends: Z-A
  (571, 26, 10, 10, 30, 1, NULL),
  -- Freeze-Dry in Legends: Z-A
  (573, 26, 9, 10, 30, 1, NULL),
  -- Disarming Voice in Legends: Z-A
  (574, 26, 6, 10, 15, 1, NULL),
  -- Parting Shot in Legends: Z-A
  (575, 26, 12, 15, 0, 1, 15),
  -- Topsy-Turvy in Legends: Z-A
  (576, 26, 10, 10, 20, 1, NULL),
  -- Draining Kiss in Legends: Z-A
  (577, 26, 7, 10, 25, 1, NULL),
  -- Play Rough in Legends: Z-A
  (583, 26, 8, 20, 20, 1, 15),
  -- Fairy Wind in Legends: Z-A
  (584, 26, 6, 12, 10, 1, NULL),
  -- Moonblast in Legends: Z-A
  (585, 26, 8, 20, 30, 1, 15),
  -- Boomburst in Legends: Z-A
  (586, 26, 12, 20, 30, 1, NULL),
  -- King's Shield in Legends: Z-A
  (588, 26, 15, 0, 45, 1, 15),
  -- Diamond Storm in Legends: Z-A
  (591, 26, 10, 20, 20, 1, 30),
  -- Steam Eruption in Legends: Z-A
  (592, 26, 10, 30, 60, 1, NULL),
  -- Hyperspace Hole in Legends: Z-A
  (593, 26, 8, 20, 20, 1, NULL),
  -- Water Shuriken in Legends: Z-A
  (594, 26, 3, 0, 20, 5, NULL),
  -- Mystical Fire in Legends: Z-A
  (595, 26, 8, 20, 30, 1, 8),
  -- Spiky Shield in Legends: Z-A
  (596, 26, 15, 0, 45, 1, NULL),
  -- Eerie Impulse in Legends: Z-A
  (598, 26, 10, 1, 20, 1, 30),
  -- Geomancy in Legends: Z-A
  (601, 26, 30, 80, 30, 1, 20),
  -- Dazzling Gleam in Legends: Z-A
  (605, 26, 8, 10, 30, 1, NULL),
  -- Nuzzle in Legends: Z-A
  (609, 26, 6, 10, 20, 1, NULL),
  -- Infestation in Legends: Z-A
  (611, 26, 6, 10, 20, 1, 20),
  -- Power-Up Punch in Legends: Z-A
  (612, 26, 10, 15, 20, 1, 4.5),
  -- Oblivion Wing in Legends: Z-A
  (613, 26, 12, 30, 60, 1, NULL),
  -- Thousand Arrows in Legends: Z-A
  (614, 26, 10, 35, 30, 1, NULL),
  -- Thousand Waves in Legends: Z-A
  (615, 26, 10, 20, 30, 1, NULL),
  -- Land's Wrath in Legends: Z-A
  (616, 26, 8, 25, 30, 1, NULL),
  -- Light of Ruin in Legends: Z-A
  (617, 26, 15, 40, 60, 1, NULL),
  -- Origin Pulse in Legends: Z-A
  (618, 26, 16, 50, 60, 1, NULL),
  -- Precipice Blades in Legends: Z-A
  (619, 26, 16, 50, 15, 1, NULL),
  -- Dragon Ascent in Legends: Z-A
  (620, 26, 20, 20, 60, 1, 15),
  -- Hyperspace Fury in Legends: Z-A
  (621, 26, 10, 35, 30, 1, 15),
  -- Shore Up in Legends: Z-A
  (659, 26, 15, 25, 30, 1, NULL),
  -- First Impression in Legends: Z-A
  (660, 26, 6, 0, 20, 1, NULL),
  -- Ice Hammer in Legends: Z-A
  (665, 26, 10, 15, 0, 1, 15),
  -- Solar Blade in Legends: Z-A
  (669, 26, 12, 70, 0, 1, NULL),
  -- Leafage in Legends: Z-A
  (670, 26, 6, 20, 15, 1, NULL),
  -- Lunge in Legends: Z-A
  (679, 26, 9, 20, 20, 1, 8),
  -- Core Enforcer in Legends: Z-A
  (687, 26, 15, 35, 60, 1, NULL),
  -- Brutal Swing in Legends: Z-A
  (693, 26, 6, 10, 20, 1, NULL),
  -- Fleur Cannon in Legends: Z-A
  (705, 26, 10, 35, 60, 1, 15),
  -- Psychic Fangs in Legends: Z-A
  (706, 26, 8, 10, 20, 1, 15),
  -- Shadow Bone in Legends: Z-A
  (708, 26, 7, 20, 15, 1, 15),
  -- Liquidation in Legends: Z-A
  (710, 26, 8, 10, 20, 1, 15),
  -- Spectral Thief in Legends: Z-A
  (712, 26, 15, 20, 15, 1, 15),
  -- Plasma Fists in Legends: Z-A
  (721, 26, 10, 10, 15, 1, NULL),
  -- Double Iron Bash in Legends: Z-A
  (742, 26, 10, 10, 45, 2, NULL),
  -- No Retreat in Legends: Z-A
  (748, 26, 60, 50, 20, 1, 15),
  -- Octolock in Legends: Z-A
  (753, 26, 12, 10, 20, 1, NULL),
  -- Aura Wheel in Legends: Z-A
  (783, 26, 15, 10, 20, 1, 15),
  -- Breaking Swipe in Legends: Z-A
  (784, 26, 9, 10, 20, 1, 8),
  -- Overdrive in Legends: Z-A
  (786, 26, 8, 12, 30, 1, NULL),
  -- Meteor Assault in Legends: Z-A
  (794, 26, 20, 35, 20, 1, NULL),
  -- Steel Beam in Legends: Z-A
  (796, 26, 20, 35, 45, 1, NULL),
  -- Scale Shot in Legends: Z-A
  (799, 26, 6, 20, 20, 5, 15),
  -- Meteor Beam in Legends: Z-A
  (800, 26, 12, 70, 45, 1, NULL),
  -- Flip Turn in Legends: Z-A
  (812, 26, 12, 10, 0, 1, NULL),
  -- Triple Axel in Legends: Z-A
  (813, 26, 10, 10, 33, 3, NULL),
  -- Dual Wingbeat in Legends: Z-A
  (814, 26, 6, 10, 15, 2, NULL),
  -- Scorching Sands in Legends: Z-A
  (815, 26, 7, 20, 15, 1, NULL),
  -- Stone Axe in Legends: Z-A
  (830, 26, 10, 10, 20, 1, NULL),
  -- Barb Barrage in Legends: Z-A
  (839, 26, 8, 10, 20, 1, NULL),
  -- Last Respects in Legends: Z-A
  (854, 26, 8, 1, 20, 1, NULL),
  -- Order Up in Legends: Z-A
  (856, 26, 8, 20, 30, 1, 15),
  -- Spicy Extract in Legends: Z-A
  (858, 26, 12, 20, 20, 1, 30),
  -- Glaive Rush in Legends: Z-A
  (862, 26, 12, 15, 19, 1, NULL),
  -- Salt Cure in Legends: Z-A
  (864, 26, 8, 20, 30, 1, NULL),
  -- Mortal Spin in Legends: Z-A
  (866, 26, 6, 10, 20, 1, 15),
  -- Make It Rain in Legends: Z-A
  (874, 26, 10, 15, 15, 1, 15),
  -- Shed Tail in Legends: Z-A
  (880, 26, 12, 10, 0, 1, NULL),
  -- Trailblaze in Legends: Z-A
  (885, 26, 6, 20, 18, 1, 8),
  -- Chilling Water in Legends: Z-A
  (886, 26, 7, 20, 20, 1, 8),
  -- Rage Fist in Legends: Z-A
  (889, 26, 8, 1, 20, 1, NULL),
  -- Armor Cannon in Legends: Z-A
  (890, 26, 12, 20, 30, 1, 15),
  -- Bitter Blade in Legends: Z-A
  (891, 26, 9, 15, 25, 1, NULL),
  -- Gigaton Hammer in Legends: Z-A
  (893, 26, 30, 15, 0, 1, NULL),
  -- Nihil Light in Legends: Z-A
  (920, 26, 15, 1, 60, 1, NULL);

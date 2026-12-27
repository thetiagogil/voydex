-- ============================================================================
-- Source
-- ============================================================================
-- Primary: the game's own move descriptions, read through PokeAPI.
-- Cross-check: Serebii Legends: Z-A usable attacks page (a sample); the
-- seconds and hits come from 023_legends_za_real_time.sql (game data).
-- Scope note: in our own words, for the plain move (not its Plus Move).
-- ============================================================================
-- File Scope
-- ============================================================================
-- What every move does in Legends: Z-A and Mega Dimension.
-- Table: reference.move_version_group_effects
-- ============================================================================

INSERT INTO reference.move_version_group_effects (move_id, version_group_id, effect_summary)
VALUES
  -- Comet Punch in Legends: Z-A
  (4, 26, 'Hits five times in a row.'),
  -- Pay Day in Legends: Z-A
  (6, 26, 'Earns money when it hits.'),
  -- Fire Punch in Legends: Z-A
  (7, 26, 'May burn the target.'),
  -- Ice Punch in Legends: Z-A
  (8, 26, 'May freeze the target.'),
  -- Thunder Punch in Legends: Z-A
  (9, 26, 'May paralyze the target.'),
  -- Razor Wind in Legends: Z-A
  (13, 26, 'Hits five times. Has a high critical-hit ratio, but takes some time to use.'),
  -- Swords Dance in Legends: Z-A
  (14, 26, 'Raises the user''s Attack for 20 seconds.'),
  -- Gust in Legends: Z-A
  (16, 26, 'A plain attack with no added effect.'),
  -- Wing Attack in Legends: Z-A
  (17, 26, 'A plain attack with no added effect.'),
  -- Whirlwind in Legends: Z-A
  (18, 26, 'Pushes the target back a good distance.'),
  -- Fly in Legends: Z-A
  (19, 26, 'Disappears for a short time, then strikes.'),
  -- Vine Whip in Legends: Z-A
  (22, 26, 'A plain attack with no added effect.'),
  -- Headbutt in Legends: Z-A
  (29, 26, 'May make the target flinch.'),
  -- Tackle in Legends: Z-A
  (33, 26, 'A plain attack with no added effect.'),
  -- Body Slam in Legends: Z-A
  (34, 26, 'May paralyze the target.'),
  -- Take Down in Legends: Z-A
  (36, 26, 'The user also takes some damage.'),
  -- Double-Edge in Legends: Z-A
  (38, 26, 'The user also takes some damage.'),
  -- Tail Whip in Legends: Z-A
  (39, 26, 'Lowers the target''s Defense for 12 seconds.'),
  -- Poison Sting in Legends: Z-A
  (40, 26, 'May poison the target.'),
  -- Pin Missile in Legends: Z-A
  (42, 26, 'Hits five times in a row.'),
  -- Leer in Legends: Z-A
  (43, 26, 'Lowers the target''s Defense for 12 seconds.'),
  -- Bite in Legends: Z-A
  (44, 26, 'May make the target flinch.'),
  -- Growl in Legends: Z-A
  (45, 26, 'Lowers the target''s Attack for 12 seconds.'),
  -- Roar in Legends: Z-A
  (46, 26, 'Pushes the target back a good distance.'),
  -- Sing in Legends: Z-A
  (47, 26, 'Makes the target drowsy.'),
  -- Supersonic in Legends: Z-A
  (48, 26, 'Confuses the target.'),
  -- Ember in Legends: Z-A
  (52, 26, 'May burn the target.'),
  -- Flamethrower in Legends: Z-A
  (53, 26, 'May burn the target.'),
  -- Mist in Legends: Z-A
  (54, 26, 'Surrounds the user with mist for 10 seconds. Foes cannot lower the stats of Pokémon inside it.'),
  -- Water Gun in Legends: Z-A
  (55, 26, 'A plain attack with no added effect.'),
  -- Hydro Pump in Legends: Z-A
  (56, 26, 'A plain attack with no added effect.'),
  -- Surf in Legends: Z-A
  (57, 26, 'Strikes a wide area.'),
  -- Ice Beam in Legends: Z-A
  (58, 26, 'May freeze the target.'),
  -- Blizzard in Legends: Z-A
  (59, 26, 'May freeze the target.'),
  -- Psybeam in Legends: Z-A
  (60, 26, 'May confuse the target.'),
  -- Bubble Beam in Legends: Z-A
  (61, 26, 'May slow the target''s movement for 8 seconds.'),
  -- Hyper Beam in Legends: Z-A
  (63, 26, 'The user cannot move for a short time afterwards.'),
  -- Peck in Legends: Z-A
  (64, 26, 'A plain attack with no added effect.'),
  -- Absorb in Legends: Z-A
  (71, 26, 'Restores the user''s HP by part of the damage dealt.'),
  -- Leech Seed in Legends: Z-A
  (73, 26, 'Plants seeds that keep draining the target''s HP to heal the user.'),
  -- Growth in Legends: Z-A
  (74, 26, 'Raises the user''s Attack and Sp. Atk for 12 seconds.'),
  -- Razor Leaf in Legends: Z-A
  (75, 26, 'Has a high critical-hit ratio.'),
  -- Solar Beam in Legends: Z-A
  (76, 26, 'Takes some time to use.'),
  -- Poison Powder in Legends: Z-A
  (77, 26, 'Poisons the target.'),
  -- Stun Spore in Legends: Z-A
  (78, 26, 'Paralyzes the target.'),
  -- Sleep Powder in Legends: Z-A
  (79, 26, 'Makes the target drowsy.'),
  -- Petal Dance in Legends: Z-A
  (80, 26, 'Hits three times in a row, then confuses the user.'),
  -- String Shot in Legends: Z-A
  (81, 26, 'Slows the target''s movement for 15 seconds.'),
  -- Fire Spin in Legends: Z-A
  (83, 26, 'Traps the target in a vortex that keeps dealing damage.'),
  -- Thunder Shock in Legends: Z-A
  (84, 26, 'May paralyze the target.'),
  -- Thunderbolt in Legends: Z-A
  (85, 26, 'May paralyze the target.'),
  -- Thunder Wave in Legends: Z-A
  (86, 26, 'Paralyzes the target.'),
  -- Thunder in Legends: Z-A
  (87, 26, 'May paralyze the target.'),
  -- Rock Throw in Legends: Z-A
  (88, 26, 'A plain attack with no added effect.'),
  -- Earthquake in Legends: Z-A
  (89, 26, 'Strikes a wide area.'),
  -- Fissure in Legends: Z-A
  (90, 26, 'Hits very hard, but takes a long time to use.'),
  -- Dig in Legends: Z-A
  (91, 26, 'Disappears for a short time, then strikes.'),
  -- Toxic in Legends: Z-A
  (92, 26, 'Badly poisons the target, with damage that grows over time.'),
  -- Confusion in Legends: Z-A
  (93, 26, 'May confuse the target.'),
  -- Psychic in Legends: Z-A
  (94, 26, 'May lower the target''s Sp. Def for 15 seconds.'),
  -- Hypnosis in Legends: Z-A
  (95, 26, 'Makes the target drowsy.'),
  -- Agility in Legends: Z-A
  (97, 26, 'Raises the user''s movement speed for 15 seconds.'),
  -- Quick Attack in Legends: Z-A
  (98, 26, 'A very quick attack.'),
  -- Teleport in Legends: Z-A
  (100, 26, 'The user returns to its Trainer.'),
  -- Mimic in Legends: Z-A
  (102, 26, 'Attacks with the last move the target used.'),
  -- Screech in Legends: Z-A
  (103, 26, 'Lowers the target''s Defense for 30 seconds.'),
  -- Double Team in Legends: Z-A
  (104, 26, 'Makes copies of the user that help it evade attacks.'),
  -- Recover in Legends: Z-A
  (105, 26, 'Restores the user''s HP.'),
  -- Harden in Legends: Z-A
  (106, 26, 'Raises the user''s Defense for 15 seconds.'),
  -- Smokescreen in Legends: Z-A
  (108, 26, 'Hides the user in smoke, so wild Pokémon cannot spot anyone inside it.'),
  -- Confuse Ray in Legends: Z-A
  (109, 26, 'Confuses the target.'),
  -- Light Screen in Legends: Z-A
  (113, 26, 'Weakens special attacks against the user''s side for 35 seconds, even after it switches out.'),
  -- Haze in Legends: Z-A
  (114, 26, 'Surrounds the user with haze for 10 seconds. It resets the stat changes of Pokémon that touch it.'),
  -- Reflect in Legends: Z-A
  (115, 26, 'Weakens physical attacks against the user''s side for 35 seconds, even after it switches out.'),
  -- Focus Energy in Legends: Z-A
  (116, 26, 'Makes the user''s attacks land critical hits more often for 30 seconds.'),
  -- Metronome in Legends: Z-A
  (118, 26, 'Uses a move picked at random.'),
  -- Self-Destruct in Legends: Z-A
  (120, 26, 'Strikes a wide area. The user faints after attacking.'),
  -- Lick in Legends: Z-A
  (122, 26, 'May paralyze the target.'),
  -- Fire Blast in Legends: Z-A
  (126, 26, 'May burn the target.'),
  -- Waterfall in Legends: Z-A
  (127, 26, 'May make the target flinch.'),
  -- Swift in Legends: Z-A
  (129, 26, 'A plain attack with no added effect.'),
  -- Skull Bash in Legends: Z-A
  (130, 26, 'Raises the user''s Defense for 15 seconds, then strikes. Takes some time to use.'),
  -- Amnesia in Legends: Z-A
  (133, 26, 'Raises the user''s Sp. Def for 30 seconds.'),
  -- Glare in Legends: Z-A
  (137, 26, 'Paralyzes the target.'),
  -- Dream Eater in Legends: Z-A
  (138, 26, 'Feeds on a drowsy target, restoring the user''s HP by part of the damage dealt.'),
  -- Leech Life in Legends: Z-A
  (141, 26, 'Restores the user''s HP by part of the damage dealt.'),
  -- Sky Attack in Legends: Z-A
  (143, 26, 'May make the target flinch. Has a high critical-hit ratio, but takes some time to use.'),
  -- Spore in Legends: Z-A
  (147, 26, 'Makes the target drowsy.'),
  -- Splash in Legends: Z-A
  (150, 26, 'Does nothing at all.'),
  -- Acid Armor in Legends: Z-A
  (151, 26, 'Raises the user''s Defense for 30 seconds.'),
  -- Explosion in Legends: Z-A
  (153, 26, 'Strikes a wide area. The user faints after attacking.'),
  -- Bonemerang in Legends: Z-A
  (155, 26, 'Hits twice in a row.'),
  -- Rock Slide in Legends: Z-A
  (157, 26, 'May make the target flinch.'),
  -- Conversion in Legends: Z-A
  (160, 26, 'Changes the user''s type to match the first move in its list.'),
  -- Tri Attack in Legends: Z-A
  (161, 26, 'Hits three times in a row. May burn, freeze or paralyze the target.'),
  -- Super Fang in Legends: Z-A
  (162, 26, 'Its damage depends on the target''s HP.'),
  -- Slash in Legends: Z-A
  (163, 26, 'Has a high critical-hit ratio.'),
  -- Substitute in Legends: Z-A
  (164, 26, 'Spends a little of the user''s HP to make a substitute.'),
  -- Flame Wheel in Legends: Z-A
  (172, 26, 'May burn the target.'),
  -- Curse in Legends: Z-A
  (174, 26, 'A non-Ghost user raises its Attack and Defense but moves slower for 15 seconds. It works differently for a Ghost type.'),
  -- Conversion 2 in Legends: Z-A
  (176, 26, 'Changes the user''s type to one that resists the target''s last move.'),
  -- Protect in Legends: Z-A
  (182, 26, 'Blocks incoming attacks.'),
  -- Mach Punch in Legends: Z-A
  (183, 26, 'A very quick attack.'),
  -- Sludge Bomb in Legends: Z-A
  (188, 26, 'May poison the target.'),
  -- Spikes in Legends: Z-A
  (191, 26, 'Lays spikes in front of the user that hurt foes touching them.'),
  -- Zap Cannon in Legends: Z-A
  (192, 26, 'Paralyzes the target if it hits.'),
  -- Perish Song in Legends: Z-A
  (195, 26, 'Any Pokémon that hears it faints after a while unless it switches out.'),
  -- Icy Wind in Legends: Z-A
  (196, 26, 'Slows the target''s movement for 8 seconds.'),
  -- Detect in Legends: Z-A
  (197, 26, 'Blocks incoming attacks.'),
  -- Outrage in Legends: Z-A
  (200, 26, 'Attacks in a rampage, then confuses the user.'),
  -- Giga Drain in Legends: Z-A
  (202, 26, 'Restores the user''s HP by part of the damage dealt.'),
  -- Endure in Legends: Z-A
  (203, 26, 'Takes hits for a moment and always keeps at least 1 HP.'),
  -- Charm in Legends: Z-A
  (204, 26, 'Lowers the target''s Attack for 30 seconds.'),
  -- Rollout in Legends: Z-A
  (205, 26, 'A plain attack with no added effect.'),
  -- False Swipe in Legends: Z-A
  (206, 26, 'Always leaves the target with at least 1 HP.'),
  -- Swagger in Legends: Z-A
  (207, 26, 'Confuses the target but raises its Attack for 20 seconds.'),
  -- Spark in Legends: Z-A
  (209, 26, 'May paralyze the target.'),
  -- Steel Wing in Legends: Z-A
  (211, 26, 'May raise the user''s Defense for 15 seconds.'),
  -- Safeguard in Legends: Z-A
  (219, 26, 'Protects the user''s side from status conditions for a while, even after it switches out.'),
  -- Dynamic Punch in Legends: Z-A
  (223, 26, 'Confuses the target if it hits.'),
  -- Megahorn in Legends: Z-A
  (224, 26, 'A plain attack with no added effect.'),
  -- Dragon Breath in Legends: Z-A
  (225, 26, 'May paralyze the target.'),
  -- Iron Tail in Legends: Z-A
  (231, 26, 'May lower the target''s Defense for 15 seconds.'),
  -- Metal Claw in Legends: Z-A
  (232, 26, 'May raise the user''s Attack for 8 seconds.'),
  -- Morning Sun in Legends: Z-A
  (234, 26, 'Restores the user''s HP.'),
  -- Synthesis in Legends: Z-A
  (235, 26, 'Restores the user''s HP.'),
  -- Moonlight in Legends: Z-A
  (236, 26, 'Restores the user''s HP.'),
  -- Twister in Legends: Z-A
  (239, 26, 'May make the target flinch.'),
  -- Crunch in Legends: Z-A
  (242, 26, 'May lower the target''s Defense for 15 seconds.'),
  -- Extreme Speed in Legends: Z-A
  (245, 26, 'A very quick attack.'),
  -- Ancient Power in Legends: Z-A
  (246, 26, 'May raise all of the user''s stats for 15 seconds.'),
  -- Shadow Ball in Legends: Z-A
  (247, 26, 'May lower the target''s Sp. Def for 15 seconds.'),
  -- Future Sight in Legends: Z-A
  (248, 26, 'Strikes the spot where the target was after a short time.'),
  -- Rock Smash in Legends: Z-A
  (249, 26, 'May lower the target''s Defense for 8 seconds.'),
  -- Whirlpool in Legends: Z-A
  (250, 26, 'Traps the target in a vortex that keeps dealing damage.'),
  -- Fake Out in Legends: Z-A
  (252, 26, 'Strikes first and makes the target flinch. Works only as the user''s first move after it enters the battle.'),
  -- Heat Wave in Legends: Z-A
  (257, 26, 'May burn the target.'),
  -- Torment in Legends: Z-A
  (259, 26, 'Makes it harder for the target to use the same move again quickly.'),
  -- Will-O-Wisp in Legends: Z-A
  (261, 26, 'Burns the target.'),
  -- Facade in Legends: Z-A
  (263, 26, 'Doubles in power if the user is poisoned, paralyzed, burned or drowsy.'),
  -- Charge in Legends: Z-A
  (268, 26, 'Raises the user''s Sp. Def for 15 seconds and boosts its next Electric move.'),
  -- Taunt in Legends: Z-A
  (269, 26, 'Stops the target from using status moves for a short time.'),
  -- Wish in Legends: Z-A
  (273, 26, 'After a short time, restores the HP of the user or of the Pokémon that took its place.'),
  -- Brick Break in Legends: Z-A
  (280, 26, 'Breaks barriers such as Light Screen and Reflect.'),
  -- Knock Off in Legends: Z-A
  (282, 26, 'Knocks away the target''s held item for the rest of the battle, dealing more damage when it has one.'),
  -- Luster Purge in Legends: Z-A
  (295, 26, 'May lower the target''s Sp. Def for 15 seconds.'),
  -- Mist Ball in Legends: Z-A
  (296, 26, 'May lower the target''s Sp. Atk for 15 seconds.'),
  -- Feather Dance in Legends: Z-A
  (297, 26, 'Lowers the target''s Attack for 30 seconds.'),
  -- Blaze Kick in Legends: Z-A
  (299, 26, 'May burn the target. Has a high critical-hit ratio.'),
  -- Hyper Voice in Legends: Z-A
  (304, 26, 'A plain attack with no added effect.'),
  -- Poison Fang in Legends: Z-A
  (305, 26, 'May badly poison the target.'),
  -- Blast Burn in Legends: Z-A
  (307, 26, 'The user cannot move for a short time afterwards.'),
  -- Hydro Cannon in Legends: Z-A
  (308, 26, 'The user cannot move for a short time afterwards.'),
  -- Fake Tears in Legends: Z-A
  (313, 26, 'Lowers the target''s Sp. Def for 30 seconds.'),
  -- Overheat in Legends: Z-A
  (315, 26, 'Lowers the user''s Sp. Atk for 30 seconds.'),
  -- Rock Tomb in Legends: Z-A
  (317, 26, 'Slows the target''s movement for 8 seconds. A boulder that misses stays on the field.'),
  -- Silver Wind in Legends: Z-A
  (318, 26, 'May raise all of the user''s stats for 15 seconds.'),
  -- Metal Sound in Legends: Z-A
  (319, 26, 'Lowers the target''s Sp. Def for 30 seconds.'),
  -- Shadow Punch in Legends: Z-A
  (325, 26, 'A very quick attack.'),
  -- Sand Tomb in Legends: Z-A
  (328, 26, 'Traps the target in a vortex that keeps dealing damage.'),
  -- Sheer Cold in Legends: Z-A
  (329, 26, 'Freezes the target, but takes a long time to use.'),
  -- Muddy Water in Legends: Z-A
  (330, 26, 'Slows the target''s movement for 15 seconds.'),
  -- Bullet Seed in Legends: Z-A
  (331, 26, 'Hits five times in a row.'),
  -- Aerial Ace in Legends: Z-A
  (332, 26, 'A plain attack with no added effect.'),
  -- Icicle Spear in Legends: Z-A
  (333, 26, 'Hits five times in a row.'),
  -- Iron Defense in Legends: Z-A
  (334, 26, 'Raises the user''s Defense for 30 seconds.'),
  -- Dragon Claw in Legends: Z-A
  (337, 26, 'A plain attack with no added effect.'),
  -- Frenzy Plant in Legends: Z-A
  (338, 26, 'The user cannot move for a short time afterwards.'),
  -- Bulk Up in Legends: Z-A
  (339, 26, 'Raises the user''s Attack and Defense for 12 seconds.'),
  -- Bounce in Legends: Z-A
  (340, 26, 'Disappears for a short time, then strikes. May paralyze the target.'),
  -- Mud Shot in Legends: Z-A
  (341, 26, 'Slows the target''s movement for 8 seconds.'),
  -- Volt Tackle in Legends: Z-A
  (344, 26, 'May paralyze the target. The user also takes some damage.'),
  -- Magical Leaf in Legends: Z-A
  (345, 26, 'Follows the target.'),
  -- Calm Mind in Legends: Z-A
  (347, 26, 'Raises the user''s Sp. Atk and Sp. Def for 12 seconds.'),
  -- Leaf Blade in Legends: Z-A
  (348, 26, 'Has a high critical-hit ratio.'),
  -- Rock Blast in Legends: Z-A
  (350, 26, 'Hits five times in a row.'),
  -- Water Pulse in Legends: Z-A
  (352, 26, 'May confuse the target.'),
  -- U-turn in Legends: Z-A
  (369, 26, 'The user attacks, then returns to its Trainer.'),
  -- Close Combat in Legends: Z-A
  (370, 26, 'Lowers the user''s Defense and Sp. Def for 15 seconds.'),
  -- Heal Block in Legends: Z-A
  (377, 26, 'Stops the target from restoring HP for a while.'),
  -- Toxic Spikes in Legends: Z-A
  (390, 26, 'Lays poison spikes in front of the user that poison foes touching them.'),
  -- Aqua Ring in Legends: Z-A
  (392, 26, 'Keeps restoring the user''s HP little by little.'),
  -- Flare Blitz in Legends: Z-A
  (394, 26, 'May burn the target. The user also takes some damage.'),
  -- Aura Sphere in Legends: Z-A
  (396, 26, 'A plain attack with no added effect.'),
  -- Poison Jab in Legends: Z-A
  (398, 26, 'May poison the target.'),
  -- Dark Pulse in Legends: Z-A
  (399, 26, 'May make the target flinch.'),
  -- Night Slash in Legends: Z-A
  (400, 26, 'Has a high critical-hit ratio.'),
  -- Seed Bomb in Legends: Z-A
  (402, 26, 'Hits four times in a row.'),
  -- Air Slash in Legends: Z-A
  (403, 26, 'May make the target flinch.'),
  -- X-Scissor in Legends: Z-A
  (404, 26, 'A plain attack with no added effect.'),
  -- Bug Buzz in Legends: Z-A
  (405, 26, 'May lower the target''s Sp. Def for 15 seconds.'),
  -- Dragon Pulse in Legends: Z-A
  (406, 26, 'A plain attack with no added effect.'),
  -- Dragon Rush in Legends: Z-A
  (407, 26, 'May make the target flinch.'),
  -- Power Gem in Legends: Z-A
  (408, 26, 'A plain attack with no added effect.'),
  -- Drain Punch in Legends: Z-A
  (409, 26, 'Restores the user''s HP by part of the damage dealt.'),
  -- Vacuum Wave in Legends: Z-A
  (410, 26, 'A very quick attack.'),
  -- Focus Blast in Legends: Z-A
  (411, 26, 'May lower the target''s Sp. Def for 15 seconds.'),
  -- Energy Ball in Legends: Z-A
  (412, 26, 'May lower the target''s Sp. Def for 15 seconds.'),
  -- Brave Bird in Legends: Z-A
  (413, 26, 'The user also takes some damage.'),
  -- Earth Power in Legends: Z-A
  (414, 26, 'May lower the target''s Sp. Def for 15 seconds.'),
  -- Giga Impact in Legends: Z-A
  (416, 26, 'The user cannot move for a short time afterwards.'),
  -- Nasty Plot in Legends: Z-A
  (417, 26, 'Raises the user''s Sp. Atk for 20 seconds.'),
  -- Bullet Punch in Legends: Z-A
  (418, 26, 'A very quick attack.'),
  -- Ice Shard in Legends: Z-A
  (420, 26, 'A very quick attack.'),
  -- Shadow Claw in Legends: Z-A
  (421, 26, 'Has a high critical-hit ratio.'),
  -- Thunder Fang in Legends: Z-A
  (422, 26, 'May make the target flinch or paralyze it.'),
  -- Ice Fang in Legends: Z-A
  (423, 26, 'May make the target flinch or freeze it.'),
  -- Fire Fang in Legends: Z-A
  (424, 26, 'May make the target flinch or burn it.'),
  -- Shadow Sneak in Legends: Z-A
  (425, 26, 'Strikes quickly from behind the target.'),
  -- Psycho Cut in Legends: Z-A
  (427, 26, 'Has a high critical-hit ratio.'),
  -- Zen Headbutt in Legends: Z-A
  (428, 26, 'May make the target flinch.'),
  -- Flash Cannon in Legends: Z-A
  (430, 26, 'May lower the target''s Sp. Def for 15 seconds.'),
  -- Draco Meteor in Legends: Z-A
  (434, 26, 'Lowers the user''s Sp. Atk for 30 seconds.'),
  -- Discharge in Legends: Z-A
  (435, 26, 'May paralyze the target.'),
  -- Lava Plume in Legends: Z-A
  (436, 26, 'May burn the target.'),
  -- Leaf Storm in Legends: Z-A
  (437, 26, 'Lowers the user''s Sp. Atk for 30 seconds.'),
  -- Power Whip in Legends: Z-A
  (438, 26, 'A plain attack with no added effect.'),
  -- Gunk Shot in Legends: Z-A
  (441, 26, 'May poison the target.'),
  -- Iron Head in Legends: Z-A
  (442, 26, 'May make the target flinch.'),
  -- Magnet Bomb in Legends: Z-A
  (443, 26, 'A plain attack with no added effect.'),
  -- Stone Edge in Legends: Z-A
  (444, 26, 'Has a high critical-hit ratio.'),
  -- Stealth Rock in Legends: Z-A
  (446, 26, 'Lays floating stones in front of the user that hurt foes touching them.'),
  -- Charge Beam in Legends: Z-A
  (451, 26, 'May raise the user''s Sp. Atk for 15 seconds.'),
  -- Wood Hammer in Legends: Z-A
  (452, 26, 'The user also takes some damage.'),
  -- Aqua Jet in Legends: Z-A
  (453, 26, 'A very quick attack.'),
  -- Head Smash in Legends: Z-A
  (457, 26, 'The user also takes some damage.'),
  -- Double Hit in Legends: Z-A
  (458, 26, 'Hits twice in a row.'),
  -- Magma Storm in Legends: Z-A
  (463, 26, 'Traps the target in a vortex that keeps dealing damage.'),
  -- Dark Void in Legends: Z-A
  (464, 26, 'Makes the target drowsy, and deals extra damage to one that already is. Restores the user''s HP by part of the damage dealt.'),
  -- Ominous Wind in Legends: Z-A
  (466, 26, 'May raise all of the user''s stats for 15 seconds.'),
  -- Psyshock in Legends: Z-A
  (473, 26, 'A special attack that deals physical damage.'),
  -- Storm Throw in Legends: Z-A
  (480, 26, 'Always lands a critical hit.'),
  -- Sludge Wave in Legends: Z-A
  (482, 26, 'May poison the target.'),
  -- Heavy Slam in Legends: Z-A
  (484, 26, 'Stronger the heavier the user is than the target.'),
  -- Flame Charge in Legends: Z-A
  (488, 26, 'Raises the user''s movement speed for 8 seconds.'),
  -- Low Sweep in Legends: Z-A
  (490, 26, 'Slows the target''s movement for 8 seconds.'),
  -- Acid Spray in Legends: Z-A
  (491, 26, 'Lowers the target''s Sp. Def for 30 seconds.'),
  -- Scald in Legends: Z-A
  (503, 26, 'May burn the target.'),
  -- Circle Throw in Legends: Z-A
  (509, 26, 'Throws the target far away. May lower its Defense for 15 seconds.'),
  -- Volt Switch in Legends: Z-A
  (521, 26, 'The user attacks, then returns to its Trainer.'),
  -- Bulldoze in Legends: Z-A
  (523, 26, 'Slows the target''s movement for 8 seconds.'),
  -- Frost Breath in Legends: Z-A
  (524, 26, 'Always lands a critical hit.'),
  -- Work Up in Legends: Z-A
  (526, 26, 'Raises the user''s Attack and Sp. Atk for 12 seconds.'),
  -- Electroweb in Legends: Z-A
  (527, 26, 'Slows the target''s movement for 5.1 seconds.'),
  -- Wild Charge in Legends: Z-A
  (528, 26, 'The user also takes some damage.'),
  -- Drill Run in Legends: Z-A
  (529, 26, 'Has a high critical-hit ratio.'),
  -- Dual Chop in Legends: Z-A
  (530, 26, 'Hits twice in a row.'),
  -- Horn Leech in Legends: Z-A
  (532, 26, 'Restores the user''s HP by part of the damage dealt.'),
  -- Sacred Sword in Legends: Z-A
  (533, 26, 'Ignores the target''s stat changes.'),
  -- Heat Crash in Legends: Z-A
  (535, 26, 'Stronger the heavier the user is than the target.'),
  -- Cotton Guard in Legends: Z-A
  (538, 26, 'Raises the user''s Defense for 40 seconds.'),
  -- Psystrike in Legends: Z-A
  (540, 26, 'A special attack that deals physical damage.'),
  -- Hurricane in Legends: Z-A
  (542, 26, 'May confuse the target.'),
  -- Techno Blast in Legends: Z-A
  (546, 26, 'Its type matches the Drive the user holds.'),
  -- Relic Song in Legends: Z-A
  (547, 26, 'May make the target drowsy. The user steps clear of attacks while it sings.'),
  -- Secret Sword in Legends: Z-A
  (548, 26, 'A special attack that deals physical damage.'),
  -- Snarl in Legends: Z-A
  (555, 26, 'Lowers the target''s Sp. Atk for 8 seconds.'),
  -- Icicle Crash in Legends: Z-A
  (556, 26, 'May make the target flinch.'),
  -- Flying Press in Legends: Z-A
  (560, 26, 'Counts as both Fighting and Flying type.'),
  -- Sticky Web in Legends: Z-A
  (564, 26, 'Lays a web at the target''s feet that slows foes touching it.'),
  -- Phantom Force in Legends: Z-A
  (566, 26, 'Disappears for a short time, then strikes, breaking through moves such as Protect and Detect.'),
  -- Trick-or-Treat in Legends: Z-A
  (567, 26, 'Adds the Ghost type to the target.'),
  -- Parabolic Charge in Legends: Z-A
  (570, 26, 'Restores the user''s HP by part of the damage dealt.'),
  -- Forest's Curse in Legends: Z-A
  (571, 26, 'Adds the Grass type to the target.'),
  -- Freeze-Dry in Legends: Z-A
  (573, 26, 'May freeze the target. Super effective on Water types.'),
  -- Disarming Voice in Legends: Z-A
  (574, 26, 'A plain attack with no added effect.'),
  -- Parting Shot in Legends: Z-A
  (575, 26, 'Lowers the target''s Attack and Sp. Atk for 15 seconds, then the user returns to its Trainer.'),
  -- Topsy-Turvy in Legends: Z-A
  (576, 26, 'Reverses all of the target''s stat changes.'),
  -- Draining Kiss in Legends: Z-A
  (577, 26, 'Restores the user''s HP by part of the damage dealt.'),
  -- Play Rough in Legends: Z-A
  (583, 26, 'May lower the target''s Attack for 15 seconds.'),
  -- Fairy Wind in Legends: Z-A
  (584, 26, 'A plain attack with no added effect.'),
  -- Moonblast in Legends: Z-A
  (585, 26, 'May lower the target''s Sp. Atk for 15 seconds.'),
  -- Boomburst in Legends: Z-A
  (586, 26, 'Strikes a wide area.'),
  -- King's Shield in Legends: Z-A
  (588, 26, 'Blocks incoming attacks and lowers the Attack of attackers that make contact for 15 seconds.'),
  -- Diamond Storm in Legends: Z-A
  (591, 26, 'May raise the user''s Defense for 30 seconds.'),
  -- Steam Eruption in Legends: Z-A
  (592, 26, 'May burn the target.'),
  -- Hyperspace Hole in Legends: Z-A
  (593, 26, 'Appears right beside the target, breaking through moves such as Protect and Detect.'),
  -- Water Shuriken in Legends: Z-A
  (594, 26, 'A very quick attack that hits five times in a row.'),
  -- Mystical Fire in Legends: Z-A
  (595, 26, 'Lowers the target''s Sp. Atk for 8 seconds.'),
  -- Spiky Shield in Legends: Z-A
  (596, 26, 'Blocks incoming attacks and hurts attackers that make contact.'),
  -- Eerie Impulse in Legends: Z-A
  (598, 26, 'Lowers the target''s Sp. Atk for 30 seconds.'),
  -- Geomancy in Legends: Z-A
  (601, 26, 'Raises the user''s Sp. Atk, Sp. Def and movement speed for 20 seconds, but takes some time to use.'),
  -- Dazzling Gleam in Legends: Z-A
  (605, 26, 'A plain attack with no added effect.'),
  -- Nuzzle in Legends: Z-A
  (609, 26, 'Paralyzes the target if it hits.'),
  -- Infestation in Legends: Z-A
  (611, 26, 'Keeps dealing damage for 20 seconds. The target cannot switch out during that time.'),
  -- Power-Up Punch in Legends: Z-A
  (612, 26, 'Raises the user''s Attack for 4.5 seconds.'),
  -- Oblivion Wing in Legends: Z-A
  (613, 26, 'Restores the user''s HP by part of the damage dealt.'),
  -- Thousand Arrows in Legends: Z-A
  (614, 26, 'Also hits Flying types.'),
  -- Thousand Waves in Legends: Z-A
  (615, 26, 'The target can no longer switch out.'),
  -- Land's Wrath in Legends: Z-A
  (616, 26, 'A plain attack with no added effect.'),
  -- Light of Ruin in Legends: Z-A
  (617, 26, 'The user also takes some damage.'),
  -- Origin Pulse in Legends: Z-A
  (618, 26, 'A plain attack with no added effect.'),
  -- Precipice Blades in Legends: Z-A
  (619, 26, 'A plain attack with no added effect.'),
  -- Dragon Ascent in Legends: Z-A
  (620, 26, 'Lowers the user''s Defense and Sp. Def for 15 seconds.'),
  -- Hyperspace Fury in Legends: Z-A
  (621, 26, 'Breaks through moves such as Protect and Detect. Lowers the user''s Defense for 15 seconds.'),
  -- Shore Up in Legends: Z-A
  (659, 26, 'Restores the user''s HP.'),
  -- First Impression in Legends: Z-A
  (660, 26, 'Works only as the user''s first move after it enters the battle.'),
  -- Ice Hammer in Legends: Z-A
  (665, 26, 'Lowers the user''s movement speed for 15 seconds.'),
  -- Solar Blade in Legends: Z-A
  (669, 26, 'Takes some time to use.'),
  -- Leafage in Legends: Z-A
  (670, 26, 'A plain attack with no added effect.'),
  -- Lunge in Legends: Z-A
  (679, 26, 'Lowers the target''s Attack for 8 seconds.'),
  -- Core Enforcer in Legends: Z-A
  (687, 26, 'A plain attack with no added effect.'),
  -- Brutal Swing in Legends: Z-A
  (693, 26, 'Strikes everything near the user.'),
  -- Fleur Cannon in Legends: Z-A
  (705, 26, 'Lowers the user''s Sp. Atk for 15 seconds.'),
  -- Psychic Fangs in Legends: Z-A
  (706, 26, 'Breaks barriers such as Light Screen and Reflect.'),
  -- Shadow Bone in Legends: Z-A
  (708, 26, 'May lower the target''s Defense for 15 seconds.'),
  -- Liquidation in Legends: Z-A
  (710, 26, 'May lower the target''s Defense for 15 seconds.'),
  -- Spectral Thief in Legends: Z-A
  (712, 26, 'Steals the target''s stat boosts before attacking.'),
  -- Plasma Fists in Legends: Z-A
  (721, 26, 'May make the target flinch. Has a high critical-hit ratio.'),
  -- Double Iron Bash in Legends: Z-A
  (742, 26, 'Hits twice in a row. May make the target flinch.'),
  -- No Retreat in Legends: Z-A
  (748, 26, 'Raises all of the user''s stats for 15 seconds, but it cannot switch out for a while.'),
  -- Octolock in Legends: Z-A
  (753, 26, 'Locks the target in place and keeps lowering its Defense and Sp. Def for a while.'),
  -- Aura Wheel in Legends: Z-A
  (783, 26, 'Raises the user''s Attack and movement speed for 15 seconds. Its type follows Morpeko''s form.'),
  -- Breaking Swipe in Legends: Z-A
  (784, 26, 'Lowers the target''s Attack for 8 seconds.'),
  -- Overdrive in Legends: Z-A
  (786, 26, 'A plain attack with no added effect.'),
  -- Meteor Assault in Legends: Z-A
  (794, 26, 'The user cannot move for a short time afterwards.'),
  -- Steel Beam in Legends: Z-A
  (796, 26, 'The user also takes some damage.'),
  -- Scale Shot in Legends: Z-A
  (799, 26, 'Hits five times in a row. Raises the user''s movement speed and lowers its Defense for 15 seconds.'),
  -- Meteor Beam in Legends: Z-A
  (800, 26, 'Raises the user''s Sp. Atk for a while. Takes some time to use.'),
  -- Flip Turn in Legends: Z-A
  (812, 26, 'The user attacks, then returns to its Trainer.'),
  -- Triple Axel in Legends: Z-A
  (813, 26, 'Hits three times in a row, each kick reaching wider than the last.'),
  -- Dual Wingbeat in Legends: Z-A
  (814, 26, 'Hits twice in a row.'),
  -- Scorching Sands in Legends: Z-A
  (815, 26, 'May burn the target.'),
  -- Stone Axe in Legends: Z-A
  (830, 26, 'Leaves stone splinters floating around the target.'),
  -- Barb Barrage in Legends: Z-A
  (839, 26, 'May poison the target. Doubles in power against a poisoned target.'),
  -- Last Respects in Legends: Z-A
  (854, 26, 'Stronger the more of the user''s party has fainted.'),
  -- Order Up in Legends: Z-A
  (856, 26, 'Raises one of the user''s stats for 15 seconds, depending on the Tatsugiri in its mouth.'),
  -- Spicy Extract in Legends: Z-A
  (858, 26, 'Raises the target''s Attack and lowers its Defense for 30 seconds.'),
  -- Glaive Rush in Legends: Z-A
  (862, 26, 'The user cannot move for a short time afterwards.'),
  -- Salt Cure in Legends: Z-A
  (864, 26, 'Keeps dealing damage to the target, more to Water and Steel types.'),
  -- Mortal Spin in Legends: Z-A
  (866, 26, 'Poisons the target and raises the user''s movement speed for 15 seconds.'),
  -- Make It Rain in Legends: Z-A
  (874, 26, 'Earns money when it hits. Lowers the user''s Sp. Atk for 15 seconds.'),
  -- Shed Tail in Legends: Z-A
  (880, 26, 'Spends the user''s HP to make a substitute, then the user returns to its Trainer. Also raises movement speed for a while.'),
  -- Trailblaze in Legends: Z-A
  (885, 26, 'Raises the user''s movement speed for 8 seconds.'),
  -- Chilling Water in Legends: Z-A
  (886, 26, 'Lowers the target''s Attack for 8 seconds.'),
  -- Rage Fist in Legends: Z-A
  (889, 26, 'Stronger the more times the user has been hit.'),
  -- Armor Cannon in Legends: Z-A
  (890, 26, 'Lowers the user''s Defense and Sp. Def for 15 seconds.'),
  -- Bitter Blade in Legends: Z-A
  (891, 26, 'Restores the user''s HP by part of the damage dealt.'),
  -- Gigaton Hammer in Legends: Z-A
  (893, 26, 'Cannot be used again for a short time.'),
  -- Nihil Light in Legends: Z-A
  (920, 26, 'Also hits Fairy types and ignores the target''s stat changes.');

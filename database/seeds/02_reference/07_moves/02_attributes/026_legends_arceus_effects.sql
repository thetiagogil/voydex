-- ============================================================================
-- Source
-- ============================================================================
-- Primary: the game's own move descriptions, read through PokeAPI. Bubble,
-- Struggle, Octazooka, Hidden Power, Ice Ball, Silver Wind, Volt Tackle, Mud
-- Bomb and Ominous Wind are missing there and read from Serebii.
-- Cross-check: Serebii Legends: Arceus usable attacks page (a sample); the
-- chances and turns come from 021_legends_arceus_styles.sql (game data).
-- Scope note: in our own words, for the standard style.
-- ============================================================================
-- File Scope
-- ============================================================================
-- What every move does in Legends: Arceus.
-- Table: reference.move_version_group_effects
-- ============================================================================

INSERT INTO reference.move_version_group_effects (move_id, version_group_id, effect_summary)
VALUES
  -- Fire Punch in Legends: Arceus
  (7, 22, 'May burn the target (30% chance).'),
  -- Ice Punch in Legends: Arceus
  (8, 22, 'May give the target frostbite (30% chance).'),
  -- Thunder Punch in Legends: Arceus
  (9, 22, 'May paralyze the target (30% chance).'),
  -- Swords Dance in Legends: Arceus
  (14, 22, 'Raises the user''s Attack and Sp. Atk for five turns. The user''s next turn comes sooner.'),
  -- Gust in Legends: Arceus
  (16, 22, 'A plain attack with no added effect.'),
  -- Tackle in Legends: Arceus
  (33, 22, 'A plain attack with no added effect.'),
  -- Double-Edge in Legends: Arceus
  (38, 22, 'The user takes 1/3 of the damage dealt as recoil.'),
  -- Poison Sting in Legends: Arceus
  (40, 22, 'May poison the target (50% chance).'),
  -- Pin Missile in Legends: Arceus
  (42, 22, 'Leaves splinters that keep hurting the target for three turns.'),
  -- Bite in Legends: Arceus
  (44, 22, 'Pushes back the target''s next turn.'),
  -- Ember in Legends: Arceus
  (52, 22, 'May burn the target (30% chance).'),
  -- Flamethrower in Legends: Arceus
  (53, 22, 'May burn the target (20% chance).'),
  -- Hydro Pump in Legends: Arceus
  (56, 22, 'A plain attack with no added effect.'),
  -- Ice Beam in Legends: Arceus
  (58, 22, 'May give the target frostbite (20% chance).'),
  -- Blizzard in Legends: Arceus
  (59, 22, 'May give the target frostbite (30% chance).'),
  -- Hyper Beam in Legends: Arceus
  (63, 22, 'The user''s next turn comes later.'),
  -- Absorb in Legends: Arceus
  (71, 22, 'Restores the user''s HP by half of the damage dealt.'),
  -- Poison Powder in Legends: Arceus
  (77, 22, 'Poisons the target.'),
  -- Stun Spore in Legends: Arceus
  (78, 22, 'Paralyzes the target.'),
  -- Sleep Powder in Legends: Arceus
  (79, 22, 'Makes the target drowsy.'),
  -- Petal Dance in Legends: Arceus
  (80, 22, 'The user becomes fixated on this move.'),
  -- Thunder Shock in Legends: Arceus
  (84, 22, 'May paralyze the target (30% chance).'),
  -- Thunderbolt in Legends: Arceus
  (85, 22, 'May paralyze the target (20% chance).'),
  -- Thunder Wave in Legends: Arceus
  (86, 22, 'Paralyzes the target.'),
  -- Thunder in Legends: Arceus
  (87, 22, 'May paralyze the target (30% chance).'),
  -- Confusion in Legends: Arceus
  (93, 22, 'A plain attack with no added effect.'),
  -- Psychic in Legends: Arceus
  (94, 22, 'May lower the target''s Defense and Sp. Def for three turns (20% chance).'),
  -- Hypnosis in Legends: Arceus
  (95, 22, 'Makes the target drowsy.'),
  -- Quick Attack in Legends: Arceus
  (98, 22, 'The user''s next turn comes sooner.'),
  -- Teleport in Legends: Arceus
  (100, 22, 'Switches the user with a party Pokémon. A wild Pokémon flees instead.'),
  -- Mimic in Legends: Arceus
  (102, 22, 'Copies the target''s last move until the user switches out.'),
  -- Recover in Legends: Arceus
  (105, 22, 'Restores half of the user''s max HP.'),
  -- Focus Energy in Legends: Arceus
  (116, 22, 'Makes the user land critical hits more often for five turns. The user''s next turn comes sooner.'),
  -- Self-Destruct in Legends: Arceus
  (120, 22, 'The user loses 80% of its max HP after attacking.'),
  -- Fire Blast in Legends: Arceus
  (126, 22, 'May burn the target (20% chance).'),
  -- Swift in Legends: Arceus
  (129, 22, 'A plain attack that never misses.'),
  -- Soft-Boiled in Legends: Arceus
  (135, 22, 'Restores half of the user''s max HP.'),
  -- Poison Gas in Legends: Arceus
  (139, 22, 'Poisons the target.'),
  -- Leech Life in Legends: Arceus
  (141, 22, 'Restores the user''s HP by half of the damage dealt.'),
  -- Bubble in Legends: Arceus
  (145, 22, 'Pushes back the target''s next turn.'),
  -- Spore in Legends: Arceus
  (147, 22, 'Makes the target drowsy.'),
  -- Splash in Legends: Arceus
  (150, 22, 'Does nothing at all.'),
  -- Acid Armor in Legends: Arceus
  (151, 22, 'Raises the user''s Defense and Sp. Def for five turns. The user''s next turn comes sooner.'),
  -- Rest in Legends: Arceus
  (156, 22, 'Restores 3/4 of the user''s max HP but makes it drowsy.'),
  -- Rock Slide in Legends: Arceus
  (157, 22, 'Pushes back the target''s next turn.'),
  -- Tri Attack in Legends: Arceus
  (161, 22, 'May burn, paralyze or give the target frostbite (30% chance).'),
  -- Slash in Legends: Arceus
  (163, 22, 'Has a high critical-hit ratio.'),
  -- Struggle in Legends: Arceus
  (165, 22, 'Used only when no move has PP left. The user also takes some damage.'),
  -- Flame Wheel in Legends: Arceus
  (172, 22, 'May burn the target (30% chance).'),
  -- Powder Snow in Legends: Arceus
  (181, 22, 'May give the target frostbite (30% chance).'),
  -- Mach Punch in Legends: Arceus
  (183, 22, 'The user''s next turn comes sooner.'),
  -- Sludge Bomb in Legends: Arceus
  (188, 22, 'May poison the target (30% chance).'),
  -- Mud-Slap in Legends: Arceus
  (189, 22, 'Moves aimed at the user miss more often for three turns.'),
  -- Octazooka in Legends: Arceus
  (190, 22, 'Moves aimed at the user miss more often for three turns.'),
  -- Spikes in Legends: Arceus
  (191, 22, 'Leaves splinters that keep hurting the target for three turns.'),
  -- Icy Wind in Legends: Arceus
  (196, 22, 'Pushes back the target''s next turn.'),
  -- Outrage in Legends: Arceus
  (200, 22, 'The user becomes fixated on this move.'),
  -- Rollout in Legends: Arceus
  (205, 22, 'The user becomes fixated on this move.'),
  -- False Swipe in Legends: Arceus
  (206, 22, 'Always leaves the target with at least 1 HP.'),
  -- Spark in Legends: Arceus
  (209, 22, 'May paralyze the target (30% chance).'),
  -- Megahorn in Legends: Arceus
  (224, 22, 'A plain attack with no added effect.'),
  -- Iron Tail in Legends: Arceus
  (231, 22, 'May lower the target''s Defense and Sp. Def for three turns (20% chance).'),
  -- Hidden Power in Legends: Arceus
  (237, 22, 'Changes type to be super effective on the target.'),
  -- Twister in Legends: Arceus
  (239, 22, 'Pushes back the target''s next turn.'),
  -- Crunch in Legends: Arceus
  (242, 22, 'May lower the target''s Defense and Sp. Def for three turns (20% chance).'),
  -- Ancient Power in Legends: Arceus
  (246, 22, 'May raise the user''s Attack, Defense, Sp. Atk and Sp. Def for three turns (20% chance).'),
  -- Shadow Ball in Legends: Arceus
  (247, 22, 'May lower the target''s Defense and Sp. Def for three turns (20% chance).'),
  -- Rock Smash in Legends: Arceus
  (249, 22, 'May lower the target''s Defense and Sp. Def for three turns (50% chance).'),
  -- Ice Ball in Legends: Arceus
  (301, 22, 'The user becomes fixated on this move.'),
  -- Astonish in Legends: Arceus
  (310, 22, 'Pushes back the target''s next turn.'),
  -- Air Cutter in Legends: Arceus
  (314, 22, 'Has a high critical-hit ratio.'),
  -- Overheat in Legends: Arceus
  (315, 22, 'Lowers the user''s Attack and Sp. Atk for three turns.'),
  -- Silver Wind in Legends: Arceus
  (318, 22, 'May raise the user''s Attack, Defense, Sp. Atk and Sp. Def for three turns (20% chance).'),
  -- Extrasensory in Legends: Arceus
  (326, 22, 'Pushes back the target''s next turn.'),
  -- Aerial Ace in Legends: Arceus
  (332, 22, 'A plain attack that never misses.'),
  -- Iron Defense in Legends: Arceus
  (334, 22, 'Raises the user''s Defense and Sp. Def for five turns. The user''s next turn comes sooner.'),
  -- Dragon Claw in Legends: Arceus
  (337, 22, 'Has a high critical-hit ratio.'),
  -- Bulk Up in Legends: Arceus
  (339, 22, 'Raises the user''s Attack, Defense, Sp. Atk and Sp. Def for four turns. The user''s next turn comes sooner.'),
  -- Volt Tackle in Legends: Arceus
  (344, 22, 'May paralyze the target (30% chance). The user takes 1/3 of the damage dealt as recoil.'),
  -- Magical Leaf in Legends: Arceus
  (345, 22, 'A plain attack that never misses.'),
  -- Calm Mind in Legends: Arceus
  (347, 22, 'Raises the user''s Attack, Defense, Sp. Atk and Sp. Def for four turns. The user''s next turn comes sooner.'),
  -- Leaf Blade in Legends: Arceus
  (348, 22, 'Has a high critical-hit ratio.'),
  -- Water Pulse in Legends: Arceus
  (352, 22, 'A plain attack that never misses.'),
  -- Roost in Legends: Arceus
  (355, 22, 'Restores half of the user''s max HP.'),
  -- Close Combat in Legends: Arceus
  (370, 22, 'Lowers the user''s Defense and Sp. Def for three turns.'),
  -- Flare Blitz in Legends: Arceus
  (394, 22, 'May burn the target (20% chance). The user takes 1/3 of the damage dealt as recoil.'),
  -- Aura Sphere in Legends: Arceus
  (396, 22, 'A plain attack that never misses.'),
  -- Poison Jab in Legends: Arceus
  (398, 22, 'May poison the target (30% chance).'),
  -- Dark Pulse in Legends: Arceus
  (399, 22, 'A plain attack that never misses.'),
  -- Night Slash in Legends: Arceus
  (400, 22, 'Has a high critical-hit ratio.'),
  -- Aqua Tail in Legends: Arceus
  (401, 22, 'A plain attack with no added effect.'),
  -- Air Slash in Legends: Arceus
  (403, 22, 'Pushes back the target''s next turn.'),
  -- X-Scissor in Legends: Arceus
  (404, 22, 'Has a high critical-hit ratio.'),
  -- Bug Buzz in Legends: Arceus
  (405, 22, 'May lower the target''s Defense and Sp. Def for three turns (20% chance).'),
  -- Dragon Pulse in Legends: Arceus
  (406, 22, 'A plain attack that never misses.'),
  -- Power Gem in Legends: Arceus
  (408, 22, 'A plain attack with no added effect.'),
  -- Drain Punch in Legends: Arceus
  (409, 22, 'Restores the user''s HP by half of the damage dealt.'),
  -- Energy Ball in Legends: Arceus
  (412, 22, 'May lower the target''s Defense and Sp. Def for three turns (20% chance).'),
  -- Brave Bird in Legends: Arceus
  (413, 22, 'The user takes 1/3 of the damage dealt as recoil.'),
  -- Earth Power in Legends: Arceus
  (414, 22, 'May lower the target''s Defense and Sp. Def for three turns (20% chance).'),
  -- Giga Impact in Legends: Arceus
  (416, 22, 'The user''s next turn comes later.'),
  -- Nasty Plot in Legends: Arceus
  (417, 22, 'Raises the user''s Attack and Sp. Atk for five turns. The user''s next turn comes sooner.'),
  -- Bullet Punch in Legends: Arceus
  (418, 22, 'The user''s next turn comes sooner.'),
  -- Ice Shard in Legends: Arceus
  (420, 22, 'The user''s next turn comes sooner.'),
  -- Shadow Claw in Legends: Arceus
  (421, 22, 'Has a high critical-hit ratio.'),
  -- Thunder Fang in Legends: Arceus
  (422, 22, 'May paralyze the target (20% chance). Pushes back the target''s next turn.'),
  -- Ice Fang in Legends: Arceus
  (423, 22, 'May give the target frostbite (20% chance). Pushes back the target''s next turn.'),
  -- Fire Fang in Legends: Arceus
  (424, 22, 'May burn the target (20% chance). Pushes back the target''s next turn.'),
  -- Shadow Sneak in Legends: Arceus
  (425, 22, 'The user''s next turn comes sooner.'),
  -- Mud Bomb in Legends: Arceus
  (426, 22, 'Moves aimed at the user miss more often for three turns.'),
  -- Psycho Cut in Legends: Arceus
  (427, 22, 'Has a high critical-hit ratio.'),
  -- Zen Headbutt in Legends: Arceus
  (428, 22, 'Pushes back the target''s next turn.'),
  -- Flash Cannon in Legends: Arceus
  (430, 22, 'May lower the target''s Defense and Sp. Def for three turns (20% chance).'),
  -- Draco Meteor in Legends: Arceus
  (434, 22, 'Lowers the user''s Attack and Sp. Atk for three turns.'),
  -- Leaf Storm in Legends: Arceus
  (437, 22, 'Lowers the user''s Attack and Sp. Atk for three turns.'),
  -- Cross Poison in Legends: Arceus
  (440, 22, 'May poison the target (20% chance). Has a high critical-hit ratio.'),
  -- Iron Head in Legends: Arceus
  (442, 22, 'Pushes back the target''s next turn.'),
  -- Stone Edge in Legends: Arceus
  (444, 22, 'Has a high critical-hit ratio.'),
  -- Stealth Rock in Legends: Arceus
  (446, 22, 'Leaves splinters that keep hurting the target for three turns.'),
  -- Judgment in Legends: Arceus
  (449, 22, 'Its type follows the Plate the user last used.'),
  -- Charge Beam in Legends: Arceus
  (451, 22, 'May raise the user''s Attack and Sp. Atk for three turns (50% chance).'),
  -- Wood Hammer in Legends: Arceus
  (452, 22, 'The user takes 1/3 of the damage dealt as recoil.'),
  -- Aqua Jet in Legends: Arceus
  (453, 22, 'The user''s next turn comes sooner.'),
  -- Head Smash in Legends: Arceus
  (457, 22, 'The user takes 1/2 of the damage dealt as recoil.'),
  -- Double Hit in Legends: Arceus
  (458, 22, 'The user''s moves deal 50% more damage for five turns. The user''s next turn comes sooner.'),
  -- Roar of Time in Legends: Arceus
  (459, 22, 'The user''s next turn comes later.'),
  -- Spacial Rend in Legends: Arceus
  (460, 22, 'Has a high critical-hit ratio.'),
  -- Crush Grip in Legends: Arceus
  (462, 22, 'Stronger the more HP the target has left. Pushes back the target''s next turn.'),
  -- Magma Storm in Legends: Arceus
  (463, 22, 'Burns the target if it hits.'),
  -- Dark Void in Legends: Arceus
  (464, 22, 'Makes the target drowsy and lowers its Defense and Sp. Def for three turns. The user''s next turn comes later.'),
  -- Seed Flare in Legends: Arceus
  (465, 22, 'May lower the target''s Defense and Sp. Def for three turns (20% chance).'),
  -- Ominous Wind in Legends: Arceus
  (466, 22, 'May raise the user''s Attack, Defense, Sp. Atk and Sp. Def for three turns (20% chance).'),
  -- Shadow Force in Legends: Arceus
  (467, 22, 'Moves aimed at the user miss more often for three turns. The user''s next turn comes later.'),
  -- Venoshock in Legends: Arceus
  (474, 22, 'Doubles in power if the target has a status condition.'),
  -- Acid Spray in Legends: Arceus
  (491, 22, 'May lower the target''s Defense and Sp. Def for three turns (50% chance).'),
  -- Hex in Legends: Arceus
  (506, 22, 'Doubles in power if the target has a status condition.'),
  -- Struggle Bug in Legends: Arceus
  (522, 22, 'Lowers the target''s Attack and Sp. Atk for three turns.'),
  -- Bulldoze in Legends: Arceus
  (523, 22, 'Pushes back the target''s next turn.'),
  -- Wild Charge in Legends: Arceus
  (528, 22, 'May paralyze the target (20% chance). The user takes 1/4 of the damage dealt as recoil.'),
  -- Hurricane in Legends: Arceus
  (542, 22, 'A plain attack with no added effect.'),
  -- Snarl in Legends: Arceus
  (555, 22, 'Lowers the target''s Attack and Sp. Atk for three turns.'),
  -- Icicle Crash in Legends: Arceus
  (556, 22, 'Pushes back the target''s next turn.'),
  -- Draining Kiss in Legends: Arceus
  (577, 22, 'Restores the user''s HP by 3/4 of the damage dealt.'),
  -- Play Rough in Legends: Arceus
  (583, 22, 'May lower the target''s Attack and Sp. Atk for three turns (20% chance).'),
  -- Fairy Wind in Legends: Arceus
  (584, 22, 'Pushes back the target''s next turn.'),
  -- Moonblast in Legends: Arceus
  (585, 22, 'May lower the target''s Attack and Sp. Atk for three turns (20% chance).'),
  -- Mystical Fire in Legends: Arceus
  (595, 22, 'Lowers the target''s Attack and Sp. Atk for three turns.'),
  -- Dazzling Gleam in Legends: Arceus
  (605, 22, 'A plain attack with no added effect.'),
  -- Baby-Doll Eyes in Legends: Arceus
  (608, 22, 'Lowers the target''s Attack and Sp. Atk for five turns. The user''s next turn comes sooner.'),
  -- High Horsepower in Legends: Arceus
  (667, 22, 'A plain attack with no added effect.'),
  -- Leafage in Legends: Arceus
  (670, 22, 'A plain attack with no added effect.'),
  -- Liquidation in Legends: Arceus
  (710, 22, 'May lower the target''s Defense and Sp. Def for three turns (20% chance).'),
  -- Steel Beam in Legends: Arceus
  (796, 22, 'The user loses half of its max HP after attacking.'),
  -- Dire Claw in Legends: Arceus
  (827, 22, 'May poison, paralyze or make the target drowsy (50% chance). Has a high critical-hit ratio.'),
  -- Psyshield Bash in Legends: Arceus
  (828, 22, 'Raises the user''s Defense and Sp. Def for three turns.'),
  -- Power Shift in Legends: Arceus
  (829, 22, 'Swaps the user''s offensive and defensive stats for five turns. The user''s next turn comes sooner.'),
  -- Stone Axe in Legends: Arceus
  (830, 22, 'Leaves splinters that keep hurting the target for three turns. Has a high critical-hit ratio.'),
  -- Springtide Storm in Legends: Arceus
  (831, 22, 'May have an added effect that depends on the user''s form (30% chance).'),
  -- Mystical Power in Legends: Arceus
  (832, 22, 'Raises the user''s offensive or defensive stats for three turns, whichever it is better at.'),
  -- Raging Fury in Legends: Arceus
  (833, 22, 'The user becomes fixated on this move.'),
  -- Wave Crash in Legends: Arceus
  (834, 22, 'The user takes 1/3 of the damage dealt as recoil. The user''s next turn comes sooner.'),
  -- Chloroblast in Legends: Arceus
  (835, 22, 'The user loses half of its max HP after attacking, and its next turn comes later.'),
  -- Mountain Gale in Legends: Arceus
  (836, 22, 'Pushes back the target''s next turn. The user''s next turn comes later.'),
  -- Victory Dance in Legends: Arceus
  (837, 22, 'Raises the user''s Attack, Defense, Sp. Atk and Sp. Def for four turns, and its moves deal 50% more damage. The user''s next turn comes sooner.'),
  -- Headlong Rush in Legends: Arceus
  (838, 22, 'Lowers the user''s Defense and Sp. Def for three turns.'),
  -- Barb Barrage in Legends: Arceus
  (839, 22, 'May poison the target (30% chance). Doubles in power if the target has a status condition.'),
  -- Esper Wing in Legends: Arceus
  (840, 22, 'Has a high critical-hit ratio. The user''s next turn comes sooner.'),
  -- Bitter Malice in Legends: Arceus
  (841, 22, 'May give the target frostbite (30% chance). Doubles in power if the target has a status condition.'),
  -- Shelter in Legends: Arceus
  (842, 22, 'Raises the user''s Defense and Sp. Def for four turns, and moves aimed at it miss more often. The user''s next turn comes sooner.'),
  -- Triple Arrows in Legends: Arceus
  (843, 22, 'Makes the user land critical hits more often and lowers the target''s Defense and Sp. Def for three turns. Pushes back the target''s next turn.'),
  -- Infernal Parade in Legends: Arceus
  (844, 22, 'May burn the target (30% chance). Doubles in power if the target has a status condition.'),
  -- Ceaseless Edge in Legends: Arceus
  (845, 22, 'Leaves splinters that keep hurting the target for three turns. Has a high critical-hit ratio.'),
  -- Bleakwind Storm in Legends: Arceus
  (846, 22, 'May give the target frostbite (30% chance).'),
  -- Wildbolt Storm in Legends: Arceus
  (847, 22, 'May paralyze the target (30% chance).'),
  -- Sandsear Storm in Legends: Arceus
  (848, 22, 'May burn the target (30% chance).'),
  -- Lunar Blessing in Legends: Arceus
  (849, 22, 'Restores half of the user''s max HP and heals its status conditions. Moves aimed at it miss more often for four turns.'),
  -- Take Heart in Legends: Arceus
  (850, 22, 'Heals the user''s status conditions and raises its Attack, Defense, Sp. Atk and Sp. Def for four turns. The user''s next turn comes sooner.');

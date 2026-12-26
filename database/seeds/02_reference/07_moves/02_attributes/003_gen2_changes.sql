-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia move pages and move list.
-- Cross-check: PokemonDB move pages and PokeAPI move snapshots for row shape.
-- Scope note: official core-series move mechanics through Generation IX.
-- ============================================================================
-- File Scope
-- ============================================================================
-- gen2 changes move attribute rows.
-- Table: reference.move_attributes
-- ============================================================================

INSERT INTO reference.move_attributes (move_id, generation_start_id, type_id, power, accuracy, pp, priority, damage_class, effect_summary)
VALUES
  -- Karate Chop Generation II
  (2, 2, 7, 50, 100, 25, 0, 'physical', 'Has a high critical-hit ratio.'),
  -- Guillotine Generation II
  (12, 2, 1, NULL, 30, 5, 0, 'physical', 'Knocks out the target in one hit if it lands. Fails on a higher-level target.'),
  -- Razor Wind Generation II
  (13, 2, 1, 80, 75, 10, 0, 'physical', 'Charges on the first turn and strikes on the second. Has a high critical-hit ratio.'),
  -- Gust Generation II
  (16, 2, 10, 40, 100, 35, 0, 'physical', 'Doubles in power against a target in the air from Fly.'),
  -- Wing Attack Generation II
  (17, 2, 10, 60, 100, 35, 0, 'physical', 'A plain attack with no added effect.'),
  -- Whirlwind Generation II
  (18, 2, 1, NULL, 100, 20, -1, 'status', 'Moves last and forces the target to switch out, or ends a wild battle.'),
  -- Bind Generation II
  (20, 2, 1, 15, 75, 20, 0, 'physical', 'Traps the target for two to five turns, dealing 1/16 of its max HP each turn.'),
  -- Jump Kick Generation II
  (26, 2, 7, 70, 95, 25, 0, 'physical', 'If it misses, the user takes 1/8 of the damage it would have dealt.'),
  -- Sand Attack Generation II
  (28, 2, 9, NULL, 100, 15, 0, 'status', 'Lowers the target''s accuracy by one stage.'),
  -- Horn Drill Generation II
  (32, 2, 1, NULL, 30, 5, 0, 'physical', 'Knocks out the target in one hit if it lands. Fails on a higher-level target.'),
  -- Wrap Generation II
  (35, 2, 1, 15, 85, 20, 0, 'physical', 'Traps the target for two to five turns, dealing 1/16 of its max HP each turn.'),
  -- Thrash Generation II
  (37, 2, 1, 90, 100, 20, 0, 'physical', 'Attacks for two to three turns in a row, then confuses the user.'),
  -- Double-Edge Generation II
  (38, 2, 1, 120, 100, 15, 0, 'physical', 'The user takes 1/4 of the damage dealt as recoil.'),
  -- Poison Sting Generation II
  (40, 2, 8, 15, 100, 35, 0, 'physical', 'May poison the target (30% chance).'),
  -- Bite Generation II
  (44, 2, 16, 60, 100, 25, 0, 'special', 'May make the target flinch (30% chance).'),
  -- Roar Generation II
  (46, 2, 1, NULL, 100, 20, -1, 'status', 'Moves last and forces the target to switch out, or ends a wild battle.'),
  -- Disable Generation II
  (50, 2, 1, NULL, 55, 20, 0, 'status', 'Stops the target from using its last move for several turns.'),
  -- Acid Generation II
  (51, 2, 8, 40, 100, 30, 0, 'physical', 'May lower the target''s Defense by one stage (10% chance).'),
  -- Blizzard Generation II
  (59, 2, 6, 120, 70, 5, 0, 'special', 'May freeze the target (10% chance).'),
  -- Bubble Beam Generation II
  (61, 2, 3, 65, 100, 20, 0, 'special', 'May lower the target''s Speed by one stage (10% chance).'),
  -- Aurora Beam Generation II
  (62, 2, 6, 65, 100, 20, 0, 'special', 'May lower the target''s Attack by one stage (10% chance).'),
  -- Hyper Beam Generation II
  (63, 2, 1, 150, 90, 5, 0, 'physical', 'The user must recharge on the next turn.'),
  -- Counter Generation II
  (68, 2, 7, NULL, 100, 20, -1, 'physical', 'Moves last and hits back for double the physical damage taken that turn.'),
  -- Leech Seed Generation II
  (73, 2, 5, NULL, 90, 10, 0, 'status', 'Seeds the target to drain 1/8 of its max HP each turn and heal the user.'),
  -- Growth Generation II
  (74, 2, 1, NULL, NULL, 40, 0, 'status', 'Raises the user''s Sp. Atk by one stage.'),
  -- Solar Beam Generation II
  (76, 2, 5, 120, 100, 10, 0, 'special', 'Charges on the first turn and strikes on the second, or fires at once in harsh sunlight.'),
  -- Petal Dance Generation II
  (80, 2, 5, 70, 100, 20, 0, 'special', 'Attacks for two to three turns in a row, then confuses the user.'),
  -- Fire Spin Generation II
  (83, 2, 2, 15, 70, 15, 0, 'special', 'Traps the target for two to five turns, dealing 1/16 of its max HP each turn.'),
  -- Thunder Generation II
  (87, 2, 4, 120, 70, 10, 0, 'special', 'May paralyze the target (30% chance) and never misses in rain.'),
  -- Rock Throw Generation II
  (88, 2, 13, 50, 90, 15, 0, 'physical', 'A plain attack with no added effect.'),
  -- Earthquake Generation II
  (89, 2, 9, 100, 100, 10, 0, 'physical', 'Hits a target underground from Dig for double damage.'),
  -- Fissure Generation II
  (90, 2, 9, NULL, 30, 5, 0, 'physical', 'Knocks out the target in one hit if it lands. Fails on a higher-level target.'),
  -- Dig Generation II
  (91, 2, 9, 60, 100, 10, 0, 'physical', 'Digs underground on the first turn, avoiding most attacks, and strikes on the second.'),
  -- Psychic Generation II
  (94, 2, 11, 90, 100, 10, 0, 'special', 'May lower the target''s Sp. Def by one stage (10% chance).'),
  -- Rage Generation II
  (99, 2, 1, 20, 100, 20, 0, 'physical', 'Gains power each time the user is hit until it uses a different move.'),
  -- Mimic Generation II
  (102, 2, 1, NULL, 100, 10, 0, 'status', 'Replaces Mimic with the target''s last move until the user switches out.'),
  -- Light Screen Generation II
  (113, 2, 11, NULL, NULL, 30, 0, 'status', 'Weakens special attacks against the user''s side for five turns.'),
  -- Haze Generation II
  (114, 2, 6, NULL, NULL, 30, 0, 'status', 'Resets the stat changes of every Pokémon on the field.'),
  -- Reflect Generation II
  (115, 2, 11, NULL, NULL, 20, 0, 'status', 'Weakens physical attacks against the user''s side for five turns.'),
  -- Focus Energy Generation II
  (116, 2, 1, NULL, NULL, 30, 0, 'status', 'Raises the user''s critical-hit ratio.'),
  -- Bide Generation II
  (117, 2, 1, NULL, 100, 10, 0, 'physical', 'Endures attacks for two or three turns, then hits back for double the damage taken.'),
  -- Self-Destruct Generation II
  (120, 2, 1, 200, 100, 5, 0, 'physical', 'The user faints after attacking.'),
  -- Sludge Generation II
  (124, 2, 8, 65, 100, 20, 0, 'physical', 'May poison the target (30% chance).'),
  -- Fire Blast Generation II
  (126, 2, 2, 120, 85, 5, 0, 'special', 'May burn the target (10% chance).'),
  -- Clamp Generation II
  (128, 2, 3, 35, 75, 10, 0, 'special', 'Traps the target for two to five turns, dealing 1/16 of its max HP each turn.'),
  -- Skull Bash Generation II
  (130, 2, 1, 100, 100, 15, 0, 'physical', 'Raises the user''s Defense by one stage on the first turn and strikes on the second.'),
  -- Constrict Generation II
  (132, 2, 1, 10, 100, 35, 0, 'physical', 'May lower the target''s Speed by one stage (10% chance).'),
  -- Amnesia Generation II
  (133, 2, 11, NULL, NULL, 20, 0, 'status', 'Raises the user''s Sp. Def by two stages.'),
  -- High Jump Kick Generation II
  (136, 2, 7, 85, 90, 20, 0, 'physical', 'If it misses, the user takes 1/8 of the damage it would have dealt.'),
  -- Bubble Generation II
  (145, 2, 3, 20, 100, 30, 0, 'special', 'May lower the target''s Speed by one stage (10% chance).'),
  -- Dizzy Punch Generation II
  (146, 2, 1, 70, 100, 10, 0, 'physical', 'May confuse the target (20% chance).'),
  -- Explosion Generation II
  (153, 2, 1, 250, 100, 5, 0, 'physical', 'The user faints after attacking.'),
  -- Rock Slide Generation II
  (157, 2, 13, 75, 90, 10, 0, 'physical', 'May make the target flinch (30% chance).'),
  -- Conversion Generation II
  (160, 2, 1, NULL, NULL, 30, 0, 'status', 'Changes the user''s type to match one of its moves, picked at random.'),
  -- Tri Attack Generation II
  (161, 2, 1, 80, 100, 10, 0, 'physical', 'May burn, freeze or paralyze the target (20% chance).'),
  -- Struggle Generation II
  (165, 2, 1, 50, 100, 1, 0, 'physical', 'Used only when no move has PP left. The user takes 1/4 of the damage dealt as recoil.');

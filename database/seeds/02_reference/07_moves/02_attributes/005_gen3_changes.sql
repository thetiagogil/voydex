-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia move pages and move list.
-- Cross-check: PokemonDB move pages and PokeAPI move snapshots for row shape.
-- Scope note: official core-series move mechanics through Generation IX.
-- ============================================================================
-- File Scope
-- ============================================================================
-- gen3 changes move attribute rows.
-- Table: reference.move_attributes
-- ============================================================================

INSERT INTO reference.move_attributes (move_id, generation_start_id, type_id, power, accuracy, pp, priority, damage_class, effect_summary)
VALUES
  -- Razor Wind Generation III
  (13, 3, 1, 80, 100, 10, 0, 'physical', 'Charges on the first turn and strikes on the second. Has a high critical-hit ratio.'),
  -- Gust Generation III
  (16, 3, 10, 40, 100, 35, 0, 'physical', 'Doubles in power against a target in the air from Fly or Bounce.'),
  -- Whirlwind Generation III
  (18, 3, 1, NULL, 100, 20, -6, 'status', 'Moves last and forces the target to switch out, or ends a wild battle.'),
  -- Jump Kick Generation III
  (26, 3, 7, 70, 95, 25, 0, 'physical', 'If it misses, the user takes half of the damage it would have dealt.'),
  -- Double-Edge Generation III
  (38, 3, 1, 120, 100, 15, 0, 'physical', 'The user takes 1/3 of the damage dealt as recoil.'),
  -- Twineedle Generation III
  (41, 3, 12, 25, 100, 20, 0, 'physical', 'Hits twice, and each hit may poison the target (20% chance).'),
  -- Roar Generation III
  (46, 3, 1, NULL, 100, 20, -6, 'status', 'Moves last and forces the target to switch out, or ends a wild battle.'),
  -- Mist Generation III
  (54, 3, 6, NULL, NULL, 30, 0, 'status', 'Shields the user''s side from stat drops for five turns.'),
  -- Surf Generation III
  (57, 3, 3, 95, 100, 15, 0, 'special', 'Hits a target underwater from Dive for double damage.'),
  -- Low Kick Generation III
  (67, 3, 7, NULL, 100, 20, 0, 'physical', 'Stronger against heavier targets (20 to 120 power).'),
  -- Counter Generation III
  (68, 3, 7, NULL, 100, 20, -5, 'physical', 'Moves last and hits back for double the physical damage taken that turn.'),
  -- Rage Generation III
  (99, 3, 1, 20, 100, 20, 0, 'physical', 'The user''s Attack rises each time it is hit until it uses a different move.'),
  -- Mimic Generation III
  (102, 3, 1, NULL, NULL, 10, 0, 'status', 'Replaces Mimic with the target''s last move until the user switches out.'),
  -- Bide Generation III
  (117, 3, 1, NULL, 100, 10, 0, 'physical', 'Endures attacks for two turns, then hits back for double the damage taken.'),
  -- High Jump Kick Generation III
  (136, 3, 7, 85, 90, 20, 0, 'physical', 'If it misses, the user takes half of the damage it would have dealt.'),
  -- Sky Attack Generation III
  (143, 3, 10, 140, 90, 5, 0, 'physical', 'Charges on the first turn and strikes on the second. May make the target flinch (30% chance) and lands critical hits more often.'),
  -- Conversion 2 Generation III
  (176, 3, 1, NULL, NULL, 30, 0, 'status', 'Changes the user''s type to one that resists the last move that hit it.'),
  -- Spikes Generation III
  (191, 3, 9, NULL, NULL, 20, 0, 'status', 'Lays spikes that hurt foes switching in, up to three layers.'),
  -- Endure Generation III
  (203, 3, 1, NULL, NULL, 10, 3, 'status', 'Leaves the user with at least 1 HP this turn. Fails more often when used in a row.'),
  -- Pain Split Generation III
  (220, 3, 1, NULL, NULL, 20, 0, 'status', 'Shares out the combined HP of the user and the target evenly.');

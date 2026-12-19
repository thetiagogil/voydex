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
  -- Whirlwind Generation III
  (18, 3, 1, NULL, 100, 20, -6, 'status', 'Moves last and forces the target to switch out, or ends a wild battle.'),
  -- Roar Generation III
  (46, 3, 1, NULL, 100, 20, -6, 'status', 'Moves last and forces the target to switch out, or ends a wild battle.'),
  -- Low Kick Generation III
  (67, 3, 7, NULL, 100, 20, 0, 'physical', 'Stronger against heavier targets (20 to 120 power).'),
  -- Counter Generation III
  (68, 3, 7, NULL, 100, 20, -5, 'physical', 'Moves last and hits back for double the physical damage taken that turn. In Gen 1 it only countered Normal and Fighting moves.'),
  -- Mimic Generation III
  (102, 3, 1, NULL, NULL, 10, 0, 'status', 'Replaces Mimic with the target''s last move until the user switches out. In Gen 1 the user picked any of its moves.'),
  -- Endure Generation III
  (203, 3, 1, NULL, NULL, 10, 3, 'status', 'Leaves the user with at least 1 HP this turn. Fails more often when used in a row.'),
  -- Pain Split Generation III
  (220, 3, 1, NULL, NULL, 20, 0, 'status', 'Shares out the combined HP of the user and the target evenly.');

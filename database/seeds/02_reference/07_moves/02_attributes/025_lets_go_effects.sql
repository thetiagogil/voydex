-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Teleport page.
-- Cross-check: Pokemon Showdown's Let's Go move data.
-- Scope note: a move Let's Go changed from its Generation VII row.
-- ============================================================================
-- File Scope
-- ============================================================================
-- What a move does in Let's Go Pikachu and Let's Go Eevee where it isn't what
-- the other Generation VII games have. Its numbers are in
-- 019_version_group_overrides.sql.
-- Table: reference.move_version_group_effects
-- ============================================================================

INSERT INTO reference.move_version_group_effects (move_id, version_group_id, effect_summary)
VALUES
  -- Teleport in Let's Go Pikachu / Let's Go Eevee
  (100, 17, 'Switches the user out, moving last.');

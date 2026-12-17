-- ============================================================================
-- Source
-- ============================================================================
-- The roadmap's own notes in 13_mainline_roadmap_steps/003_gs.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Gold / Silver shared place steps.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_step_game_notes
-- Place steps of Gold / Silver shared by both games whose note differs between
-- them, by their place on the roadmap (sort_order). A Play reads its own
-- game's note, so it never names the other game (#542).
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_step_game_notes (
  version_group_id,
  sort_order,
  game_id,
  note
) VALUES
  -- Step 126: Pewter City (Gold)
  (3, 126, 4, 'Brock''s Gym uses Rock types. The Museum is closed for renovations. An old man on the east side gives you the Silver Wing.'),
  -- Step 126: Pewter City (Silver)
  (3, 126, 5, 'Brock''s Gym uses Rock types. The Museum is closed for renovations. An old man on the east side gives you the Rainbow Wing.');

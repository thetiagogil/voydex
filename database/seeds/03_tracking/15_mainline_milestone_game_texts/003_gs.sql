-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/003_gs.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Gold / Silver shared milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Gold / Silver shared by both games whose name, description or
-- history title differs between them. A Play reads its own game's words, so it
-- never names the other game (#542). The milestone keeps one ID for both.
-- ============================================================================
INSERT INTO tracking.mainline_milestone_game_texts (
  milestone_id,
  version_group_id,
  game_id,
  name,
  description,
  history_title
) VALUES
  -- Radio Tower (Gold)
  (30027, 3, 4, 'Radio Tower', 'Take the Goldenrod Radio Tower back from Team Rocket. Beat the fake Director for the Basement Key, free the real one in the Underground for the Card Key, then beat the last Rocket Executives at the top. The Director gives you the Rainbow Wing.', 'Took back the Radio Tower'),
  -- Radio Tower (Silver)
  (30027, 3, 5, 'Radio Tower', 'Take the Goldenrod Radio Tower back from Team Rocket. Beat the fake Director for the Basement Key, free the real one in the Underground for the Card Key, then beat the last Rocket Executives at the top. The Director gives you the Silver Wing.', 'Took back the Radio Tower'),
  -- Ho-Oh (Gold)
  (30031, 3, 4, 'Ho-Oh', 'Climb the Tin Tower in Ecruteak City with the Rainbow Wing and catch or defeat Ho-Oh on the roof. You get the wing at the Radio Tower.', NULL),
  -- Ho-Oh (Silver)
  (30031, 3, 5, 'Ho-Oh', 'Climb the Tin Tower in Ecruteak City with the Rainbow Wing and catch or defeat Ho-Oh on the roof. You get the wing from an old man in Pewter City.', NULL),
  -- Lugia (Gold)
  (30032, 3, 4, 'Lugia', 'Take the Silver Wing to the deepest cave of the Whirl Islands and catch or defeat Lugia. You get the wing from an old man in Pewter City.', NULL),
  -- Lugia (Silver)
  (30032, 3, 5, 'Lugia', 'Take the Silver Wing to the deepest cave of the Whirl Islands and catch or defeat Lugia. You get the wing at the Radio Tower.', NULL);

-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/019_swsh_ioa.sql, split
-- by game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Sword / Shield: The Isle of Armor
-- shared milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Sword / Shield: The Isle of Armor shared by both games whose
-- name, description or history title differs between them. A Play reads its
-- own game's words, so it never names the other game (#542). The milestone
-- keeps one ID for both.
-- ============================================================================
INSERT INTO tracking.mainline_milestone_game_texts (
  milestone_id,
  version_group_id,
  game_id,
  name,
  description,
  history_title
) VALUES
  -- Arrive at the Isle of Armor (Sword)
  (190001, 19, 31, 'Arrive at the Isle of Armor', 'Travel to the Isle of Armor. Klara battles you at the station, then Mustard tests you at the Master Dojo and takes you on as a student.', 'Arrived at the Isle of Armor'),
  -- Arrive at the Isle of Armor (Shield)
  (190001, 19, 32, 'Arrive at the Isle of Armor', 'Travel to the Isle of Armor. Avery battles you at the station, then Mustard tests you at the Master Dojo and takes you on as a student.', 'Arrived at the Isle of Armor');

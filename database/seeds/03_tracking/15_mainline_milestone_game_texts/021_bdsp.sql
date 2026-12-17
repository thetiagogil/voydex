-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/021_bdsp.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Brilliant Diamond / Shining Pearl
-- shared milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Brilliant Diamond / Shining Pearl shared by both games whose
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
  -- Spear Pillar (Brilliant Diamond)
  (210019, 21, 33, 'Spear Pillar', 'Climb Mt. Coronet to the Spear Pillar. Beat Mars and Jupiter with Barry at your side, then Cyrus. Dialga is left on the pillar. Catch it or defeat it.', 'Beat Cyrus at the Spear Pillar'),
  -- Spear Pillar (Shining Pearl)
  (210019, 21, 34, 'Spear Pillar', 'Climb Mt. Coronet to the Spear Pillar. Beat Mars and Jupiter with Barry at your side, then Cyrus. Palkia is left on the pillar. Catch it or defeat it.', 'Beat Cyrus at the Spear Pillar');

-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/013_xy.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon X / Y shared milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of X / Y shared by both games whose name, description or history
-- title differs between them. A Play reads its own game's words, so it never
-- names the other game (#542). The milestone keeps one ID for both.
-- ============================================================================
INSERT INTO tracking.mainline_milestone_game_texts (
  milestone_id,
  version_group_id,
  game_id,
  name,
  description,
  history_title
) VALUES
  -- Team Flare Secret HQ (X)
  (130022, 13, 21, 'Team Flare Secret HQ', 'Storm Team Flare''s hideout under Geosenge Town with Serena or Calem and Shauna. Beat Lysandre, then catch Xerneas as it wakes. Beat Lysandre once more, now with his Mega Gyarados, and the weapon buries the hideout.', 'Beat Lysandre at the Team Flare HQ'),
  -- Team Flare Secret HQ (Y)
  (130022, 13, 22, 'Team Flare Secret HQ', 'Storm Team Flare''s hideout under Geosenge Town with Serena or Calem and Shauna. Beat Lysandre, then catch Yveltal as it wakes. Beat Lysandre once more, now with his Mega Gyarados, and the weapon buries the hideout.', 'Beat Lysandre at the Team Flare HQ');

-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/023_sv.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Scarlet / Violet shared milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Scarlet / Violet shared by both games whose name, description
-- or history title differs between them. A Play reads its own game's words, so
-- it never names the other game (#542). The milestone keeps one ID for both.
-- ============================================================================
INSERT INTO tracking.mainline_milestone_game_texts (
  milestone_id,
  version_group_id,
  game_id,
  name,
  description,
  history_title
) VALUES
  -- Quaking Earth Titan (Scarlet)
  (230027, 23, 36, 'Quaking Earth Titan', 'Help Arven beat the Quaking Earth Titan, Great Tusk, in Asado Desert. It eats a Herba Mystica and comes back for a second round. Your ride learns to glide.', NULL),
  -- Quaking Earth Titan (Violet)
  (230027, 23, 37, 'Quaking Earth Titan', 'Help Arven beat the Quaking Earth Titan, Iron Treads, in Asado Desert. It eats a Herba Mystica and comes back for a second round. Your ride learns to glide.', NULL),
  -- AI Professor (Scarlet)
  (230031, 23, 36, 'AI Professor', 'The professor in the Zero Lab is an AI, Sada. Beat it, then beat the second Koraidon with only your own legendary Pokémon to shut the time machine down.', 'Beat the AI Professor'),
  -- AI Professor (Violet)
  (230031, 23, 37, 'AI Professor', 'The professor in the Zero Lab is an AI, Turo. Beat it, then beat the second Miraidon with only your own legendary Pokémon to shut the time machine down.', 'Beat the AI Professor'),
  -- Koraidon or Miraidon (Scarlet)
  (230037, 23, 36, 'Koraidon', 'After The Way Home, a second Koraidon waits at the bottom of Area Zero. Catch or defeat it.', NULL),
  -- Koraidon or Miraidon (Violet)
  (230037, 23, 37, 'Miraidon', 'After The Way Home, a second Miraidon waits at the bottom of Area Zero. Catch or defeat it.', NULL);

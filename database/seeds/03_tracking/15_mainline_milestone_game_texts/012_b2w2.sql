-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/012_b2w2.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Black 2 / White 2 shared milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Black 2 / White 2 shared by both games whose name, description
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
  -- Giant Chasm (Black 2)
  (120012, 12, 19, 'Giant Chasm', 'Beat the Shadow Triad one after another on the frigate, then follow Ghetsis into the Giant Chasm''s deepest cave. He fuses Kyurem with N''s dragon. Beat Black Kyurem, which you can''t catch, then Ghetsis himself.', 'Beat Ghetsis in the Giant Chasm'),
  -- Giant Chasm (White 2)
  (120012, 12, 20, 'Giant Chasm', 'Beat the Shadow Triad one after another on the frigate, then follow Ghetsis into the Giant Chasm''s deepest cave. He fuses Kyurem with N''s dragon. Beat White Kyurem, which you can''t catch, then Ghetsis himself.', 'Beat Ghetsis in the Giant Chasm'),
  -- Latios or Latias (Black 2)
  (120020, 12, 19, 'Latios', 'After the Hall of Fame, Latios shows itself in the Dreamyard. Chase it through the ruins until it stops to battle. Catch or defeat it.', NULL),
  -- Latios or Latias (White 2)
  (120020, 12, 20, 'Latias', 'After the Hall of Fame, Latias shows itself in the Dreamyard. Chase it through the ruins until it stops to battle. Catch or defeat it.', NULL),
  -- Zekrom or Reshiram (Black 2)
  (120022, 12, 19, 'Zekrom', 'After the Hall of Fame, beat N in the ruins of his castle past Victory Road. He gives you the Dark Stone. Take it to the top of Dragonspiral Tower, where it becomes Zekrom. Catch or defeat it.', NULL),
  -- Zekrom or Reshiram (White 2)
  (120022, 12, 20, 'Reshiram', 'After the Hall of Fame, beat N in the ruins of his castle past Victory Road. He gives you the Light Stone. Take it to the top of Dragonspiral Tower, where it becomes Reshiram. Catch or defeat it.', NULL);

-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/018_swsh.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Sword / Shield shared milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Sword / Shield shared by both games whose name, description or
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
  -- Champion Cup (Sword)
  (180015, 18, 31, 'Champion Cup', 'Win the Champion Cup at Wyndon Stadium. Beat Marnie and Hop in the semifinals, fetch Leon from Rose Tower past Oleana, then beat Bede, Nessa, Bea and Raihan in the finals.', 'Won the Champion Cup'),
  -- Champion Cup (Shield)
  (180015, 18, 32, 'Champion Cup', 'Win the Champion Cup at Wyndon Stadium. Beat Marnie and Hop in the semifinals, fetch Leon from Rose Tower past Oleana, then beat Bede, Nessa, Allister and Raihan in the finals.', 'Won the Champion Cup'),
  -- Post-Game Episode (Sword)
  (180014, 18, 31, 'Post-Game Episode', 'After the credits, Sordward and Shielbert steal a rusted relic and drive Dynamax Pokémon wild in the stadiums. Chase them with Hop and Piers from the Slumbering Weald to the Energy Plant. Zamazenta attacks there, and the one on your side lets you catch it in the Slumbering Weald.', 'Finished the post-game episode'),
  -- Post-Game Episode (Shield)
  (180014, 18, 32, 'Post-Game Episode', 'After the credits, Sordward and Shielbert steal a rusted relic and drive Dynamax Pokémon wild in the stadiums. Chase them with Hop and Piers from the Slumbering Weald to the Energy Plant. Zacian attacks there, and the one on your side lets you catch it in the Slumbering Weald.', 'Finished the post-game episode');

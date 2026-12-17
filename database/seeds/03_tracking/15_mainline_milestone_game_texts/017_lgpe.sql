-- ============================================================================
-- Source
-- ============================================================================
-- The milestones' own text in 04_mainline_milestones/017_lgpe.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Let's Go, Pikachu! / Let's Go, Eevee!
-- shared milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- Milestones of Let's Go, Pikachu! / Let's Go, Eevee! shared by both games
-- whose name, description or history title differs between them. A Play reads
-- its own game's words, so it never names the other game (#542). The milestone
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
  -- Receive Partner Pokémon (Let's Go, Pikachu!)
  (170001, 17, 29, 'Receive Partner Pokémon', 'Professor Oak is out on Route 1 when a wild Pikachu jumps out at you. Catch it, and at his lab it becomes your partner. Trace gets the one you didn''t.', 'Caught your partner Pokémon'),
  -- Receive Partner Pokémon (Let's Go, Eevee!)
  (170001, 17, 30, 'Receive Partner Pokémon', 'Professor Oak is out on Route 1 when a wild Eevee jumps out at you. Catch it, and at his lab it becomes your partner. Trace gets the one you didn''t.', 'Caught your partner Pokémon');

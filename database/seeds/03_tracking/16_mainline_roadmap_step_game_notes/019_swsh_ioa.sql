-- ============================================================================
-- Source
-- ============================================================================
-- The roadmap's own notes in 13_mainline_roadmap_steps/019_swsh_ioa.sql, split
-- by game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Sword / Shield: The Isle of Armor
-- shared place steps.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_step_game_notes
-- Place steps of Sword / Shield: The Isle of Armor shared by both games whose
-- note differs between them, by their place on the roadmap (sort_order). A
-- Play reads its own game's note, so it never names the other game (#542).
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_step_game_notes (
  version_group_id,
  sort_order,
  game_id,
  note
) VALUES
  -- Step 1: Fields of Honor (Sword)
  (19, 1, 31, 'The fields around the island''s station. Klara, a student of the dojo, takes you for the new student and battles you. A hiker asks you to find the Alolan Diglett hidden across the island. He gives you Alolan Pokémon as you find more.'),
  -- Step 1: Fields of Honor (Shield)
  (19, 1, 32, 'The fields around the island''s station. Avery, a student of the dojo, takes you for the new student and battles you. A hiker asks you to find the Alolan Diglett hidden across the island. He gives you Alolan Pokémon as you find more.');

-- ============================================================================
-- Source
-- ============================================================================
-- The roadmap's own notes in 13_mainline_roadmap_steps/017_lgpe.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Let's Go, Pikachu! / Let's Go, Eevee!
-- shared place steps.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_step_game_notes
-- Place steps of Let's Go, Pikachu! / Let's Go, Eevee! shared by both games
-- whose note differs between them, by their place on the roadmap (sort_order).
-- A Play reads its own game's note, so it never names the other game (#542).
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_step_game_notes (
  version_group_id,
  sort_order,
  game_id,
  note
) VALUES
  -- Step 30: Vermilion City (Let's Go, Pikachu!)
  (17, 30, 29, 'Kanto''s port. Show your S.S. Ticket at the harbour. Lt. Surge''s Gym uses Electric types, behind a tree that needs Chop Down. Officer Jenny gives you a Squirtle once you have caught 60 Pokémon. Show a Trainer five Growlithe for a Persian.'),
  -- Step 30: Vermilion City (Let's Go, Eevee!)
  (17, 30, 30, 'Kanto''s port. Show your S.S. Ticket at the harbour. Lt. Surge''s Gym uses Electric types, behind a tree that needs Chop Down. Officer Jenny gives you a Squirtle once you have caught 60 Pokémon. Show a Trainer five Meowth for an Arcanine.');

-- ============================================================================
-- Source
-- ============================================================================
-- The roadmap's own notes in 13_mainline_roadmap_steps/005_rs.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Ruby / Sapphire shared place steps.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_step_game_notes
-- Place steps of Ruby / Sapphire shared by both games whose note differs
-- between them, by their place on the roadmap (sort_order). A Play reads its
-- own game's note, so it never names the other game (#542).
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_step_game_notes (
  version_group_id,
  sort_order,
  game_id,
  note
) VALUES
  -- Step 18: Petalburg Woods (Ruby)
  (5, 18, 7, 'A Devon researcher is attacked by a Team Magma Grunt. Beat the Grunt and the researcher gives you a Great Ball.'),
  -- Step 18: Petalburg Woods (Sapphire)
  (5, 18, 8, 'A Devon researcher is attacked by a Team Aqua Grunt. Beat the Grunt and the researcher gives you a Great Ball.'),
  -- Step 85: Slateport City (Ruby)
  (5, 85, 7, 'Fly to Slateport City. Captain Stern is being interviewed outside the harbour about an undersea cavern on Route 128. Maxie takes his submarine and leaves for Lilycove City.'),
  -- Step 85: Slateport City (Sapphire)
  (5, 85, 8, 'Fly to Slateport City. Captain Stern is being interviewed outside the harbour about an undersea cavern on Route 128. Archie takes his submarine and leaves for Lilycove City.');

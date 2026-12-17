-- ============================================================================
-- Source
-- ============================================================================
-- The roadmap's own notes in 13_mainline_roadmap_steps/011_bw.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Black / White shared place steps.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_step_game_notes
-- Place steps of Black / White shared by both games whose note differs between
-- them, by their place on the roadmap (sort_order). A Play reads its own
-- game's note, so it never names the other game (#542).
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_step_game_notes (
  version_group_id,
  sort_order,
  game_id,
  note
) VALUES
  -- Step 69: Opelucid City (Black)
  (11, 69, 17, 'An old town. Ghetsis tells a crowd that N has joined with the legendary dragon. Drayden and Iris tell you the legend of the two dragons at their house. The Gym uses Dragon types. After you win, Professor Juniper gives you a Master Ball.'),
  -- Step 69: Opelucid City (White)
  (11, 69, 18, 'A futuristic city. Ghetsis tells a crowd that N has joined with the legendary dragon. Drayden and Iris tell you the legend of the two dragons at their house. The Gym uses Dragon types. After you win, Professor Juniper gives you a Master Ball.'),
  -- Step 89: White Forest (Black)
  (11, 89, 17, 'Black City stands here, a city that grows as more people come. How big it is depends on how many days you took to get here.'),
  -- Step 89: White Forest (White)
  (11, 89, 18, 'A woodland that grows as more people come. How big it is depends on how many days you took to get here.');

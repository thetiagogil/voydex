-- ============================================================================
-- Source
-- ============================================================================
-- The roadmap's own notes in 13_mainline_roadmap_steps/018_swsh.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Sword / Shield shared place steps.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_step_game_notes
-- Place steps of Sword / Shield shared by both games whose note differs
-- between them, by their place on the roadmap (sort_order). A Play reads its
-- own game's note, so it never names the other game (#542).
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_step_game_notes (
  version_group_id,
  sort_order,
  game_id,
  note
) VALUES
  -- Step 48: Stow-on-Side (Sword)
  (18, 48, 31, 'A market town under an old mural. Hop battles you at the Stadium stairs. The Stadium uses Fighting types. After you win, Bede is caught smashing the mural and battles you.'),
  -- Step 48: Stow-on-Side (Shield)
  (18, 48, 32, 'A market town under an old mural. Hop battles you at the Stadium stairs. The Stadium uses Ghost types. After you win, Bede is caught smashing the mural and battles you.'),
  -- Step 61: Circhester (Sword)
  (18, 61, 31, 'A snowy spa city with the Hero''s Bath. The Stadium uses Rock types.'),
  -- Step 61: Circhester (Shield)
  (18, 61, 32, 'A snowy spa city with the Hero''s Bath. The Stadium uses Ice types.');

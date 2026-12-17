-- ============================================================================
-- Source
-- ============================================================================
-- The roadmap's own notes in 13_mainline_roadmap_steps/010_hgss.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon HeartGold / SoulSilver shared place
-- steps.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_step_game_notes
-- Place steps of HeartGold / SoulSilver shared by both games whose note
-- differs between them, by their place on the roadmap (sort_order). A Play
-- reads its own game's note, so it never names the other game (#542).
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_step_game_notes (
  version_group_id,
  sort_order,
  game_id,
  note
) VALUES
  -- Step 133: Pewter City (HeartGold)
  (10, 133, 15, 'Brock''s Gym uses Rock types. An old man on the east side gives you the Silver Wing.'),
  -- Step 133: Pewter City (SoulSilver)
  (10, 133, 16, 'Brock''s Gym uses Rock types. An old man on the east side gives you the Rainbow Wing.');

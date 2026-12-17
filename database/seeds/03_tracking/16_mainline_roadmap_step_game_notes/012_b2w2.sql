-- ============================================================================
-- Source
-- ============================================================================
-- The roadmap's own notes in 13_mainline_roadmap_steps/012_b2w2.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Black 2 / White 2 shared place steps.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_step_game_notes
-- Place steps of Black 2 / White 2 shared by both games whose note differs
-- between them, by their place on the roadmap (sort_order). A Play reads its
-- own game's note, so it never names the other game (#542).
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_step_game_notes (
  version_group_id,
  sort_order,
  game_id,
  note
) VALUES
  -- Step 5: Floccesy Town (Black 2)
  (12, 5, 19, 'A small town. Alder, the old Champion, drops in front of you and offers to train you once you have been out to Route 20 and the ranch. Much later, once you beat Benga in Black Tower, he gives you a Shiny Gible at Alder''s house.'),
  -- Step 5: Floccesy Town (White 2)
  (12, 5, 20, 'A small town. Alder, the old Champion, drops in front of you and offers to train you once you have been out to Route 20 and the ranch. Much later, once you beat Benga in White Treehollow, he gives you a Shiny Dratini at Alder''s house.'),
  -- Step 24: Route 4 (Black 2)
  (12, 24, 19, 'A desert road with new buildings. Colress is waiting to battle you.'),
  -- Step 24: Route 4 (White 2)
  (12, 24, 20, 'A desert road with old ruins. Colress is waiting to battle you.');

-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Let's Go, Pikachu! / Let's Go, Eevee!.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_encounter_unlocks
-- The roadmap step after which its wild Pokemon can be met or caught (#514).
-- ============================================================================
INSERT INTO tracking.mainline_encounter_unlocks (
  version_group_id,
  encounter_way_id,
  location_id,
  species_id,
  minimum_level,
  sort_order
) VALUES
  -- Surfing, step 64: Sea Skim in Fuchsia City
  (17, 6, NULL, NULL, 1, 64),
  -- In the sky, step 90: flying higher starts after the Hall of Fame
  (17, 9, NULL, NULL, 1, 90);

-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Ultra Sun / Ultra Moon.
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
  -- Surfing, step 35: Lapras from Lana
  (16, 6, NULL, NULL, 1, 35),
  -- Fishing Rod, step 35: from Lana
  (16, 7, NULL, NULL, 1, 35),
  -- Necrozma, Mount Lanakila, step 94: in the crater, past Gladion on the climb to the League
  (16, NULL, 531, 800, 1, 94);

-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Red / Blue.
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
  -- Surfing, step 72: HM03 in the Safari Zone, after the Soul Badge
  (1, 6, NULL, NULL, 1, 72),
  -- Old Rod, step 32: Vermilion City
  (1, 31, NULL, NULL, 1, 32),
  -- Good Rod, step 70: Fuchsia City
  (1, 32, NULL, NULL, 1, 70),
  -- Super Rod, step 75: Route 12
  (1, 33, NULL, NULL, 1, 75);

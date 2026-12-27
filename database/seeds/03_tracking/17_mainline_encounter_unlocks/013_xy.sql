-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: X / Y.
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
  -- Surfing, step 41: HM03 in Shalour City, after the Rumble Badge
  (13, 6, NULL, NULL, 1, 41),
  -- Rock Smash, step 27: TM94 in Ambrette Town
  (13, 12, NULL, NULL, 1, 27),
  -- Old Rod, step 27: Ambrette Town
  (13, 31, NULL, NULL, 1, 27),
  -- Good Rod, step 44: Coumarine City
  (13, 32, NULL, NULL, 1, 44),
  -- Super Rod, step 59: Route 16
  (13, 33, NULL, NULL, 1, 59);

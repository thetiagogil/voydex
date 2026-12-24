-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Black 2 / White 2.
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
  -- Surfing, step 39: HM03 from Cheren
  (12, 6, NULL, NULL, 1, 39),
  -- Swarms and outbreaks, step 77: with the National Pokedex, after the credits
  (12, 15, NULL, NULL, 1, 77),
  -- Super Rod, step 77: from Cedric Juniper in Nuvema Town, after the credits
  (12, 33, NULL, NULL, 1, 77);

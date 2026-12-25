-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Omega Ruby / Alpha Sapphire.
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
  -- Surfing, step 66: HM03 from Wally's father, after the Balance Badge
  (14, 6, NULL, NULL, 1, 66),
  -- Diving, step 91: HM07 from Steven, after the Mind Badge
  (14, 8, NULL, NULL, 1, 91),
  -- In the sky, step 102: the Eon Flute from Steven
  (14, 9, NULL, NULL, 1, 102),
  -- Rock Smash, step 42: HM06 in Mauville City, used with the Dynamo Badge
  (14, 12, NULL, NULL, 1, 42),
  -- Old Rod, step 29: Dewford Town
  (14, 31, NULL, NULL, 1, 29),
  -- Good Rod, step 67: Route 118
  (14, 32, NULL, NULL, 1, 67),
  -- Super Rod, step 90: Mossdeep City
  (14, 33, NULL, NULL, 1, 90);

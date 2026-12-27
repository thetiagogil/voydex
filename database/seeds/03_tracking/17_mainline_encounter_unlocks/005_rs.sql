-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Ruby / Sapphire.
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
  (5, 6, NULL, NULL, 1, 66),
  -- Diving, step 92: HM08 in Mossdeep City, used with the Mind Badge
  (5, 8, NULL, NULL, 1, 92),
  -- Rock Smash, step 42: HM06 in Mauville City, used with the Dynamo Badge
  (5, 12, NULL, NULL, 1, 42),
  -- Swarms and outbreaks, step 125: they start after the Hall of Fame
  (5, 15, NULL, NULL, 1, 125),
  -- Old Rod, step 30: Dewford Town
  (5, 31, NULL, NULL, 1, 30),
  -- Good Rod, step 69: Route 118
  (5, 32, NULL, NULL, 1, 69),
  -- Super Rod, step 91: Mossdeep City
  (5, 33, NULL, NULL, 1, 91),
  -- Roaming Latias, step 125: the news on TV after the Hall of Fame
  (5, 36, NULL, 380, 1, 125),
  -- Roaming Latios, step 125: the news on TV after the Hall of Fame
  (5, 36, NULL, 381, 1, 125);

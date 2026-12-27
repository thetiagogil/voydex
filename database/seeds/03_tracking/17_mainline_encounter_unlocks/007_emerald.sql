-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Emerald.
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
  -- Surfing, step 67: HM03 from Wally's father, after the Balance Badge
  (7, 6, NULL, NULL, 1, 67),
  -- Diving, step 97: HM08 from Steven, after the Space Center
  (7, 8, NULL, NULL, 1, 97),
  -- Rock Smash, step 43: HM06 in Mauville City, used with the Dynamo Badge
  (7, 12, NULL, NULL, 1, 43),
  -- Swarms and outbreaks, step 131: they start after the Hall of Fame
  (7, 15, NULL, NULL, 1, 131),
  -- Old Rod, step 31: Dewford Town
  (7, 31, NULL, NULL, 1, 31),
  -- Good Rod, step 70: Route 118
  (7, 32, NULL, NULL, 1, 70),
  -- Super Rod, step 93: Mossdeep City
  (7, 33, NULL, NULL, 1, 93),
  -- Roaming Latias, step 131: the news on TV after the Hall of Fame
  (7, 36, NULL, 380, 1, 131),
  -- Roaming Latios, step 131: the news on TV after the Hall of Fame
  (7, 36, NULL, 381, 1, 131);

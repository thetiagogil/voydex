-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Emerald.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_encounter_way_unlocks
-- The roadmap step after which each way of meeting Pokemon can be used (#514).
-- ============================================================================
INSERT INTO tracking.mainline_encounter_way_unlocks (
  version_group_id,
  encounter_way_id,
  sort_order
) VALUES
  -- Surfing, step 67: HM03 from Wally's father, after the Balance Badge
  (7, 6, 67),
  -- Diving, step 97: HM08 from Steven, after the Space Center
  (7, 8, 97),
  -- Rock Smash, step 43: HM06 in Mauville City, used with the Dynamo Badge
  (7, 12, 43),
  -- Swarms and outbreaks, step 131: they start after the Hall of Fame
  (7, 15, 131),
  -- Old Rod, step 31: Dewford Town
  (7, 31, 31),
  -- Good Rod, step 70: Route 118
  (7, 32, 70),
  -- Super Rod, step 93: Mossdeep City
  (7, 33, 93);

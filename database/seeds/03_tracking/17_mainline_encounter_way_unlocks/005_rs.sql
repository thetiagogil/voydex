-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Ruby / Sapphire.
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
  -- Surfing, step 66: HM03 from Wally's father, after the Balance Badge
  (5, 6, 66),
  -- Diving, step 92: HM08 in Mossdeep City, used with the Mind Badge
  (5, 8, 92),
  -- Rock Smash, step 42: HM06 in Mauville City, used with the Dynamo Badge
  (5, 12, 42),
  -- Swarms and outbreaks, step 125: they start after the Hall of Fame
  (5, 15, 125),
  -- Old Rod, step 30: Dewford Town
  (5, 31, 30),
  -- Good Rod, step 69: Route 118
  (5, 32, 69),
  -- Super Rod, step 91: Mossdeep City
  (5, 33, 91);

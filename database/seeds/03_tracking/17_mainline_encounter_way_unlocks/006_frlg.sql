-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: FireRed / LeafGreen.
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
  -- Surfing, step 64: HM03 in the Safari Zone, after the Soul Badge
  (6, 6, 64),
  -- Rock Smash, step 88: HM06 on Kindle Road
  (6, 12, 88),
  -- Old Rod, step 31: Vermilion City
  (6, 31, 31),
  -- Good Rod, step 62: Fuchsia City
  (6, 32, 62),
  -- Super Rod, step 69: Route 12
  (6, 33, 69);

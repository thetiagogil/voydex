-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Red / Blue.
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
  -- Surfing, step 67: HM03 in the Safari Zone, after the Soul Badge
  (1, 6, 67),
  -- Old Rod, step 31: Vermilion City
  (1, 31, 31),
  -- Good Rod, step 65: Fuchsia City
  (1, 32, 65),
  -- Super Rod, step 70: Route 12
  (1, 33, 70);

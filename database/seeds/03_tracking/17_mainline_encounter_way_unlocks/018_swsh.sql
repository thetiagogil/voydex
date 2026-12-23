-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Sword / Shield.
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
  -- Surfing, step 66: the bike is fitted for water on Route 9
  (18, 6, 66),
  -- Fishing Rod, step 1: in the Bag from the start
  (18, 7, 1),
  -- Raid dens, step 7: the Dynamax Bands
  (18, 23, 7);

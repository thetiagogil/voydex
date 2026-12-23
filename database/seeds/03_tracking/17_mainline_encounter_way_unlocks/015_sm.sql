-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Sun / Moon.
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
  -- Surfing, step 30: Lapras from Lana
  (15, 6, 30),
  -- Fishing Rod, step 30: from Lana
  (15, 7, 30);

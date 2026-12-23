-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: X / Y.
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
  -- Surfing, step 41: HM03 in Shalour City, after the Rumble Badge
  (13, 6, 41),
  -- Rock Smash, step 27: TM94 in Ambrette Town
  (13, 12, 27),
  -- Old Rod, step 27: Ambrette Town
  (13, 31, 27),
  -- Good Rod, step 44: Coumarine City
  (13, 32, 44),
  -- Super Rod, step 59: Route 16
  (13, 33, 59);

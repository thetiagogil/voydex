-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Gold / Silver.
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
  -- Surfing, step 42: HM03 in Ecruteak City, used with the Fog Badge
  (3, 6, 42),
  -- Headbutt trees, step 28: TM02 in Ilex Forest
  (3, 11, 28),
  -- Rock Smash, step 35: TM08 on Route 36
  (3, 12, 35),
  -- Swarms and outbreaks, step 22: the first trainer who phones about one is on Route 33, the others stand near their own swarm
  (3, 15, 22),
  -- Old Rod, step 19: Route 32
  (3, 31, 19),
  -- Good Rod, step 45: Olivine City
  (3, 32, 45),
  -- Super Rod, step 121: Route 12
  (3, 33, 121);

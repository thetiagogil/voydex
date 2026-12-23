-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Black 2 / White 2.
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
  -- Surfing, step 39: HM03 from Cheren
  (12, 6, 39),
  -- Swarms and outbreaks, step 77: with the National Pokedex, after the credits
  (12, 15, 77),
  -- Super Rod, step 77: from Cedric Juniper in Nuvema Town, after the credits
  (12, 33, 77);

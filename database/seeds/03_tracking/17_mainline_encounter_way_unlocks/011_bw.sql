-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Black / White.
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
  -- Surfing, step 49: HM03 from Alder
  (11, 6, 49),
  -- Swarms and outbreaks, step 76: with the National Pokedex, after the credits
  (11, 15, 76),
  -- Super Rod, step 76: from Looker in Nuvema Town, after the credits
  (11, 33, 76);

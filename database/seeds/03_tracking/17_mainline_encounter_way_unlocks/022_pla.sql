-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Pokemon Legends: Arceus.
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
  -- Swarms and outbreaks, step 13: outbreaks start early, on coming back to Jubilife Village
  (22, 15, 13),
  -- Space-time distortions, step 26: they start once Kleavor is calm and the Crimson Mirelands open
  (22, 24, 26);

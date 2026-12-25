-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Pokemon Legends: Arceus.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_encounter_unlocks
-- The roadmap step after which its wild Pokemon can be met or caught (#514).
-- ============================================================================
INSERT INTO tracking.mainline_encounter_unlocks (
  version_group_id,
  encounter_way_id,
  location_id,
  species_id,
  minimum_level,
  sort_order
) VALUES
  -- Swarms and outbreaks, step 13: they are drawn on each return to Jubilife Village once Mai has asked for help, and this is the first return
  (22, 15, NULL, NULL, 1, 13),
  -- Space-time distortions, step 26: they start once Kleavor is calm and the Crimson Mirelands open
  (22, 24, NULL, NULL, 1, 26),
  -- Ramanas Island, step 47: across the water, on Basculegion
  (22, NULL, 712, NULL, 1, 47);

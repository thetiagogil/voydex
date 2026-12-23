-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Brilliant Diamond / Shining Pearl.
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
  -- Surfing, step 74: Surf in Celestic Town, used with the Relic Badge
  (21, 6, 74),
  -- Honey trees, step 32: Honey from Floaroma Meadow
  (21, 13, 32),
  -- Poke Radar, step 106: with the National Pokedex
  (21, 14, 106),
  -- Swarms and outbreaks, step 106: with the National Pokedex
  (21, 15, 106),
  -- Trophy Garden, step 106: with the National Pokedex
  (21, 20, 106),
  -- Old Rod, step 16: Jubilife City
  (21, 31, 16),
  -- Good Rod, step 49: Route 209
  (21, 32, 49),
  -- Super Rod, step 108: Fight Area
  (21, 33, 108);

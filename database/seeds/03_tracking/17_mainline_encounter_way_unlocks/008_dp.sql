-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Diamond / Pearl.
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
  -- Surfing, step 73: HM03 in Celestic Town, used with the Relic Badge
  (8, 6, 73),
  -- Honey trees, step 32: Honey from Floaroma Meadow
  (8, 13, 32),
  -- Poke Radar, step 105: with the National Pokedex
  (8, 14, 105),
  -- Swarms and outbreaks, step 105: with the National Pokedex
  (8, 15, 105),
  -- Trophy Garden, step 105: with the National Pokedex
  (8, 20, 105),
  -- Old Rod, step 16: Jubilife City
  (8, 31, 16),
  -- Good Rod, step 48: Route 209
  (8, 32, 48),
  -- Super Rod, step 110: Fight Area
  (8, 33, 110);

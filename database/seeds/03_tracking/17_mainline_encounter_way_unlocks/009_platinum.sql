-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: Platinum.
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
  -- Surfing, step 74: HM03 in Celestic Town, after the Fen Badge
  (9, 6, 74),
  -- Honey trees, step 32: Honey from Floaroma Meadow
  (9, 13, 32),
  -- Poke Radar, step 113: with the National Pokedex
  (9, 14, 113),
  -- Swarms and outbreaks, step 113: with the National Pokedex
  (9, 15, 113),
  -- Trophy Garden, step 113: with the National Pokedex
  (9, 20, 113),
  -- Old Rod, step 16: Jubilife City
  (9, 31, 16),
  -- Good Rod, step 51: Route 209
  (9, 32, 51),
  -- Super Rod, step 115: Fight Area
  (9, 33, 115);

-- ============================================================================
-- Source
-- ============================================================================
-- Item, move and mechanic pages for the version group, matched to the steps of
-- its roadmap in 13_mainline_roadmap_steps. Scope: HeartGold / SoulSilver.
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
  -- Surfing, step 41: HM03 in Ecruteak City, used with the Fog Badge
  (10, 6, 41),
  -- Headbutt trees, step 28: taught in Ilex Forest
  (10, 11, 28),
  -- Rock Smash, step 35: HM06 on Route 36
  (10, 12, 35),
  -- Swarms and outbreaks, step 94: with the National Pokedex, at the harbour
  (10, 15, 94),
  -- Radio sounds, step 94: with the National Pokedex, at the harbour
  (10, 19, 94),
  -- Old Rod, step 19: Route 32
  (10, 31, 19),
  -- Good Rod, step 44: Olivine City
  (10, 32, 44),
  -- Super Rod, step 127: Route 12
  (10, 33, 127);

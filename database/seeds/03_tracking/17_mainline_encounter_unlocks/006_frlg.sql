-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: FireRed / LeafGreen.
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
  -- Surfing, step 64: HM03 in the Safari Zone, after the Soul Badge
  (6, 6, NULL, NULL, 1, 64),
  -- Rock Smash, step 88: HM06 on Kindle Road
  (6, 12, NULL, NULL, 1, 88),
  -- Old Rod, step 31: Vermilion City
  (6, 31, NULL, NULL, 1, 31),
  -- Good Rod, step 62: Fuchsia City
  (6, 32, NULL, NULL, 1, 62),
  -- Super Rod, step 69: Route 12
  (6, 33, NULL, NULL, 1, 69),
  -- Roaming Raikou, step 123: the Sapphire from the Rocket Warehouse finishes the Network Machine
  (6, 36, NULL, 243, 1, 123),
  -- Roaming Entei, step 123: the Sapphire from the Rocket Warehouse finishes the Network Machine
  (6, 36, NULL, 244, 1, 123),
  -- Roaming Suicune, step 123: the Sapphire from the Rocket Warehouse finishes the Network Machine
  (6, 36, NULL, 245, 1, 123);

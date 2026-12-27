-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Crystal.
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
  -- Surfing, step 42: HM03 in Ecruteak City, used with the Fog Badge
  (4, 6, NULL, NULL, 1, 42),
  -- Headbutt trees, step 28: TM02 in Ilex Forest
  (4, 11, NULL, NULL, 1, 28),
  -- Rock Smash, step 36: TM08 on Route 36
  (4, 12, NULL, NULL, 1, 36),
  -- Swarms and outbreaks, step 22: the first trainer who phones about one is on Route 33, the others stand near their own swarm
  (4, 15, NULL, NULL, 1, 22),
  -- Old Rod, step 19: Route 32
  (4, 31, NULL, NULL, 1, 19),
  -- Good Rod, step 45: Olivine City
  (4, 32, NULL, NULL, 1, 45),
  -- Super Rod, step 124: Route 12
  (4, 33, NULL, NULL, 1, 124),
  -- Roaming Raikou, step 39: it wakes in the Burned Tower
  (4, 36, NULL, 243, 1, 39),
  -- Roaming Entei, step 39: it wakes in the Burned Tower
  (4, 36, NULL, 244, 1, 39);

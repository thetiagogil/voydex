-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Gold / Silver.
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
  (3, 6, NULL, NULL, 1, 42),
  -- Headbutt trees, step 28: TM02 in Ilex Forest
  (3, 11, NULL, NULL, 1, 28),
  -- Rock Smash, step 35: TM08 on Route 36
  (3, 12, NULL, NULL, 1, 35),
  -- Swarms and outbreaks, step 22: the first trainer who phones about one is on Route 33, the others stand near their own swarm
  (3, 15, NULL, NULL, 1, 22),
  -- Old Rod, step 19: Route 32
  (3, 31, NULL, NULL, 1, 19),
  -- Good Rod, step 45: Olivine City
  (3, 32, NULL, NULL, 1, 45),
  -- Super Rod, step 121: Route 12
  (3, 33, NULL, NULL, 1, 121),
  -- Roaming Raikou, step 38: it wakes in the Burned Tower
  (3, 36, NULL, 243, 1, 38),
  -- Roaming Entei, step 38: it wakes in the Burned Tower
  (3, 36, NULL, 244, 1, 38),
  -- Roaming Suicune, step 38: it wakes in the Burned Tower
  (3, 36, NULL, 245, 1, 38);

-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Black / White.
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
  -- Surfing, step 49: HM03 from Alder
  (11, 6, NULL, NULL, 1, 49),
  -- Swarms and outbreaks, step 76: with the National Pokedex, after the credits
  (11, 15, NULL, NULL, 1, 76),
  -- Super Rod, step 76: from Looker in Nuvema Town, after the credits
  (11, 33, NULL, NULL, 1, 76),
  -- Route 1, step 49: its west side, across the water
  (11, NULL, 375, NULL, 32, 49),
  -- Relic Castle, step 76: its lowest floors, after the credits
  (11, NULL, 372, NULL, 47, 76),
  -- Roaming Tornadus, step 70: the storm on Route 7, after the Legend Badge
  (11, 36, NULL, 641, 1, 70),
  -- Roaming Thundurus, step 70: the storm on Route 7, after the Legend Badge
  (11, 36, NULL, 642, 1, 70);

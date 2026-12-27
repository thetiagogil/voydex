-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: HeartGold / SoulSilver.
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
  -- Surfing, step 41: HM03 in Ecruteak City, used with the Fog Badge
  (10, 6, NULL, NULL, 1, 41),
  -- Headbutt trees, step 28: taught in Ilex Forest
  (10, 11, NULL, NULL, 1, 28),
  -- Rock Smash, step 35: HM06 on Route 36
  (10, 12, NULL, NULL, 1, 35),
  -- Swarms and outbreaks, step 94: with the National Pokedex, at the harbour
  (10, 15, NULL, NULL, 1, 94),
  -- Radio sounds, step 94: with the National Pokedex, at the harbour
  (10, 19, NULL, NULL, 1, 94),
  -- Old Rod, step 19: Route 32
  (10, 31, NULL, NULL, 1, 19),
  -- Good Rod, step 44: Olivine City
  (10, 32, NULL, NULL, 1, 44),
  -- Super Rod, step 127: Route 12
  (10, 33, NULL, NULL, 1, 127),
  -- National Park, step 94: the Bug-Catching Contest's later bugs, with the National Pokedex
  (10, NULL, 100, NULL, 26, 94),
  -- Roaming Raikou, step 38: it wakes in the Burned Tower
  (10, 36, NULL, 243, 1, 38),
  -- Roaming Entei, step 38: it wakes in the Burned Tower
  (10, 36, NULL, 244, 1, 38),
  -- Roaming Latias, step 115: Steven stops you in Vermilion City
  (10, 36, NULL, 380, 1, 115),
  -- Roaming Latios, step 115: Steven stops you in Vermilion City
  (10, 36, NULL, 381, 1, 115);

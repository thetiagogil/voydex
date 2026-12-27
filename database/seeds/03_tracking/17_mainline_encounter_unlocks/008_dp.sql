-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Diamond / Pearl.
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
  -- Surfing, step 73: HM03 in Celestic Town, used with the Relic Badge
  (8, 6, NULL, NULL, 1, 73),
  -- Honey trees, step 32: Honey from Floaroma Meadow
  (8, 13, NULL, NULL, 1, 32),
  -- Poke Radar, step 105: with the National Pokedex
  (8, 14, NULL, NULL, 1, 105),
  -- Swarms and outbreaks, step 105: with the National Pokedex
  (8, 15, NULL, NULL, 1, 105),
  -- Trophy Garden, step 105: with the National Pokedex
  (8, 20, NULL, NULL, 1, 105),
  -- Old Rod, step 16: Jubilife City
  (8, 31, NULL, NULL, 1, 16),
  -- Good Rod, step 48: Route 209
  (8, 32, NULL, NULL, 1, 48),
  -- Super Rod, step 110: Fight Area
  (8, 33, NULL, NULL, 1, 110),
  -- Mt. Coronet, step 85: its north side, on the way to Route 216
  (8, NULL, 277, NULL, 30, 85),
  -- Mt. Coronet, step 94: its upper floors, on the climb to the Spear Pillar
  (8, NULL, 277, NULL, 36, 94),
  -- Uxie, Lake Acuity, step 96: back at its lake after the Spear Pillar
  (8, NULL, 272, 480, 1, 96),
  -- Azelf, Lake Valor, step 96: back at its lake after the Spear Pillar
  (8, NULL, 273, 482, 1, 96),
  -- Roaming Mesprit, step 96: home in Verity Cavern after the Spear Pillar
  (8, 36, NULL, 481, 1, 96),
  -- Roaming Cresselia, step 105: Fullmoon Island, with the National Pokedex
  (8, 36, NULL, 488, 1, 105);

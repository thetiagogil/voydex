-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Brilliant Diamond / Shining Pearl.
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
  -- Surfing, step 74: Surf in Celestic Town, used with the Relic Badge
  (21, 6, NULL, NULL, 1, 74),
  -- Honey trees, step 32: Honey from Floaroma Meadow
  (21, 13, NULL, NULL, 1, 32),
  -- Poke Radar, step 106: with the National Pokedex
  (21, 14, NULL, NULL, 1, 106),
  -- Swarms and outbreaks, step 106: with the National Pokedex
  (21, 15, NULL, NULL, 1, 106),
  -- Trophy Garden, step 106: with the National Pokedex
  (21, 20, NULL, NULL, 1, 106),
  -- Old Rod, step 16: Jubilife City
  (21, 31, NULL, NULL, 1, 16),
  -- Good Rod, step 49: Route 209
  (21, 32, NULL, NULL, 1, 49),
  -- Super Rod, step 108: Fight Area
  (21, 33, NULL, NULL, 1, 108),
  -- Mt. Coronet, step 86: its north side, on the way to Route 216
  (21, NULL, 277, NULL, 30, 86),
  -- Mt. Coronet, step 95: its upper floors, on the climb to the Spear Pillar
  (21, NULL, 277, NULL, 36, 95),
  -- Uxie, Lake Acuity, step 97: back at its lake after the Spear Pillar
  (21, NULL, 272, 480, 1, 97),
  -- Azelf, Lake Valor, step 97: back at its lake after the Spear Pillar
  (21, NULL, 273, 482, 1, 97),
  -- Roaming Mesprit, step 97: home in Verity Cavern after the Spear Pillar
  (21, 36, NULL, 481, 1, 97),
  -- Roaming Cresselia, step 106: Fullmoon Island, with the National Pokedex
  (21, 36, NULL, 488, 1, 106);

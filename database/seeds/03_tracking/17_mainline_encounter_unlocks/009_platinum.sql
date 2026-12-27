-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Platinum.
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
  -- Surfing, step 74: HM03 in Celestic Town, after the Fen Badge
  (9, 6, NULL, NULL, 1, 74),
  -- Honey trees, step 32: Honey from Floaroma Meadow
  (9, 13, NULL, NULL, 1, 32),
  -- Poke Radar, step 113: with the National Pokedex
  (9, 14, NULL, NULL, 1, 113),
  -- Swarms and outbreaks, step 113: with the National Pokedex
  (9, 15, NULL, NULL, 1, 113),
  -- Trophy Garden, step 113: with the National Pokedex
  (9, 20, NULL, NULL, 1, 113),
  -- Old Rod, step 16: Jubilife City
  (9, 31, NULL, NULL, 1, 16),
  -- Good Rod, step 51: Route 209
  (9, 32, NULL, NULL, 1, 51),
  -- Super Rod, step 115: Fight Area
  (9, 33, NULL, NULL, 1, 115),
  -- Mt. Coronet, step 89: its north side, on the way to Route 216
  (9, NULL, 277, NULL, 30, 89),
  -- Mt. Coronet, step 98: its upper floors, on the climb to the Spear Pillar
  (9, NULL, 277, NULL, 36, 98),
  -- Uxie, Lake Acuity, step 104: once Professor Rowan says the lake Pokemon are home
  (9, NULL, 272, 480, 1, 104),
  -- Azelf, Lake Valor, step 104: once Professor Rowan says the lake Pokemon are home
  (9, NULL, 273, 482, 1, 104),
  -- Roaming Mesprit, step 104: once Professor Rowan says the lake Pokemon are home
  (9, 36, NULL, 481, 1, 104),
  -- Roaming Cresselia, step 113: Fullmoon Island, with the National Pokedex
  (9, 36, NULL, 488, 1, 113),
  -- Roaming Articuno, step 113: Professor Oak in Eterna City, with the National Pokedex
  (9, 36, NULL, 144, 1, 113),
  -- Roaming Zapdos, step 113: Professor Oak in Eterna City, with the National Pokedex
  (9, 36, NULL, 145, 1, 113),
  -- Roaming Moltres, step 113: Professor Oak in Eterna City, with the National Pokedex
  (9, 36, NULL, 146, 1, 113);

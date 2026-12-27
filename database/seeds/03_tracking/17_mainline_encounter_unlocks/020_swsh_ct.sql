-- ============================================================================
-- Source
-- ============================================================================
-- Item, move, location and mechanic pages for the version group, matched to the
-- steps of its roadmap in 13_mainline_roadmap_steps. Scope: Crown Tundra.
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
  -- Roaming Galarian Articuno, step 26: the tree on Dyna Tree Hill, by Ballimere Lake
  (20, 36, NULL, 144, 1, 26),
  -- Roaming Galarian Zapdos, step 26: the tree on Dyna Tree Hill, by Ballimere Lake
  (20, 36, NULL, 145, 1, 26),
  -- Roaming Galarian Moltres, step 26: the tree on Dyna Tree Hill, by Ballimere Lake
  (20, 36, NULL, 146, 1, 26);

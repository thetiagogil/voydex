-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia's Crown Tundra story and location pages.
-- Scope: Pokémon Sword / Shield: The Crown Tundra story and decision milestones.
-- ============================================================================
-- File Scope
-- ============================================================================
-- The Crown Tundra's story and decision milestones, each at the place it
-- happens (location_id), in Red / Blue's pattern. Peony's battle at the
-- station comes before Freezington. The three sealed ruins come before the
-- Split-Decision Ruins, which need their three Pokémon.
-- ============================================================================

INSERT INTO tracking.mainline_milestones (
  id,
  version_group_id,
  game_id,
  category_id,
  milestone_type_id,
  snapshot_policy_id,
  parent_milestone_id,
  slug,
  name,
  description,
  history_title,
  sort_order,
  is_required_for_completion,
  location_id
) VALUES
  -- Peony (Slippery Slope)
  (200002, 20, NULL, 2001, 6, 2, NULL, 'peony', 'Peony', 'Peony battles you on the platform of the Crown Tundra''s station as soon as you arrive.', NULL, 1, true, 637),
  -- Arrive at the Crown Tundra (Freezington)
  (200001, 20, NULL, 2001, 1, 1, NULL, 'arrive-crown-tundra', 'Arrive at the Crown Tundra', 'Find Peonia in the Max Lair and take her place on Peony''s expedition. He sets up base in Freezington and hands you his three Legendary Clues.', 'Joined Peony''s expedition', 2, true, 590),
  -- Choose Steed (Freezington)
  (200003, 20, NULL, 2001, 12, 1, NULL, 'choose-steed', 'Choose Steed', 'Put Peony''s wooden crown on the statue in Freezington. Calyrex then speaks to you through Peony and asks for its steed. Buy Carrot Seeds in the village and plant them at Snowslide Slope for the Iceroot Carrot and Glastrier, or at the Old Cemetery for the Shaderoot Carrot and Spectrier.', NULL, 3, true, 590),
  -- Calyrex (Crown Shrine)
  (200004, 20, NULL, 2001, 6, 3, NULL, 'calyrex', 'Calyrex', 'The steed charges into Freezington for the carrot. Drive it back, then climb to the Crown Shrine with the Reins of Unity. Calyrex rides its steed again and battles you. Catch it.', NULL, 4, true, 583),
  -- Regirock (Rock Peak Ruins)
  (200011, 20, NULL, 2001, 15, 3, NULL, 'regirock', 'Regirock', 'Read the door of the Rock Peak Ruins. It opens when the first Pokémon in your party holds an Everstone. Catch or defeat Regirock.', NULL, 5, true, 625),
  -- Regice (Iceberg Ruins)
  (200012, 20, NULL, 2001, 15, 3, NULL, 'regice', 'Regice', 'Read the door of the Iceberg Ruins. It opens when a living crystal of snow, a Cryogonal, walks at the front of your party. Catch or defeat Regice.', NULL, 6, true, 606),
  -- Registeel (Iron Ruins)
  (200013, 20, NULL, 2001, 15, 3, NULL, 'registeel', 'Registeel', 'Read the door of the Iron Ruins. It opens when you whistle at it. Catch or defeat Registeel.', NULL, 7, true, 608),
  -- Choose Regieleki or Regidrago (Split-Decision Ruins)
  (200005, 20, NULL, 2001, 12, 1, NULL, 'choose-regieleki-or-regidrago', 'Choose Regieleki or Regidrago', 'With the three caught, the Split-Decision Ruins open. Light the floor in the Electric pattern for Regieleki or the Dragon pattern for Regidrago. You get only one.', NULL, 8, true, 643),
  -- Roaming Galarian Articuno (Dyna Tree Hill)
  (200014, 20, NULL, 2001, 15, 3, NULL, 'roaming-galarian-articuno', 'Roaming Galarian Articuno', 'Three birds fight over the fruit of the tree on Dyna Tree Hill and scatter when they see you. Galarian Articuno roams the Crown Tundra. Track it down and catch or defeat it.', NULL, 9, true, 586),
  -- Roaming Galarian Zapdos (Dyna Tree Hill)
  (200015, 20, NULL, 2001, 15, 3, NULL, 'roaming-galarian-zapdos', 'Roaming Galarian Zapdos', 'Three birds fight over the fruit of the tree on Dyna Tree Hill and scatter when they see you. Galarian Zapdos runs around the Wild Area. Track it down and catch or defeat it.', NULL, 10, true, 586),
  -- Roaming Galarian Moltres (Dyna Tree Hill)
  (200016, 20, NULL, 2001, 15, 3, NULL, 'roaming-galarian-moltres', 'Roaming Galarian Moltres', 'Three birds fight over the fruit of the tree on Dyna Tree Hill and scatter when they see you. Galarian Moltres flies around the Isle of Armor. Track it down and catch or defeat it.', NULL, 11, true, 586),
  -- Finish Crown Tundra Expeditions (Freezington)
  (200008, 20, NULL, 2001, 1, 3, NULL, 'finish-expeditions', 'Finish Crown Tundra Expeditions', 'Report all three finished Legendary Clues to Peony in Freezington. He calls the expedition done and shares one last clue.', 'Finished the Crown Tundra expeditions', 12, true, 590),
  -- Cobalion (Frigid Sea)
  (200017, 20, NULL, 2002, 15, 2, NULL, 'cobalion', 'Cobalion', 'Find the footprints for Sonia across the Crown Tundra. A full set shows where Cobalion waits, on the big island in the Frigid Sea. Catch or defeat it.', NULL, 1, false, 591),
  -- Terrakion (Lakeside Cave)
  (200018, 20, NULL, 2002, 15, 2, NULL, 'terrakion', 'Terrakion', 'Find the footprints for Sonia across the Crown Tundra. A full set shows where Terrakion waits, deep in Lakeside Cave. Catch or defeat it.', NULL, 2, false, 610),
  -- Virizion (Giant's Bed)
  (200019, 20, NULL, 2002, 15, 2, NULL, 'virizion', 'Virizion', 'Find the footprints for Sonia across the Crown Tundra. A full set shows where Virizion waits, in the Giant''s Bed between the Iron Ruins and the Old Cemetery. Catch or defeat it.', NULL, 3, false, 595),
  -- Keldeo (Ballimere Lake)
  (200010, 20, NULL, 2002, 15, 2, NULL, 'keldeo', 'Keldeo', 'With Cobalion, Terrakion and Virizion in your party, cook a curry at the old pot on the island in Ballimere Lake. Keldeo appears. Catch or defeat it.', NULL, 4, false, 574);

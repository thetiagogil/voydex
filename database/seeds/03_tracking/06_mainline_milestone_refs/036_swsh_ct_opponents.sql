-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia The Crown Tundra, Crown Tundra expedition, Calyrex, and Legendary clue pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and GamerGuides.
-- Scope: Pokémon Sword / Shield: The Crown Tundra milestone-to-opponent references.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Links the Crown Tundra's battle milestones to their opponents. Every
-- legendary Pokémon has its own milestone at its own place, and Regieleki or
-- Regidrago is on the choice between them. location_id is set only where the
-- battle is fought away from its milestone's place.
-- ============================================================================

INSERT INTO tracking.mainline_milestone_opponent_refs (
  milestone_id,
  opponent_id,
  version_group_id,
  relation_kind,
  sort_order,
  notes,
  location_id
) VALUES
  -- Peony -> Peony
  (200002, 20001, 20, 'battle-opponent', 1, NULL, NULL),
  -- Calyrex -> Glastrier (Freezington)
  (200004, 20003, 20, 'battle-opponent', 1, 'When it comes for the Iceroot Carrot.', 590),
  -- Calyrex -> Spectrier (Freezington)
  (200004, 20004, 20, 'battle-opponent', 2, 'When it comes for the Shaderoot Carrot.', 590),
  -- Calyrex -> Calyrex
  (200004, 20002, 20, 'battle-opponent', 3, 'At the shrine, riding its steed. You catch it.', NULL),
  -- Regirock -> Regirock (Rock Peak Ruins)
  (200011, 20006, 20, 'battle-opponent', 1, 'Let the first Pokémon in your party hold an Everstone to open the door', NULL),
  -- Regice -> Regice (Iceberg Ruins)
  (200012, 20007, 20, 'battle-opponent', 1, 'Walk with a living crystal of snow at the front of your party to open the door', NULL),
  -- Registeel -> Registeel
  (200013, 20005, 20, 'battle-opponent', 1, 'Whistle at the door to open it', NULL),
  -- Choose Regieleki or Regidrago -> Regieleki
  (200005, 20008, 20, 'battle-opponent', 1, 'The Electric pattern', NULL),
  -- Choose Regieleki or Regidrago -> Regidrago
  (200005, 20009, 20, 'battle-opponent', 2, 'The Dragon pattern', NULL),
  -- Roaming Galarian Articuno -> Galarian Articuno
  (200014, 20010, 20, 'battle-opponent', 1, 'Roams the Crown Tundra', NULL),
  -- Roaming Galarian Zapdos -> Galarian Zapdos
  (200015, 20011, 20, 'battle-opponent', 1, 'Runs around the Wild Area', NULL),
  -- Roaming Galarian Moltres -> Galarian Moltres
  (200016, 20012, 20, 'battle-opponent', 1, 'Flies around the Isle of Armor', NULL),
  -- Cobalion -> Cobalion
  (200017, 20013, 20, 'battle-opponent', 1, 'On the big island in the Frigid Sea. You can skip this battle.', NULL),
  -- Terrakion -> Terrakion
  (200018, 20014, 20, 'battle-opponent', 1, 'Deep in Lakeside Cave. You can skip this battle.', NULL),
  -- Virizion -> Virizion
  (200019, 20015, 20, 'battle-opponent', 1, 'Between the Iron Ruins and the Old Cemetery. You can skip this battle.', NULL),
  -- Keldeo -> Keldeo
  (200010, 20016, 20, 'battle-opponent', 1, 'You can skip this battle.', NULL);

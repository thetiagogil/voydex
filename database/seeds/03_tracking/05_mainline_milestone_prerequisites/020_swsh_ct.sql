-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex curated mainline milestone order, following the Crown Tundra's story.
-- Scope: Previous-step and unlock prerequisite links derived from seeded milestone definitions.
-- ============================================================================
-- File Scope
-- ============================================================================
-- The Crown Tundra's milestone prerequisite links: each beat suggests the one
-- before it in Story order, and each side-content beat names the beat that
-- opens it (opens-after).
-- ============================================================================

INSERT INTO tracking.mainline_milestone_prerequisites (
  milestone_id,
  prerequisite_milestone_id,
  version_group_id,
  prerequisite_kind_id,
  sort_order,
  notes
) VALUES
  -- Arrive at the Crown Tundra <- Peony
  (200001, 200002, 20, 1, 1, NULL),
  -- Choose Steed <- Arrive at the Crown Tundra
  (200003, 200001, 20, 1, 1, NULL),
  -- Calyrex <- Choose Steed
  (200004, 200003, 20, 1, 1, NULL),
  -- Regirock <- Calyrex
  (200011, 200004, 20, 1, 1, NULL),
  -- Regice <- Regirock
  (200012, 200011, 20, 1, 1, NULL),
  -- Registeel <- Regice
  (200013, 200012, 20, 1, 1, NULL),
  -- Choose Regieleki or Regidrago <- Registeel
  (200005, 200013, 20, 1, 1, NULL),
  -- Roaming Galarian Articuno <- Choose Regieleki or Regidrago
  (200014, 200005, 20, 1, 1, NULL),
  -- Roaming Galarian Zapdos <- Roaming Galarian Articuno
  (200015, 200014, 20, 1, 1, NULL),
  -- Roaming Galarian Moltres <- Roaming Galarian Zapdos
  (200016, 200015, 20, 1, 1, NULL),
  -- Finish Crown Tundra Expeditions <- Roaming Galarian Moltres
  (200008, 200016, 20, 1, 1, NULL),
  -- Cobalion opens after Arrive at the Crown Tundra
  (200017, 200001, 20, 4, 1, NULL),
  -- Terrakion opens after Arrive at the Crown Tundra
  (200018, 200001, 20, 4, 1, NULL),
  -- Virizion opens after Arrive at the Crown Tundra
  (200019, 200001, 20, 4, 1, NULL),
  -- Keldeo opens after Virizion
  (200010, 200019, 20, 4, 1, 'Needs Cobalion, Terrakion and Virizion in your party.');

-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex curated mainline milestone order, following Bulbapedia's
-- Black 2 / White 2 walkthrough.
-- Scope: Previous-step and unlock prerequisite links derived from seeded milestone definitions.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Black 2 / White 2 mainline milestone prerequisite links, in Red / Blue's
-- pattern: each Main Story beat suggests the one before it in Story order,
-- Post Game carries on from the Pokémon League, and each side-content beat
-- names the beat that opens it (opens-after).
-- ============================================================================

INSERT INTO tracking.mainline_milestone_prerequisites (
  milestone_id,
  prerequisite_milestone_id,
  version_group_id,
  prerequisite_kind_id,
  sort_order,
  notes
) VALUES
  -- Receive Pokédex <- Choose Starter
  (120002, 120001, 12, 1, 1, NULL),
  -- Basic Badge <- Receive Pokédex
  (120003, 120002, 12, 1, 1, NULL),
  -- Toxic Badge <- Basic Badge
  (120004, 120003, 12, 1, 1, NULL),
  -- Castelia Sewers <- Toxic Badge
  (120029, 120004, 12, 1, 1, NULL),
  -- Insect Badge <- Castelia Sewers
  (120005, 120029, 12, 1, 1, NULL),
  -- Bolt Badge <- Insect Badge
  (120006, 120005, 12, 1, 1, NULL),
  -- Quake Badge <- Bolt Badge
  (120007, 120006, 12, 1, 1, NULL),
  -- Pokémon World Tournament <- Quake Badge
  (120030, 120007, 12, 1, 1, NULL),
  -- Jet Badge <- Pokémon World Tournament
  (120008, 120030, 12, 1, 1, NULL),
  -- Legend Badge <- Jet Badge
  (120009, 120008, 12, 1, 1, NULL),
  -- Opelucid City <- Legend Badge
  (120031, 120009, 12, 1, 1, NULL),
  -- Wave Badge <- Opelucid City
  (120010, 120031, 12, 1, 1, NULL),
  -- Plasma Frigate <- Wave Badge
  (120011, 120010, 12, 1, 1, NULL),
  -- Giant Chasm <- Plasma Frigate
  (120012, 120011, 12, 1, 1, NULL),
  -- Pokémon League <- Giant Chasm
  (120017, 120012, 12, 1, 1, NULL),
  -- Undella Town <- Pokémon League
  (120028, 120017, 12, 1, 1, NULL),
  -- Cobalion opens after Jet Badge
  (120032, 120008, 12, 4, 1, NULL),
  -- Virizion opens after Jet Badge
  (120033, 120008, 12, 4, 1, NULL),
  -- Terrakion opens after Jet Badge
  (120034, 120008, 12, 4, 1, NULL),
  -- Latios or Latias opens after Pokémon League
  (120020, 120017, 12, 4, 1, NULL),
  -- Cave of Being opens after Pokémon League
  (120021, 120017, 12, 4, 1, NULL),
  -- Uxie opens after Cave of Being
  (120035, 120021, 12, 4, 1, NULL),
  -- Mesprit opens after Cave of Being
  (120036, 120021, 12, 4, 1, NULL),
  -- Azelf opens after Cave of Being
  (120037, 120021, 12, 4, 1, NULL),
  -- Zekrom or Reshiram opens after Pokémon League
  (120022, 120017, 12, 4, 1, NULL),
  -- Kyurem opens after Pokémon League
  (120023, 120017, 12, 4, 1, NULL),
  -- Regirock opens after Pokémon League
  (120038, 120017, 12, 4, 1, NULL),
  -- Registeel opens after Regirock
  (120039, 120038, 12, 4, 1, 'Needs the Iron Key.'),
  -- Regice opens after Regirock
  (120040, 120038, 12, 4, 1, 'Needs the Iceberg Key.'),
  -- Regigigas opens after Pokémon League
  (120025, 120017, 12, 4, 1, NULL),
  -- Heatran opens after Pokémon League
  (120026, 120017, 12, 4, 1, NULL),
  -- Cresselia opens after Pokémon League
  (120027, 120017, 12, 4, 1, NULL);

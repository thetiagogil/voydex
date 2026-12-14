-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex curated mainline milestone order, following Legends: Arceus's missions.
-- Scope: Previous-step and unlock prerequisite links derived from seeded milestone definitions.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Legends: Arceus mainline milestone prerequisite links, in Red / Blue's
-- pattern: each Main Story beat suggests the one before it, Post Game carries
-- on from the Temple of Sinnoh, and each side-content beat names the beat
-- that opens it (opens-after).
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
  (220002, 220001, 22, 1, 1, NULL),
  -- Lord Kleavor <- Receive Pokédex
  (220003, 220002, 22, 1, 1, NULL),
  -- Lady Lilligant <- Lord Kleavor
  (220004, 220003, 22, 1, 1, NULL),
  -- Lord Arcanine <- Lady Lilligant
  (220005, 220004, 22, 1, 1, NULL),
  -- Lord Electrode <- Lord Arcanine
  (220006, 220005, 22, 1, 1, NULL),
  -- Lord Avalugg <- Lord Electrode
  (220007, 220006, 22, 1, 1, NULL),
  -- Choose Clan Leader <- Lord Avalugg
  (220008, 220007, 22, 1, 1, NULL),
  -- Commander Kamado <- Choose Clan Leader
  (220009, 220008, 22, 1, 1, NULL),
  -- Origin Dialga or Origin Palkia <- Commander Kamado
  (220010, 220009, 22, 1, 1, NULL),
  -- Uxie <- Origin Dialga or Origin Palkia
  (220020, 220010, 22, 1, 1, NULL),
  -- Mesprit <- Origin Dialga or Origin Palkia
  (220021, 220010, 22, 1, 1, NULL),
  -- Azelf <- Origin Dialga or Origin Palkia
  (220022, 220010, 22, 1, 1, NULL),
  -- Heatran <- Azelf
  (220014, 220022, 22, 1, 1, NULL),
  -- Cresselia <- Heatran
  (220015, 220014, 22, 1, 1, NULL),
  -- Regigigas <- Cresselia
  (220016, 220015, 22, 1, 1, NULL),
  -- Volo <- Regigigas
  (220011, 220016, 22, 1, 1, NULL),
  -- Arceus <- Volo
  (220012, 220011, 22, 1, 1, NULL),
  -- Manaphy opens after Lord Arcanine
  (220017, 220005, 22, 4, 1, 'Needs Basculegion to reach Sand''s Reach.'),
  -- Giratina opens after Volo
  (220018, 220011, 22, 4, 1, NULL),
  -- Tornadus opens after Volo
  (220023, 220011, 22, 4, 1, NULL),
  -- Thundurus opens after Volo
  (220024, 220011, 22, 4, 1, NULL),
  -- Landorus opens after Volo
  (220025, 220011, 22, 4, 1, NULL),
  -- Enamorus opens after Landorus
  (220026, 220025, 22, 4, 1, 'Needs Tornadus, Thundurus and Landorus caught.');

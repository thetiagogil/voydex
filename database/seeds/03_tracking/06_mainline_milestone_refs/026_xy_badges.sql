-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, X / Y, Gift Pokémon, Fossil, and First partner Pokémon pages.
-- Scope: Pokémon X / Y badge data.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Version-group-wide badge definitions for X / Y. Game-specific rows are scoped where the source game changes the badge.
-- Each names the milestone that hands it out (milestone_id).
-- ============================================================================

INSERT INTO tracking.mainline_badges (
  id,
  version_group_id,
  milestone_id,
  game_id,
  slug,
  name,
  type_id,
  sprite_slug,
  sort_order
) VALUES
  -- Bug Badge
  (13001, 13, 130003, NULL, 'bug-badge', 'Bug Badge', 12, 'bug-badge', 1),
  -- Cliff Badge
  (13002, 13, 130006, NULL, 'cliff-badge', 'Cliff Badge', 13, 'cliff-badge', 2),
  -- Rumble Badge
  (13003, 13, 130007, NULL, 'rumble-badge', 'Rumble Badge', 7, 'rumble-badge', 3),
  -- Plant Badge
  (13004, 13, 130008, NULL, 'plant-badge', 'Plant Badge', 5, 'plant-badge', 4),
  -- Voltage Badge
  (13005, 13, 130009, NULL, 'voltage-badge', 'Voltage Badge', 4, 'voltage-badge', 5),
  -- Fairy Badge
  (13006, 13, 130010, NULL, 'fairy-badge', 'Fairy Badge', 18, 'fairy-badge', 6),
  -- Psychic Badge
  (13007, 13, 130011, NULL, 'psychic-badge', 'Psychic Badge', 11, 'psychic-badge', 7),
  -- Iceberg Badge
  (13008, 13, 130012, NULL, 'iceberg-badge', 'Iceberg Badge', 6, 'iceberg-badge', 8);

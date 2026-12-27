-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Sword / Shield, Badge, Gym Leader, Champion Cup, Legendary Pokémon, and First partner Pokémon pages.
-- Scope: Pokémon Sword / Shield badge data.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Version-group-wide badge definitions for Sword / Shield. Game-specific rows are scoped where the source game changes the badge.
-- sprite_slug starts with galar- so these pictures never share a name with Paldea's or Kalos's badges of the same type.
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
  -- Grass Badge
  (18001, 18, 180003, NULL, 'grass-badge', 'Grass Badge', 5, 'galar-grass-badge', 1),
  -- Water Badge
  (18002, 18, 180004, NULL, 'water-badge', 'Water Badge', 3, 'galar-water-badge', 2),
  -- Fire Badge
  (18003, 18, 180005, NULL, 'fire-badge', 'Fire Badge', 2, 'galar-fire-badge', 3),
  -- Fighting Badge
  (18004, 18, 183106, 31, 'fighting-badge', 'Fighting Badge', 7, 'galar-fighting-badge', 4),
  -- Ghost Badge
  (18005, 18, 183206, 32, 'ghost-badge', 'Ghost Badge', 14, 'galar-ghost-badge', 4),
  -- Fairy Badge
  (18006, 18, 180007, NULL, 'fairy-badge', 'Fairy Badge', 18, 'galar-fairy-badge', 5),
  -- Rock Badge
  (18007, 18, 183108, 31, 'rock-badge', 'Rock Badge', 13, 'galar-rock-badge', 6),
  -- Ice Badge
  (18008, 18, 183208, 32, 'ice-badge', 'Ice Badge', 6, 'galar-ice-badge', 6),
  -- Dark Badge
  (18009, 18, 180009, NULL, 'dark-badge', 'Dark Badge', 16, 'galar-dark-badge', 7),
  -- Dragon Badge
  (18010, 18, 180010, NULL, 'dragon-badge', 'Dragon Badge', 15, 'galar-dragon-badge', 8);

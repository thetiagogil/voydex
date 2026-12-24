-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Scarlet / Violet, Gym Leader, Elite Four, Champion, Team Star, Titan Pokémon, The Way Home, and First partner Pokémon pages.
-- Scope: Pokémon Scarlet / Violet badge data.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Version-group-wide badge definitions for Scarlet / Violet. Game-specific rows are scoped where the source game changes the badge.
-- sprite_slug starts with paldea- so these pictures never share a name with Galar's or Kalos's badges of the same type.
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
  (23001, 23, 230003, NULL, 'bug-badge', 'Bug Badge', 12, 'paldea-bug-badge', 1),
  -- Grass Badge
  (23002, 23, 230004, NULL, 'grass-badge', 'Grass Badge', 5, 'paldea-grass-badge', 2),
  -- Electric Badge
  (23003, 23, 230005, NULL, 'electric-badge', 'Electric Badge', 4, 'paldea-electric-badge', 3),
  -- Water Badge
  (23004, 23, 230006, NULL, 'water-badge', 'Water Badge', 3, 'paldea-water-badge', 4),
  -- Normal Badge
  (23005, 23, 230007, NULL, 'normal-badge', 'Normal Badge', 1, 'paldea-normal-badge', 5),
  -- Ghost Badge
  (23006, 23, 230008, NULL, 'ghost-badge', 'Ghost Badge', 14, 'paldea-ghost-badge', 6),
  -- Psychic Badge
  (23007, 23, 230009, NULL, 'psychic-badge', 'Psychic Badge', 11, 'paldea-psychic-badge', 7),
  -- Ice Badge
  (23008, 23, 230010, NULL, 'ice-badge', 'Ice Badge', 6, 'paldea-ice-badge', 8);

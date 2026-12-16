-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia List of moves in Pokemon Legends: Z-A. The game's own move
-- table still holds the Scarlet / Violet numbers for these moves.
-- Cross-check: Serebii Legends: Z-A usable attacks page (every power matches).
-- Scope note: Legends: Z-A's own move numbers.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Legends: Z-A move attributes where the game differs from its Generation IX row:
-- power (per hit for a move that hits more than once), type and category.
-- Z-A has no accuracy or PP, so those keep the Generation IX values.
-- Its cooldowns and hits are in 023_legends_za_real_time.sql.
-- Table: reference.move_version_group_attributes
-- ============================================================================

INSERT INTO reference.move_version_group_attributes (move_id, version_group_id, type_id, power, accuracy, pp, priority, damage_class)
VALUES
  -- Comet Punch in Legends: Z-A
  (4, 26, 1, 30, 85, 15, 0, 'physical'),
  -- Razor Wind in Legends: Z-A
  (13, 26, 1, 40, 100, 10, 0, 'special'),
  -- Poison Sting in Legends: Z-A
  (40, 26, 8, 30, 100, 35, 0, 'physical'),
  -- Pin Missile in Legends: Z-A
  (42, 26, 12, 15, 95, 20, 0, 'physical'),
  -- Growth in Legends: Z-A
  (74, 26, 5, NULL, NULL, 20, 0, 'status'),
  -- Petal Dance in Legends: Z-A
  (80, 26, 5, 40, 100, 10, 0, 'special'),
  -- Fire Spin in Legends: Z-A
  (83, 26, 2, 20, 85, 15, 0, 'special'),
  -- Fissure in Legends: Z-A
  (90, 26, 9, 250, 30, 5, 0, 'physical'),
  -- Quick Attack in Legends: Z-A
  (98, 26, 1, 30, 100, 30, 1, 'physical'),
  -- Skull Bash in Legends: Z-A
  (130, 26, 1, 150, 100, 10, 0, 'physical'),
  -- Bonemerang in Legends: Z-A
  (155, 26, 9, 55, 90, 10, 0, 'physical'),
  -- Tri Attack in Legends: Z-A
  (161, 26, 1, 40, 100, 10, 0, 'special'),
  -- Mach Punch in Legends: Z-A
  (183, 26, 7, 30, 100, 30, 1, 'physical'),
  -- Rollout in Legends: Z-A
  (205, 26, 13, 60, 90, 20, 0, 'physical'),
  -- Extreme Speed in Legends: Z-A
  (245, 26, 1, 65, 100, 5, 2, 'physical'),
  -- Whirlpool in Legends: Z-A
  (250, 26, 3, 20, 85, 15, 0, 'special'),
  -- Sand Tomb in Legends: Z-A
  (328, 26, 9, 20, 85, 15, 0, 'physical'),
  -- Sheer Cold in Legends: Z-A
  (329, 26, 6, 150, 30, 5, 0, 'special'),
  -- Bullet Seed in Legends: Z-A
  (331, 26, 5, 15, 100, 30, 0, 'physical'),
  -- Rock Blast in Legends: Z-A
  (350, 26, 13, 15, 90, 10, 0, 'physical'),
  -- Seed Bomb in Legends: Z-A
  (402, 26, 5, 35, 100, 15, 0, 'physical'),
  -- Bullet Punch in Legends: Z-A
  (418, 26, 17, 30, 100, 30, 1, 'physical'),
  -- Magnet Bomb in Legends: Z-A
  (443, 26, 17, 95, NULL, 20, 0, 'physical'),
  -- Aqua Jet in Legends: Z-A
  (453, 26, 3, 30, 100, 20, 1, 'physical'),
  -- Double Hit in Legends: Z-A
  (458, 26, 1, 50, 90, 10, 0, 'physical'),
  -- Dark Void in Legends: Z-A
  (464, 26, 16, 60, 50, 10, 0, 'special'),
  -- Storm Throw in Legends: Z-A
  (480, 26, 7, 65, 100, 10, 0, 'physical'),
  -- Frost Breath in Legends: Z-A
  (524, 26, 6, 65, 90, 10, 0, 'special'),
  -- Dual Chop in Legends: Z-A
  (530, 26, 15, 45, 90, 15, 0, 'physical'),
  -- Scale Shot in Legends: Z-A
  (799, 26, 15, 15, 90, 20, 0, 'physical'),
  -- Triple Axel in Legends: Z-A
  (813, 26, 6, 40, 90, 10, 0, 'physical'),
  -- Dual Wingbeat in Legends: Z-A
  (814, 26, 10, 45, 90, 10, 0, 'physical'),
  -- Trailblaze in Legends: Z-A
  (885, 26, 5, 40, 100, 20, 0, 'physical');

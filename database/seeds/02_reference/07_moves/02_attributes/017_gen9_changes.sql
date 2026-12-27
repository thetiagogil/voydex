-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia move pages and move list.
-- Cross-check: PokemonDB move pages and PokeAPI move snapshots for row shape.
-- Scope note: official core-series move mechanics through Generation IX.
-- ============================================================================
-- File Scope
-- ============================================================================
-- gen9 changes move attribute rows.
-- Table: reference.move_attributes
-- ============================================================================

INSERT INTO reference.move_attributes (move_id, generation_start_id, type_id, power, accuracy, pp, priority, damage_class, effect_summary)
VALUES
  -- Blizzard Generation IX
  (59, 9, 6, 110, 70, 5, 0, 'special', 'May freeze the target (10% chance). Never misses in snow.'),
  -- Recover Generation IX
  (105, 9, 1, NULL, NULL, 5, 0, 'status', 'Restores half of the user''s max HP.'),
  -- Soft-Boiled Generation IX
  (135, 9, 1, NULL, NULL, 5, 0, 'status', 'Restores half of the user''s max HP.'),
  -- Rest Generation IX
  (156, 9, 11, NULL, NULL, 5, 0, 'status', 'Fully restores HP and cures status, then the user sleeps for two turns.'),
  -- Milk Drink Generation IX
  (208, 9, 1, NULL, NULL, 5, 0, 'status', 'Restores half of the user''s max HP.'),
  -- Luster Purge Generation IX
  (295, 9, 11, 95, 100, 5, 0, 'special', 'May lower the target''s Sp. Def by one stage (50% chance).'),
  -- Mist Ball Generation IX
  (296, 9, 11, 95, 100, 5, 0, 'special', 'May lower the target''s Sp. Atk by one stage (50% chance).'),
  -- Slack Off Generation IX
  (303, 9, 1, NULL, NULL, 5, 0, 'status', 'Restores half of the user''s max HP.'),
  -- Roost Generation IX
  (355, 9, 10, NULL, NULL, 5, 0, 'status', 'Restores half of the user''s max HP and drops its Flying type for the turn.'),
  -- Shore Up Generation IX
  (659, 9, 9, NULL, NULL, 5, 0, 'status', 'Restores half of the user''s max HP, or more in a sandstorm.'),
  -- Aurora Veil Generation IX
  (694, 9, 6, NULL, NULL, 20, 0, 'status', 'Weakens physical and special attacks against the user''s side for five turns. Needs snow.'),
  -- Dynamax Cannon Generation IX
  (744, 9, 15, 100, 100, 5, 0, 'special', 'A plain attack with no added effect.'),
  -- Behemoth Blade Generation IX
  (781, 9, 17, 100, 100, 5, 0, 'physical', 'A plain attack with no added effect.'),
  -- Behemoth Bash Generation IX
  (782, 9, 17, 100, 100, 5, 0, 'physical', 'A plain attack with no added effect.'),
  -- Grassy Glide Generation IX
  (803, 9, 5, 55, 100, 20, 0, 'physical', 'Strikes first (+1 priority) on Grassy Terrain.'),
  -- Wicked Blow Generation IX
  (817, 9, 16, 75, 100, 5, 0, 'physical', 'Always lands a critical hit.'),
  -- Glacial Lance Generation IX
  (824, 9, 6, 120, 100, 5, 0, 'physical', 'A plain attack with no added effect.'),
  -- Take Heart Generation IX
  (850, 9, 11, NULL, NULL, 15, 0, 'status', 'Raises the user''s Sp. Atk and Sp. Def by one stage and cures its status.');

-- ============================================================================
-- Source
-- ============================================================================
-- Primary: each game's own personal data (the tables PKHeX reads).
-- Scope note: the stats one version group uses instead of its generation row.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Version-group base stat overrides.
-- Legends: Z-A raises Meditite's and Medicham's Attack; Scarlet / Violet, in
-- the same generation, keeps the older values.
-- Table: reference.pokemon_version_group_attributes
-- ============================================================================
INSERT INTO reference.pokemon_version_group_attributes (species_id, form_id, version_group_id, base_hp, base_attack, base_defense, base_special_attack, base_special_defense, base_speed)
VALUES
  -- #0307 Meditite in Legends: Z-A
  (307, 30700, 26, 30, 56, 55, 40, 55, 60),
  -- #0308 Medicham in Legends: Z-A
  (308, 30800, 26, 60, 84, 75, 60, 75, 80);

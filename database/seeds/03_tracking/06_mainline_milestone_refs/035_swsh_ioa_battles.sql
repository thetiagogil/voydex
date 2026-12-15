-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia The Isle of Armor, Kubfu, Urshifu, and Gift Pokémon pages.
-- Scope: Pokémon Sword / Shield: The Isle of Armor Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Links the Isle of Armor's battle milestones to their opponents. A battle
-- that is a milestone names it, in the order it is fought there. A battle
-- fought on the way sits on its own step of the route
-- (13_mainline_roadmap_steps), right after the place it is fought at, and
-- leads to the next required milestone.
-- ============================================================================

INSERT INTO tracking.mainline_battles (
  id,
  version_group_id,
  opponent_id,
  milestone_id,
  sort_order,
  player_side,
  team_size_limit,
  notes
) VALUES
  -- Fields of Honor, on the way: Klara / Avery
  (19001, 19, 19001, NULL, NULL, 'own-team', NULL, 'At the station, where you are taken for a new student.'),
  -- Arrive at the Isle of Armor: Mustard
  (19002, 19, 19002, 190001, 1, 'own-team', NULL, 'Mustard tests you inside the dojo'),
  -- Warm-Up Tunnel, on the way: Klara / Avery
  (19003, 19, 19001, NULL, NULL, 'own-team', NULL, 'The second trial, over the Max Mushrooms.'),
  -- Dojo Trials: Klara / Avery
  (19004, 19, 19001, 190002, 1, 'own-team', NULL, 'The third trial, on the dojo''s battle court'),
  -- Tower of Two Fists: Mustard
  (19005, 19, 19002, 190006, 1, 'own-team', NULL, 'At the top of the tower, Kubfu against Kubfu'),
  -- Mustard: Mustard
  (19006, 19, 19002, 190007, 1, 'own-team', NULL, NULL);

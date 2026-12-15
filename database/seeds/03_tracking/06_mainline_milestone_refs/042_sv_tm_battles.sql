-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia The Teal Mask, Kitakami, Kieran, Ogerpon, Loyal Three, and Bloodmoon Ursaluna pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and data-mined game data.
-- The Dreaded Den Munkidori (Lv. 30, or 70 after The Way Home) is confirmed by data-mined game data only.
-- Scope: Pokémon The Teal Mask Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Links The Teal Mask's battle milestones to their opponents, in the order
-- they are fought. A battle that is a milestone names it, in the order it is
-- fought there. A battle fought on the way sits on its own step of the route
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
  -- Arrive in Kitakami: Carmine
  (24001, 24, 24005, 240001, 1, 'own-team', NULL, 'At the town gate, to see off the outsiders'),
  -- Arrive in Kitakami: Kieran
  (24002, 24, 24001, 240001, 2, 'own-team', NULL, 'Right after his sister'),
  -- Oni Mountain, on the way: Kieran
  (24003, 24, 24001, NULL, NULL, 'own-team', NULL, 'Outside the Dreaded Den, after he shows you the ogre''s home.'),
  -- Mossui Town, on the way: Carmine
  (24004, 24, 24005, NULL, NULL, 'own-team', NULL, 'Back in town.'),
  -- Three Signboards: Kieran
  (24005, 24, 24001, 240003, 1, 'own-team', NULL, 'At the last signboard'),
  -- Loyalty Plaza, on the way: Kieran
  (24006, 24, 24001, NULL, NULL, 'own-team', NULL, 'For the mended mask, by the monument.'),
  -- Oni Mountain, on the way: Munkidori
  (24007, 24, 24006, NULL, NULL, 'own-team', NULL, 'At the Dreaded Den, as the Loyal Three attack Ogerpon'),
  -- Paradise Barrens, on the way: Okidogi
  (24008, 24, 24007, NULL, NULL, 'own-team', NULL, 'With Carmine at your side.'),
  -- Wistful Fields, on the way: Munkidori
  (24009, 24, 24008, NULL, NULL, 'own-team', NULL, 'In the pond, with Carmine at your side.'),
  -- The Loyal Three: Fezandipiti
  (24010, 24, 24009, 240004, 1, 'own-team', NULL, 'On the mountain above Fellhorn Gorge, with Carmine at your side'),
  -- Ogerpon: Kieran
  (24011, 24, 24001, 240005, 1, 'own-team', NULL, 'He wants to be Ogerpon''s partner himself'),
  -- Ogerpon: Ogerpon
  (24012, 24, 24003, 240005, 2, 'own-team', NULL, NULL),
  -- Ogerpon: Carmine
  (24013, 24, 24005, 240005, 3, 'own-team', NULL, 'At Loyalty Plaza, once it is all over. You can skip this battle.'),
  -- Bloodmoon Ursaluna: Perrin
  (24014, 24, 24012, 240007, 1, 'own-team', NULL, 'In Mossui Town, once your Kitakami Pokédex has 150 entries'),
  -- Bloodmoon Ursaluna: Bloodmoon Ursaluna
  (24015, 24, 24004, 240007, 2, 'own-team', NULL, 'Timeless Woods, on a foggy night'),
  -- Okidogi: Okidogi
  (24016, 24, 24010, 240008, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Munkidori: Munkidori
  (24017, 24, 24006, 240009, 1, 'own-team', NULL, 'At the pond. You can skip this battle.'),
  -- Fezandipiti: Fezandipiti
  (24018, 24, 24011, 240010, 1, 'own-team', NULL, 'On the east side of the mountain. You can skip this battle.');

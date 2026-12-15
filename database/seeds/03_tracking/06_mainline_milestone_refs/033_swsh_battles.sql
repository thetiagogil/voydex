-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Sword / Shield, Badge, Gym Leader, Champion Cup, Legendary Pokémon, and First partner Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and GamerGuides.
-- Scope: Pokémon Sword / Shield Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Sword / Shield Story battle, in Red / Blue's pattern. A Gym lists its
-- own battle and the battles on the way to it. Marnie's first battle, at the
-- Budew Drop Inn, is on the way to the Fire Badge (her team is level 24 to
-- 26). A battle that is a milestone names it, in the order it is fought
-- there. A battle fought on the way sits on its own step of the route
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
  -- Choose Starter: Hop
  (18001, 18, 18013, 180001, 1, 'own-team', NULL, 'In the yard, right after you pick.'),
  -- Route 2, on the way: Hop
  (18002, 18, 18013, NULL, NULL, 'own-team', NULL, 'Outside Professor Magnolia''s house.'),
  -- Motostoke, on the way: Hop
  (18003, 18, 18013, NULL, NULL, 'own-team', NULL, 'At the west exit, after the opening ceremony.'),
  -- Galar Mine, on the way: Bede
  (18004, 18, 18014, NULL, NULL, 'own-team', NULL, 'Inside the mine.'),
  -- Grass Badge: Milo
  (18005, 18, 18001, 180003, 1, 'own-team', NULL, NULL),
  -- Route 5, on the way: Hop
  (18006, 18, 18013, NULL, NULL, 'own-team', NULL, 'On the bridge.'),
  -- Water Badge: Nessa
  (18007, 18, 18002, 180004, 1, 'own-team', NULL, NULL),
  -- Galar Mine No. 2, on the way: Bede
  (18008, 18, 18014, NULL, NULL, 'own-team', NULL, 'Inside the mine.'),
  -- Motostoke, on the way: Marnie
  (18009, 18, 18015, NULL, NULL, 'own-team', NULL, 'At the Budew Drop Inn, before the Gym.'),
  -- Fire Badge: Kabu
  (18010, 18, 18003, 180005, 1, 'own-team', NULL, NULL),
  -- Stow-on-Side, on the way: Hop
  (18011, 18, 18013, NULL, NULL, 'own-team', NULL, 'At the stairs to the Stadium.'),
  -- Stow-on-Side, on the way: Hop
  (18012, 18, 18013, NULL, NULL, 'own-team', NULL, 'At the stairs to the Stadium.'),
  -- Fighting Badge: Bea
  (18013, 18, 18004, 183106, 1, 'own-team', NULL, NULL),
  -- Fighting Badge: Bede
  (18014, 18, 18014, 183106, 2, 'own-team', NULL, 'By the mural in town, right after the badge'),
  -- Ghost Badge: Allister
  (18015, 18, 18005, 183206, 1, 'own-team', NULL, NULL),
  -- Ghost Badge: Bede
  (18016, 18, 18014, 183206, 2, 'own-team', NULL, 'By the mural in town, right after the badge'),
  -- Fairy Badge: Opal
  (18017, 18, 18006, 180007, 1, 'own-team', NULL, NULL),
  -- Route 7, on the way: Hop
  (18018, 18, 18013, NULL, NULL, 'own-team', NULL, 'On the bridge.'),
  -- Route 7, on the way: Hop
  (18019, 18, 18013, NULL, NULL, 'own-team', NULL, 'On the bridge.'),
  -- Rock Badge: Gordie
  (18020, 18, 18007, 183108, 1, 'own-team', NULL, NULL),
  -- Ice Badge: Melony
  (18021, 18, 18008, 183208, 1, 'own-team', NULL, NULL),
  -- Circhester, on the way: Hop
  (18022, 18, 18013, NULL, NULL, 'own-team', NULL, 'In town, after the sixth badge.'),
  -- Route 9, on the way: Marnie
  (18023, 18, 18015, NULL, NULL, 'own-team', NULL, 'Outside Spikemuth''s shut gate.'),
  -- Dark Badge: Piers
  (18024, 18, 18009, 180009, 1, 'own-team', NULL, NULL),
  -- Dragon Badge: Raihan
  (18025, 18, 18010, 180010, 1, 'own-team', NULL, NULL),
  -- Champion Cup: Marnie
  (18026, 18, 18015, 180015, 1, 'own-team', NULL, 'Semifinal'),
  -- Champion Cup: Hop
  (18027, 18, 18013, 180015, 2, 'own-team', NULL, 'Semifinal'),
  -- Champion Cup: Oleana
  (18028, 18, 18021, 180015, 3, 'own-team', NULL, 'At the top of Rose Tower, between the semifinals and the finals'),
  -- Champion Cup: Bede
  (18029, 18, 18014, 180015, 4, 'own-team', NULL, 'Final. Bede walks in uninvited.'),
  -- Champion Cup: Nessa
  (18030, 18, 18002, 180015, 5, 'own-team', NULL, 'Final'),
  -- Champion Cup: Bea
  (18031, 18, 18004, 180015, 6, 'own-team', NULL, 'Final (Sword)'),
  -- Champion Cup: Allister
  (18032, 18, 18005, 180015, 7, 'own-team', NULL, 'Final (Shield)'),
  -- Champion Cup: Raihan
  (18033, 18, 18010, 180015, 8, 'own-team', NULL, 'Final'),
  -- Eternatus: Rose
  (18034, 18, 18016, 180011, 1, 'own-team', NULL, 'In the Energy Plant'),
  -- Eternatus: Eternatus
  (18035, 18, 18011, 180011, 2, 'own-team', NULL, 'On the tower''s roof. You catch it after the Eternamax battle.'),
  -- Champion Leon: Leon
  (18036, 18, 18012, 180012, 1, 'own-team', NULL, NULL),
  -- Post-Game Episode: Hop
  (18037, 18, 18013, 180014, 1, 'own-team', NULL, 'When you go back to the altar'),
  -- Post-Game Episode: Sordward
  (18038, 18, 18022, 180014, 2, 'own-team', NULL, 'At the altar (Sword)'),
  -- Post-Game Episode: Shielbert
  (18039, 18, 18023, 180014, 3, 'own-team', NULL, 'At the altar (Shield)'),
  -- Post-Game Episode: Bede
  (18040, 18, 18014, 180014, 4, 'own-team', NULL, 'Ballonlea Stadium'),
  -- Post-Game Episode: Sordward & Shielbert
  (18041, 18, 18024, 180014, 5, 'own-team', NULL, 'Hammerlocke Stadium, a Multi Battle with Hop at your side'),
  -- Post-Game Episode: Sordward
  (18042, 18, 18022, 180014, 6, 'own-team', NULL, 'Energy Plant (Sword)'),
  -- Post-Game Episode: Shielbert
  (18043, 18, 18023, 180014, 7, 'own-team', NULL, 'Energy Plant (Shield)'),
  -- Post-Game Episode: Zamazenta
  (18044, 18, 18017, 180014, 8, 'own-team', NULL, 'On the tower''s roof (Sword)'),
  -- Post-Game Episode: Zacian
  (18045, 18, 18018, 180014, 9, 'own-team', NULL, 'On the tower''s roof (Shield)'),
  -- Post-Game Episode: Zacian
  (18046, 18, 18019, 180014, 10, 'own-team', NULL, 'Back at the altar (Sword). You catch it.'),
  -- Post-Game Episode: Zamazenta
  (18047, 18, 18020, 180014, 11, 'own-team', NULL, 'Back at the altar (Shield). You catch it.'),
  -- Post-Game Episode: Hop
  (18048, 18, 18013, 180014, 12, 'own-team', NULL, 'At the altar, the last battle with Hop');

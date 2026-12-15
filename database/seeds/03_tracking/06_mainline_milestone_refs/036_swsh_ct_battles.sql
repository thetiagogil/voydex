-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia The Crown Tundra, Crown Tundra expedition, Calyrex, and Legendary clue pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and GamerGuides.
-- Scope: Pokémon Sword / Shield: The Crown Tundra Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Links the Crown Tundra's battle milestones to their opponents. Every
-- legendary Pokémon has its own milestone at its own place, and Regieleki or
-- Regidrago is on the choice between them. A battle that is a milestone names
-- it, in the order it is fought there. A battle fought on the way sits on its
-- own step of the route (13_mainline_roadmap_steps), right after the place it
-- is fought at, and leads to the next required milestone.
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
  -- Peony: Peony
  (20001, 20, 20001, 200002, 1, 'own-team', NULL, NULL),
  -- Freezington, on the way: Glastrier
  (20002, 20, 20003, NULL, NULL, 'own-team', NULL, 'When it comes for the Iceroot Carrot.'),
  -- Freezington, on the way: Spectrier
  (20003, 20, 20004, NULL, NULL, 'own-team', NULL, 'When it comes for the Shaderoot Carrot.'),
  -- Calyrex: Calyrex
  (20004, 20, 20002, 200004, 1, 'own-team', NULL, 'At the shrine, riding its steed. You catch it.'),
  -- Regirock: Regirock
  (20005, 20, 20006, 200011, 1, 'own-team', NULL, 'Let the first Pokémon in your party hold an Everstone to open the door'),
  -- Regice: Regice
  (20006, 20, 20007, 200012, 1, 'own-team', NULL, 'Walk with a living crystal of snow at the front of your party to open the door'),
  -- Registeel: Registeel
  (20007, 20, 20005, 200013, 1, 'own-team', NULL, 'Whistle at the door to open it'),
  -- Choose Regieleki or Regidrago: Regieleki
  (20008, 20, 20008, 200005, 1, 'own-team', NULL, 'The Electric pattern'),
  -- Choose Regieleki or Regidrago: Regidrago
  (20009, 20, 20009, 200005, 2, 'own-team', NULL, 'The Dragon pattern'),
  -- Roaming Galarian Articuno: Galarian Articuno
  (20010, 20, 20010, 200014, 1, 'own-team', NULL, 'Roams the Crown Tundra'),
  -- Roaming Galarian Zapdos: Galarian Zapdos
  (20011, 20, 20011, 200015, 1, 'own-team', NULL, 'Runs around the Wild Area'),
  -- Roaming Galarian Moltres: Galarian Moltres
  (20012, 20, 20012, 200016, 1, 'own-team', NULL, 'Flies around the Isle of Armor'),
  -- Cobalion: Cobalion
  (20013, 20, 20013, 200017, 1, 'own-team', NULL, 'On the big island in the Frigid Sea. You can skip this battle.'),
  -- Terrakion: Terrakion
  (20014, 20, 20014, 200018, 1, 'own-team', NULL, 'Deep in Lakeside Cave. You can skip this battle.'),
  -- Virizion: Virizion
  (20015, 20, 20015, 200019, 1, 'own-team', NULL, 'Between the Iron Ruins and the Old Cemetery. You can skip this battle.'),
  -- Keldeo: Keldeo
  (20016, 20, 20016, 200010, 1, 'own-team', NULL, 'You can skip this battle.');

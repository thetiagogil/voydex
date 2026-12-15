-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Scarlet / Violet, Gym Leader, Elite Four, Champion, Team Star, Titan Pokémon, The Way Home, and First partner Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii, Pokémon Database and data-mined game data.
-- Scope: Pokémon Scarlet / Violet Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Scarlet / Violet Story battle, in Red / Blue's pattern. The Pokémon
-- League holds its six battles in the order they are fought: the Elite Four,
-- Top Champion Geeta, then Nemona in Mesagoza. Nemona's battles at your
-- third, fifth and seventh Gym are on the Gyms the walkthrough's order puts
-- there. Director Clavell's battle comes right before Penny's, on the same
-- beat. A battle that is a milestone names it, in the order it is fought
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
  -- Choose Starter: Nemona
  (23001, 23, 23029, 230001, 1, 'own-team', NULL, 'On the beach behind her house'),
  -- Poco Path Lighthouse, on the way: Arven
  (23002, 23, 23027, NULL, NULL, 'own-team', NULL, 'He hands over the legendary Pokémon''s Poké Ball after this battle.'),
  -- South Province (Area One), on the way: Nemona
  (23003, 23, 23029, NULL, NULL, 'own-team', NULL, 'At Mesagoza''s south gate, to show you Terastallizing.'),
  -- Bug Badge: Katy
  (23004, 23, 23001, 230003, 1, 'own-team', NULL, NULL),
  -- Stony Cliff Titan: Stony Cliff Titan
  (23005, 23, 23022, 230024, 1, 'own-team', NULL, NULL),
  -- Grass Badge: Brassius
  (23006, 23, 23002, 230004, 1, 'own-team', NULL, NULL),
  -- Open Sky Titan: Open Sky Titan
  (23007, 23, 23023, 230025, 1, 'own-team', NULL, NULL),
  -- Dark Crew: Giacomo
  (23008, 23, 23015, 230017, 1, 'own-team', NULL, NULL),
  -- Electric Badge: Nemona
  (23009, 23, 23029, 230005, 1, 'own-team', NULL, 'Inside your third Gym, whichever it is, before the test'),
  -- Electric Badge: Iono
  (23010, 23, 23003, 230005, 2, 'own-team', NULL, NULL),
  -- Fire Crew: Mela
  (23011, 23, 23016, 230018, 1, 'own-team', NULL, NULL),
  -- Lurking Steel Titan: Lurking Steel Titan
  (23012, 23, 23024, 230026, 1, 'own-team', NULL, NULL),
  -- Water Badge: Kofu
  (23013, 23, 23004, 230006, 1, 'own-team', NULL, NULL),
  -- Poison Crew: Atticus
  (23014, 23, 23017, 230019, 1, 'own-team', NULL, NULL),
  -- Normal Badge: Larry
  (23015, 23, 23005, 230007, 1, 'own-team', NULL, NULL),
  -- Normal Badge: Nemona
  (23016, 23, 23029, 230007, 2, 'own-team', NULL, 'At your fifth Gym, whichever it is, after you beat its Leader'),
  -- Ghost Badge: Ryme
  (23017, 23, 23006, 230008, 1, 'own-team', NULL, NULL),
  -- Quaking Earth Titan: Quaking Earth Titan
  (23018, 23, 23025, 230027, 1, 'own-team', NULL, NULL),
  -- Chien-Pao: Chien-Pao
  (23019, 23, 23033, 230034, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Psychic Badge: Nemona
  (23020, 23, 23029, 230009, 1, 'own-team', NULL, 'At your seventh Gym, whichever it is'),
  -- Psychic Badge: Tulip
  (23021, 23, 23007, 230009, 2, 'own-team', NULL, NULL),
  -- Wo-Chien: Wo-Chien
  (23022, 23, 23032, 230033, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Ice Badge: Grusha
  (23023, 23, 23008, 230010, 1, 'own-team', NULL, NULL),
  -- Fairy Crew: Ortega
  (23024, 23, 23018, 230020, 1, 'own-team', NULL, NULL),
  -- False Dragon Titan: False Dragon Titan
  (23025, 23, 23026, 230028, 1, 'own-team', NULL, NULL),
  -- Ting-Lu: Ting-Lu
  (23026, 23, 23034, 230035, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Fighting Crew: Eri
  (23027, 23, 23019, 230021, 1, 'own-team', NULL, NULL),
  -- Chi-Yu: Chi-Yu
  (23028, 23, 23035, 230036, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Pokémon League: Rika
  (23029, 23, 23009, 230015, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Poppy
  (23030, 23, 23010, 230015, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Larry
  (23031, 23, 23011, 230015, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Hassel
  (23032, 23, 23012, 230015, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Geeta
  (23033, 23, 23013, 230015, 5, 'own-team', NULL, NULL),
  -- Pokémon League: Nemona
  (23034, 23, 23014, 230015, 6, 'own-team', NULL, 'In Mesagoza, right after you become a Champion'),
  -- Arven: Arven
  (23035, 23, 23027, 230029, 1, 'own-team', NULL, NULL),
  -- Penny: Clavell
  (23036, 23, 23020, 230023, 1, 'own-team', NULL, 'In Cassiopeia''s place, to test you'),
  -- Penny: Penny
  (23037, 23, 23021, 230023, 2, 'own-team', NULL, NULL),
  -- AI Professor: AI Professor
  (23038, 23, 23028, 230031, 1, 'own-team', NULL, NULL),
  -- AI Professor: Koraidon
  (23039, 23, 23030, 230031, 2, 'one-own-pokemon', NULL, 'The Paradise Protection Protocol, with only your own Koraidon (Scarlet)'),
  -- AI Professor: Miraidon
  (23040, 23, 23031, 230031, 3, 'one-own-pokemon', NULL, 'The Paradise Protection Protocol, with only your own Miraidon (Violet)'),
  -- Academy Ace Tournament: Arven
  (23041, 23, 23027, 230032, 1, 'own-team', NULL, 'First round of your first tournament. You can skip this battle.'),
  -- Koraidon or Miraidon: Koraidon
  (23042, 23, 23030, 230037, 1, 'own-team', NULL, '(Scarlet) You can skip this battle.'),
  -- Koraidon or Miraidon: Miraidon
  (23043, 23, 23031, 230037, 2, 'own-team', NULL, '(Violet) You can skip this battle.');

-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Let's Go, Pikachu! / Let's Go, Eevee!, Badge, Elite Four, and Gift Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and Pokémon Database.
-- Scope: Pokémon: Let's Go, Pikachu! / Let's Go, Eevee! Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Let's Go Story battle, in Red / Blue's pattern. The Pokémon League
-- holds its six battles in the order they are fought: Trace on Route 22, the
-- Elite Four, then Champion Trace. A Gym lists only its own battle and the
-- battles on the way to it. Moon and on Route 17. A battle that is a
-- milestone names it, in the order it is fought there. A battle fought on the
-- way sits on its own step of the route (13_mainline_roadmap_steps), right
-- after the place it is fought at, and leads to the next required milestone.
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
  -- Receive Pokédex: Trace
  (17001, 17, 17016, 170002, 1, 'own-team', NULL, 'Before you leave the lab.'),
  -- Route 22, on the way: Trace
  (17002, 17, 17016, NULL, NULL, 'own-team', NULL, 'A short way into the route. You can skip this battle.'),
  -- Boulder Badge: Brock
  (17003, 17, 17001, 170003, 1, 'own-team', NULL, NULL),
  -- Mt. Moon, on the way: Jessie & James
  (17004, 17, 17022, NULL, NULL, 'own-team', NULL, 'By the last ladder.'),
  -- Cerulean City, on the way: Trace
  (17005, 17, 17016, NULL, NULL, 'own-team', NULL, 'At the bridge to Route 24.'),
  -- Cascade Badge: Misty
  (17006, 17, 17002, 170004, 1, 'own-team', NULL, NULL),
  -- S.S. Anne: Trace
  (17007, 17, 17016, 170020, 1, 'own-team', NULL, 'On the ship, before the captain''s cabin'),
  -- Thunder Badge: Lt. Surge
  (17008, 17, 17003, 170005, 1, 'own-team', NULL, NULL),
  -- Pokémon Tower, on the way: Trace
  (17009, 17, 17016, NULL, NULL, 'own-team', NULL, 'On the second floor, following a Cubone.'),
  -- Rainbow Badge: Erika
  (17010, 17, 17004, 170006, 1, 'own-team', NULL, NULL),
  -- Rocket Hideout: Jessie & James
  (17011, 17, 17022, 170021, 1, 'own-team', NULL, 'On guard inside the hideout'),
  -- Rocket Hideout: Archer
  (17012, 17, 17023, 170021, 2, 'own-team', NULL, 'On the lowest floor, before Giovanni''s office'),
  -- Rocket Hideout: Giovanni
  (17013, 17, 17017, 170021, 3, 'own-team', NULL, 'In his office'),
  -- Pokémon Tower: Jessie & James
  (17014, 17, 17022, 170028, 1, 'own-team', NULL, 'At the top of the tower'),
  -- Silph Co.: Blue
  (17015, 17, 17014, 170022, 1, 'own-team', NULL, 'At the door, before you go in with Trace'),
  -- Silph Co.: Jessie & James
  (17016, 17, 17022, 170022, 2, 'own-team', NULL, 'On the way up'),
  -- Silph Co.: Archer
  (17017, 17, 17023, 170022, 3, 'own-team', NULL, 'Before the president''s office'),
  -- Silph Co.: Giovanni
  (17018, 17, 17017, 170022, 4, 'own-team', NULL, 'In the president''s office'),
  -- Marsh Badge: Sabrina
  (17019, 17, 17006, 170009, 1, 'own-team', NULL, NULL),
  -- Route 17, on the way: Jessie & James
  (17020, 17, 17022, NULL, NULL, 'own-team', NULL, 'On Pokémon Road.'),
  -- Soul Badge: Koga
  (17021, 17, 17005, 170008, 1, 'own-team', NULL, NULL),
  -- Zapdos: Zapdos
  (17022, 17, 17018, 170023, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Articuno: Articuno
  (17023, 17, 17019, 170024, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Volcano Badge: Blaine
  (17024, 17, 17007, 170010, 1, 'own-team', NULL, NULL),
  -- Earth Badge: Giovanni
  (17025, 17, 17008, 170011, 1, 'own-team', NULL, NULL),
  -- Route 22, on the way: Trace
  (17026, 17, 17016, NULL, NULL, 'own-team', NULL, 'On your way to the League gate.'),
  -- Moltres: Moltres
  (17027, 17, 17020, 170025, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Pokémon League: Lorelei
  (17028, 17, 17009, 170016, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Bruno
  (17029, 17, 17010, 170016, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Agatha
  (17030, 17, 17011, 170016, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Lance
  (17031, 17, 17012, 170016, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Trace
  (17032, 17, 17013, 170016, 5, 'own-team', NULL, NULL),
  -- Blue: Blue
  (17033, 17, 17014, 170018, 1, 'own-team', NULL, NULL),
  -- Mewtwo: Mewtwo
  (17034, 17, 17021, 170026, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Green: Green
  (17035, 17, 17015, 170019, 1, 'own-team', NULL, NULL),
  -- Red: Red
  (17036, 17, 17024, 170027, 1, 'own-team', NULL, 'With six Pokémon and no Bag items. You can skip this battle.');

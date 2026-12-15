-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, X / Y, Gift Pokémon, Fossil, and First partner Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and Pokémon Database.
-- Lysandre's two Team Flare Secret HQ battles: Bulbapedia, cross-checked with Serebii.
-- Team Flare scientists (Aliana, Celosia, Bryony, Mable, Xerosic) and Serena / Calem's
-- partner team: Bulbapedia's trainer pages, cross-checked with Serebii's Pokéarth.
-- Scope: Pokémon X / Y Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every X / Y Story battle, in Red / Blue's pattern. The Pokémon League holds
-- its seven battles in the order they are fought: Serena or Calem in Victory
-- Road, the Elite Four, Champion Diantha, then AZ at the parade. A Gym lists
-- only its own battle and the battles on the way to it, so each Team Flare
-- scientist is on the beat where she is fought. A battle that is a milestone
-- names it, in the order it is fought there. A battle fought on the way sits
-- on its own step of the route (13_mainline_roadmap_steps), right after the
-- place it is fought at, and leads to the next required milestone.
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
  -- Choose Kalos Starter: Shauna
  (13001, 13, 13015, 130001, 1, 'own-team', NULL, 'At the café table, right after you pick.'),
  -- Bug Badge: Viola
  (13002, 13, 13001, 130003, 1, 'own-team', NULL, NULL),
  -- Route 5, on the way: Tierno
  (13003, 13, 13016, NULL, NULL, 'own-team', NULL, 'By the skate park.'),
  -- Route 7, on the way: Tierno & Trevor
  (13004, 13, 13017, NULL, NULL, 'own-team', NULL, 'A Multi Battle with Serena or Calem at your side.'),
  -- Cliff Badge: Grant
  (13005, 13, 13002, 130006, 1, 'own-team', NULL, NULL),
  -- Geosenge Town, on the way: Korrina
  (13006, 13, 13003, NULL, NULL, 'own-team', NULL, 'On your way out to Route 11. She uses her two Lucario.'),
  -- Tower of Mastery, on the way: Serena / Calem
  (13007, 13, 13018, NULL, NULL, 'own-team', NULL, 'A battle for the Mega Ring.'),
  -- Rumble Badge: Korrina
  (13008, 13, 13003, 130007, 1, 'own-team', NULL, NULL),
  -- Coumarine City, on the way: Serena / Calem
  (13009, 13, 13018, NULL, NULL, 'own-team', NULL, 'In front of the Gym.'),
  -- Plant Badge: Ramos
  (13010, 13, 13004, 130008, 1, 'own-team', NULL, NULL),
  -- Kalos Power Plant: Aliana
  (13011, 13, 13030, 130027, 1, 'own-team', NULL, 'In the generator room, after the Admin'),
  -- Voltage Badge: Clemont
  (13012, 13, 13005, 130009, 1, 'own-team', NULL, NULL),
  -- Route 14, on the way: Serena / Calem
  (13013, 13, 13018, NULL, NULL, 'own-team', NULL, 'On the way to Laverre City.'),
  -- Fairy Badge: Valerie
  (13014, 13, 13006, 130010, 1, 'own-team', NULL, NULL),
  -- Poké Ball Factory: Celosia & Bryony
  (13015, 13, 13031, 130028, 1, 'own-team', NULL, 'In the president''s office. A Multi Battle with Serena or Calem at your side.'),
  -- Frost Cavern: Mable
  (13016, 13, 13034, 130029, 1, 'own-team', NULL, 'At the back of the cave, after the Grunts'),
  -- Anistar City, on the way: Serena / Calem
  (13017, 13, 13018, NULL, NULL, 'own-team', NULL, 'In front of the Gym.'),
  -- Psychic Badge: Olympia
  (13018, 13, 13007, 130011, 1, 'own-team', NULL, NULL),
  -- Lysandre Labs: Lysandre
  (13019, 13, 13019, 130021, 1, 'own-team', NULL, 'In the first room'),
  -- Lysandre Labs: Aliana
  (13020, 13, 13030, 130021, 2, 'own-team', NULL, 'The first of the four scientists'),
  -- Lysandre Labs: Celosia
  (13021, 13, 13032, 130021, 3, 'own-team', NULL, 'In the northeast room'),
  -- Lysandre Labs: Bryony
  (13022, 13, 13033, 130021, 4, 'own-team', NULL, 'Right after Celosia'),
  -- Lysandre Labs: Mable
  (13023, 13, 13034, 130021, 5, 'own-team', NULL, 'The last of the four scientists'),
  -- Lysandre Labs: Xerosic
  (13024, 13, 13035, 130021, 6, 'own-team', NULL, 'Before the two buttons'),
  -- Team Flare Secret HQ: Lysandre
  (13025, 13, 13019, 130022, 1, 'own-team', NULL, 'By the ultimate weapon'),
  -- Team Flare Secret HQ: Xerneas
  (13026, 13, 13021, 130022, 2, 'own-team', NULL, 'In the deepest room (X). You have to catch it.'),
  -- Team Flare Secret HQ: Yveltal
  (13027, 13, 13022, 130022, 3, 'own-team', NULL, 'In the deepest room (Y). You have to catch it.'),
  -- Team Flare Secret HQ: Lysandre
  (13028, 13, 13019, 130022, 4, 'own-team', NULL, 'Right after, with his Mega Gyarados'),
  -- Route 19, on the way: Shauna
  (13029, 13, 13015, NULL, NULL, 'own-team', NULL, 'On the long bridge.'),
  -- Route 19, on the way: Tierno
  (13030, 13, 13016, NULL, NULL, 'own-team', NULL, 'Right after Shauna.'),
  -- Route 19, on the way: Trevor
  (13031, 13, 13020, NULL, NULL, 'own-team', NULL, 'Right after Tierno. Shauna then gives you HM05 Waterfall.'),
  -- Iceberg Badge: Wulfric
  (13032, 13, 13008, 130012, 1, 'own-team', NULL, NULL),
  -- Victory Road, on the way: Serena / Calem
  (13033, 13, 13018, NULL, NULL, 'own-team', NULL, NULL),
  -- Pokémon League: Malva
  (13034, 13, 13009, 130017, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Siebold
  (13035, 13, 13010, 130017, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Wikstrom
  (13036, 13, 13011, 130017, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Drasna
  (13037, 13, 13012, 130017, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Diantha
  (13038, 13, 13013, 130017, 5, 'own-team', NULL, NULL),
  -- Pokémon League: AZ
  (13039, 13, 13014, 130017, 6, 'own-team', NULL, 'At the parade in Lumiose City, after the Hall of Fame'),
  -- Kiloude City: Serena / Calem
  (13040, 13, 13018, 130026, 1, 'own-team', NULL, NULL),
  -- Zygarde: Zygarde
  (13041, 13, 13023, 130023, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Mewtwo: Mewtwo
  (13042, 13, 13024, 130024, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Roaming Legendary Bird: Articuno
  (13043, 13, 13025, 130025, 1, 'own-team', NULL, 'In the Sea Spirit''s Den, after the chase. You can skip this battle.'),
  -- Roaming Legendary Bird: Zapdos
  (13044, 13, 13026, 130025, 2, 'own-team', NULL, 'In the Sea Spirit''s Den, after the chase. You can skip this battle.'),
  -- Roaming Legendary Bird: Moltres
  (13045, 13, 13027, 130025, 3, 'own-team', NULL, 'In the Sea Spirit''s Den, after the chase. You can skip this battle.');

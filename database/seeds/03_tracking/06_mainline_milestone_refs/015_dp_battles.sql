-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, and Diamond / Pearl pages.
-- Cross-check: Pokémon Diamond / Pearl source page.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii, Pokémon Database and data-mined game data.
-- Galactic Commanders (Mars, Jupiter, Saturn): the pret pokediamond trainer data
-- (parties, set moves, held items), cross-checked with Bulbapedia's trainer pages.
-- Scope: Pokémon Diamond / Pearl Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Diamond / Pearl Story battle, in Red / Blue's pattern. The Pokémon
-- League holds its six battles in the order they are fought: Barry in the
-- lobby, the Elite Four, then Champion Cynthia. A Gym lists only its own
-- battle, so each Commander is on the beat where she or he is fought. A
-- battle that is a milestone names it, in the order it is fought there. A
-- battle fought on the way sits on its own step of the route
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
  -- Route 203, on the way: Barry
  (8001, 8, 8014, NULL, NULL, 'own-team', NULL, 'Just outside Jubilife City, on your way to Oreburgh Gate.'),
  -- Coal Badge: Roark
  (8002, 8, 8001, 80003, 1, 'own-team', NULL, NULL),
  -- Valley Windworks: Mars
  (8003, 8, 8025, 80025, 1, 'own-team', NULL, 'Valley Windworks, the back room'),
  -- Forest Badge: Gardenia
  (8004, 8, 8002, 80004, 1, 'own-team', NULL, NULL),
  -- Team Galactic Eterna Building: Jupiter
  (8005, 8, 8026, 80027, 1, 'own-team', NULL, 'Team Galactic Eterna Building, top floor'),
  -- Hearthome City, on the way: Barry
  (8006, 8, 8014, NULL, NULL, 'own-team', NULL, 'By the south gate, on your way out to Route 209.'),
  -- Cobble Badge: Maylene
  (8007, 8, 8003, 80005, 1, 'own-team', NULL, NULL),
  -- Fen Badge: Crasher Wake
  (8008, 8, 8004, 80006, 1, 'own-team', NULL, NULL),
  -- Pastoria City, on the way: Barry
  (8009, 8, 8014, NULL, NULL, 'own-team', NULL, 'At the east gate after the Fen Badge, as you chase the Grunt.'),
  -- Relic Badge: Fantina
  (8010, 8, 8005, 80007, 1, 'own-team', NULL, NULL),
  -- Canalave City, on the way: Barry
  (8011, 8, 8014, NULL, NULL, 'own-team', NULL, 'On the drawbridge.'),
  -- Mine Badge: Byron
  (8012, 8, 8006, 80008, 1, 'own-team', NULL, NULL),
  -- Lake Valor: Saturn
  (8013, 8, 8027, 80029, 1, 'own-team', NULL, 'Valor Cavern'),
  -- Lake Verity: Mars
  (8014, 8, 8025, 80030, 1, 'own-team', NULL, 'By the water, where she has cornered the professor''s assistant'),
  -- Icicle Badge: Candice
  (8015, 8, 8007, 80009, 1, 'own-team', NULL, NULL),
  -- Team Galactic HQ: Cyrus
  (8016, 8, 8015, 80017, 1, 'own-team', NULL, 'Team Galactic HQ, Cyrus''s office'),
  -- Team Galactic HQ: Saturn
  (8017, 8, 8027, 80017, 2, 'own-team', NULL, 'Team Galactic HQ, the laboratory'),
  -- Spear Pillar: Mars & Jupiter
  (8018, 8, 8028, 80018, 1, 'own-team', NULL, 'A Multi Battle with Barry at your side'),
  -- Spear Pillar: Cyrus
  (8019, 8, 8015, 80018, 2, 'own-team', NULL, 'After Mars and Jupiter. Barry heals your team first.'),
  -- Spear Pillar: Dialga
  (8020, 8, 8016, 80018, 3, 'own-team', NULL, 'After Cyrus (Diamond)'),
  -- Spear Pillar: Palkia
  (8021, 8, 8017, 80018, 4, 'own-team', NULL, 'After Cyrus (Pearl)'),
  -- Beacon Badge: Volkner
  (8022, 8, 8008, 80010, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Barry
  (8023, 8, 8014, 80015, 1, 'own-team', NULL, 'In the lobby, before the Elite Four''s door'),
  -- Pokémon League: Aaron
  (8024, 8, 8009, 80015, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Bertha
  (8025, 8, 8010, 80015, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Flint
  (8026, 8, 8011, 80015, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Lucian
  (8027, 8, 8012, 80015, 5, 'own-team', NULL, NULL),
  -- Pokémon League: Cynthia
  (8028, 8, 8013, 80015, 6, 'own-team', NULL, NULL),
  -- Fight Area: Barry
  (8029, 8, 8014, 80019, 1, 'own-team', NULL, 'At the Battle Park gate on Saturdays and Sundays, once the Magma Stone is back. You can skip this battle.'),
  -- Heatran: Heatran
  (8030, 8, 8024, 80024, 1, 'own-team', NULL, 'Stark Mountain, deepest room. You can skip this battle.'),
  -- Uxie: Uxie
  (8031, 8, 8018, 80032, 1, 'own-team', NULL, 'Acuity Cavern, Lake Acuity. You can skip this battle.'),
  -- Azelf: Azelf
  (8032, 8, 8019, 80033, 1, 'own-team', NULL, 'Valor Cavern, Lake Valor. You can skip this battle.'),
  -- Roaming Mesprit: Mesprit
  (8033, 8, 8020, 80031, 1, 'own-team', NULL, 'Roams Sinnoh after you meet it in Verity Cavern. You can skip this battle.'),
  -- Giratina: Giratina
  (8034, 8, 8021, 80021, 1, 'own-team', NULL, 'Altered Forme. You can skip this battle.'),
  -- Roaming Cresselia: Cresselia
  (8035, 8, 8022, 80022, 1, 'own-team', NULL, 'Roams Sinnoh after you meet it on Fullmoon Island. You can skip this battle.'),
  -- Regigigas: Regigigas
  (8036, 8, 8023, 80023, 1, 'own-team', NULL, 'Snowpoint Temple B5F. You can skip this battle.');

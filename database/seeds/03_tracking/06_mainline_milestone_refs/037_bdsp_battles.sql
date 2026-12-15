-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Brilliant Diamond / Shining Pearl, Badge, Elite Four, Champion, and First partner Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and data-mined game data.
-- Scope: Pokémon Brilliant Diamond / Shining Pearl Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Brilliant Diamond / Shining Pearl Story battle, as in Diamond /
-- Pearl: the Pokémon League holds Barry, the Elite Four and Champion Cynthia,
-- and each Commander is on the beat where she or he is fought. Ramanas Park
-- lists its legendary Pokémon by room. A battle that is a milestone names it,
-- in the order it is fought there. A battle fought on the way sits on its own
-- step of the route (13_mainline_roadmap_steps), right after the place it is
-- fought at, and leads to the next required milestone.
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
  (21001, 21, 21014, NULL, NULL, 'own-team', NULL, 'Just outside Jubilife City, on your way to Oreburgh Gate.'),
  -- Coal Badge: Roark
  (21002, 21, 21001, 210003, 1, 'own-team', NULL, NULL),
  -- Valley Windworks: Mars
  (21003, 21, 21042, 210026, 1, 'own-team', NULL, 'Valley Windworks, the back room'),
  -- Forest Badge: Gardenia
  (21004, 21, 21002, 210004, 1, 'own-team', NULL, NULL),
  -- Team Galactic Eterna Building: Jupiter
  (21005, 21, 21043, 210027, 1, 'own-team', NULL, 'Team Galactic Eterna Building, top floor'),
  -- Hearthome City, on the way: Barry
  (21006, 21, 21014, NULL, NULL, 'own-team', NULL, 'By the south gate, on your way out to Route 209.'),
  -- Cobble Badge: Maylene
  (21007, 21, 21003, 210005, 1, 'own-team', NULL, NULL),
  -- Fen Badge: Crasher Wake
  (21008, 21, 21004, 210006, 1, 'own-team', NULL, NULL),
  -- Pastoria City, on the way: Barry
  (21009, 21, 21014, NULL, NULL, 'own-team', NULL, 'At the east gate after the Fen Badge, as you chase the Grunt.'),
  -- Relic Badge: Fantina
  (21010, 21, 21005, 210007, 1, 'own-team', NULL, NULL),
  -- Canalave City, on the way: Barry
  (21011, 21, 21014, NULL, NULL, 'own-team', NULL, 'On the drawbridge.'),
  -- Mine Badge: Byron
  (21012, 21, 21006, 210008, 1, 'own-team', NULL, NULL),
  -- Lake Valor: Saturn
  (21013, 21, 21044, 210029, 1, 'own-team', NULL, 'Valor Cavern'),
  -- Lake Verity: Mars
  (21014, 21, 21042, 210030, 1, 'own-team', NULL, 'By the water, where she has cornered the professor''s assistant'),
  -- Icicle Badge: Candice
  (21015, 21, 21007, 210009, 1, 'own-team', NULL, NULL),
  -- Team Galactic HQ: Cyrus
  (21016, 21, 21015, 210018, 1, 'own-team', NULL, 'Team Galactic HQ, Cyrus''s office'),
  -- Team Galactic HQ: Saturn
  (21017, 21, 21044, 210018, 2, 'own-team', NULL, 'Team Galactic HQ, the laboratory'),
  -- Spear Pillar: Mars & Jupiter
  (21018, 21, 21045, 210019, 1, 'own-team', NULL, 'A Multi Battle with Barry at your side'),
  -- Spear Pillar: Cyrus
  (21019, 21, 21015, 210019, 2, 'own-team', NULL, 'After Mars and Jupiter. Barry heals your team first.'),
  -- Spear Pillar: Dialga
  (21020, 21, 21016, 210019, 3, 'own-team', NULL, 'After Cyrus (Brilliant Diamond)'),
  -- Spear Pillar: Palkia
  (21021, 21, 21017, 210019, 4, 'own-team', NULL, 'After Cyrus (Shining Pearl)'),
  -- Beacon Badge: Volkner
  (21022, 21, 21008, 210010, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Barry
  (21023, 21, 21014, 210015, 1, 'own-team', NULL, 'In the lobby, before the Elite Four''s door'),
  -- Pokémon League: Aaron
  (21024, 21, 21009, 210015, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Bertha
  (21025, 21, 21010, 210015, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Flint
  (21026, 21, 21011, 210015, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Lucian
  (21027, 21, 21012, 210015, 5, 'own-team', NULL, NULL),
  -- Pokémon League: Cynthia
  (21028, 21, 21013, 210015, 6, 'own-team', NULL, NULL),
  -- Fight Area: Barry
  (21029, 21, 21014, 210020, 1, 'own-team', NULL, 'At the Fight Area. You can skip this battle.'),
  -- Heatran: Heatran
  (21030, 21, 21023, 210024, 1, 'own-team', NULL, 'Stark Mountain, deepest room. You can skip this battle.'),
  -- Ramanas Park: Regirock
  (21031, 21, 21025, 210017, 1, 'own-team', NULL, 'Discovery Room. You can skip this battle.'),
  -- Ramanas Park: Regice
  (21032, 21, 21026, 210017, 2, 'own-team', NULL, 'Discovery Room. You can skip this battle.'),
  -- Ramanas Park: Registeel
  (21033, 21, 21027, 210017, 3, 'own-team', NULL, 'Discovery Room. You can skip this battle.'),
  -- Ramanas Park: Raikou
  (21034, 21, 21028, 210017, 4, 'own-team', NULL, 'Johto Room (Brilliant Diamond). You can skip this battle.'),
  -- Ramanas Park: Entei
  (21035, 21, 21029, 210017, 5, 'own-team', NULL, 'Johto Room (Brilliant Diamond). You can skip this battle.'),
  -- Ramanas Park: Suicune
  (21036, 21, 21030, 210017, 6, 'own-team', NULL, 'Johto Room (Brilliant Diamond). You can skip this battle.'),
  -- Ramanas Park: Articuno
  (21037, 21, 21031, 210017, 7, 'own-team', NULL, 'Kanto Room (Shining Pearl). You can skip this battle.'),
  -- Ramanas Park: Zapdos
  (21038, 21, 21032, 210017, 8, 'own-team', NULL, 'Kanto Room (Shining Pearl). You can skip this battle.'),
  -- Ramanas Park: Moltres
  (21039, 21, 21033, 210017, 9, 'own-team', NULL, 'Kanto Room (Shining Pearl). You can skip this battle.'),
  -- Ramanas Park: Latias
  (21040, 21, 21034, 210017, 10, 'own-team', NULL, 'Soul Room. You can skip this battle.'),
  -- Ramanas Park: Latios
  (21041, 21, 21035, 210017, 11, 'own-team', NULL, 'Soul Room. You can skip this battle.'),
  -- Ramanas Park: Ho-Oh
  (21042, 21, 21036, 210017, 12, 'own-team', NULL, 'Rainbow Room (Brilliant Diamond). You can skip this battle.'),
  -- Ramanas Park: Lugia
  (21043, 21, 21037, 210017, 13, 'own-team', NULL, 'Squall Room (Shining Pearl). You can skip this battle.'),
  -- Ramanas Park: Kyogre
  (21044, 21, 21038, 210017, 14, 'own-team', NULL, 'Oceanic Room. You can skip this battle.'),
  -- Ramanas Park: Groudon
  (21045, 21, 21039, 210017, 15, 'own-team', NULL, 'Tectonic Room. You can skip this battle.'),
  -- Ramanas Park: Rayquaza
  (21046, 21, 21040, 210017, 16, 'own-team', NULL, 'Stratospheric Room. You can skip this battle.'),
  -- Ramanas Park: Mewtwo
  (21047, 21, 21041, 210017, 17, 'own-team', NULL, 'Genome Room. You can skip this battle.'),
  -- Ramanas Park: Giratina
  (21048, 21, 21021, 210017, 18, 'own-team', NULL, 'Distortion Room. You can skip this battle.'),
  -- Uxie: Uxie
  (21049, 21, 21018, 210033, 1, 'own-team', NULL, 'Acuity Cavern, Lake Acuity. You can skip this battle.'),
  -- Azelf: Azelf
  (21050, 21, 21019, 210034, 1, 'own-team', NULL, 'Valor Cavern, Lake Valor. You can skip this battle.'),
  -- Roaming Mesprit: Mesprit
  (21051, 21, 21020, 210031, 1, 'own-team', NULL, 'Roams Sinnoh after you meet it in Verity Cavern. You can skip this battle.'),
  -- Giratina: Giratina
  (21052, 21, 21021, 210022, 1, 'own-team', NULL, 'Altered Forme. You can skip this battle.'),
  -- Roaming Cresselia: Cresselia
  (21053, 21, 21022, 210023, 1, 'own-team', NULL, 'Roams Sinnoh after you meet it on Fullmoon Island. You can skip this battle.'),
  -- Regigigas: Regigigas
  (21054, 21, 21024, 210025, 1, 'own-team', NULL, 'Snowpoint Temple B5F. You can skip this battle.');

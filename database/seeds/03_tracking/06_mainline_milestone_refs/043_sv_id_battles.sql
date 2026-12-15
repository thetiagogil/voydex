-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia The Indigo Disk, Blueberry League, Kieran, Terapagos, and Mochi Mayhem pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and data-mined game data.
-- Scope: Pokémon The Indigo Disk Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Links The Indigo Disk's battle milestones to their opponents, in the order
-- they are fought. Every battle is at its milestone's place. A battle that is
-- a milestone names it, in the order it is fought there. A battle fought on
-- the way sits on its own step of the route (13_mainline_roadmap_steps),
-- right after the place it is fought at, and leads to the next required
-- milestone.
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
  -- Arrive at Blueberry Academy: Lacey
  (25001, 25, 25003, 250001, 1, 'own-team', NULL, 'At the academy''s entrance. The story goes on even if you lose'),
  -- Arrive at Blueberry Academy: Carmine
  (25002, 25, 25008, 250001, 2, 'own-team', NULL, 'In the Terarium''s Central Plaza'),
  -- BB Elite Four Crispin: Crispin
  (25003, 25, 25001, 250002, 1, 'own-team', NULL, NULL),
  -- BB Elite Four Amarys: Amarys
  (25004, 25, 25002, 250003, 1, 'own-team', NULL, NULL),
  -- BB Elite Four Lacey: Lacey
  (25005, 25, 25003, 250004, 1, 'own-team', NULL, NULL),
  -- BB Elite Four Drayton: Drayton
  (25006, 25, 25004, 250005, 1, 'own-team', NULL, NULL),
  -- BB Champion Kieran: Kieran
  (25007, 25, 25005, 250006, 1, 'own-team', NULL, NULL),
  -- Terapagos: Kieran
  (25008, 25, 25009, 250008, 1, 'own-team', NULL, 'He battles you with the Terapagos he has just caught'),
  -- Terapagos: Terapagos
  (25009, 25, 25006, 250008, 2, 'own-team', NULL, NULL),
  -- Mochi Mayhem: Arven & Penny
  (25010, 25, 25010, 250009, 1, 'own-team', NULL, 'At Peachy''s. You can skip this battle.'),
  -- Mochi Mayhem: Nemona
  (25011, 25, 25011, 250009, 2, 'own-team', NULL, 'At Loyalty Plaza. You can skip this battle.'),
  -- Mochi Mayhem: Pecharunt
  (25012, 25, 25007, 250009, 3, 'own-team', NULL, NULL),
  -- Meloetta: Meloetta
  (25013, 25, 25012, 250010, 1, 'own-team', NULL, 'Coastal Biome, Terarium (leaf cyclone east of the Coastal Outdoor Classroom). You can skip this battle.'),
  -- Perrin's Paradox Photos: Gouging Fire
  (25014, 25, 25013, 250011, 1, 'own-team', NULL, 'Area Zero, the highest areas near a communication satellite. You can skip this battle.'),
  -- Perrin's Paradox Photos: Raging Bolt
  (25015, 25, 25014, 250011, 2, 'own-team', NULL, 'Area Zero, shallow water by a waterfall at the very bottom. You can skip this battle.'),
  -- Perrin's Paradox Photos: Iron Crown
  (25016, 25, 25015, 250011, 3, 'own-team', NULL, 'Area Zero, a cliff edge near the top overlooking Research Station No. 1. You can skip this battle.'),
  -- Perrin's Paradox Photos: Iron Boulder
  (25017, 25, 25016, 250011, 4, 'own-team', NULL, 'Area Zero, under a large rock where a platform fell, near the bottom. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Articuno
  (25018, 25, 25017, 250012, 1, 'own-team', NULL, 'Glaseado Mountain, by the lake west of Montenevera. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Zapdos
  (25019, 25, 25018, 250012, 2, 'own-team', NULL, 'Poco Path lighthouse top, South Province (Area One). You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Moltres
  (25020, 25, 25019, 250012, 3, 'own-team', NULL, 'Asado Desert, high on the canyon edge to the north. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Raikou
  (25021, 25, 25020, 250012, 4, 'own-team', NULL, 'West Province (Area One), lake on a mountain top. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Entei
  (25022, 25, 25021, 250012, 5, 'own-team', NULL, 'East Province (Area Three), cliffside next to a fence. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Suicune
  (25023, 25, 25022, 250012, 6, 'own-team', NULL, 'Casseroya Lake, the western island. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Ho-Oh
  (25024, 25, 25023, 250012, 7, 'own-team', NULL, 'South Province (Area Four), raised hill by the waterfalls. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Latios
  (25025, 25, 25024, 250012, 8, 'own-team', NULL, 'North Province (Area Two), small lake south-west of the Firescourge Shrine. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Groudon
  (25026, 25, 25025, 250012, 9, 'own-team', NULL, 'Alfornada Cavern, south-east corner. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Reshiram
  (25027, 25, 25026, 250012, 10, 'own-team', NULL, 'East Province (Area One), cliff by the waterfall on the crater edge. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Solgaleo
  (25028, 25, 25027, 250012, 11, 'own-team', NULL, 'Pokémon League, on the roof. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Glastrier
  (25029, 25, 25028, 250012, 12, 'own-team', NULL, 'Glaseado Mountain, south part, north-west of some ruins. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Lugia
  (25030, 25, 25029, 250012, 13, 'own-team', NULL, 'North Paldean Sea, by a small island off North Province (Area One). You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Latias
  (25031, 25, 25030, 250012, 14, 'own-team', NULL, 'South Province (Area Four), small beach in the south. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Kyogre
  (25032, 25, 25031, 250012, 15, 'own-team', NULL, 'Off the coast west of the Groundblight Shrine (recorded met location: Casseroya Lake). You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Cobalion
  (25033, 25, 25032, 250012, 16, 'own-team', NULL, 'North Province (Area Two), cliffside to the south-west. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Terrakion
  (25034, 25, 25033, 250012, 17, 'own-team', NULL, 'West Province (Area One), cliff against the crater wall. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Virizion
  (25035, 25, 25034, 250012, 18, 'own-team', NULL, 'Tagtree Thicket, north-east across the river. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Zekrom
  (25036, 25, 25035, 250012, 19, 'own-team', NULL, 'South Province (Area Five), on the giant rock east of the ruins. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Lunala
  (25037, 25, 25036, 250012, 20, 'own-team', NULL, 'Casseroya Lake, cliff edge in the far west. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Spectrier
  (25038, 25, 25037, 250012, 21, 'own-team', NULL, 'Ruins on the crater edge south-west of the Dalizapa Passage Pokémon Center (recorded met location: Glaseado Mountain). You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Rayquaza
  (25039, 25, 25038, 250012, 22, 'own-team', NULL, 'Great Crater of Paldea rim, south-east near South Province (Area Three). You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Kyurem
  (25040, 25, 25039, 250012, 23, 'own-team', NULL, 'Dalizapa Passage, western cave north-west of the Pokémon Center. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Necrozma
  (25041, 25, 25040, 250012, 24, 'own-team', NULL, 'Socarrat Trail, on the rocks in the middle. You can skip this battle.'),
  -- Snacksworth's Legendary Treats: Kubfu
  (25042, 25, 25041, 250012, 25, 'own-team', NULL, 'North Province (Area Two), by the sign at the bamboo-forest waterfall. You can skip this battle.');

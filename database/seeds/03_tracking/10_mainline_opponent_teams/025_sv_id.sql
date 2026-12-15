-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Serebii The Indigo Disk Gym, Elite Four, League and story battle pages.
-- Cross-check: Serebii trainer pages per battle.
-- Carmine's lead pair: the game's trainer data, matching Serebii.
-- Carmine, Kieran, Nemona and Arven & Penny battles: Bulbapedia, cross-checked with Serebii.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and data-mined game data.
-- Blueberry League and Pecharunt: cross-checked with Bulbapedia; Kieran's slot order is Bulbapedia's.
-- Terapagos: cross-checked with Prima Games.
-- Battle forms: Tera Shift puts Terapagos in its Terastal Form in every battle; the
-- final battle is against its Stellar Form.
-- Held items: PokéWiki trainer team tables, matched by Pokémon and level (moves break ties), cross-checked with Bulbapedia; Bulbapedia wins where they differ.
-- Nemona's and Arven & Penny's Mochi Mayhem teams: Bulbapedia's Mochi Mayhem page; they hold nothing.
-- Wild Pokémon, Titans and other one-off battles: Bulbapedia names no held item for them, so they hold nothing.
-- Lacey's battle on arrival (#115 audit): Bulbapedia, cross-checked with Serebii.
-- Scope: Pokémon The Indigo Disk Story battle opponent teams.
-- ============================================================================
-- File Scope
-- ============================================================================
-- The Pokémon each The Indigo Disk opponent uses in each Story battle, by
-- slot. A team that depends on your starter is given once per starter.
-- ============================================================================

INSERT INTO tracking.mainline_opponent_team_members (
  battle_id,
  version_group_id,
  game_id,
  decision_milestone_id,
  decision_option_slug,
  variant_slug,
  variant_label,
  slot,
  species_id,
  form_id,
  level,
  held_item_id,
  tera_type_id,
  dynamaxes
) VALUES
  -- Crispin 1: Rotom (Heat) Lv. 77, holds Rocky Helmet
  (25003, 25, NULL, NULL, NULL, NULL, NULL, 1, 479, 47901, 77, 420, NULL, FALSE),
  -- Crispin 2: Talonflame Lv. 77, holds Focus Sash
  (25003, 25, NULL, NULL, NULL, NULL, NULL, 2, 663, 66300, 77, 395, NULL, FALSE),
  -- Crispin 3: Exeggutor Lv. 78, holds Sitrus Berry
  (25003, 25, NULL, NULL, NULL, NULL, NULL, 3, 103, 10300, 78, 187, NULL, FALSE),
  -- Crispin 4: Camerupt Lv. 78, holds Expert Belt
  (25003, 25, NULL, NULL, NULL, NULL, NULL, 4, 323, 32300, 78, 391, NULL, FALSE),
  -- Crispin 5: Magmortar Lv. 78, holds Passho Berry
  (25003, 25, NULL, NULL, NULL, NULL, NULL, 5, 467, 46700, 78, 214, NULL, FALSE),
  -- Crispin 6: Blaziken Lv. 79, Tera Fire, holds Assault Vest
  (25003, 25, NULL, NULL, NULL, NULL, NULL, 6, 257, 25700, 79, 373, 2, FALSE),
  -- Amarys 1: Skarmory Lv. 78, holds Rocky Helmet
  (25004, 25, NULL, NULL, NULL, NULL, NULL, 1, 227, 22700, 78, 420, NULL, FALSE),
  -- Amarys 2: Alolan Dugtrio Lv. 78, holds Focus Sash
  (25004, 25, NULL, NULL, NULL, NULL, NULL, 2, 51, 5101, 78, 395, NULL, FALSE),
  -- Amarys 3: Scizor Lv. 79, holds Occa Berry
  (25004, 25, NULL, NULL, NULL, NULL, NULL, 3, 212, 21200, 79, 213, NULL, FALSE),
  -- Amarys 4: Reuniclus Lv. 79, holds Leftovers
  (25004, 25, NULL, NULL, NULL, NULL, NULL, 4, 579, 57900, 79, 403, NULL, FALSE),
  -- Amarys 5: Empoleon Lv. 79, holds Mystic Water
  (25004, 25, NULL, NULL, NULL, NULL, NULL, 5, 395, 39500, 79, 318, NULL, FALSE),
  -- Amarys 6: Metagross Lv. 80, Tera Steel, holds Expert Belt
  (25004, 25, NULL, NULL, NULL, NULL, NULL, 6, 376, 37600, 80, 391, 17, FALSE),
  -- Lacey 1: Whimsicott Lv. 78, holds Focus Sash
  (25005, 25, NULL, NULL, NULL, NULL, NULL, 1, 547, 54700, 78, 395, NULL, FALSE),
  -- Lacey 2: Granbull Lv. 78, holds Expert Belt
  (25005, 25, NULL, NULL, NULL, NULL, NULL, 2, 210, 21000, 78, 391, NULL, FALSE),
  -- Lacey 3: Primarina Lv. 79, holds Throat Spray
  (25005, 25, NULL, NULL, NULL, NULL, NULL, 3, 730, 73000, 79, 430, NULL, FALSE),
  -- Lacey 4: Galarian Slowbro Lv. 79, holds Sitrus Berry
  (25005, 25, NULL, NULL, NULL, NULL, NULL, 4, 80, 8002, 79, 187, NULL, FALSE),
  -- Lacey 5: Alcremie (Ruby Swirl) Lv. 79, holds Leftovers
  (25005, 25, NULL, NULL, NULL, NULL, NULL, 5, 869, 86907, 79, 403, NULL, FALSE),
  -- Lacey 6: Excadrill Lv. 80, Tera Fairy, holds Assault Vest
  (25005, 25, NULL, NULL, NULL, NULL, NULL, 6, 530, 53000, 80, 373, 18, FALSE),
  -- Drayton 1: Dragonite Lv. 78, holds Yache Berry
  (25006, 25, NULL, NULL, NULL, NULL, NULL, 1, 149, 14900, 78, 217, NULL, FALSE),
  -- Drayton 2: Flygon Lv. 78, holds Life Orb
  (25006, 25, NULL, NULL, NULL, NULL, NULL, 2, 330, 33000, 78, 404, NULL, FALSE),
  -- Drayton 3: Haxorus Lv. 79, holds Focus Sash
  (25006, 25, NULL, NULL, NULL, NULL, NULL, 3, 612, 61200, 79, 395, NULL, FALSE),
  -- Drayton 4: Sceptile Lv. 79, holds Weakness Policy
  (25006, 25, NULL, NULL, NULL, NULL, NULL, 4, 254, 25400, 79, 433, NULL, FALSE),
  -- Drayton 5: Kingdra Lv. 79, holds Expert Belt
  (25006, 25, NULL, NULL, NULL, NULL, NULL, 5, 230, 23000, 79, 391, NULL, FALSE),
  -- Drayton 6: Archaludon Lv. 80, Tera Dragon, holds Assault Vest
  (25006, 25, NULL, NULL, NULL, NULL, NULL, 6, 1018, 101800, 80, 373, 15, FALSE),
  -- Kieran 1: Dragonite Lv. 80, holds Expert Belt
  (25007, 25, NULL, NULL, NULL, NULL, NULL, 1, 149, 14900, 80, 391, NULL, FALSE),
  -- Kieran 2: Politoed Lv. 80, holds Wacan Berry
  (25007, 25, NULL, NULL, NULL, NULL, NULL, 2, 186, 18600, 80, 215, NULL, FALSE),
  -- Kieran 3: Porygon-Z Lv. 81, holds Life Orb
  (25007, 25, NULL, NULL, NULL, NULL, NULL, 3, 474, 47400, 81, 404, NULL, FALSE),
  -- Kieran 4: Grimmsnarl Lv. 81, holds Focus Sash
  (25007, 25, NULL, NULL, NULL, NULL, NULL, 4, 861, 86100, 81, 395, NULL, FALSE),
  -- Kieran 5: Incineroar Lv. 81, holds Sitrus Berry
  (25007, 25, NULL, NULL, NULL, NULL, NULL, 5, 727, 72700, 81, 187, NULL, FALSE),
  -- Kieran 6: Hydrapple Lv. 82, Tera Fighting, holds Assault Vest
  (25007, 25, NULL, NULL, NULL, NULL, NULL, 6, 1019, 101900, 82, 373, 7, FALSE),
  -- Terapagos 1: Terapagos (Stellar Form) Lv. 85, Tera Stellar
  (25009, 25, NULL, NULL, NULL, NULL, NULL, 1, 1024, 102402, 85, NULL, 19, FALSE),
  -- Pecharunt 1: Pecharunt Lv. 88
  (25012, 25, NULL, NULL, NULL, NULL, NULL, 1, 1025, 102500, 88, NULL, NULL, FALSE),
  -- Lacey, Blueberry Academy entrance 1: Plusle Lv. 70
  (25001, 25, NULL, NULL, NULL, NULL, NULL, 1, 311, 31100, 70, NULL, NULL, FALSE),
  -- Lacey, Blueberry Academy entrance 2: Minun Lv. 70
  (25001, 25, NULL, NULL, NULL, NULL, NULL, 2, 312, 31200, 70, NULL, NULL, FALSE),
  -- Lacey, Blueberry Academy entrance 3: Excadrill Lv. 70
  (25001, 25, NULL, NULL, NULL, NULL, NULL, 3, 530, 53000, 70, NULL, NULL, FALSE),
  -- Carmine, Arrive at Blueberry Academy 1: Mightyena Lv. 74
  (25002, 25, NULL, NULL, NULL, NULL, NULL, 1, 262, 26200, 74, NULL, NULL, FALSE),
  -- Carmine, Arrive at Blueberry Academy 2: Toucannon Lv. 74
  (25002, 25, NULL, NULL, NULL, NULL, NULL, 2, 733, 73300, 74, NULL, NULL, FALSE),
  -- Carmine, Arrive at Blueberry Academy 3: Scrafty Lv. 74
  (25002, 25, NULL, NULL, NULL, NULL, NULL, 3, 560, 56000, 74, NULL, NULL, FALSE),
  -- Carmine, Arrive at Blueberry Academy 4: Sinistcha Lv. 75, Tera Grass, holds Occa Berry
  (25002, 25, NULL, NULL, NULL, NULL, NULL, 4, 1013, 101300, 75, 213, 5, FALSE),
  -- Kieran, Terapagos Battle 1: Terapagos (Terastal Form) Lv. 85
  (25008, 25, NULL, NULL, NULL, NULL, NULL, 1, 1024, 102401, 85, NULL, NULL, FALSE),
  -- Arven & Penny, Mochi Mayhem 1: Greedent Lv. 82
  (25010, 25, NULL, NULL, NULL, NULL, NULL, 1, 820, 82000, 82, NULL, NULL, FALSE),
  -- Arven & Penny, Mochi Mayhem 2: Cloyster Lv. 82
  (25010, 25, NULL, NULL, NULL, NULL, NULL, 2, 91, 9100, 82, NULL, NULL, FALSE),
  -- Arven & Penny, Mochi Mayhem 3: Mabosstiff Lv. 83
  (25010, 25, NULL, NULL, NULL, NULL, NULL, 3, 943, 94300, 83, NULL, NULL, FALSE),
  -- Arven & Penny, Mochi Mayhem 4: Umbreon Lv. 84
  (25010, 25, NULL, NULL, NULL, NULL, NULL, 4, 197, 19700, 84, NULL, NULL, FALSE),
  -- Arven & Penny, Mochi Mayhem 5: Leafeon Lv. 84
  (25010, 25, NULL, NULL, NULL, NULL, NULL, 5, 470, 47000, 84, NULL, NULL, FALSE),
  -- Arven & Penny, Mochi Mayhem 6: Sylveon Lv. 85
  (25010, 25, NULL, NULL, NULL, NULL, NULL, 6, 700, 70000, 85, NULL, NULL, FALSE),
  -- Nemona (You chose Sprigatito in Scarlet / Violet), Mochi Mayhem 1: Lycanroc Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-sprigatito', 'You chose Sprigatito in Scarlet / Violet', 1, 745, 74500, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Sprigatito in Scarlet / Violet), Mochi Mayhem 2: Kommo-o Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-sprigatito', 'You chose Sprigatito in Scarlet / Violet', 2, 784, 78400, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Sprigatito in Scarlet / Violet), Mochi Mayhem 3: Goodra Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-sprigatito', 'You chose Sprigatito in Scarlet / Violet', 3, 706, 70600, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Sprigatito in Scarlet / Violet), Mochi Mayhem 4: Ribombee Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-sprigatito', 'You chose Sprigatito in Scarlet / Violet', 4, 743, 74300, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Sprigatito in Scarlet / Violet), Mochi Mayhem 5: Pawmot Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-sprigatito', 'You chose Sprigatito in Scarlet / Violet', 5, 923, 92300, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Sprigatito in Scarlet / Violet), Mochi Mayhem 6: Quaquaval Lv. 87, Tera Fighting
  (25011, 25, NULL, NULL, NULL, 'chose-sprigatito', 'You chose Sprigatito in Scarlet / Violet', 6, 914, 91400, 87, NULL, 7, FALSE),
  -- Nemona (You chose Fuecoco in Scarlet / Violet), Mochi Mayhem 1: Lycanroc Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-fuecoco', 'You chose Fuecoco in Scarlet / Violet', 1, 745, 74500, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Fuecoco in Scarlet / Violet), Mochi Mayhem 2: Kommo-o Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-fuecoco', 'You chose Fuecoco in Scarlet / Violet', 2, 784, 78400, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Fuecoco in Scarlet / Violet), Mochi Mayhem 3: Goodra Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-fuecoco', 'You chose Fuecoco in Scarlet / Violet', 3, 706, 70600, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Fuecoco in Scarlet / Violet), Mochi Mayhem 4: Milotic Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-fuecoco', 'You chose Fuecoco in Scarlet / Violet', 4, 350, 35000, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Fuecoco in Scarlet / Violet), Mochi Mayhem 5: Pawmot Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-fuecoco', 'You chose Fuecoco in Scarlet / Violet', 5, 923, 92300, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Fuecoco in Scarlet / Violet), Mochi Mayhem 6: Meowscarada Lv. 87, Tera Dark
  (25011, 25, NULL, NULL, NULL, 'chose-fuecoco', 'You chose Fuecoco in Scarlet / Violet', 6, 908, 90800, 87, NULL, 16, FALSE),
  -- Nemona (You chose Quaxly in Scarlet / Violet), Mochi Mayhem 1: Lycanroc Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-quaxly', 'You chose Quaxly in Scarlet / Violet', 1, 745, 74500, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Quaxly in Scarlet / Violet), Mochi Mayhem 2: Kommo-o Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-quaxly', 'You chose Quaxly in Scarlet / Violet', 2, 784, 78400, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Quaxly in Scarlet / Violet), Mochi Mayhem 3: Goodra Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-quaxly', 'You chose Quaxly in Scarlet / Violet', 3, 706, 70600, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Quaxly in Scarlet / Violet), Mochi Mayhem 4: Dusknoir Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-quaxly', 'You chose Quaxly in Scarlet / Violet', 4, 477, 47700, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Quaxly in Scarlet / Violet), Mochi Mayhem 5: Pawmot Lv. 86
  (25011, 25, NULL, NULL, NULL, 'chose-quaxly', 'You chose Quaxly in Scarlet / Violet', 5, 923, 92300, 86, NULL, NULL, FALSE),
  -- Nemona (You chose Quaxly in Scarlet / Violet), Mochi Mayhem 6: Skeledirge Lv. 87, Tera Ghost
  (25011, 25, NULL, NULL, NULL, 'chose-quaxly', 'You chose Quaxly in Scarlet / Violet', 6, 911, 91100, 87, NULL, 14, FALSE),
  -- Meloetta, Meloetta 1: Meloetta Lv. 70
  (25013, 25, NULL, NULL, NULL, NULL, NULL, 1, 648, 64800, 70, NULL, NULL, FALSE),
  -- Gouging Fire, Perrin's Paradox Photos 1: Gouging Fire Lv. 75
  (25014, 25, NULL, NULL, NULL, NULL, NULL, 1, 1020, 102000, 75, NULL, NULL, FALSE),
  -- Raging Bolt, Perrin's Paradox Photos 1: Raging Bolt Lv. 75
  (25015, 25, NULL, NULL, NULL, NULL, NULL, 1, 1021, 102100, 75, NULL, NULL, FALSE),
  -- Iron Crown, Perrin's Paradox Photos 1: Iron Crown Lv. 75
  (25016, 25, NULL, NULL, NULL, NULL, NULL, 1, 1023, 102300, 75, NULL, NULL, FALSE),
  -- Iron Boulder, Perrin's Paradox Photos 1: Iron Boulder Lv. 75
  (25017, 25, NULL, NULL, NULL, NULL, NULL, 1, 1022, 102200, 75, NULL, NULL, FALSE),
  -- Articuno, Snacksworth's Legendary Treats 1: Articuno Lv. 70
  (25018, 25, NULL, NULL, NULL, NULL, NULL, 1, 144, 14400, 70, NULL, NULL, FALSE),
  -- Zapdos, Snacksworth's Legendary Treats 1: Zapdos Lv. 70
  (25019, 25, NULL, NULL, NULL, NULL, NULL, 1, 145, 14500, 70, NULL, NULL, FALSE),
  -- Moltres, Snacksworth's Legendary Treats 1: Moltres Lv. 70
  (25020, 25, NULL, NULL, NULL, NULL, NULL, 1, 146, 14600, 70, NULL, NULL, FALSE),
  -- Raikou, Snacksworth's Legendary Treats 1: Raikou Lv. 70
  (25021, 25, NULL, NULL, NULL, NULL, NULL, 1, 243, 24300, 70, NULL, NULL, FALSE),
  -- Entei, Snacksworth's Legendary Treats 1: Entei Lv. 70
  (25022, 25, NULL, NULL, NULL, NULL, NULL, 1, 244, 24400, 70, NULL, NULL, FALSE),
  -- Suicune, Snacksworth's Legendary Treats 1: Suicune Lv. 70
  (25023, 25, NULL, NULL, NULL, NULL, NULL, 1, 245, 24500, 70, NULL, NULL, FALSE),
  -- Ho-Oh, Snacksworth's Legendary Treats 1: Ho-Oh Lv. 70
  (25024, 25, NULL, NULL, NULL, NULL, NULL, 1, 250, 25000, 70, NULL, NULL, FALSE),
  -- Latios, Snacksworth's Legendary Treats 1: Latios Lv. 70
  (25025, 25, NULL, NULL, NULL, NULL, NULL, 1, 381, 38100, 70, NULL, NULL, FALSE),
  -- Groudon, Snacksworth's Legendary Treats 1: Groudon Lv. 70
  (25026, 25, NULL, NULL, NULL, NULL, NULL, 1, 383, 38300, 70, NULL, NULL, FALSE),
  -- Reshiram, Snacksworth's Legendary Treats 1: Reshiram Lv. 70
  (25027, 25, NULL, NULL, NULL, NULL, NULL, 1, 643, 64300, 70, NULL, NULL, FALSE),
  -- Solgaleo, Snacksworth's Legendary Treats 1: Solgaleo Lv. 70
  (25028, 25, NULL, NULL, NULL, NULL, NULL, 1, 791, 79100, 70, NULL, NULL, FALSE),
  -- Glastrier, Snacksworth's Legendary Treats 1: Glastrier Lv. 70
  (25029, 25, NULL, NULL, NULL, NULL, NULL, 1, 896, 89600, 70, NULL, NULL, FALSE),
  -- Lugia, Snacksworth's Legendary Treats 1: Lugia Lv. 70
  (25030, 25, NULL, NULL, NULL, NULL, NULL, 1, 249, 24900, 70, NULL, NULL, FALSE),
  -- Latias, Snacksworth's Legendary Treats 1: Latias Lv. 70
  (25031, 25, NULL, NULL, NULL, NULL, NULL, 1, 380, 38000, 70, NULL, NULL, FALSE),
  -- Kyogre, Snacksworth's Legendary Treats 1: Kyogre Lv. 70
  (25032, 25, NULL, NULL, NULL, NULL, NULL, 1, 382, 38200, 70, NULL, NULL, FALSE),
  -- Cobalion, Snacksworth's Legendary Treats 1: Cobalion Lv. 70
  (25033, 25, NULL, NULL, NULL, NULL, NULL, 1, 638, 63800, 70, NULL, NULL, FALSE),
  -- Terrakion, Snacksworth's Legendary Treats 1: Terrakion Lv. 70
  (25034, 25, NULL, NULL, NULL, NULL, NULL, 1, 639, 63900, 70, NULL, NULL, FALSE),
  -- Virizion, Snacksworth's Legendary Treats 1: Virizion Lv. 70
  (25035, 25, NULL, NULL, NULL, NULL, NULL, 1, 640, 64000, 70, NULL, NULL, FALSE),
  -- Zekrom, Snacksworth's Legendary Treats 1: Zekrom Lv. 70
  (25036, 25, NULL, NULL, NULL, NULL, NULL, 1, 644, 64400, 70, NULL, NULL, FALSE),
  -- Lunala, Snacksworth's Legendary Treats 1: Lunala Lv. 70
  (25037, 25, NULL, NULL, NULL, NULL, NULL, 1, 792, 79200, 70, NULL, NULL, FALSE),
  -- Spectrier, Snacksworth's Legendary Treats 1: Spectrier Lv. 70
  (25038, 25, NULL, NULL, NULL, NULL, NULL, 1, 897, 89700, 70, NULL, NULL, FALSE),
  -- Rayquaza, Snacksworth's Legendary Treats 1: Rayquaza Lv. 70
  (25039, 25, NULL, NULL, NULL, NULL, NULL, 1, 384, 38400, 70, NULL, NULL, FALSE),
  -- Kyurem, Snacksworth's Legendary Treats 1: Kyurem Lv. 70
  (25040, 25, NULL, NULL, NULL, NULL, NULL, 1, 646, 64600, 70, NULL, NULL, FALSE),
  -- Necrozma, Snacksworth's Legendary Treats 1: Necrozma Lv. 70
  (25041, 25, NULL, NULL, NULL, NULL, NULL, 1, 800, 80000, 70, NULL, NULL, FALSE),
  -- Kubfu, Snacksworth's Legendary Treats 1: Kubfu Lv. 30
  (25042, 25, NULL, NULL, NULL, NULL, NULL, 1, 891, 89100, 30, NULL, NULL, FALSE);

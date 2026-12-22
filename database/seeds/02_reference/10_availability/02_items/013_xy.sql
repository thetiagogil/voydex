-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia individual item, evolution item, form item, and game item pages.
-- Cross-check: Serebii item location pages and PokemonDB item pages where available.
-- Scope note: curated Pokémon-relevant item availability, not a full item encyclopedia.
-- Poke Ball rule: a ball is listed when it exists in this game's item data, including event-only (Cherish Ball) and transfer-only balls; checked against Serebii ItemDex per-game ball descriptions.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: reference.item_availability
-- Generation: 6
-- Version Group: X / Y
-- Scope: items available in this game/content scope for forms, evolutions, planning, and Pokémon biography.
-- ============================================================================
INSERT INTO reference.item_availability (item_id, version_group_id, game_id, availability_method_id, notes)
VALUES
  -- Plates
  -- Flame Plate
  (2, 13, NULL, NULL, NULL),
  -- Splash Plate
  (3, 13, NULL, NULL, NULL),
  -- Zap Plate
  (4, 13, NULL, NULL, NULL),
  -- Meadow Plate
  (5, 13, NULL, NULL, NULL),
  -- Icicle Plate
  (6, 13, NULL, NULL, NULL),
  -- Fist Plate
  (7, 13, NULL, NULL, NULL),
  -- Toxic Plate
  (8, 13, NULL, NULL, NULL),
  -- Earth Plate
  (9, 13, NULL, NULL, NULL),
  -- Sky Plate
  (10, 13, NULL, NULL, NULL),
  -- Mind Plate
  (11, 13, NULL, NULL, NULL),
  -- Insect Plate
  (12, 13, NULL, NULL, NULL),
  -- Stone Plate
  (13, 13, NULL, NULL, NULL),
  -- Spooky Plate
  (14, 13, NULL, NULL, NULL),
  -- Draco Plate
  (15, 13, NULL, NULL, NULL),
  -- Dread Plate
  (16, 13, NULL, NULL, NULL),
  -- Iron Plate
  (17, 13, NULL, NULL, NULL),
  -- Douse Drive
  (18, 13, NULL, NULL, NULL),
  -- Shock Drive
  (19, 13, NULL, NULL, NULL),
  -- Burn Drive
  (20, 13, NULL, NULL, NULL),
  -- Chill Drive
  (21, 13, NULL, NULL, NULL),
  -- Pixie Plate
  (22, 13, NULL, NULL, NULL),
  -- Legendary And Form Items
  -- Griseous Orb
  (1, 13, NULL, NULL, NULL),
  -- Evolution Stones And Direct Items
  -- Moon Stone
  (63, 13, NULL, NULL, NULL),
  -- Fire Stone
  (64, 13, NULL, NULL, NULL),
  -- Thunder Stone
  (65, 13, NULL, NULL, NULL),
  -- Water Stone
  (66, 13, NULL, NULL, NULL),
  -- Leaf Stone
  (67, 13, NULL, NULL, NULL),
  -- Sun Stone
  (68, 13, NULL, NULL, NULL),
  -- Shiny Stone
  (75, 13, NULL, NULL, NULL),
  -- Dusk Stone
  (76, 13, NULL, NULL, NULL),
  -- Dawn Stone
  (77, 13, NULL, NULL, NULL),
  -- Oval Stone
  (78, 13, NULL, NULL, NULL),
  -- Held And Trade Evolution Items
  -- King's Rock
  (69, 13, NULL, NULL, NULL),
  -- Metal Coat
  (70, 13, NULL, NULL, NULL),
  -- Dragon Scale
  (71, 13, NULL, NULL, NULL),
  -- Up-Grade
  (72, 13, NULL, NULL, NULL),
  -- Deep Sea Tooth
  (73, 13, NULL, NULL, NULL),
  -- Deep Sea Scale
  (74, 13, NULL, NULL, NULL),
  -- Protector
  (79, 13, NULL, NULL, NULL),
  -- Electirizer
  (80, 13, NULL, NULL, NULL),
  -- Magmarizer
  (81, 13, NULL, NULL, NULL),
  -- Dubious Disc
  (82, 13, NULL, NULL, NULL),
  -- Reaper Cloth
  (83, 13, NULL, NULL, NULL),
  -- Razor Claw
  (84, 13, NULL, NULL, NULL),
  -- Razor Fang
  (85, 13, NULL, NULL, NULL),
  -- Prism Scale
  (86, 13, NULL, NULL, NULL),
  -- Sachet
  (87, 13, NULL, NULL, NULL),
  -- Whipped Dream
  (88, 13, NULL, NULL, NULL),
  -- Poke Balls
  -- Poke Ball
  (117, 13, NULL, NULL, NULL),
  -- Great Ball
  (118, 13, NULL, NULL, NULL),
  -- Ultra Ball
  (119, 13, NULL, NULL, NULL),
  -- Master Ball
  (120, 13, NULL, NULL, NULL),
  -- Safari Ball
  (121, 13, NULL, NULL, 'Safari Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Fast Ball
  (122, 13, NULL, NULL, 'Fast Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Level Ball
  (123, 13, NULL, NULL, 'Level Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Lure Ball
  (124, 13, NULL, NULL, 'Lure Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Heavy Ball
  (125, 13, NULL, NULL, 'Heavy Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Love Ball
  (126, 13, NULL, NULL, 'Love Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Friend Ball
  (127, 13, NULL, NULL, 'Friend Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Moon Ball
  (128, 13, NULL, NULL, 'Moon Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Sport Ball
  (129, 13, NULL, NULL, 'Sport Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Net Ball
  (130, 13, NULL, NULL, NULL),
  -- Dive Ball
  (131, 13, NULL, NULL, NULL),
  -- Nest Ball
  (132, 13, NULL, NULL, NULL),
  -- Repeat Ball
  (133, 13, NULL, NULL, NULL),
  -- Timer Ball
  (134, 13, NULL, NULL, NULL),
  -- Luxury Ball
  (135, 13, NULL, NULL, NULL),
  -- Premier Ball
  (136, 13, NULL, NULL, NULL),
  -- Dusk Ball
  (137, 13, NULL, NULL, NULL),
  -- Heal Ball
  (138, 13, NULL, NULL, NULL),
  -- Quick Ball
  (139, 13, NULL, NULL, NULL),
  -- Cherish Ball
  (140, 13, NULL, NULL, 'Cherish Ball comes only with event Pokémon in this scope. The ball itself cannot be obtained.'),
  -- Dream Ball
  (141, 13, NULL, NULL, 'Dream Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Fossils
  -- Jaw Fossil
  (162, 13, NULL, NULL, NULL),
  -- Sail Fossil
  (163, 13, NULL, NULL, NULL),
  -- Old Amber
  (155, 13, NULL, NULL, NULL),
  -- Skull Fossil
  (159, 13, NULL, NULL, NULL),
  -- Armor Fossil
  (158, 13, NULL, NULL, NULL),
  -- Cover Fossil
  (160, 13, NULL, NULL, NULL),
  -- Plume Fossil
  (161, 13, NULL, NULL, NULL),
  -- Root Fossil
  (156, 13, 21, NULL, NULL),
  -- Claw Fossil
  (157, 13, 21, NULL, NULL),
  -- Dome Fossil
  (154, 13, 22, NULL, NULL),
  -- Helix Fossil
  (153, 13, 22, NULL, NULL),
  -- Modern Berries
  -- Cheri Berry
  (178, 13, NULL, NULL, NULL),
  -- Chesto Berry
  (179, 13, NULL, NULL, NULL),
  -- Pecha Berry
  (180, 13, NULL, NULL, NULL),
  -- Rawst Berry
  (181, 13, NULL, NULL, NULL),
  -- Aspear Berry
  (182, 13, NULL, NULL, NULL),
  -- Leppa Berry
  (183, 13, NULL, NULL, NULL),
  -- Oran Berry
  (184, 13, NULL, NULL, NULL),
  -- Persim Berry
  (185, 13, NULL, NULL, NULL),
  -- Lum Berry
  (186, 13, NULL, NULL, NULL),
  -- Sitrus Berry
  (187, 13, NULL, NULL, NULL),
  -- Figy Berry
  (188, 13, NULL, NULL, NULL),
  -- Wiki Berry
  (189, 13, NULL, NULL, NULL),
  -- Mago Berry
  (190, 13, NULL, NULL, NULL),
  -- Aguav Berry
  (191, 13, NULL, NULL, NULL),
  -- Iapapa Berry
  (192, 13, NULL, NULL, NULL),
  -- Pomeg Berry
  (198, 13, NULL, NULL, NULL),
  -- Kelpsy Berry
  (199, 13, NULL, NULL, NULL),
  -- Qualot Berry
  (200, 13, NULL, NULL, NULL),
  -- Hondew Berry
  (201, 13, NULL, NULL, NULL),
  -- Grepa Berry
  (202, 13, NULL, NULL, NULL),
  -- Tamato Berry
  (203, 13, NULL, NULL, NULL),
  -- Occa Berry
  (213, 13, NULL, NULL, NULL),
  -- Passho Berry
  (214, 13, NULL, NULL, NULL),
  -- Wacan Berry
  (215, 13, NULL, NULL, NULL),
  -- Rindo Berry
  (216, 13, NULL, NULL, NULL),
  -- Yache Berry
  (217, 13, NULL, NULL, NULL),
  -- Chople Berry
  (218, 13, NULL, NULL, NULL),
  -- Kebia Berry
  (219, 13, NULL, NULL, NULL),
  -- Shuca Berry
  (220, 13, NULL, NULL, NULL),
  -- Coba Berry
  (221, 13, NULL, NULL, NULL),
  -- Payapa Berry
  (222, 13, NULL, NULL, NULL),
  -- Tanga Berry
  (223, 13, NULL, NULL, NULL),
  -- Charti Berry
  (224, 13, NULL, NULL, NULL),
  -- Kasib Berry
  (225, 13, NULL, NULL, NULL),
  -- Haban Berry
  (226, 13, NULL, NULL, NULL),
  -- Colbur Berry
  (227, 13, NULL, NULL, NULL),
  -- Babiri Berry
  (228, 13, NULL, NULL, NULL),
  -- Chilan Berry
  (229, 13, NULL, NULL, NULL),
  -- Liechi Berry
  (230, 13, NULL, NULL, NULL),
  -- Ganlon Berry
  (231, 13, NULL, NULL, NULL),
  -- Salac Berry
  (232, 13, NULL, NULL, NULL),
  -- Petaya Berry
  (233, 13, NULL, NULL, NULL),
  -- Apicot Berry
  (234, 13, NULL, NULL, NULL),
  -- Lansat Berry
  (235, 13, NULL, NULL, NULL),
  -- Starf Berry
  (236, 13, NULL, NULL, NULL),
  -- Roseli Berry
  (242, 13, NULL, NULL, NULL),
  -- Kee Berry
  (243, 13, NULL, NULL, NULL),
  -- Maranga Berry
  (244, 13, NULL, NULL, NULL),
  -- Mega Stones
  -- Venusaurite
  (263, 13, NULL, NULL, NULL),
  -- Charizardite X
  (264, 13, NULL, NULL, NULL),
  -- Charizardite Y
  (265, 13, NULL, NULL, NULL),
  -- Blastoisinite
  (266, 13, NULL, NULL, NULL),
  -- Alakazite
  (269, 13, NULL, NULL, NULL),
  -- Gengarite
  (271, 13, NULL, NULL, NULL),
  -- Kangaskhanite
  (272, 13, NULL, NULL, NULL),
  -- Pinsirite
  (273, 13, NULL, NULL, NULL),
  -- Gyaradosite
  (274, 13, NULL, NULL, NULL),
  -- Aerodactylite
  (275, 13, NULL, NULL, NULL),
  -- Mewtwonite X
  (276, 13, NULL, NULL, NULL),
  -- Mewtwonite Y
  (277, 13, NULL, NULL, NULL),
  -- Ampharosite
  (278, 13, NULL, NULL, NULL),
  -- Scizorite
  (280, 13, NULL, NULL, NULL),
  -- Heracronite
  (281, 13, NULL, NULL, NULL),
  -- Houndoominite
  (282, 13, NULL, NULL, NULL),
  -- Tyranitarite
  (283, 13, NULL, NULL, NULL),
  -- Gardevoirite
  (287, 13, NULL, 5, 'Held by the Ralts received in an in-game trade in X / Y.'),
  -- Mawilite
  (289, 13, NULL, NULL, NULL),
  -- Aggronite
  (290, 13, NULL, NULL, NULL),
  -- Medichamite
  (291, 13, NULL, NULL, NULL),
  -- Manectite
  (292, 13, NULL, NULL, NULL),
  -- Banettite
  (296, 13, NULL, NULL, NULL),
  -- Absolite
  (297, 13, NULL, NULL, NULL),
  -- Garchompite
  (304, 13, NULL, NULL, NULL),
  -- Lucarionite
  (305, 13, NULL, 4, 'Held by the Lucario received as a gift in X / Y.'),
  -- Abomasite
  (306, 13, NULL, NULL, NULL),
  -- General Held Items
  -- Black Belt
  (310, 13, NULL, NULL, NULL),
  -- Black Glasses
  (311, 13, NULL, NULL, NULL),
  -- Charcoal
  (312, 13, NULL, NULL, NULL),
  -- Dragon Fang
  (313, 13, NULL, NULL, NULL),
  -- Hard Stone
  (315, 13, NULL, NULL, NULL),
  -- Magnet
  (316, 13, NULL, NULL, NULL),
  -- Miracle Seed
  (317, 13, NULL, NULL, NULL),
  -- Mystic Water
  (318, 13, NULL, NULL, NULL),
  -- Never-Melt Ice
  (319, 13, NULL, NULL, NULL),
  -- Poison Barb
  (321, 13, NULL, NULL, NULL),
  -- Sharp Beak
  (323, 13, NULL, NULL, NULL),
  -- Silk Scarf
  (324, 13, NULL, NULL, NULL),
  -- Silver Powder
  (325, 13, NULL, NULL, NULL),
  -- Soft Sand
  (326, 13, NULL, NULL, NULL),
  -- Spell Tag
  (327, 13, NULL, NULL, NULL),
  -- Twisted Spoon
  (328, 13, NULL, NULL, NULL),
  -- Normal Gem
  (329, 13, NULL, NULL, NULL),
  -- Sea Incense
  (347, 13, NULL, NULL, NULL),
  -- Lax Incense
  (348, 13, NULL, NULL, NULL),
  -- Rose Incense
  (349, 13, NULL, NULL, NULL),
  -- Pure Incense
  (350, 13, NULL, NULL, NULL),
  -- Full Incense
  (351, 13, NULL, NULL, NULL),
  -- Luck Incense
  (352, 13, NULL, NULL, NULL),
  -- Odd Incense
  (353, 13, NULL, NULL, NULL),
  -- Rock Incense
  (354, 13, NULL, NULL, NULL),
  -- Wave Incense
  (355, 13, NULL, NULL, NULL),
  -- Adamant Orb
  (356, 13, NULL, NULL, NULL),
  -- Lustrous Orb
  (357, 13, NULL, NULL, NULL),
  -- Leek
  (363, 13, NULL, NULL, NULL),
  -- Light Ball
  (364, 13, NULL, NULL, NULL),
  -- Lucky Punch
  (365, 13, NULL, NULL, NULL),
  -- Metal Powder
  (366, 13, NULL, NULL, NULL),
  -- Quick Powder
  (367, 13, NULL, NULL, NULL),
  -- Thick Club
  (368, 13, NULL, NULL, NULL),
  -- Absorb Bulb
  (371, 13, NULL, NULL, NULL),
  -- Air Balloon
  (372, 13, NULL, NULL, NULL),
  -- Assault Vest
  (373, 13, NULL, NULL, NULL),
  -- Big Root
  (375, 13, NULL, NULL, NULL),
  -- Binding Band
  (376, 13, NULL, NULL, NULL),
  -- Black Sludge
  (377, 13, NULL, NULL, NULL),
  -- Bright Powder
  (379, 13, NULL, NULL, NULL),
  -- Cell Battery
  (380, 13, NULL, NULL, NULL),
  -- Choice Band
  (381, 13, NULL, NULL, NULL),
  -- Choice Scarf
  (382, 13, NULL, NULL, NULL),
  -- Choice Specs
  (383, 13, NULL, NULL, NULL),
  -- Damp Rock
  (386, 13, NULL, NULL, NULL),
  -- Eject Button
  (387, 13, NULL, NULL, NULL),
  -- Eviolite
  (390, 13, NULL, NULL, NULL),
  -- Expert Belt
  (391, 13, NULL, NULL, NULL),
  -- Flame Orb
  (392, 13, NULL, NULL, NULL),
  -- Float Stone
  (393, 13, NULL, NULL, NULL),
  -- Focus Band
  (394, 13, NULL, NULL, NULL),
  -- Focus Sash
  (395, 13, NULL, NULL, NULL),
  -- Grip Claw
  (397, 13, NULL, NULL, NULL),
  -- Heat Rock
  (398, 13, NULL, NULL, NULL),
  -- Icy Rock
  (400, 13, NULL, NULL, NULL),
  -- Iron Ball
  (401, 13, NULL, NULL, NULL),
  -- Lagging Tail
  (402, 13, NULL, NULL, NULL),
  -- Leftovers
  (403, 13, NULL, NULL, NULL),
  -- Life Orb
  (404, 13, NULL, NULL, NULL),
  -- Light Clay
  (405, 13, NULL, NULL, NULL),
  -- Luminous Moss
  (407, 13, NULL, NULL, NULL),
  -- Mental Herb
  (408, 13, NULL, NULL, NULL),
  -- Metronome
  (409, 13, NULL, NULL, NULL),
  -- Muscle Band
  (412, 13, NULL, NULL, NULL),
  -- Power Herb
  (413, 13, NULL, NULL, NULL),
  -- Quick Claw
  (417, 13, NULL, NULL, NULL),
  -- Red Card
  (418, 13, NULL, NULL, NULL),
  -- Ring Target
  (419, 13, NULL, NULL, NULL),
  -- Rocky Helmet
  (420, 13, NULL, NULL, NULL),
  -- Safety Goggles
  (422, 13, NULL, NULL, NULL),
  -- Scope Lens
  (423, 13, NULL, NULL, NULL),
  -- Shed Shell
  (424, 13, NULL, NULL, NULL),
  -- Shell Bell
  (425, 13, NULL, NULL, NULL),
  -- Smooth Rock
  (426, 13, NULL, NULL, NULL),
  -- Snowball
  (427, 13, NULL, NULL, NULL),
  -- Sticky Barb
  (428, 13, NULL, NULL, NULL),
  -- Toxic Orb
  (431, 13, NULL, NULL, NULL),
  -- Weakness Policy
  (433, 13, NULL, NULL, NULL),
  -- White Herb
  (434, 13, NULL, NULL, NULL),
  -- Wide Lens
  (435, 13, NULL, NULL, NULL),
  -- Wise Glasses
  (436, 13, NULL, NULL, NULL),
  -- Zoom Lens
  (437, 13, NULL, NULL, NULL),
  -- Macho Brace
  (438, 13, NULL, NULL, NULL),
  -- Power Weight
  (439, 13, NULL, NULL, NULL),
  -- Power Bracer
  (440, 13, NULL, NULL, NULL),
  -- Power Belt
  (441, 13, NULL, NULL, NULL),
  -- Power Lens
  (442, 13, NULL, NULL, NULL),
  -- Power Band
  (443, 13, NULL, NULL, NULL),
  -- Power Anklet
  (444, 13, NULL, NULL, NULL),
  -- Lucky Egg
  (446, 13, NULL, NULL, NULL),
  -- Amulet Coin
  (447, 13, NULL, NULL, NULL),
  -- Cleanse Tag
  (448, 13, NULL, NULL, NULL),
  -- Everstone
  (449, 13, NULL, NULL, NULL),
  -- Soothe Bell
  (450, 13, NULL, NULL, NULL),
  -- Smoke Ball
  (451, 13, NULL, NULL, NULL),
  -- Destiny Knot
  (452, 13, NULL, NULL, NULL);

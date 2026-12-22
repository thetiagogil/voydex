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
-- Generation: 7
-- Version Group: Ultra Sun / Ultra Moon
-- Scope: items available in this game/content scope for forms, evolutions, planning, and Pokémon biography.
-- ============================================================================
INSERT INTO reference.item_availability (item_id, version_group_id, game_id, availability_method_id, notes)
VALUES
  -- Plates
  -- Flame Plate
  (2, 16, NULL, NULL, NULL),
  -- Splash Plate
  (3, 16, NULL, NULL, NULL),
  -- Zap Plate
  (4, 16, NULL, NULL, NULL),
  -- Meadow Plate
  (5, 16, NULL, NULL, NULL),
  -- Icicle Plate
  (6, 16, NULL, NULL, NULL),
  -- Fist Plate
  (7, 16, NULL, NULL, NULL),
  -- Toxic Plate
  (8, 16, NULL, NULL, NULL),
  -- Earth Plate
  (9, 16, NULL, NULL, NULL),
  -- Sky Plate
  (10, 16, NULL, NULL, NULL),
  -- Mind Plate
  (11, 16, NULL, NULL, NULL),
  -- Insect Plate
  (12, 16, NULL, NULL, NULL),
  -- Stone Plate
  (13, 16, NULL, NULL, NULL),
  -- Spooky Plate
  (14, 16, NULL, NULL, NULL),
  -- Draco Plate
  (15, 16, NULL, NULL, NULL),
  -- Dread Plate
  (16, 16, NULL, NULL, NULL),
  -- Iron Plate
  (17, 16, NULL, NULL, NULL),
  -- Douse Drive
  (18, 16, NULL, NULL, NULL),
  -- Shock Drive
  (19, 16, NULL, NULL, NULL),
  -- Burn Drive
  (20, 16, NULL, NULL, NULL),
  -- Chill Drive
  (21, 16, NULL, NULL, NULL),
  -- Pixie Plate
  (22, 16, NULL, NULL, NULL),
  -- Z-Crystals
  -- Firium Z
  (23, 16, NULL, NULL, NULL),
  -- Waterium Z
  (24, 16, NULL, NULL, NULL),
  -- Electrium Z
  (25, 16, NULL, NULL, NULL),
  -- Grassium Z
  (26, 16, NULL, NULL, NULL),
  -- Icium Z
  (27, 16, NULL, NULL, NULL),
  -- Fightinium Z
  (28, 16, NULL, NULL, NULL),
  -- Poisonium Z
  (29, 16, NULL, NULL, NULL),
  -- Groundium Z
  (30, 16, NULL, NULL, NULL),
  -- Flyinium Z
  (31, 16, NULL, NULL, NULL),
  -- Psychium Z
  (32, 16, NULL, NULL, NULL),
  -- Buginium Z
  (33, 16, NULL, NULL, NULL),
  -- Rockium Z
  (34, 16, NULL, NULL, NULL),
  -- Ghostium Z
  (35, 16, NULL, NULL, NULL),
  -- Dragonium Z
  (36, 16, NULL, NULL, NULL),
  -- Darkinium Z
  (37, 16, NULL, NULL, NULL),
  -- Steelium Z
  (38, 16, NULL, NULL, NULL),
  -- Fairium Z
  (39, 16, NULL, NULL, NULL),
  -- Legendary And Form Items
  -- Griseous Orb
  (1, 16, NULL, NULL, NULL),
  -- Evolution Stones And Direct Items
  -- Moon Stone
  (63, 16, NULL, NULL, NULL),
  -- Fire Stone
  (64, 16, NULL, NULL, NULL),
  -- Thunder Stone
  (65, 16, NULL, NULL, NULL),
  -- Water Stone
  (66, 16, NULL, NULL, NULL),
  -- Leaf Stone
  (67, 16, NULL, NULL, NULL),
  -- Sun Stone
  (68, 16, NULL, NULL, NULL),
  -- Shiny Stone
  (75, 16, NULL, NULL, NULL),
  -- Dusk Stone
  (76, 16, NULL, NULL, NULL),
  -- Dawn Stone
  (77, 16, NULL, NULL, NULL),
  -- Oval Stone
  (78, 16, NULL, NULL, NULL),
  -- Ice Stone
  (89, 16, NULL, NULL, NULL),
  -- Held And Trade Evolution Items
  -- King's Rock
  (69, 16, NULL, NULL, NULL),
  -- Metal Coat
  (70, 16, NULL, NULL, NULL),
  -- Dragon Scale
  (71, 16, NULL, NULL, NULL),
  -- Up-Grade
  (72, 16, NULL, NULL, NULL),
  -- Deep Sea Tooth
  (73, 16, NULL, NULL, NULL),
  -- Deep Sea Scale
  (74, 16, NULL, NULL, NULL),
  -- Protector
  (79, 16, NULL, NULL, NULL),
  -- Electirizer
  (80, 16, NULL, NULL, NULL),
  -- Magmarizer
  (81, 16, NULL, NULL, NULL),
  -- Dubious Disc
  (82, 16, NULL, NULL, NULL),
  -- Reaper Cloth
  (83, 16, NULL, NULL, NULL),
  -- Razor Claw
  (84, 16, NULL, NULL, NULL),
  -- Razor Fang
  (85, 16, NULL, NULL, NULL),
  -- Prism Scale
  (86, 16, NULL, NULL, NULL),
  -- Sachet
  (87, 16, NULL, NULL, NULL),
  -- Whipped Dream
  (88, 16, NULL, NULL, NULL),
  -- Other Items
  -- Fire Memory
  (40, 16, NULL, NULL, NULL),
  -- Water Memory
  (41, 16, NULL, NULL, NULL),
  -- Electric Memory
  (42, 16, NULL, NULL, NULL),
  -- Grass Memory
  (43, 16, NULL, NULL, NULL),
  -- Ice Memory
  (44, 16, NULL, NULL, NULL),
  -- Fighting Memory
  (45, 16, NULL, NULL, NULL),
  -- Poison Memory
  (46, 16, NULL, NULL, NULL),
  -- Ground Memory
  (47, 16, NULL, NULL, NULL),
  -- Flying Memory
  (48, 16, NULL, NULL, NULL),
  -- Psychic Memory
  (49, 16, NULL, NULL, NULL),
  -- Bug Memory
  (50, 16, NULL, NULL, NULL),
  -- Rock Memory
  (51, 16, NULL, NULL, NULL),
  -- Ghost Memory
  (52, 16, NULL, NULL, NULL),
  -- Dragon Memory
  (53, 16, NULL, NULL, NULL),
  -- Dark Memory
  (54, 16, NULL, NULL, NULL),
  -- Steel Memory
  (55, 16, NULL, NULL, NULL),
  -- Fairy Memory
  (56, 16, NULL, NULL, NULL),
  -- Poke Balls
  -- Poke Ball
  (117, 16, NULL, NULL, NULL),
  -- Great Ball
  (118, 16, NULL, NULL, NULL),
  -- Ultra Ball
  (119, 16, NULL, NULL, NULL),
  -- Master Ball
  (120, 16, NULL, NULL, NULL),
  -- Safari Ball
  (121, 16, NULL, NULL, 'Safari Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Fast Ball
  (122, 16, NULL, NULL, NULL),
  -- Level Ball
  (123, 16, NULL, NULL, NULL),
  -- Lure Ball
  (124, 16, NULL, NULL, NULL),
  -- Heavy Ball
  (125, 16, NULL, NULL, NULL),
  -- Love Ball
  (126, 16, NULL, NULL, NULL),
  -- Friend Ball
  (127, 16, NULL, NULL, NULL),
  -- Moon Ball
  (128, 16, NULL, NULL, NULL),
  -- Sport Ball
  (129, 16, NULL, NULL, 'Sport Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Net Ball
  (130, 16, NULL, NULL, NULL),
  -- Dive Ball
  (131, 16, NULL, NULL, NULL),
  -- Nest Ball
  (132, 16, NULL, NULL, NULL),
  -- Repeat Ball
  (133, 16, NULL, NULL, NULL),
  -- Timer Ball
  (134, 16, NULL, NULL, NULL),
  -- Luxury Ball
  (135, 16, NULL, NULL, NULL),
  -- Premier Ball
  (136, 16, NULL, NULL, NULL),
  -- Dusk Ball
  (137, 16, NULL, NULL, NULL),
  -- Heal Ball
  (138, 16, NULL, NULL, NULL),
  -- Quick Ball
  (139, 16, NULL, NULL, NULL),
  -- Cherish Ball
  (140, 16, NULL, NULL, 'Cherish Ball comes only with event Pokémon in this scope. The ball itself cannot be obtained.'),
  -- Dream Ball
  (141, 16, NULL, NULL, 'Dream Ball exists in this scope only on Pokémon brought in by transfer or trade.'),
  -- Beast Ball
  (142, 16, NULL, NULL, NULL),
  -- Fossils
  -- Helix Fossil
  (153, 16, NULL, NULL, NULL),
  -- Dome Fossil
  (154, 16, NULL, NULL, NULL),
  -- Root Fossil
  (156, 16, NULL, NULL, NULL),
  -- Claw Fossil
  (157, 16, NULL, NULL, NULL),
  -- Skull Fossil
  (159, 16, NULL, NULL, NULL),
  -- Armor Fossil
  (158, 16, NULL, NULL, NULL),
  -- Cover Fossil
  (160, 16, NULL, NULL, NULL),
  -- Plume Fossil
  (161, 16, NULL, NULL, NULL),
  -- Jaw Fossil
  (162, 16, NULL, NULL, NULL),
  -- Sail Fossil
  (163, 16, NULL, NULL, NULL),
  -- Modern Berries
  -- Cheri Berry
  (178, 16, NULL, NULL, NULL),
  -- Chesto Berry
  (179, 16, NULL, NULL, NULL),
  -- Pecha Berry
  (180, 16, NULL, NULL, NULL),
  -- Rawst Berry
  (181, 16, NULL, NULL, NULL),
  -- Aspear Berry
  (182, 16, NULL, NULL, NULL),
  -- Leppa Berry
  (183, 16, NULL, NULL, NULL),
  -- Oran Berry
  (184, 16, NULL, NULL, NULL),
  -- Persim Berry
  (185, 16, NULL, NULL, NULL),
  -- Lum Berry
  (186, 16, NULL, NULL, NULL),
  -- Sitrus Berry
  (187, 16, NULL, NULL, NULL),
  -- Figy Berry
  (188, 16, NULL, NULL, NULL),
  -- Wiki Berry
  (189, 16, NULL, NULL, NULL),
  -- Mago Berry
  (190, 16, NULL, NULL, NULL),
  -- Aguav Berry
  (191, 16, NULL, NULL, NULL),
  -- Iapapa Berry
  (192, 16, NULL, NULL, NULL),
  -- Bluk Berry
  (194, 16, NULL, NULL, NULL),
  -- Pinap Berry
  (197, 16, NULL, NULL, NULL),
  -- Pomeg Berry
  (198, 16, NULL, NULL, NULL),
  -- Kelpsy Berry
  (199, 16, NULL, NULL, NULL),
  -- Qualot Berry
  (200, 16, NULL, NULL, NULL),
  -- Hondew Berry
  (201, 16, NULL, NULL, NULL),
  -- Grepa Berry
  (202, 16, NULL, NULL, NULL),
  -- Tamato Berry
  (203, 16, NULL, NULL, NULL),
  -- Occa Berry
  (213, 16, NULL, NULL, NULL),
  -- Passho Berry
  (214, 16, NULL, NULL, NULL),
  -- Wacan Berry
  (215, 16, NULL, NULL, NULL),
  -- Rindo Berry
  (216, 16, NULL, NULL, NULL),
  -- Yache Berry
  (217, 16, NULL, NULL, NULL),
  -- Chople Berry
  (218, 16, NULL, NULL, NULL),
  -- Kebia Berry
  (219, 16, NULL, NULL, NULL),
  -- Shuca Berry
  (220, 16, NULL, NULL, NULL),
  -- Coba Berry
  (221, 16, NULL, NULL, NULL),
  -- Payapa Berry
  (222, 16, NULL, NULL, NULL),
  -- Tanga Berry
  (223, 16, NULL, NULL, NULL),
  -- Charti Berry
  (224, 16, NULL, NULL, NULL),
  -- Kasib Berry
  (225, 16, NULL, NULL, NULL),
  -- Haban Berry
  (226, 16, NULL, NULL, NULL),
  -- Colbur Berry
  (227, 16, NULL, NULL, NULL),
  -- Babiri Berry
  (228, 16, NULL, NULL, NULL),
  -- Chilan Berry
  (229, 16, NULL, NULL, NULL),
  -- Liechi Berry
  (230, 16, NULL, NULL, NULL),
  -- Ganlon Berry
  (231, 16, NULL, NULL, NULL),
  -- Salac Berry
  (232, 16, NULL, NULL, NULL),
  -- Petaya Berry
  (233, 16, NULL, NULL, NULL),
  -- Apicot Berry
  (234, 16, NULL, NULL, NULL),
  -- Lansat Berry
  (235, 16, NULL, NULL, NULL),
  -- Starf Berry
  (236, 16, NULL, NULL, NULL),
  -- Roseli Berry
  (242, 16, NULL, NULL, NULL),
  -- Kee Berry
  (243, 16, NULL, NULL, NULL),
  -- Maranga Berry
  (244, 16, NULL, NULL, NULL),
  -- Z-Crystals
  -- Normalium Z
  (245, 16, NULL, NULL, NULL),
  -- Aloraichium Z
  (246, 16, NULL, NULL, NULL),
  -- Decidium Z
  (247, 16, NULL, NULL, NULL),
  -- Eevium Z
  (248, 16, NULL, NULL, NULL),
  -- Incinium Z
  (249, 16, NULL, NULL, NULL),
  -- Kommonium Z
  (250, 16, NULL, NULL, NULL),
  -- Lunalium Z
  (251, 16, NULL, NULL, NULL),
  -- Lycanium Z
  (252, 16, NULL, NULL, NULL),
  -- Marshadium Z
  (253, 16, NULL, NULL, NULL),
  -- Mewnium Z
  (254, 16, NULL, NULL, NULL),
  -- Mimikium Z
  (255, 16, NULL, NULL, NULL),
  -- Pikanium Z
  (256, 16, NULL, NULL, NULL),
  -- Pikashunium Z
  (257, 16, NULL, NULL, NULL),
  -- Primarium Z
  (258, 16, NULL, NULL, NULL),
  -- Snorlium Z
  (259, 16, NULL, NULL, NULL),
  -- Solganium Z
  (260, 16, NULL, NULL, NULL),
  -- Tapunium Z
  (261, 16, NULL, NULL, NULL),
  -- Ultranecrozium Z
  (262, 16, NULL, NULL, NULL),
  -- Mega Stones
  -- Venusaurite
  (263, 16, NULL, NULL, NULL),
  -- Charizardite X
  (264, 16, NULL, NULL, NULL),
  -- Charizardite Y
  (265, 16, NULL, NULL, NULL),
  -- Blastoisinite
  (266, 16, NULL, NULL, NULL),
  -- Beedrillite
  (267, 16, NULL, NULL, NULL),
  -- Pidgeotite
  (268, 16, NULL, NULL, NULL),
  -- Alakazite
  (269, 16, NULL, NULL, NULL),
  -- Slowbronite
  (270, 16, NULL, NULL, NULL),
  -- Gengarite
  (271, 16, NULL, NULL, NULL),
  -- Kangaskhanite
  (272, 16, NULL, NULL, NULL),
  -- Pinsirite
  (273, 16, NULL, NULL, NULL),
  -- Gyaradosite
  (274, 16, NULL, NULL, NULL),
  -- Aerodactylite
  (275, 16, NULL, NULL, NULL),
  -- Mewtwonite X
  (276, 16, NULL, NULL, NULL),
  -- Mewtwonite Y
  (277, 16, NULL, NULL, NULL),
  -- Ampharosite
  (278, 16, NULL, NULL, NULL),
  -- Steelixite
  (279, 16, NULL, NULL, NULL),
  -- Scizorite
  (280, 16, NULL, NULL, NULL),
  -- Heracronite
  (281, 16, NULL, NULL, NULL),
  -- Houndoominite
  (282, 16, NULL, NULL, NULL),
  -- Tyranitarite
  (283, 16, NULL, NULL, NULL),
  -- Sceptilite
  (284, 16, NULL, NULL, NULL),
  -- Blazikenite
  (285, 16, NULL, NULL, NULL),
  -- Swampertite
  (286, 16, NULL, NULL, NULL),
  -- Gardevoirite
  (287, 16, NULL, NULL, NULL),
  -- Sablenite
  (288, 16, NULL, NULL, NULL),
  -- Mawilite
  (289, 16, NULL, NULL, NULL),
  -- Aggronite
  (290, 16, NULL, NULL, NULL),
  -- Medichamite
  (291, 16, NULL, NULL, NULL),
  -- Manectite
  (292, 16, NULL, NULL, NULL),
  -- Sharpedonite
  (293, 16, NULL, NULL, NULL),
  -- Cameruptite
  (294, 16, NULL, NULL, NULL),
  -- Altarianite
  (295, 16, NULL, NULL, NULL),
  -- Banettite
  (296, 16, NULL, NULL, NULL),
  -- Absolite
  (297, 16, NULL, NULL, NULL),
  -- Glalitite
  (298, 16, NULL, NULL, NULL),
  -- Salamencite
  (299, 16, NULL, NULL, NULL),
  -- Metagrossite
  (300, 16, NULL, NULL, NULL),
  -- Latiasite
  (301, 16, NULL, NULL, NULL),
  -- Latiosite
  (302, 16, NULL, NULL, NULL),
  -- Lopunnite
  (303, 16, NULL, NULL, NULL),
  -- Garchompite
  (304, 16, NULL, NULL, NULL),
  -- Lucarionite
  (305, 16, NULL, NULL, NULL),
  -- Abomasite
  (306, 16, NULL, NULL, NULL),
  -- Galladite
  (307, 16, NULL, NULL, NULL),
  -- Audinite
  (308, 16, NULL, NULL, NULL),
  -- Diancite
  (309, 16, NULL, NULL, NULL),
  -- General Held Items
  -- Black Belt
  (310, 16, NULL, NULL, NULL),
  -- Black Glasses
  (311, 16, NULL, NULL, NULL),
  -- Charcoal
  (312, 16, NULL, NULL, NULL),
  -- Dragon Fang
  (313, 16, NULL, NULL, NULL),
  -- Hard Stone
  (315, 16, NULL, NULL, NULL),
  -- Magnet
  (316, 16, NULL, NULL, NULL),
  -- Miracle Seed
  (317, 16, NULL, NULL, NULL),
  -- Mystic Water
  (318, 16, NULL, NULL, NULL),
  -- Never-Melt Ice
  (319, 16, NULL, NULL, NULL),
  -- Poison Barb
  (321, 16, NULL, NULL, NULL),
  -- Sharp Beak
  (323, 16, NULL, NULL, NULL),
  -- Silk Scarf
  (324, 16, NULL, NULL, NULL),
  -- Silver Powder
  (325, 16, NULL, NULL, NULL),
  -- Soft Sand
  (326, 16, NULL, NULL, NULL),
  -- Spell Tag
  (327, 16, NULL, NULL, NULL),
  -- Twisted Spoon
  (328, 16, NULL, NULL, NULL),
  -- Normal Gem
  (329, 16, NULL, NULL, NULL),
  -- Sea Incense
  (347, 16, NULL, NULL, NULL),
  -- Lax Incense
  (348, 16, NULL, NULL, NULL),
  -- Rose Incense
  (349, 16, NULL, NULL, NULL),
  -- Pure Incense
  (350, 16, NULL, NULL, NULL),
  -- Full Incense
  (351, 16, NULL, NULL, NULL),
  -- Luck Incense
  (352, 16, NULL, NULL, NULL),
  -- Odd Incense
  (353, 16, NULL, NULL, NULL),
  -- Rock Incense
  (354, 16, NULL, NULL, NULL),
  -- Wave Incense
  (355, 16, NULL, NULL, NULL),
  -- Adamant Orb
  (356, 16, NULL, NULL, NULL),
  -- Lustrous Orb
  (357, 16, NULL, NULL, NULL),
  -- Soul Dew
  (358, 16, NULL, NULL, NULL),
  -- Red Orb
  (359, 16, NULL, NULL, NULL),
  -- Blue Orb
  (360, 16, NULL, NULL, NULL),
  -- Leek
  (363, 16, NULL, NULL, NULL),
  -- Light Ball
  (364, 16, NULL, NULL, NULL),
  -- Lucky Punch
  (365, 16, NULL, NULL, NULL),
  -- Metal Powder
  (366, 16, NULL, NULL, NULL),
  -- Quick Powder
  (367, 16, NULL, NULL, NULL),
  -- Thick Club
  (368, 16, NULL, NULL, NULL),
  -- Absorb Bulb
  (371, 16, NULL, NULL, NULL),
  -- Air Balloon
  (372, 16, NULL, NULL, NULL),
  -- Assault Vest
  (373, 16, NULL, NULL, NULL),
  -- Big Root
  (375, 16, NULL, NULL, NULL),
  -- Binding Band
  (376, 16, NULL, NULL, NULL),
  -- Black Sludge
  (377, 16, NULL, NULL, NULL),
  -- Bright Powder
  (379, 16, NULL, NULL, NULL),
  -- Cell Battery
  (380, 16, NULL, NULL, NULL),
  -- Choice Band
  (381, 16, NULL, NULL, NULL),
  -- Choice Scarf
  (382, 16, NULL, NULL, NULL),
  -- Choice Specs
  (383, 16, NULL, NULL, NULL),
  -- Damp Rock
  (386, 16, NULL, NULL, NULL),
  -- Eject Button
  (387, 16, NULL, NULL, NULL),
  -- Electric Seed
  (389, 16, NULL, NULL, NULL),
  -- Eviolite
  (390, 16, NULL, NULL, NULL),
  -- Expert Belt
  (391, 16, NULL, NULL, NULL),
  -- Flame Orb
  (392, 16, NULL, NULL, NULL),
  -- Float Stone
  (393, 16, NULL, NULL, NULL),
  -- Focus Band
  (394, 16, NULL, NULL, NULL),
  -- Focus Sash
  (395, 16, NULL, NULL, NULL),
  -- Grassy Seed
  (396, 16, NULL, NULL, NULL),
  -- Grip Claw
  (397, 16, NULL, NULL, NULL),
  -- Heat Rock
  (398, 16, NULL, NULL, NULL),
  -- Icy Rock
  (400, 16, NULL, NULL, NULL),
  -- Iron Ball
  (401, 16, NULL, NULL, NULL),
  -- Lagging Tail
  (402, 16, NULL, NULL, NULL),
  -- Leftovers
  (403, 16, NULL, NULL, NULL),
  -- Life Orb
  (404, 16, NULL, NULL, NULL),
  -- Light Clay
  (405, 16, NULL, NULL, NULL),
  -- Luminous Moss
  (407, 16, NULL, NULL, NULL),
  -- Mental Herb
  (408, 16, NULL, NULL, NULL),
  -- Metronome
  (409, 16, NULL, NULL, NULL),
  -- Misty Seed
  (411, 16, NULL, NULL, NULL),
  -- Muscle Band
  (412, 16, NULL, NULL, NULL),
  -- Power Herb
  (413, 16, NULL, NULL, NULL),
  -- Protective Pads
  (414, 16, NULL, NULL, NULL),
  -- Psychic Seed
  (415, 16, NULL, NULL, NULL),
  -- Quick Claw
  (417, 16, NULL, NULL, NULL),
  -- Red Card
  (418, 16, NULL, NULL, NULL),
  -- Ring Target
  (419, 16, NULL, NULL, NULL),
  -- Rocky Helmet
  (420, 16, NULL, NULL, NULL),
  -- Safety Goggles
  (422, 16, NULL, NULL, NULL),
  -- Scope Lens
  (423, 16, NULL, NULL, NULL),
  -- Shed Shell
  (424, 16, NULL, NULL, NULL),
  -- Shell Bell
  (425, 16, NULL, NULL, NULL),
  -- Smooth Rock
  (426, 16, NULL, NULL, NULL),
  -- Snowball
  (427, 16, NULL, NULL, NULL),
  -- Sticky Barb
  (428, 16, NULL, NULL, NULL),
  -- Terrain Extender
  (429, 16, NULL, NULL, NULL),
  -- Toxic Orb
  (431, 16, NULL, NULL, NULL),
  -- Weakness Policy
  (433, 16, NULL, NULL, NULL),
  -- White Herb
  (434, 16, NULL, NULL, NULL),
  -- Wide Lens
  (435, 16, NULL, NULL, NULL),
  -- Wise Glasses
  (436, 16, NULL, NULL, NULL),
  -- Zoom Lens
  (437, 16, NULL, NULL, NULL),
  -- Power Weight
  (439, 16, NULL, NULL, NULL),
  -- Power Bracer
  (440, 16, NULL, NULL, NULL),
  -- Power Belt
  (441, 16, NULL, NULL, NULL),
  -- Power Lens
  (442, 16, NULL, NULL, NULL),
  -- Power Band
  (443, 16, NULL, NULL, NULL),
  -- Power Anklet
  (444, 16, NULL, NULL, NULL),
  -- Lucky Egg
  (446, 16, NULL, NULL, NULL),
  -- Amulet Coin
  (447, 16, NULL, NULL, NULL),
  -- Cleanse Tag
  (448, 16, NULL, NULL, NULL),
  -- Everstone
  (449, 16, NULL, NULL, NULL),
  -- Soothe Bell
  (450, 16, NULL, NULL, NULL),
  -- Smoke Ball
  (451, 16, NULL, NULL, NULL),
  -- Destiny Knot
  (452, 16, NULL, NULL, NULL),
  -- Sacred Ash
  (503, 16, NULL, NULL, NULL);

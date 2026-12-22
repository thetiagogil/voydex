-- ============================================================================
-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia evolution method and Pokémon species pages.
-- Cross-check: Serebii evolution pages and PokemonDB evolution chains.
-- Machine-readable sanity: PokeAPI evolution-chain detail fields.
-- Per game: each game's own evolution data (checked 2026-11-03); rows a
-- game lacks are scoped to the version groups that have them.
-- Scope note: official core-series Pokémon evolution edges through Generation IX.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Generation 8 evolution edge rows grouped by when the edge/form/method
-- entered the source model.
-- Table: reference.pokemon_evolution_edges
-- ============================================================================

INSERT INTO reference.pokemon_evolution_edges (from_species_id, from_form_id, to_species_id, to_form_id, version_group_id, introduced_generation_id, evolution_method_id, minimum_level, item_id, held_item_id, known_move_id, known_type_id, gender, time_of_day, location_label, requirements, condition_data, sort_order)
VALUES
  -- Magneton -> Magnezone
  (82, 8200, 462, 46200, NULL, 8, 2, NULL, 65, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Thunder Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"thunder-stone"}', 428),
  -- Magneton -> Magnezone
  (82, 8200, 462, 46200, 22, 8, 6, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Coronet Highlands', '[{"text": "Level up at Coronet Highlands", "mark": "levelUp"}]', '{"source_trigger":"level-up","location":"coronet-highlands"}', 429),
  -- Eevee -> Leafeon
  (133, 13300, 470, 47000, NULL, 8, 2, NULL, 67, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Leaf Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"leaf-stone"}', 430),
  -- Eevee -> Leafeon
  (133, 13300, 470, 47000, 22, 8, 6, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'The Heartwood', '[{"text": "Level up at The Heartwood", "mark": "levelUp"}]', '{"source_trigger":"level-up","location":"the-heartwood"}', 431),
  -- Eevee -> Glaceon
  (133, 13300, 471, 47100, NULL, 8, 2, NULL, 89, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Ice Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"ice-stone"}', 432),
  -- Eevee -> Glaceon
  (133, 13300, 471, 47100, 22, 8, 6, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Icepeak Cavern', '[{"text": "Level up at Icepeak Cavern", "mark": "levelUp"}]', '{"source_trigger":"level-up","location":"icepeak-cavern"}', 433),
  -- Eevee -> Sylveon
  (133, 13300, 700, 70000, NULL, 8, 4, NULL, NULL, NULL, NULL, 18, NULL, NULL, NULL, '[{"text": "Friendship 160+", "mark": "friendship"}, {"text": "Level up knowing a Fairy-type move", "mark": "levelUp"}]', '{"source_trigger":"level-up","known_move_type":"fairy","min_happiness":160}', 434),
  -- Nosepass -> Probopass
  (299, 29900, 476, 47600, NULL, 8, 2, NULL, 65, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Thunder Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"thunder-stone"}', 435),
  -- Nosepass -> Probopass
  (299, 29900, 476, 47600, 22, 8, 6, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Coronet Highlands', '[{"text": "Level up at Coronet Highlands", "mark": "levelUp"}]', '{"source_trigger":"level-up","location":"coronet-highlands"}', 436),
  -- Charjabug -> Vikavolt
  (737, 73700, 738, 73800, NULL, 8, 2, NULL, 65, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Thunder Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"thunder-stone"}', 437),
  -- Galarian Meowth -> Perrserker
  (52, 5202, 863, 86300, NULL, 8, 1, 28, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 28", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 438),
  -- Hisuian Growlithe -> Hisuian Arcanine
  (58, 5801, 59, 5901, NULL, 8, 2, NULL, 64, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Fire Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"fire-stone"}', 439),
  -- Kadabra -> Alakazam
  (64, 6400, 65, 6500, 22, 8, 2, NULL, 105, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Linking Cord in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","item":"linking-cord","alternate_for":"trade"}', 440),
  -- Machoke -> Machamp
  (67, 6700, 68, 6800, 22, 8, 2, NULL, 105, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Linking Cord in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","item":"linking-cord","alternate_for":"trade"}', 441),
  -- Graveler -> Golem
  (75, 7500, 76, 7600, 22, 8, 2, NULL, 105, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Linking Cord in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","item":"linking-cord","alternate_for":"trade"}', 442),
  -- Galarian Ponyta -> Galarian Rapidash
  (77, 7701, 78, 7801, NULL, 8, 1, 40, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 40", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 443),
  -- Galarian Slowpoke -> Galarian Slowbro
  (79, 7901, 80, 8002, NULL, 8, 2, NULL, 101, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Galarica Cuff", "mark": "item"}]', '{"source_trigger":"use-item","item":"galarica-cuff"}', 444),
  -- Galarian Slowpoke -> Galarian Slowking
  (79, 7901, 199, 19901, NULL, 8, 2, NULL, 102, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Galarica Wreath", "mark": "item"}]', '{"source_trigger":"use-item","item":"galarica-wreath"}', 445),
  -- Galarian Farfetch'd -> Sirfetch'd
  (83, 8301, 865, 86500, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Land three critical hits in one battle", "mark": "special"}]', '{"source_trigger":"three-critical-hits"}', 446),
  -- Haunter -> Gengar
  (93, 9300, 94, 9400, 22, 8, 2, NULL, 105, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Linking Cord in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","item":"linking-cord","alternate_for":"trade"}', 447),
  -- Onix -> Steelix
  (95, 9500, 208, 20800, 22, 8, 2, NULL, 70, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Metal Coat directly in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","alternate_for":"held_item_trade"}', 448),
  -- Hisuian Voltorb -> Hisuian Electrode
  (100, 10001, 101, 10101, NULL, 8, 2, NULL, 67, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Leaf Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"leaf-stone"}', 449),
  -- Koffing -> Galarian Weezing (Sword / Shield)
  (109, 10900, 110, 11001, 18, 8, 1, 35, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 35", "mark": "levelUp"}]', '{"source_trigger":"level-up","region":"galar"}', 450),
  -- Rhydon -> Rhyperior
  (112, 11200, 464, 46400, 22, 8, 2, NULL, 79, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Protector directly in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","alternate_for":"held_item_trade"}', 451),
  -- Galarian Mr. Mime -> Mr. Rime
  (122, 12201, 866, 86600, NULL, 8, 1, 42, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 42", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 452),
  -- Scyther -> Scizor
  (123, 12300, 212, 21200, 22, 8, 2, NULL, 70, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Metal Coat directly in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","alternate_for":"held_item_trade"}', 453),
  -- Scyther -> Kleavor
  (123, 12300, 900, 90000, 22, 8, 2, NULL, 106, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Black Augurite", "mark": "item"}]', '{"source_trigger":"use-item","item":"black-augurite"}', 454),
  -- Electabuzz -> Electivire
  (125, 12500, 466, 46600, 22, 8, 2, NULL, 80, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Electirizer directly in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","alternate_for":"held_item_trade"}', 455),
  -- Magmar -> Magmortar
  (126, 12600, 467, 46700, 22, 8, 2, NULL, 81, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Magmarizer directly in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","alternate_for":"held_item_trade"}', 456),
  -- Porygon -> Porygon2
  (137, 13700, 233, 23300, 22, 8, 2, NULL, 72, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Up-Grade directly in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","alternate_for":"held_item_trade"}', 457),
  -- Cyndaquil -> Quilava (Pokémon Legends: Arceus)
  (155, 15500, 156, 15600, 22, 8, 1, 17, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 17 in Pokémon Legends: Arceus", "mark": "levelUp"}]', '{"source_trigger":"level-up","region":"hisui"}', 458),
  -- Quilava -> Hisuian Typhlosion
  (156, 15600, 157, 15701, 22, 8, 1, 36, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 36 in Pokémon Legends: Arceus", "mark": "levelUp"}]', '{"source_trigger":"level-up","region":"hisui"}', 459),
  -- Hisuian Qwilfish -> Overqwil
  (211, 21101, 904, 90400, 22, 8, 9, NULL, NULL, NULL, 839, NULL, NULL, NULL, NULL, '[{"text": "Use Barb Barrage 20 times", "mark": "special"}]', '{"source_trigger":"strong-style-move","used_move":"barb-barrage","min_move_count":20}', 460),
  -- Hisuian Sneasel -> Sneasler
  (215, 21501, 903, 90300, NULL, 8, 7, NULL, NULL, 84, NULL, NULL, NULL, 'day', NULL, '[{"text": "Level up holding Razor Claw during the day", "mark": "levelUp", "item": true}]', '{"source_trigger":"level-up","held_item":"razor-claw"}', 461),
  -- Ursaring -> Ursaluna
  (217, 21700, 901, 90100, 22, 8, 2, NULL, 107, NULL, NULL, NULL, NULL, 'full-moon', NULL, '[{"text": "Use Peat Block", "mark": "item"}, {"text": "During a full moon", "mark": "time", "time": "night"}]', '{"source_trigger":"use-item","item":"peat-block"}', 462),
  -- Galarian Corsola -> Cursola
  (222, 22201, 864, 86400, NULL, 8, 1, 38, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 38", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 463),
  -- Porygon2 -> Porygon-Z
  (233, 23300, 474, 47400, 22, 8, 2, NULL, 82, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Dubious Disc directly in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","alternate_for":"held_item_trade"}', 464),
  -- Stantler -> Wyrdeer
  (234, 23400, 899, 89900, 22, 8, 9, NULL, NULL, NULL, 828, NULL, NULL, NULL, NULL, '[{"text": "Use Psyshield Bash 20 times", "mark": "special"}]', '{"source_trigger":"agile-style-move","used_move":"psyshield-bash","min_move_count":20}', 465),
  -- Galarian Zigzagoon -> Galarian Linoone
  (263, 26301, 264, 26401, NULL, 8, 1, 20, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 20", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 466),
  -- Galarian Linoone -> Obstagoon
  (264, 26401, 862, 86200, NULL, 8, 7, 35, NULL, NULL, NULL, NULL, NULL, 'night', NULL, '[{"text": "Level up to 35 at night", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 467),
  -- Dusclops -> Dusknoir
  (356, 35600, 477, 47700, 22, 8, 2, NULL, 83, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Reaper Cloth directly in Pokémon Legends: Arceus", "mark": "item"}]', '{"source_trigger":"use-item","alternate_for":"held_item_trade"}', 468),
  -- Mime Jr. -> Galarian Mr. Mime (Sword / Shield)
  (439, 43900, 122, 12201, 18, 8, 5, NULL, NULL, NULL, 102, NULL, NULL, NULL, NULL, '[{"text": "Level up knowing Mimic", "mark": "levelUp"}]', '{"source_trigger":"level-up","known_move":"mimic","region":"galar"}', 469),
  -- Dewott -> Hisuian Samurott
  (502, 50200, 503, 50301, 22, 8, 1, 36, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 36", "mark": "levelUp"}]', '{"source_trigger":"level-up","region":"hisui"}', 470),
  -- Petilil -> Hisuian Lilligant
  (548, 54800, 549, 54901, 22, 8, 2, NULL, 68, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Sun Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"sun-stone","region":"hisui"}', 471),
  -- Basculin (White-Striped) -> Basculegion
  (550, 55002, 902, 90200, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, 'male', NULL, NULL, '[{"text": "Male after taking 294+ recoil damage without fainting", "mark": "gender", "gender": "male"}]', '{"source_trigger":"recoil-damage","min_damage_taken":294,"target_form_rule":"male"}', 472),
  -- Basculin (White-Striped) -> Basculegion (Female)
  (550, 55002, 902, 90201, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, 'female', NULL, NULL, '[{"text": "Female after taking 294+ recoil damage without fainting", "mark": "gender", "gender": "female"}]', '{"source_trigger":"recoil-damage","min_damage_taken":294,"target_form_rule":"female"}', 473),
  -- Galarian Darumaka -> Galarian Darmanitan
  (554, 55401, 555, 55502, NULL, 8, 2, NULL, 89, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Ice Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"ice-stone"}', 474),
  -- Galarian Yamask -> Runerigus (Sword / Shield)
  (562, 56201, 867, 86700, 18, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Dusty Bowl', '[{"text": "After taking 49+ damage in one battle, then passing under the stone arch in Dusty Bowl", "mark": "location"}]', '{"source_trigger":"take-damage","min_damage_taken":49,"location":"dusty-bowl"}', 475),
  -- Hisuian Zorua -> Hisuian Zoroark
  (570, 57001, 571, 57101, NULL, 8, 1, 30, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 30", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 476),
  -- Rufflet -> Hisuian Braviary
  (627, 62700, 628, 62801, 22, 8, 1, 54, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 54", "mark": "levelUp"}]', '{"source_trigger":"level-up","region":"hisui"}', 477),
  -- Goomy -> Hisuian Sliggoo
  (704, 70400, 705, 70501, 22, 8, 1, 40, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 40", "mark": "levelUp"}]', '{"source_trigger":"level-up","region":"hisui"}', 478),
  -- Hisuian Sliggoo -> Hisuian Goodra
  (705, 70501, 706, 70601, NULL, 8, 9, 50, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 50 in rain or fog", "mark": "levelUp"}]', '{"source_trigger":"level-up","needs_overworld_rain":true}', 479),
  -- Bergmite -> Hisuian Avalugg
  (712, 71200, 713, 71301, 22, 8, 1, 37, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 37", "mark": "levelUp"}]', '{"source_trigger":"level-up","region":"hisui"}', 480),
  -- Dartrix -> Hisuian Decidueye
  (723, 72300, 724, 72401, 22, 8, 1, 36, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 36", "mark": "levelUp"}]', '{"source_trigger":"level-up","region":"hisui"}', 481),
  -- Grookey -> Thwackey
  (810, 81000, 811, 81100, NULL, 8, 1, 16, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 16", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 482),
  -- Thwackey -> Rillaboom
  (811, 81100, 812, 81200, NULL, 8, 1, 35, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 35", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 483),
  -- Scorbunny -> Raboot
  (813, 81300, 814, 81400, NULL, 8, 1, 16, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 16", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 484),
  -- Raboot -> Cinderace
  (814, 81400, 815, 81500, NULL, 8, 1, 35, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 35", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 485),
  -- Sobble -> Drizzile
  (816, 81600, 817, 81700, NULL, 8, 1, 16, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 16", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 486),
  -- Drizzile -> Inteleon
  (817, 81700, 818, 81800, NULL, 8, 1, 35, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 35", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 487),
  -- Skwovet -> Greedent
  (819, 81900, 820, 82000, NULL, 8, 1, 24, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 24", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 488),
  -- Rookidee -> Corvisquire
  (821, 82100, 822, 82200, NULL, 8, 1, 18, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 18", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 489),
  -- Corvisquire -> Corviknight
  (822, 82200, 823, 82300, NULL, 8, 1, 38, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 38", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 490),
  -- Blipbug -> Dottler
  (824, 82400, 825, 82500, NULL, 8, 1, 10, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 10", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 491),
  -- Dottler -> Orbeetle
  (825, 82500, 826, 82600, NULL, 8, 1, 30, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 30", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 492),
  -- Nickit -> Thievul
  (827, 82700, 828, 82800, NULL, 8, 1, 18, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 18", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 493),
  -- Gossifleur -> Eldegoss
  (829, 82900, 830, 83000, NULL, 8, 1, 20, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 20", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 494),
  -- Wooloo -> Dubwool
  (831, 83100, 832, 83200, NULL, 8, 1, 24, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 24", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 495),
  -- Chewtle -> Drednaw
  (833, 83300, 834, 83400, NULL, 8, 1, 22, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 22", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 496),
  -- Yamper -> Boltund
  (835, 83500, 836, 83600, NULL, 8, 1, 25, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 25", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 497),
  -- Rolycoly -> Carkol
  (837, 83700, 838, 83800, NULL, 8, 1, 18, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 18", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 498),
  -- Carkol -> Coalossal
  (838, 83800, 839, 83900, NULL, 8, 1, 34, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 34", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 499),
  -- Applin -> Flapple
  (840, 84000, 841, 84100, NULL, 8, 2, NULL, 98, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Tart Apple", "mark": "item"}]', '{"source_trigger":"use-item","item":"tart-apple"}', 500),
  -- Applin -> Appletun
  (840, 84000, 842, 84200, NULL, 8, 2, NULL, 97, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Sweet Apple", "mark": "item"}]', '{"source_trigger":"use-item","item":"sweet-apple"}', 501),
  -- Silicobra -> Sandaconda
  (843, 84300, 844, 84400, NULL, 8, 1, 36, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 36", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 502),
  -- Arrokuda -> Barraskewda
  (846, 84600, 847, 84700, NULL, 8, 1, 26, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 26", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 503),
  -- Toxel -> Toxtricity
  (848, 84800, 849, 84900, NULL, 8, 9, 30, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 30 with one of the Amped natures", "mark": "levelUp"}]', '{"source_trigger":"level-up","target_form_rule":"amped_nature_group"}', 504),
  -- Toxel -> Toxtricity (Low Key)
  (848, 84800, 849, 84901, NULL, 8, 9, 30, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 30 with one of the Low Key natures", "mark": "levelUp"}]', '{"source_trigger":"level-up","target_form_rule":"low_key_nature_group"}', 505),
  -- Sizzlipede -> Centiskorch
  (850, 85000, 851, 85100, NULL, 8, 1, 28, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 28", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 506),
  -- Clobbopus -> Grapploct
  (852, 85200, 853, 85300, NULL, 8, 5, NULL, NULL, NULL, 269, NULL, NULL, NULL, NULL, '[{"text": "Level up knowing Taunt", "mark": "levelUp"}]', '{"source_trigger":"level-up","known_move":"taunt"}', 507),
  -- Sinistea -> Polteageist
  (854, 85400, 855, 85500, NULL, 8, 2, NULL, 99, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Cracked Pot", "mark": "item"}]', '{"source_trigger":"use-item","item":"cracked-pot"}', 508),
  -- Sinistea (Antique) -> Polteageist (Antique)
  (854, 85401, 855, 85501, NULL, 8, 2, NULL, 100, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Chipped Pot on Antique Form", "mark": "item"}]', '{"source_trigger":"use-item","item":"chipped-pot","form_rule":"antique_form"}', 509),
  -- Hatenna -> Hattrem
  (856, 85600, 857, 85700, NULL, 8, 1, 32, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 32", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 510),
  -- Hattrem -> Hatterene
  (857, 85700, 858, 85800, NULL, 8, 1, 42, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 42", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 511),
  -- Impidimp -> Morgrem
  (859, 85900, 860, 86000, NULL, 8, 1, 32, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 32", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 512),
  -- Morgrem -> Grimmsnarl
  (860, 86000, 861, 86100, NULL, 8, 1, 42, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 42", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 513),
  -- Milcery -> Alcremie (Vanilla Cream)
  (868, 86800, 869, 86900, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Spin clockwise for under 5 seconds by day, holding a Sweet", "mark": "special"}]', '{"source_trigger":"spin","direction":"clockwise","seconds":"under 5","time":"day"}', 514),
  -- Snom -> Frosmoth
  (872, 87200, 873, 87300, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, 'night', NULL, '[{"text": "Friendship 160+", "mark": "friendship"}, {"text": "Level up at night", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 515),
  -- Cufant -> Copperajah
  (878, 87800, 879, 87900, NULL, 8, 1, 34, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 34", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 516),
  -- Dreepy -> Drakloak
  (885, 88500, 886, 88600, NULL, 8, 1, 50, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 50", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 517),
  -- Drakloak -> Dragapult
  (886, 88600, 887, 88700, NULL, 8, 1, 60, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 60", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 518),
  -- Kubfu -> Urshifu
  (891, 89100, 892, 89200, 19, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Clear the Tower of Darkness", "mark": "special"}]', '{"source_trigger":"tower-of-darkness"}', 519),
  -- Kubfu -> Urshifu (Rapid Strike)
  (891, 89100, 892, 89201, 19, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Clear the Tower of Waters", "mark": "special"}]', '{"source_trigger":"tower-of-waters"}', 520),
  -- Magneton -> Magnezone (Brilliant Diamond / Shining Pearl)
  (82, 8200, 462, 46200, 21, 8, 2, NULL, 65, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Thunder Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"thunder-stone"}', 601),
  -- Magneton -> Magnezone (Brilliant Diamond / Shining Pearl)
  (82, 8200, 462, 46200, 21, 8, 6, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Mt. Coronet', '[{"text": "Level up at Mt. Coronet", "mark": "levelUp"}]', '{"source_trigger":"level-up","location":"mt-coronet"}', 602),
  -- Eevee -> Leafeon (Brilliant Diamond / Shining Pearl)
  (133, 13300, 470, 47000, 21, 8, 2, NULL, 67, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Leaf Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"leaf-stone"}', 603),
  -- Eevee -> Leafeon (Brilliant Diamond / Shining Pearl)
  (133, 13300, 470, 47000, 21, 8, 6, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Eterna Forest', '[{"text": "Level up at Eterna Forest", "mark": "levelUp"}]', '{"source_trigger":"level-up","location":"eterna-forest"}', 604),
  -- Eevee -> Glaceon (Brilliant Diamond / Shining Pearl)
  (133, 13300, 471, 47100, 21, 8, 6, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Sinnoh Route 217', '[{"text": "Level up at Sinnoh Route 217", "mark": "levelUp"}]', '{"source_trigger":"level-up","location":"sinnoh-route-217"}', 605),
  -- Nosepass -> Probopass (Brilliant Diamond / Shining Pearl)
  (299, 29900, 476, 47600, 21, 8, 6, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Mt. Coronet', '[{"text": "Level up at Mt. Coronet", "mark": "levelUp"}]', '{"source_trigger":"level-up","location":"mt-coronet"}', 606),
  -- Feebas -> Milotic (Brilliant Diamond / Shining Pearl)
  (349, 34900, 350, 35000, 21, 8, 1, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with beauty 170+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_beauty":170}', 607),
  -- Magneton -> Magnezone (Legends: Arceus)
  (82, 8200, 462, 46200, 22, 8, 2, NULL, 65, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Thunder Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"thunder-stone"}', 608),
  -- Eevee -> Leafeon (Legends: Arceus)
  (133, 13300, 470, 47000, 22, 8, 2, NULL, 67, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Leaf Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"leaf-stone"}', 609),
  -- Eevee -> Glaceon (Legends: Arceus)
  (133, 13300, 471, 47100, 22, 8, 2, NULL, 89, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Ice Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"ice-stone"}', 610),
  -- Nosepass -> Probopass (Legends: Arceus)
  (299, 29900, 476, 47600, 22, 8, 2, NULL, 65, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Thunder Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"thunder-stone"}', 611),
  -- Kadabra -> Alakazam (Legends: Arceus)
  (64, 6400, 65, 6500, 22, 8, 3, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Trade", "mark": "trade"}]', '{"source_trigger":"trade"}', 612),
  -- Machoke -> Machamp (Legends: Arceus)
  (67, 6700, 68, 6800, 22, 8, 3, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Trade", "mark": "trade"}]', '{"source_trigger":"trade"}', 613),
  -- Graveler -> Golem (Legends: Arceus)
  (75, 7500, 76, 7600, 22, 8, 3, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Trade", "mark": "trade"}]', '{"source_trigger":"trade"}', 614),
  -- Haunter -> Gengar (Legends: Arceus)
  (93, 9300, 94, 9400, 22, 8, 3, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Trade", "mark": "trade"}]', '{"source_trigger":"trade"}', 615),
  -- Rockruff -> Lycanroc
  (744, 74400, 745, 74500, NULL, 8, 7, 25, NULL, NULL, NULL, NULL, NULL, 'day', NULL, '[{"text": "Level up to 25 during the day", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 616),
  -- Rockruff -> Lycanroc (Midnight)
  (744, 74400, 745, 74501, NULL, 8, 7, 25, NULL, NULL, NULL, NULL, NULL, 'night', NULL, '[{"text": "Level up to 25 at night", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 617),
  -- Cosmoem -> Solgaleo
  (790, 79000, 791, 79100, NULL, 8, 1, 53, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 53 in Sword", "mark": "levelUp"}]', '{"source_trigger":"level-up","version":"sword"}', 618),
  -- Cosmoem -> Lunala
  (790, 79000, 792, 79200, NULL, 8, 1, 53, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 53 in Shield", "mark": "levelUp"}]', '{"source_trigger":"level-up","version":"shield"}', 619),
  -- Milcery -> Alcremie (Ruby Cream)
  (868, 86800, 869, 86902, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Spin counterclockwise for under 5 seconds by day, holding a Sweet", "mark": "special"}]', '{"source_trigger":"spin","direction":"counterclockwise","seconds":"under 5","time":"day"}', 620),
  -- Milcery -> Alcremie (Matcha Cream)
  (868, 86800, 869, 86903, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Spin clockwise for under 5 seconds by night, holding a Sweet", "mark": "special"}]', '{"source_trigger":"spin","direction":"clockwise","seconds":"under 5","time":"night"}', 621),
  -- Milcery -> Alcremie (Mint Cream)
  (868, 86800, 869, 86904, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Spin counterclockwise for over 5 seconds by night, holding a Sweet", "mark": "special"}]', '{"source_trigger":"spin","direction":"counterclockwise","seconds":"over 5","time":"night"}', 622),
  -- Milcery -> Alcremie (Lemon Cream)
  (868, 86800, 869, 86905, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Spin clockwise for over 5 seconds by night, holding a Sweet", "mark": "special"}]', '{"source_trigger":"spin","direction":"clockwise","seconds":"over 5","time":"night"}', 623),
  -- Milcery -> Alcremie (Salted Cream)
  (868, 86800, 869, 86906, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Spin counterclockwise for under 5 seconds by night, holding a Sweet", "mark": "special"}]', '{"source_trigger":"spin","direction":"counterclockwise","seconds":"under 5","time":"night"}', 624),
  -- Milcery -> Alcremie (Ruby Swirl)
  (868, 86800, 869, 86907, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Spin counterclockwise for over 5 seconds by day, holding a Sweet", "mark": "special"}]', '{"source_trigger":"spin","direction":"counterclockwise","seconds":"over 5","time":"day"}', 625),
  -- Milcery -> Alcremie (Caramel Swirl)
  (868, 86800, 869, 86908, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Spin clockwise for over 5 seconds by day, holding a Sweet", "mark": "special"}]', '{"source_trigger":"spin","direction":"clockwise","seconds":"over 5","time":"day"}', 626),
  -- Milcery -> Alcremie (Rainbow Swirl)
  (868, 86800, 869, 86909, NULL, 8, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Spin for over 10 seconds in the evening, holding a Sweet", "mark": "special"}]', '{"source_trigger":"spin","seconds":"over 10","time":"evening"}', 627),
  -- Golbat -> Crobat
  (42, 4200, 169, 16900, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 638),
  -- Chansey -> Blissey
  (113, 11300, 242, 24200, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 639),
  -- Eevee -> Espeon
  (133, 13300, 196, 19600, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, 'day', NULL, '[{"text": "Friendship 160+", "mark": "friendship"}, {"text": "Level up during the day", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 640),
  -- Eevee -> Umbreon
  (133, 13300, 197, 19700, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, 'night', NULL, '[{"text": "Friendship 160+", "mark": "friendship"}, {"text": "Level up at night", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 641),
  -- Pichu -> Pikachu
  (172, 17200, 25, 2500, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 642),
  -- Cleffa -> Clefairy
  (173, 17300, 35, 3500, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 643),
  -- Igglybuff -> Jigglypuff
  (174, 17400, 39, 3900, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 644),
  -- Togepi -> Togetic
  (175, 17500, 176, 17600, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 645),
  -- Azurill -> Marill
  (298, 29800, 183, 18300, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 646),
  -- Budew -> Roselia
  (406, 40600, 315, 31500, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, 'day', NULL, '[{"text": "Friendship 160+", "mark": "friendship"}, {"text": "Level up during the day", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 647),
  -- Buneary -> Lopunny
  (427, 42700, 428, 42800, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 648),
  -- Chingling -> Chimecho
  (433, 43300, 358, 35800, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, 'night', NULL, '[{"text": "Friendship 160+", "mark": "friendship"}, {"text": "Level up at night", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 649),
  -- Munchlax -> Snorlax
  (446, 44600, 143, 14300, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 650),
  -- Riolu -> Lucario
  (447, 44700, 448, 44800, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, 'day', NULL, '[{"text": "Friendship 160+", "mark": "friendship"}, {"text": "Level up during the day", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 651),
  -- Woobat -> Swoobat
  (527, 52700, 528, 52800, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 652),
  -- Swadloon -> Leavanny
  (541, 54100, 542, 54200, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 653),
  -- Alolan Meowth -> Alolan Persian
  (52, 5201, 53, 5301, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 654),
  -- Type: Null -> Silvally
  (772, 77200, 773, 77300, NULL, 8, 4, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with friendship 160+", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_happiness":160}', 655),
  -- Happiny -> Chansey (Legends: Arceus)
  (440, 44000, 113, 11300, 22, 8, 2, NULL, 78, NULL, NULL, NULL, NULL, 'day', NULL, '[{"text": "Use Oval Stone during the day", "mark": "item"}]', '{"source_trigger":"use-item","item":"oval-stone","alternate_for":"held_item_level_up"}', 656),
  -- Gligar -> Gliscor (Legends: Arceus)
  (207, 20700, 472, 47200, 22, 8, 2, NULL, 85, NULL, NULL, NULL, NULL, 'night', NULL, '[{"text": "Use Razor Fang at night", "mark": "item"}]', '{"source_trigger":"use-item","item":"razor-fang","alternate_for":"held_item_level_up"}', 657),
  -- Sneasel -> Weavile (Legends: Arceus)
  (215, 21500, 461, 46100, 22, 8, 2, NULL, 84, NULL, NULL, NULL, NULL, 'night', NULL, '[{"text": "Use Razor Claw at night", "mark": "item"}]', '{"source_trigger":"use-item","item":"razor-claw","alternate_for":"held_item_level_up"}', 658),
  -- Hisuian Sneasel -> Sneasler (Legends: Arceus)
  (215, 21501, 903, 90300, 22, 8, 2, NULL, 84, NULL, NULL, NULL, NULL, 'day', NULL, '[{"text": "Use Razor Claw during the day", "mark": "item"}]', '{"source_trigger":"use-item","item":"razor-claw","alternate_for":"held_item_level_up"}', 659);

-- ============================================================================

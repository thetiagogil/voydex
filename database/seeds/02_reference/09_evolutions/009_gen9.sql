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
-- Generation 9 evolution edge rows grouped by when the edge/form/method
-- entered the source model.
-- Table: reference.pokemon_evolution_edges
-- ============================================================================

INSERT INTO reference.pokemon_evolution_edges (from_species_id, from_form_id, to_species_id, to_form_id, version_group_id, introduced_generation_id, evolution_method_id, minimum_level, item_id, held_item_id, known_move_id, known_type_id, gender, time_of_day, location_label, requirements, condition_data, sort_order)
VALUES
  -- Primeape -> Annihilape
  (57, 5700, 979, 97900, NULL, 9, 9, NULL, NULL, NULL, 889, NULL, NULL, NULL, NULL, '[{"text": "Use Rage Fist 20 times", "mark": "special"}]', '{"source_trigger":"use-move","used_move":"rage-fist","min_move_count":20}', 521),
  -- Paldean Wooper -> Clodsire
  (194, 19401, 980, 98000, NULL, 9, 1, 20, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 20", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 522),
  -- Girafarig -> Farigiraf
  (203, 20300, 981, 98100, NULL, 9, 5, NULL, NULL, NULL, 888, NULL, NULL, NULL, NULL, '[{"text": "Level up knowing Twin Beam", "mark": "levelUp"}]', '{"source_trigger":"level-up","known_move":"twin-beam"}', 523),
  -- Dunsparce -> Dudunsparce
  (206, 20600, 982, 98200, NULL, 9, 5, NULL, NULL, NULL, 887, NULL, NULL, NULL, NULL, '[{"text": "Level up knowing Hyper Drill", "mark": "levelUp"}, {"text": "Usually (99 in 100)", "mark": "special"}]', '{"source_trigger":"level-up","known_move":"hyper-drill","target_form_rule":"common_two_segment","chance_percent":99}', 524),
  -- Dunsparce -> Dudunsparce (Three-Segment)
  (206, 20600, 982, 98201, NULL, 9, 5, NULL, NULL, NULL, 887, NULL, NULL, NULL, NULL, '[{"text": "Level up knowing Hyper Drill", "mark": "levelUp"}, {"text": "Rarely (1 in 100)", "mark": "special"}]', '{"source_trigger":"level-up","known_move":"hyper-drill","target_form_rule":"rare_three_segment","chance_percent":1}', 525),
  -- Bisharp -> Kingambit
  (625, 62500, 983, 98300, NULL, 9, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Defeat three Bisharp holding Leader''s Crest", "mark": "special"}]', '{"source_trigger":"three-defeated-bisharp"}', 526),
  -- Crabrawler -> Crabominable
  (739, 73900, 740, 74000, NULL, 9, 2, NULL, 89, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Ice Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"ice-stone"}', 527),
  -- Applin -> Dipplin
  (840, 84000, 1011, 101100, NULL, 9, 2, NULL, 112, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Syrupy Apple", "mark": "item"}]', '{"source_trigger":"use-item","item":"syrupy-apple"}', 528),
  -- Duraludon -> Archaludon
  (884, 88400, 1018, 101800, NULL, 9, 2, NULL, 115, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Metal Alloy", "mark": "item"}]', '{"source_trigger":"use-item","item":"metal-alloy"}', 529),
  -- Hisuian Qwilfish -> Overqwil
  (211, 21101, 904, 90400, NULL, 9, 5, NULL, NULL, NULL, 839, NULL, NULL, NULL, NULL, '[{"text": "Level up knowing Barb Barrage", "mark": "levelUp"}]', '{"source_trigger":"level-up","known_move":"barb-barrage"}', 530),
  -- Kubfu -> Urshifu
  (891, 89100, 892, 89200, 23, 9, 2, NULL, 103, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Scroll of Darkness", "mark": "item"}]', '{"source_trigger":"use-item","item":"scroll-of-darkness"}', 531),
  -- Kubfu -> Urshifu (Rapid Strike)
  (891, 89100, 892, 89201, 23, 9, 2, NULL, 104, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Scroll of Waters", "mark": "item"}]', '{"source_trigger":"use-item","item":"scroll-of-waters"}', 532),
  -- Sprigatito -> Floragato
  (906, 90600, 907, 90700, NULL, 9, 1, 16, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 16", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 533),
  -- Floragato -> Meowscarada
  (907, 90700, 908, 90800, NULL, 9, 1, 36, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 36", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 534),
  -- Fuecoco -> Crocalor
  (909, 90900, 910, 91000, NULL, 9, 1, 16, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 16", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 535),
  -- Crocalor -> Skeledirge
  (910, 91000, 911, 91100, NULL, 9, 1, 36, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 36", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 536),
  -- Quaxly -> Quaxwell
  (912, 91200, 913, 91300, NULL, 9, 1, 16, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 16", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 537),
  -- Quaxwell -> Quaquaval
  (913, 91300, 914, 91400, NULL, 9, 1, 36, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 36", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 538),
  -- Lechonk -> Oinkologne
  (915, 91500, 916, 91600, NULL, 9, 8, 18, NULL, NULL, NULL, NULL, 'male', NULL, NULL, '[{"text": "Level up to 18", "mark": "levelUp"}, {"text": "Male only", "mark": "gender", "gender": "male"}]', '{"source_trigger":"level-up","target_form_rule":"male"}', 539),
  -- Lechonk -> Oinkologne (Female)
  (915, 91500, 916, 91601, NULL, 9, 8, 18, NULL, NULL, NULL, NULL, 'female', NULL, NULL, '[{"text": "Level up to 18", "mark": "levelUp"}, {"text": "Female only", "mark": "gender", "gender": "female"}]', '{"source_trigger":"level-up","target_form_rule":"female"}', 540),
  -- Tarountula -> Spidops
  (917, 91700, 918, 91800, NULL, 9, 1, 15, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 15", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 541),
  -- Nymble -> Lokix
  (919, 91900, 920, 92000, NULL, 9, 1, 24, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 24", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 542),
  -- Pawmi -> Pawmo
  (921, 92100, 922, 92200, NULL, 9, 1, 18, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 18", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 543),
  -- Pawmo -> Pawmot
  (922, 92200, 923, 92300, NULL, 9, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up after walking 1000+ steps with it out in Let''s Go", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_steps":1000,"feature":"lets-go"}', 544),
  -- Tandemaus -> Maushold
  (924, 92400, 925, 92500, NULL, 9, 9, 25, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 25 in a battle", "mark": "levelUp"}, {"text": "Usually (99 in 100)", "mark": "special"}]', '{"source_trigger":"family-group-evolution","needs_battle":true,"target_form_rule":"common_family_of_four","chance_percent":99}', 545),
  -- Tandemaus -> Maushold (Family of Three)
  (924, 92400, 925, 92501, NULL, 9, 9, 25, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 25 in a battle", "mark": "levelUp"}, {"text": "Rarely (1 in 100)", "mark": "special"}]', '{"source_trigger":"family-group-evolution","needs_battle":true,"target_form_rule":"rare_family_of_three","chance_percent":1}', 546),
  -- Fidough -> Dachsbun
  (926, 92600, 927, 92700, NULL, 9, 1, 26, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 26", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 547),
  -- Smoliv -> Dolliv
  (928, 92800, 929, 92900, NULL, 9, 1, 25, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 25", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 548),
  -- Dolliv -> Arboliva
  (929, 92900, 930, 93000, NULL, 9, 1, 35, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 35", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 549),
  -- Nacli -> Naclstack
  (932, 93200, 933, 93300, NULL, 9, 1, 24, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 24", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 550),
  -- Naclstack -> Garganacl
  (933, 93300, 934, 93400, NULL, 9, 1, 38, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 38", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 551),
  -- Charcadet -> Armarouge
  (935, 93500, 936, 93600, NULL, 9, 2, NULL, 109, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Auspicious Armor", "mark": "item"}]', '{"source_trigger":"use-item","item":"auspicious-armor"}', 552),
  -- Charcadet -> Ceruledge
  (935, 93500, 937, 93700, NULL, 9, 2, NULL, 108, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Malicious Armor", "mark": "item"}]', '{"source_trigger":"use-item","item":"malicious-armor"}', 553),
  -- Tadbulb -> Bellibolt
  (938, 93800, 939, 93900, NULL, 9, 2, NULL, 65, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Thunder Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"thunder-stone"}', 554),
  -- Wattrel -> Kilowattrel
  (940, 94000, 941, 94100, NULL, 9, 1, 25, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 25", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 555),
  -- Maschiff -> Mabosstiff
  (942, 94200, 943, 94300, NULL, 9, 1, 30, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 30", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 556),
  -- Shroodle -> Grafaiai
  (944, 94400, 945, 94500, NULL, 9, 1, 28, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 28", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 557),
  -- Bramblin -> Brambleghast
  (946, 94600, 947, 94700, NULL, 9, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up after walking 1000+ steps with it out in Let''s Go", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_steps":1000,"feature":"lets-go"}', 558),
  -- Toedscool -> Toedscruel
  (948, 94800, 949, 94900, NULL, 9, 1, 30, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 30", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 559),
  -- Capsakid -> Scovillain
  (951, 95100, 952, 95200, NULL, 9, 2, NULL, 64, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Fire Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"fire-stone"}', 560),
  -- Rellor -> Rabsca
  (953, 95300, 954, 95400, NULL, 9, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up after walking 1000+ steps with it out in Let''s Go", "mark": "levelUp"}]', '{"source_trigger":"level-up","min_steps":1000,"feature":"lets-go"}', 561),
  -- Flittle -> Espathra
  (955, 95500, 956, 95600, NULL, 9, 1, 35, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 35", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 562),
  -- Tinkatink -> Tinkatuff
  (957, 95700, 958, 95800, NULL, 9, 1, 24, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 24", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 563),
  -- Tinkatuff -> Tinkaton
  (958, 95800, 959, 95900, NULL, 9, 1, 38, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 38", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 564),
  -- Wiglett -> Wugtrio
  (960, 96000, 961, 96100, NULL, 9, 1, 26, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 26", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 565),
  -- Finizen -> Palafin
  (963, 96300, 964, 96400, NULL, 9, 9, 38, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 38 while in a Union Circle group", "mark": "levelUp"}]', '{"source_trigger":"level-up","needs_multiplayer":true,"needs_union_circle":true}', 566),
  -- Varoom -> Revavroom
  (965, 96500, 966, 96600, NULL, 9, 1, 40, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 40", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 567),
  -- Glimmet -> Glimmora
  (969, 96900, 970, 97000, NULL, 9, 1, 35, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 35", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 568),
  -- Greavard -> Houndstone
  (971, 97100, 972, 97200, NULL, 9, 7, 30, NULL, NULL, NULL, NULL, NULL, 'night', NULL, '[{"text": "Level up to 30 at night", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 569),
  -- Cetoddle -> Cetitan
  (974, 97400, 975, 97500, NULL, 9, 2, NULL, 89, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Ice Stone", "mark": "item"}]', '{"source_trigger":"use-item","item":"ice-stone"}', 570),
  -- Frigibax -> Arctibax
  (996, 99600, 997, 99700, NULL, 9, 1, 35, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 35", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 571),
  -- Arctibax -> Baxcalibur
  (997, 99700, 998, 99800, NULL, 9, 1, 54, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 54", "mark": "levelUp"}]', '{"source_trigger":"level-up"}', 572),
  -- Gimmighoul -> Gholdengo
  (999, 99900, 1000, 100000, NULL, 9, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with 999 Gimmighoul Coins", "mark": "levelUp"}]', '{"source_trigger":"level-up","currency":"gimmighoul-coin","min_count":999}', 573),
  -- Dipplin -> Hydrapple
  (1011, 101100, 1019, 101900, NULL, 9, 5, NULL, NULL, NULL, 913, NULL, NULL, NULL, NULL, '[{"text": "Level up knowing Dragon Cheer", "mark": "levelUp"}]', '{"source_trigger":"level-up","known_move":"dragon-cheer"}', 574),
  -- Poltchageist -> Sinistcha
  (1012, 101200, 1013, 101300, NULL, 9, 2, NULL, 113, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Unremarkable Teacup", "mark": "item"}]', '{"source_trigger":"use-item","item":"unremarkable-teacup"}', 575),
  -- Poltchageist (Artisan) -> Sinistcha (Masterpiece)
  (1012, 101201, 1013, 101301, NULL, 9, 2, NULL, 114, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Masterpiece Teacup", "mark": "item"}]', '{"source_trigger":"use-item","item":"masterpiece-teacup"}', 576),
  -- Cosmoem -> Solgaleo
  (790, 79000, 791, 79100, NULL, 9, 1, 53, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 53 in Scarlet", "mark": "levelUp"}]', '{"source_trigger":"level-up","version":"scarlet"}', 628),
  -- Cosmoem -> Lunala
  (790, 79000, 792, 79200, NULL, 9, 1, 53, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up to 53 in Violet", "mark": "levelUp"}]', '{"source_trigger":"level-up","version":"violet"}', 629),
  -- Gimmighoul (Roaming) -> Gholdengo
  (999, 99901, 1000, 100000, NULL, 9, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Level up with 999 Gimmighoul Coins", "mark": "levelUp"}]', '{"source_trigger":"level-up","currency":"gimmighoul-coin","min_count":999}', 630),
  -- Scyther -> Kleavor (Legends: Z-A)
  (123, 12300, 900, 90000, 26, 9, 2, NULL, 106, NULL, NULL, NULL, NULL, NULL, NULL, '[{"text": "Use Black Augurite", "mark": "item"}]', '{"source_trigger":"use-item","item":"black-augurite"}', 631),
  -- Galarian Yamask -> Runerigus (Legends: Z-A)
  (562, 56201, 867, 86700, 26, 9, 9, NULL, NULL, NULL, NULL, NULL, NULL, NULL, 'Coulant Waterway', '[{"text": "After taking 49+ damage without fainting, then passing under a bridge above the Coulant Waterway", "mark": "location"}]', '{"source_trigger":"take-damage","min_damage_taken":49,"location":"coulant-waterway"}', 632),
  -- Hisuian Qwilfish -> Overqwil (Legends: Z-A)
  (211, 21101, 904, 90400, 26, 9, 9, NULL, NULL, NULL, 839, NULL, NULL, NULL, NULL, '[{"text": "Land 20 hits with Barb Barrage", "mark": "special"}]', '{"source_trigger":"move-hits","used_move":"barb-barrage","min_hit_count":20}', 633);

-- ============================================================================

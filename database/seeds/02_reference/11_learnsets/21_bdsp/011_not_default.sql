-- ============================================================================
-- Source
-- ============================================================================
-- Primary: PKHeX Brilliant Diamond / Shining Pearl tables. Rotom's appliance forms share Rotom's own learnset.
-- Cross-check: Serebii.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Brilliant Diamond / Shining Pearl learnsets for non-default forms.
-- ============================================================================

INSERT INTO reference.pokemon_learnsets (
  species_id,
  form_id,
  move_id,
  version_group_id,
  game_id,
  learn_method_id,
  level_learned_at,
  source_item_id,
  move_machine_id,
  condition_summary,
  sort_order
) VALUES
  -- Rotom (Heat) - Astonish - Starting Move
  (479, 47901, 310, 21, NULL, 8, NULL, NULL, NULL, NULL, 1),
  -- Rotom (Heat) - Double Team - Starting Move
  (479, 47901, 104, 21, NULL, 8, NULL, NULL, NULL, NULL, 2),
  -- Rotom (Heat) - Thunder Shock - Level 5
  (479, 47901, 84, 21, NULL, 1, 5, NULL, NULL, NULL, 3),
  -- Rotom (Heat) - Confuse Ray - Level 10
  (479, 47901, 109, 21, NULL, 1, 10, NULL, NULL, NULL, 4),
  -- Rotom (Heat) - Charge - Level 15
  (479, 47901, 268, 21, NULL, 1, 15, NULL, NULL, NULL, 5),
  -- Rotom (Heat) - Electro Ball - Level 20
  (479, 47901, 486, 21, NULL, 1, 20, NULL, NULL, NULL, 6),
  -- Rotom (Heat) - Thunder Wave - Level 25
  (479, 47901, 86, 21, NULL, 1, 25, NULL, NULL, NULL, 7),
  -- Rotom (Heat) - Shock Wave - Level 30
  (479, 47901, 351, 21, NULL, 1, 30, NULL, NULL, NULL, 8),
  -- Rotom (Heat) - Hex - Level 35
  (479, 47901, 506, 21, NULL, 1, 35, NULL, NULL, NULL, 9),
  -- Rotom (Heat) - Substitute - Level 40
  (479, 47901, 164, 21, NULL, 1, 40, NULL, NULL, NULL, 10),
  -- Rotom (Heat) - Trick - Level 45
  (479, 47901, 271, 21, NULL, 1, 45, NULL, NULL, NULL, 11),
  -- Rotom (Heat) - Discharge - Level 50
  (479, 47901, 435, 21, NULL, 1, 50, NULL, NULL, NULL, 12),
  -- Rotom (Heat) - Uproar - Level 55
  (479, 47901, 253, 21, NULL, 1, 55, NULL, NULL, NULL, 13),
  -- Rotom (Heat) - Sunny Day - TM
  (479, 47901, 241, 21, NULL, 2, NULL, NULL, 21002011, NULL, 14),
  -- Rotom (Heat) - Light Screen - TM
  (479, 47901, 113, 21, NULL, 2, NULL, NULL, 21002016, NULL, 15),
  -- Rotom (Heat) - Protect - TM
  (479, 47901, 182, 21, NULL, 2, NULL, NULL, 21002017, NULL, 16),
  -- Rotom (Heat) - Rain Dance - TM
  (479, 47901, 240, 21, NULL, 2, NULL, NULL, 21002018, NULL, 17),
  -- Rotom (Heat) - Thunderbolt - TM
  (479, 47901, 85, 21, NULL, 2, NULL, NULL, 21002024, NULL, 18),
  -- Rotom (Heat) - Thunder - TM
  (479, 47901, 87, 21, NULL, 2, NULL, NULL, 21002025, NULL, 19),
  -- Rotom (Heat) - Shadow Ball - TM
  (479, 47901, 247, 21, NULL, 2, NULL, NULL, 21002030, NULL, 20),
  -- Rotom (Heat) - Double Team - TM
  (479, 47901, 104, 21, NULL, 2, NULL, NULL, 21002032, NULL, 21),
  -- Rotom (Heat) - Reflect - TM
  (479, 47901, 115, 21, NULL, 2, NULL, NULL, 21002033, NULL, 22),
  -- Rotom (Heat) - Shock Wave - TM
  (479, 47901, 351, 21, NULL, 2, NULL, NULL, 21002034, NULL, 23),
  -- Rotom (Heat) - Facade - TM
  (479, 47901, 263, 21, NULL, 2, NULL, NULL, 21002042, NULL, 24),
  -- Rotom (Heat) - Volt Switch - TM
  (479, 47901, 521, 21, NULL, 2, NULL, NULL, 21002043, NULL, 25),
  -- Rotom (Heat) - Rest - TM
  (479, 47901, 156, 21, NULL, 2, NULL, NULL, 21002044, NULL, 26),
  -- Rotom (Heat) - Thief - TM
  (479, 47901, 168, 21, NULL, 2, NULL, NULL, 21002046, NULL, 27),
  -- Rotom (Heat) - Charge Beam - TM
  (479, 47901, 451, 21, NULL, 2, NULL, NULL, 21002057, NULL, 28),
  -- Rotom (Heat) - Endure - TM
  (479, 47901, 203, 21, NULL, 2, NULL, NULL, 21002058, NULL, 29),
  -- Rotom (Heat) - Will-O-Wisp - TM
  (479, 47901, 261, 21, NULL, 2, NULL, NULL, 21002061, NULL, 30),
  -- Rotom (Heat) - Nasty Plot - TM
  (479, 47901, 417, 21, NULL, 2, NULL, NULL, 21002063, NULL, 31),
  -- Rotom (Heat) - Flash - TM
  (479, 47901, 148, 21, NULL, 2, NULL, NULL, 21002070, NULL, 32),
  -- Rotom (Heat) - Thunder Wave - TM
  (479, 47901, 86, 21, NULL, 2, NULL, NULL, 21002073, NULL, 33),
  -- Rotom (Heat) - Psych Up - TM
  (479, 47901, 244, 21, NULL, 2, NULL, NULL, 21002077, NULL, 34),
  -- Rotom (Heat) - Dark Pulse - TM
  (479, 47901, 399, 21, NULL, 2, NULL, NULL, 21002079, NULL, 35),
  -- Rotom (Heat) - Sleep Talk - TM
  (479, 47901, 214, 21, NULL, 2, NULL, NULL, 21002082, NULL, 36),
  -- Rotom (Heat) - Dream Eater - TM
  (479, 47901, 138, 21, NULL, 2, NULL, NULL, 21002085, NULL, 37),
  -- Rotom (Heat) - Swagger - TM
  (479, 47901, 207, 21, NULL, 2, NULL, NULL, 21002087, NULL, 38),
  -- Rotom (Heat) - Substitute - TM
  (479, 47901, 164, 21, NULL, 2, NULL, NULL, 21002090, NULL, 39),
  -- Rotom (Heat) - Overheat - Special
  (479, 47901, 315, 21, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 40),
  -- Rotom (Wash) - Astonish - Starting Move
  (479, 47902, 310, 21, NULL, 8, NULL, NULL, NULL, NULL, 1),
  -- Rotom (Wash) - Double Team - Starting Move
  (479, 47902, 104, 21, NULL, 8, NULL, NULL, NULL, NULL, 2),
  -- Rotom (Wash) - Thunder Shock - Level 5
  (479, 47902, 84, 21, NULL, 1, 5, NULL, NULL, NULL, 3),
  -- Rotom (Wash) - Confuse Ray - Level 10
  (479, 47902, 109, 21, NULL, 1, 10, NULL, NULL, NULL, 4),
  -- Rotom (Wash) - Charge - Level 15
  (479, 47902, 268, 21, NULL, 1, 15, NULL, NULL, NULL, 5),
  -- Rotom (Wash) - Electro Ball - Level 20
  (479, 47902, 486, 21, NULL, 1, 20, NULL, NULL, NULL, 6),
  -- Rotom (Wash) - Thunder Wave - Level 25
  (479, 47902, 86, 21, NULL, 1, 25, NULL, NULL, NULL, 7),
  -- Rotom (Wash) - Shock Wave - Level 30
  (479, 47902, 351, 21, NULL, 1, 30, NULL, NULL, NULL, 8),
  -- Rotom (Wash) - Hex - Level 35
  (479, 47902, 506, 21, NULL, 1, 35, NULL, NULL, NULL, 9),
  -- Rotom (Wash) - Substitute - Level 40
  (479, 47902, 164, 21, NULL, 1, 40, NULL, NULL, NULL, 10),
  -- Rotom (Wash) - Trick - Level 45
  (479, 47902, 271, 21, NULL, 1, 45, NULL, NULL, NULL, 11),
  -- Rotom (Wash) - Discharge - Level 50
  (479, 47902, 435, 21, NULL, 1, 50, NULL, NULL, NULL, 12),
  -- Rotom (Wash) - Uproar - Level 55
  (479, 47902, 253, 21, NULL, 1, 55, NULL, NULL, NULL, 13),
  -- Rotom (Wash) - Sunny Day - TM
  (479, 47902, 241, 21, NULL, 2, NULL, NULL, 21002011, NULL, 14),
  -- Rotom (Wash) - Light Screen - TM
  (479, 47902, 113, 21, NULL, 2, NULL, NULL, 21002016, NULL, 15),
  -- Rotom (Wash) - Protect - TM
  (479, 47902, 182, 21, NULL, 2, NULL, NULL, 21002017, NULL, 16),
  -- Rotom (Wash) - Rain Dance - TM
  (479, 47902, 240, 21, NULL, 2, NULL, NULL, 21002018, NULL, 17),
  -- Rotom (Wash) - Thunderbolt - TM
  (479, 47902, 85, 21, NULL, 2, NULL, NULL, 21002024, NULL, 18),
  -- Rotom (Wash) - Thunder - TM
  (479, 47902, 87, 21, NULL, 2, NULL, NULL, 21002025, NULL, 19),
  -- Rotom (Wash) - Shadow Ball - TM
  (479, 47902, 247, 21, NULL, 2, NULL, NULL, 21002030, NULL, 20),
  -- Rotom (Wash) - Double Team - TM
  (479, 47902, 104, 21, NULL, 2, NULL, NULL, 21002032, NULL, 21),
  -- Rotom (Wash) - Reflect - TM
  (479, 47902, 115, 21, NULL, 2, NULL, NULL, 21002033, NULL, 22),
  -- Rotom (Wash) - Shock Wave - TM
  (479, 47902, 351, 21, NULL, 2, NULL, NULL, 21002034, NULL, 23),
  -- Rotom (Wash) - Facade - TM
  (479, 47902, 263, 21, NULL, 2, NULL, NULL, 21002042, NULL, 24),
  -- Rotom (Wash) - Volt Switch - TM
  (479, 47902, 521, 21, NULL, 2, NULL, NULL, 21002043, NULL, 25),
  -- Rotom (Wash) - Rest - TM
  (479, 47902, 156, 21, NULL, 2, NULL, NULL, 21002044, NULL, 26),
  -- Rotom (Wash) - Thief - TM
  (479, 47902, 168, 21, NULL, 2, NULL, NULL, 21002046, NULL, 27),
  -- Rotom (Wash) - Charge Beam - TM
  (479, 47902, 451, 21, NULL, 2, NULL, NULL, 21002057, NULL, 28),
  -- Rotom (Wash) - Endure - TM
  (479, 47902, 203, 21, NULL, 2, NULL, NULL, 21002058, NULL, 29),
  -- Rotom (Wash) - Will-O-Wisp - TM
  (479, 47902, 261, 21, NULL, 2, NULL, NULL, 21002061, NULL, 30),
  -- Rotom (Wash) - Nasty Plot - TM
  (479, 47902, 417, 21, NULL, 2, NULL, NULL, 21002063, NULL, 31),
  -- Rotom (Wash) - Flash - TM
  (479, 47902, 148, 21, NULL, 2, NULL, NULL, 21002070, NULL, 32),
  -- Rotom (Wash) - Thunder Wave - TM
  (479, 47902, 86, 21, NULL, 2, NULL, NULL, 21002073, NULL, 33),
  -- Rotom (Wash) - Psych Up - TM
  (479, 47902, 244, 21, NULL, 2, NULL, NULL, 21002077, NULL, 34),
  -- Rotom (Wash) - Dark Pulse - TM
  (479, 47902, 399, 21, NULL, 2, NULL, NULL, 21002079, NULL, 35),
  -- Rotom (Wash) - Sleep Talk - TM
  (479, 47902, 214, 21, NULL, 2, NULL, NULL, 21002082, NULL, 36),
  -- Rotom (Wash) - Dream Eater - TM
  (479, 47902, 138, 21, NULL, 2, NULL, NULL, 21002085, NULL, 37),
  -- Rotom (Wash) - Swagger - TM
  (479, 47902, 207, 21, NULL, 2, NULL, NULL, 21002087, NULL, 38),
  -- Rotom (Wash) - Substitute - TM
  (479, 47902, 164, 21, NULL, 2, NULL, NULL, 21002090, NULL, 39),
  -- Rotom (Wash) - Hydro Pump - Special
  (479, 47902, 56, 21, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 40),
  -- Rotom (Frost) - Astonish - Starting Move
  (479, 47903, 310, 21, NULL, 8, NULL, NULL, NULL, NULL, 1),
  -- Rotom (Frost) - Double Team - Starting Move
  (479, 47903, 104, 21, NULL, 8, NULL, NULL, NULL, NULL, 2),
  -- Rotom (Frost) - Thunder Shock - Level 5
  (479, 47903, 84, 21, NULL, 1, 5, NULL, NULL, NULL, 3),
  -- Rotom (Frost) - Confuse Ray - Level 10
  (479, 47903, 109, 21, NULL, 1, 10, NULL, NULL, NULL, 4),
  -- Rotom (Frost) - Charge - Level 15
  (479, 47903, 268, 21, NULL, 1, 15, NULL, NULL, NULL, 5),
  -- Rotom (Frost) - Electro Ball - Level 20
  (479, 47903, 486, 21, NULL, 1, 20, NULL, NULL, NULL, 6),
  -- Rotom (Frost) - Thunder Wave - Level 25
  (479, 47903, 86, 21, NULL, 1, 25, NULL, NULL, NULL, 7),
  -- Rotom (Frost) - Shock Wave - Level 30
  (479, 47903, 351, 21, NULL, 1, 30, NULL, NULL, NULL, 8),
  -- Rotom (Frost) - Hex - Level 35
  (479, 47903, 506, 21, NULL, 1, 35, NULL, NULL, NULL, 9),
  -- Rotom (Frost) - Substitute - Level 40
  (479, 47903, 164, 21, NULL, 1, 40, NULL, NULL, NULL, 10),
  -- Rotom (Frost) - Trick - Level 45
  (479, 47903, 271, 21, NULL, 1, 45, NULL, NULL, NULL, 11),
  -- Rotom (Frost) - Discharge - Level 50
  (479, 47903, 435, 21, NULL, 1, 50, NULL, NULL, NULL, 12),
  -- Rotom (Frost) - Uproar - Level 55
  (479, 47903, 253, 21, NULL, 1, 55, NULL, NULL, NULL, 13),
  -- Rotom (Frost) - Sunny Day - TM
  (479, 47903, 241, 21, NULL, 2, NULL, NULL, 21002011, NULL, 14),
  -- Rotom (Frost) - Light Screen - TM
  (479, 47903, 113, 21, NULL, 2, NULL, NULL, 21002016, NULL, 15),
  -- Rotom (Frost) - Protect - TM
  (479, 47903, 182, 21, NULL, 2, NULL, NULL, 21002017, NULL, 16),
  -- Rotom (Frost) - Rain Dance - TM
  (479, 47903, 240, 21, NULL, 2, NULL, NULL, 21002018, NULL, 17),
  -- Rotom (Frost) - Thunderbolt - TM
  (479, 47903, 85, 21, NULL, 2, NULL, NULL, 21002024, NULL, 18),
  -- Rotom (Frost) - Thunder - TM
  (479, 47903, 87, 21, NULL, 2, NULL, NULL, 21002025, NULL, 19),
  -- Rotom (Frost) - Shadow Ball - TM
  (479, 47903, 247, 21, NULL, 2, NULL, NULL, 21002030, NULL, 20),
  -- Rotom (Frost) - Double Team - TM
  (479, 47903, 104, 21, NULL, 2, NULL, NULL, 21002032, NULL, 21),
  -- Rotom (Frost) - Reflect - TM
  (479, 47903, 115, 21, NULL, 2, NULL, NULL, 21002033, NULL, 22),
  -- Rotom (Frost) - Shock Wave - TM
  (479, 47903, 351, 21, NULL, 2, NULL, NULL, 21002034, NULL, 23),
  -- Rotom (Frost) - Facade - TM
  (479, 47903, 263, 21, NULL, 2, NULL, NULL, 21002042, NULL, 24),
  -- Rotom (Frost) - Volt Switch - TM
  (479, 47903, 521, 21, NULL, 2, NULL, NULL, 21002043, NULL, 25),
  -- Rotom (Frost) - Rest - TM
  (479, 47903, 156, 21, NULL, 2, NULL, NULL, 21002044, NULL, 26),
  -- Rotom (Frost) - Thief - TM
  (479, 47903, 168, 21, NULL, 2, NULL, NULL, 21002046, NULL, 27),
  -- Rotom (Frost) - Charge Beam - TM
  (479, 47903, 451, 21, NULL, 2, NULL, NULL, 21002057, NULL, 28),
  -- Rotom (Frost) - Endure - TM
  (479, 47903, 203, 21, NULL, 2, NULL, NULL, 21002058, NULL, 29),
  -- Rotom (Frost) - Will-O-Wisp - TM
  (479, 47903, 261, 21, NULL, 2, NULL, NULL, 21002061, NULL, 30),
  -- Rotom (Frost) - Nasty Plot - TM
  (479, 47903, 417, 21, NULL, 2, NULL, NULL, 21002063, NULL, 31),
  -- Rotom (Frost) - Flash - TM
  (479, 47903, 148, 21, NULL, 2, NULL, NULL, 21002070, NULL, 32),
  -- Rotom (Frost) - Thunder Wave - TM
  (479, 47903, 86, 21, NULL, 2, NULL, NULL, 21002073, NULL, 33),
  -- Rotom (Frost) - Psych Up - TM
  (479, 47903, 244, 21, NULL, 2, NULL, NULL, 21002077, NULL, 34),
  -- Rotom (Frost) - Dark Pulse - TM
  (479, 47903, 399, 21, NULL, 2, NULL, NULL, 21002079, NULL, 35),
  -- Rotom (Frost) - Sleep Talk - TM
  (479, 47903, 214, 21, NULL, 2, NULL, NULL, 21002082, NULL, 36),
  -- Rotom (Frost) - Dream Eater - TM
  (479, 47903, 138, 21, NULL, 2, NULL, NULL, 21002085, NULL, 37),
  -- Rotom (Frost) - Swagger - TM
  (479, 47903, 207, 21, NULL, 2, NULL, NULL, 21002087, NULL, 38),
  -- Rotom (Frost) - Substitute - TM
  (479, 47903, 164, 21, NULL, 2, NULL, NULL, 21002090, NULL, 39),
  -- Rotom (Frost) - Blizzard - Special
  (479, 47903, 59, 21, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 40),
  -- Rotom (Fan) - Astonish - Starting Move
  (479, 47904, 310, 21, NULL, 8, NULL, NULL, NULL, NULL, 1),
  -- Rotom (Fan) - Double Team - Starting Move
  (479, 47904, 104, 21, NULL, 8, NULL, NULL, NULL, NULL, 2),
  -- Rotom (Fan) - Thunder Shock - Level 5
  (479, 47904, 84, 21, NULL, 1, 5, NULL, NULL, NULL, 3),
  -- Rotom (Fan) - Confuse Ray - Level 10
  (479, 47904, 109, 21, NULL, 1, 10, NULL, NULL, NULL, 4),
  -- Rotom (Fan) - Charge - Level 15
  (479, 47904, 268, 21, NULL, 1, 15, NULL, NULL, NULL, 5),
  -- Rotom (Fan) - Electro Ball - Level 20
  (479, 47904, 486, 21, NULL, 1, 20, NULL, NULL, NULL, 6),
  -- Rotom (Fan) - Thunder Wave - Level 25
  (479, 47904, 86, 21, NULL, 1, 25, NULL, NULL, NULL, 7),
  -- Rotom (Fan) - Shock Wave - Level 30
  (479, 47904, 351, 21, NULL, 1, 30, NULL, NULL, NULL, 8),
  -- Rotom (Fan) - Hex - Level 35
  (479, 47904, 506, 21, NULL, 1, 35, NULL, NULL, NULL, 9),
  -- Rotom (Fan) - Substitute - Level 40
  (479, 47904, 164, 21, NULL, 1, 40, NULL, NULL, NULL, 10),
  -- Rotom (Fan) - Trick - Level 45
  (479, 47904, 271, 21, NULL, 1, 45, NULL, NULL, NULL, 11),
  -- Rotom (Fan) - Discharge - Level 50
  (479, 47904, 435, 21, NULL, 1, 50, NULL, NULL, NULL, 12),
  -- Rotom (Fan) - Uproar - Level 55
  (479, 47904, 253, 21, NULL, 1, 55, NULL, NULL, NULL, 13),
  -- Rotom (Fan) - Sunny Day - TM
  (479, 47904, 241, 21, NULL, 2, NULL, NULL, 21002011, NULL, 14),
  -- Rotom (Fan) - Light Screen - TM
  (479, 47904, 113, 21, NULL, 2, NULL, NULL, 21002016, NULL, 15),
  -- Rotom (Fan) - Protect - TM
  (479, 47904, 182, 21, NULL, 2, NULL, NULL, 21002017, NULL, 16),
  -- Rotom (Fan) - Rain Dance - TM
  (479, 47904, 240, 21, NULL, 2, NULL, NULL, 21002018, NULL, 17),
  -- Rotom (Fan) - Thunderbolt - TM
  (479, 47904, 85, 21, NULL, 2, NULL, NULL, 21002024, NULL, 18),
  -- Rotom (Fan) - Thunder - TM
  (479, 47904, 87, 21, NULL, 2, NULL, NULL, 21002025, NULL, 19),
  -- Rotom (Fan) - Shadow Ball - TM
  (479, 47904, 247, 21, NULL, 2, NULL, NULL, 21002030, NULL, 20),
  -- Rotom (Fan) - Double Team - TM
  (479, 47904, 104, 21, NULL, 2, NULL, NULL, 21002032, NULL, 21),
  -- Rotom (Fan) - Reflect - TM
  (479, 47904, 115, 21, NULL, 2, NULL, NULL, 21002033, NULL, 22),
  -- Rotom (Fan) - Shock Wave - TM
  (479, 47904, 351, 21, NULL, 2, NULL, NULL, 21002034, NULL, 23),
  -- Rotom (Fan) - Facade - TM
  (479, 47904, 263, 21, NULL, 2, NULL, NULL, 21002042, NULL, 24),
  -- Rotom (Fan) - Volt Switch - TM
  (479, 47904, 521, 21, NULL, 2, NULL, NULL, 21002043, NULL, 25),
  -- Rotom (Fan) - Rest - TM
  (479, 47904, 156, 21, NULL, 2, NULL, NULL, 21002044, NULL, 26),
  -- Rotom (Fan) - Thief - TM
  (479, 47904, 168, 21, NULL, 2, NULL, NULL, 21002046, NULL, 27),
  -- Rotom (Fan) - Charge Beam - TM
  (479, 47904, 451, 21, NULL, 2, NULL, NULL, 21002057, NULL, 28),
  -- Rotom (Fan) - Endure - TM
  (479, 47904, 203, 21, NULL, 2, NULL, NULL, 21002058, NULL, 29),
  -- Rotom (Fan) - Will-O-Wisp - TM
  (479, 47904, 261, 21, NULL, 2, NULL, NULL, 21002061, NULL, 30),
  -- Rotom (Fan) - Nasty Plot - TM
  (479, 47904, 417, 21, NULL, 2, NULL, NULL, 21002063, NULL, 31),
  -- Rotom (Fan) - Flash - TM
  (479, 47904, 148, 21, NULL, 2, NULL, NULL, 21002070, NULL, 32),
  -- Rotom (Fan) - Thunder Wave - TM
  (479, 47904, 86, 21, NULL, 2, NULL, NULL, 21002073, NULL, 33),
  -- Rotom (Fan) - Psych Up - TM
  (479, 47904, 244, 21, NULL, 2, NULL, NULL, 21002077, NULL, 34),
  -- Rotom (Fan) - Dark Pulse - TM
  (479, 47904, 399, 21, NULL, 2, NULL, NULL, 21002079, NULL, 35),
  -- Rotom (Fan) - Sleep Talk - TM
  (479, 47904, 214, 21, NULL, 2, NULL, NULL, 21002082, NULL, 36),
  -- Rotom (Fan) - Dream Eater - TM
  (479, 47904, 138, 21, NULL, 2, NULL, NULL, 21002085, NULL, 37),
  -- Rotom (Fan) - Swagger - TM
  (479, 47904, 207, 21, NULL, 2, NULL, NULL, 21002087, NULL, 38),
  -- Rotom (Fan) - Substitute - TM
  (479, 47904, 164, 21, NULL, 2, NULL, NULL, 21002090, NULL, 39),
  -- Rotom (Fan) - Air Slash - Special
  (479, 47904, 403, 21, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 40),
  -- Rotom (Mow) - Astonish - Starting Move
  (479, 47905, 310, 21, NULL, 8, NULL, NULL, NULL, NULL, 1),
  -- Rotom (Mow) - Double Team - Starting Move
  (479, 47905, 104, 21, NULL, 8, NULL, NULL, NULL, NULL, 2),
  -- Rotom (Mow) - Thunder Shock - Level 5
  (479, 47905, 84, 21, NULL, 1, 5, NULL, NULL, NULL, 3),
  -- Rotom (Mow) - Confuse Ray - Level 10
  (479, 47905, 109, 21, NULL, 1, 10, NULL, NULL, NULL, 4),
  -- Rotom (Mow) - Charge - Level 15
  (479, 47905, 268, 21, NULL, 1, 15, NULL, NULL, NULL, 5),
  -- Rotom (Mow) - Electro Ball - Level 20
  (479, 47905, 486, 21, NULL, 1, 20, NULL, NULL, NULL, 6),
  -- Rotom (Mow) - Thunder Wave - Level 25
  (479, 47905, 86, 21, NULL, 1, 25, NULL, NULL, NULL, 7),
  -- Rotom (Mow) - Shock Wave - Level 30
  (479, 47905, 351, 21, NULL, 1, 30, NULL, NULL, NULL, 8),
  -- Rotom (Mow) - Hex - Level 35
  (479, 47905, 506, 21, NULL, 1, 35, NULL, NULL, NULL, 9),
  -- Rotom (Mow) - Substitute - Level 40
  (479, 47905, 164, 21, NULL, 1, 40, NULL, NULL, NULL, 10),
  -- Rotom (Mow) - Trick - Level 45
  (479, 47905, 271, 21, NULL, 1, 45, NULL, NULL, NULL, 11),
  -- Rotom (Mow) - Discharge - Level 50
  (479, 47905, 435, 21, NULL, 1, 50, NULL, NULL, NULL, 12),
  -- Rotom (Mow) - Uproar - Level 55
  (479, 47905, 253, 21, NULL, 1, 55, NULL, NULL, NULL, 13),
  -- Rotom (Mow) - Sunny Day - TM
  (479, 47905, 241, 21, NULL, 2, NULL, NULL, 21002011, NULL, 14),
  -- Rotom (Mow) - Light Screen - TM
  (479, 47905, 113, 21, NULL, 2, NULL, NULL, 21002016, NULL, 15),
  -- Rotom (Mow) - Protect - TM
  (479, 47905, 182, 21, NULL, 2, NULL, NULL, 21002017, NULL, 16),
  -- Rotom (Mow) - Rain Dance - TM
  (479, 47905, 240, 21, NULL, 2, NULL, NULL, 21002018, NULL, 17),
  -- Rotom (Mow) - Thunderbolt - TM
  (479, 47905, 85, 21, NULL, 2, NULL, NULL, 21002024, NULL, 18),
  -- Rotom (Mow) - Thunder - TM
  (479, 47905, 87, 21, NULL, 2, NULL, NULL, 21002025, NULL, 19),
  -- Rotom (Mow) - Shadow Ball - TM
  (479, 47905, 247, 21, NULL, 2, NULL, NULL, 21002030, NULL, 20),
  -- Rotom (Mow) - Double Team - TM
  (479, 47905, 104, 21, NULL, 2, NULL, NULL, 21002032, NULL, 21),
  -- Rotom (Mow) - Reflect - TM
  (479, 47905, 115, 21, NULL, 2, NULL, NULL, 21002033, NULL, 22),
  -- Rotom (Mow) - Shock Wave - TM
  (479, 47905, 351, 21, NULL, 2, NULL, NULL, 21002034, NULL, 23),
  -- Rotom (Mow) - Facade - TM
  (479, 47905, 263, 21, NULL, 2, NULL, NULL, 21002042, NULL, 24),
  -- Rotom (Mow) - Volt Switch - TM
  (479, 47905, 521, 21, NULL, 2, NULL, NULL, 21002043, NULL, 25),
  -- Rotom (Mow) - Rest - TM
  (479, 47905, 156, 21, NULL, 2, NULL, NULL, 21002044, NULL, 26),
  -- Rotom (Mow) - Thief - TM
  (479, 47905, 168, 21, NULL, 2, NULL, NULL, 21002046, NULL, 27),
  -- Rotom (Mow) - Charge Beam - TM
  (479, 47905, 451, 21, NULL, 2, NULL, NULL, 21002057, NULL, 28),
  -- Rotom (Mow) - Endure - TM
  (479, 47905, 203, 21, NULL, 2, NULL, NULL, 21002058, NULL, 29),
  -- Rotom (Mow) - Will-O-Wisp - TM
  (479, 47905, 261, 21, NULL, 2, NULL, NULL, 21002061, NULL, 30),
  -- Rotom (Mow) - Nasty Plot - TM
  (479, 47905, 417, 21, NULL, 2, NULL, NULL, 21002063, NULL, 31),
  -- Rotom (Mow) - Flash - TM
  (479, 47905, 148, 21, NULL, 2, NULL, NULL, 21002070, NULL, 32),
  -- Rotom (Mow) - Thunder Wave - TM
  (479, 47905, 86, 21, NULL, 2, NULL, NULL, 21002073, NULL, 33),
  -- Rotom (Mow) - Psych Up - TM
  (479, 47905, 244, 21, NULL, 2, NULL, NULL, 21002077, NULL, 34),
  -- Rotom (Mow) - Dark Pulse - TM
  (479, 47905, 399, 21, NULL, 2, NULL, NULL, 21002079, NULL, 35),
  -- Rotom (Mow) - Sleep Talk - TM
  (479, 47905, 214, 21, NULL, 2, NULL, NULL, 21002082, NULL, 36),
  -- Rotom (Mow) - Dream Eater - TM
  (479, 47905, 138, 21, NULL, 2, NULL, NULL, 21002085, NULL, 37),
  -- Rotom (Mow) - Swagger - TM
  (479, 47905, 207, 21, NULL, 2, NULL, NULL, 21002087, NULL, 38),
  -- Rotom (Mow) - Substitute - TM
  (479, 47905, 164, 21, NULL, 2, NULL, NULL, 21002090, NULL, 39),
  -- Rotom (Mow) - Leaf Storm - Special
  (479, 47905, 437, 21, NULL, 12, NULL, NULL, NULL, 'Learned when Rotom takes this form.', 40);

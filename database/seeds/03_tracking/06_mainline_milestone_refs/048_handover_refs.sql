-- ============================================================================
-- Source
-- ============================================================================
-- Primary: the hand-over rows in 02_reference/14_locations (who gives each
-- Pokémon and when), matched to the milestone whose beat hands it over.
-- Scope: every game's milestone-to-handed-over-Pokémon references.
-- ============================================================================
-- File Scope
-- ============================================================================
-- A milestone lists only the Pokémon its own beat hands you (relation_kind
-- 'handover'), never every gift at its place: Birch's later starters on
-- Route 101 are not part of Choose Starter (#548). Each Pokémon is a gift or
-- trade row at the milestone's own place, handed over as part of that beat,
-- or at a place Story only stops at for that milestone. A Pokémon offered by
-- a choice belongs to the choice instead. A hand-over that comes later at the
-- same place (Leon's Charmander after you become Champion) links to none and
-- shows on the place only.
-- ============================================================================

INSERT INTO tracking.mainline_milestone_pokemon_refs (
  milestone_id,
  species_id,
  form_id,
  relation_kind,
  sort_order,
  notes
) VALUES
  -- Red / Blue: Silph Co. -> Lapras
  (10022, 131, 13100, 'handover', 1, NULL),
  -- Yellow: Receive Pikachu -> Pikachu
  (20001, 25, 2500, 'handover', 1, NULL),
  -- Yellow: Silph Co. -> Lapras
  (20022, 131, 13100, 'handover', 1, NULL),
  -- Crystal: Power Plant -> Magneton
  (40038, 82, 8200, 'handover', 1, NULL),
  -- Ruby / Sapphire: Weather Institute -> Castform
  (50027, 351, 35100, 'handover', 1, NULL),
  -- FireRed / LeafGreen: Silph Co. -> Lapras
  (60022, 131, 13100, 'handover', 1, NULL),
  -- Emerald: Weather Institute -> Castform
  (70032, 351, 35100, 'handover', 1, NULL),
  -- HeartGold / SoulSilver: Choose Hoenn Starter -> Beldum
  (100027, 374, 37400, 'handover', 1, NULL),
  -- HeartGold / SoulSilver: Power Plant -> Magneton
  (100047, 82, 8200, 'handover', 1, NULL),
  -- Black / White: Dreamyard -> Pansage
  (110023, 511, 51100, 'handover', 1, NULL),
  -- Black / White: Dreamyard -> Pansear
  (110023, 513, 51300, 'handover', 2, NULL),
  -- Black / White: Dreamyard -> Panpour
  (110023, 515, 51500, 'handover', 3, NULL),
  -- Omega Ruby / Alpha Sapphire: Southern Island -> Latias
  (140037, 380, 38000, 'handover', 1, NULL),
  -- Omega Ruby / Alpha Sapphire: Southern Island -> Latios
  (140037, 381, 38100, 'handover', 2, NULL),
  -- Omega Ruby / Alpha Sapphire: Weather Institute -> Castform
  (140038, 351, 35100, 'handover', 1, NULL),
  -- Let's Go, Pikachu! / Let's Go, Eevee!: Receive Partner Pokémon -> Pikachu
  (170001, 25, 2501, 'handover', 1, NULL),
  -- Let's Go, Pikachu! / Let's Go, Eevee!: Receive Partner Pokémon -> Eevee
  (170001, 133, 13301, 'handover', 2, NULL),
  -- Let's Go, Pikachu! / Let's Go, Eevee!: Silph Co. -> Lapras
  (170022, 131, 13100, 'handover', 1, NULL),
  -- Sword / Shield: Grass Badge -> Meowth
  (180003, 52, 5200, 'handover', 1, NULL),
  -- Sword / Shield: Fairy Badge -> Yamask
  (180007, 562, 56200, 'handover', 1, NULL),
  -- The Isle of Armor: Dojo Trials -> Kubfu
  (190002, 891, 89100, 'handover', 1, NULL),
  -- The Isle of Armor: Mustard -> Porygon
  (190007, 137, 13700, 'handover', 1, NULL),
  -- Legends: Arceus: Arceus -> Arceus
  (220012, 493, 49300, 'handover', 1, NULL),
  -- Scarlet / Violet: AI Professor -> Koraidon
  (230031, 1007, 100700, 'handover', 1, NULL),
  -- Scarlet / Violet: AI Professor -> Miraidon
  (230031, 1008, 100800, 'handover', 2, NULL),
  -- The Teal Mask: Bloodmoon Ursaluna -> Hisuian Growlithe
  (240007, 58, 5801, 'handover', 1, NULL),
  -- Legends: Z-A: Reach Rank Y -> Galarian Slowpoke
  (260013, 79, 7901, 'handover', 1, NULL),
  -- Legends: Z-A: Reach Rank W -> Chespin
  (260015, 650, 65000, 'handover', 1, NULL),
  -- Legends: Z-A: Reach Rank W -> Riolu
  (260015, 447, 44700, 'handover', 2, NULL),
  -- Mega Dimension: Hoopa -> Hoopa
  (270011, 720, 72000, 'handover', 1, NULL),
  -- Mega Dimension: Magearna -> Magearna
  (270023, 801, 80100, 'handover', 1, NULL);

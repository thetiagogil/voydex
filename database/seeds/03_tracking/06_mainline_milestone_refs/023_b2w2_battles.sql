-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, Black 2 / White 2, and First partner Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and Pokémon Database.
-- Team Plasma (Zinzolin, the Shadow Triad) and Hugh's partner teams: Bulbapedia's trainer
-- and Plasma Frigate pages (Normal Mode levels), cross-checked with Serebii's Pokéarth.
-- N at N's Castle after the credits: Bulbapedia's N page, cross-checked with Serebii.
-- He brings Zekrom (Black 2) or Reshiram (White 2); his later seasonal teams are
-- rematches and stay out.
-- Scope: Pokémon Black 2 / White 2 Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Black 2 / White 2 Story battle, in Red / Blue's pattern. The Pokémon
-- League holds its six battles in the order they are fought: Hugh in Victory
-- Road, the Elite Four, then Champion Iris. A Gym lists only its own battle
-- and the battles on the way to it. The Driftveil Tournament's battles are
-- fought with three Pokémon. A battle that is a milestone names it, in the
-- order it is fought there. A battle fought on the way sits on its own step
-- of the route (13_mainline_roadmap_steps), right after the place it is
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
  -- Choose Starter: Hugh
  (12001, 12, 12016, 120001, 1, 'own-team', NULL, 'On the lookout, right after you pick.'),
  -- Floccesy Ranch, on the way: Hugh
  (12002, 12, 12016, NULL, NULL, 'own-team', NULL, 'At the gate to the pastures.'),
  -- Basic Badge: Cheren
  (12003, 12, 12001, 120003, 1, 'own-team', NULL, NULL),
  -- Toxic Badge: Roxie
  (12004, 12, 12002, 120004, 1, 'own-team', NULL, NULL),
  -- Insect Badge: Burgh
  (12005, 12, 12003, 120005, 1, 'own-team', NULL, NULL),
  -- Route 4, on the way: Colress
  (12006, 12, 12009, NULL, NULL, 'own-team', NULL, 'On your way north. He battles you for his research.'),
  -- Bolt Badge: Elesa
  (12007, 12, 12004, 120006, 1, 'own-team', NULL, NULL),
  -- Quake Badge: Clay
  (12008, 12, 12005, 120007, 1, 'own-team', NULL, NULL),
  -- Pokémon World Tournament: Hugh
  (12009, 12, 12016, 120030, 1, 'own-team', 3, 'Driftveil Tournament, first round'),
  -- Pokémon World Tournament: Colress
  (12010, 12, 12009, 120030, 2, 'own-team', 3, 'Driftveil Tournament, final. Cheren is the round in between.'),
  -- Jet Badge: Skyla
  (12011, 12, 12006, 120008, 1, 'own-team', NULL, NULL),
  -- Undella Town, on the way: Hugh
  (12012, 12, 12016, NULL, NULL, 'own-team', NULL, 'At the gate to Route 13.'),
  -- Cobalion: Cobalion
  (12013, 12, 12018, 120032, 1, 'own-team', NULL, 'Route 13, past the trees that need Cut. You can skip this battle.'),
  -- Virizion: Virizion
  (12014, 12, 12019, 120033, 1, 'own-team', NULL, 'Route 11, by the waterfall. You can skip this battle.'),
  -- Terrakion: Terrakion
  (12015, 12, 12020, 120034, 1, 'own-team', NULL, 'Route 22, in the middle of the route. You can skip this battle.'),
  -- Lacunosa Town, on the way: Zinzolin & Grunt
  (12016, 12, 12035, NULL, NULL, 'own-team', NULL, 'A Multi Battle with Hugh at your side.'),
  -- Legend Badge: Drayden
  (12017, 12, 12007, 120009, 1, 'own-team', NULL, NULL),
  -- Opelucid City: Zinzolin
  (12018, 12, 12034, 120031, 1, 'own-team', NULL, 'In front of the Gym, after the three Grunts'),
  -- Opelucid City: Shadow (Absol)
  (12019, 12, 12036, 120031, 2, 'own-team', NULL, 'After Zinzolin, when the Shadow Triad takes the DNA Splicers'),
  -- Wave Badge: Marlon
  (12020, 12, 12008, 120010, 1, 'own-team', NULL, NULL),
  -- Plasma Frigate: Zinzolin & Grunt
  (12021, 12, 12035, 120011, 1, 'own-team', NULL, 'Off Route 21, in the command center. A Multi Battle with Hugh at your side.'),
  -- Plasma Frigate: Zinzolin
  (12022, 12, 12034, 120011, 2, 'own-team', NULL, 'In the Giant Chasm, on the way to Colress'),
  -- Plasma Frigate: Colress
  (12023, 12, 12009, 120011, 3, 'own-team', NULL, 'In the Giant Chasm, in his cabin'),
  -- Giant Chasm: Shadow (Absol)
  (12024, 12, 12036, 120012, 1, 'own-team', NULL, 'On the frigate, the first of the three'),
  -- Giant Chasm: Shadow (Banette)
  (12025, 12, 12037, 120012, 2, 'own-team', NULL, 'On the frigate, the second'),
  -- Giant Chasm: Shadow (Accelgor)
  (12026, 12, 12038, 120012, 3, 'own-team', NULL, 'On the frigate, the third'),
  -- Giant Chasm: Kyurem
  (12027, 12, 12017, 120012, 4, 'own-team', NULL, 'Deepest cave. Black Kyurem or White Kyurem, which you can''t catch.'),
  -- Giant Chasm: Ghetsis
  (12028, 12, 12010, 120012, 5, 'own-team', NULL, 'Right after Kyurem'),
  -- Victory Road (Black 2 and White 2), on the way: Hugh
  (12029, 12, 12016, NULL, NULL, 'own-team', NULL, NULL),
  -- Pokémon League: Shauntal
  (12030, 12, 12011, 120017, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Grimsley
  (12031, 12, 12012, 120017, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Caitlin
  (12032, 12, 12013, 120017, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Marshal
  (12033, 12, 12014, 120017, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Iris
  (12034, 12, 12015, 120017, 5, 'own-team', NULL, NULL),
  -- Undella Town: Hugh
  (12035, 12, 12016, 120028, 1, 'own-team', NULL, NULL),
  -- Latios or Latias: Latios
  (12036, 12, 12021, 120020, 1, 'own-team', NULL, 'After the chase (Black 2). You can skip this battle.'),
  -- Latios or Latias: Latias
  (12037, 12, 12022, 120020, 2, 'own-team', NULL, 'After the chase (White 2). You can skip this battle.'),
  -- Uxie: Uxie
  (12038, 12, 12023, 120035, 1, 'own-team', NULL, 'Outside Nacrene Museum. You can skip this battle.'),
  -- Mesprit: Mesprit
  (12039, 12, 12024, 120036, 1, 'own-team', NULL, 'On top of Celestial Tower. You can skip this battle.'),
  -- Azelf: Azelf
  (12040, 12, 12025, 120037, 1, 'own-team', NULL, 'Route 23, past a tree that needs Cut. You can skip this battle.'),
  -- Zekrom or Reshiram: N
  (12041, 12, 12039, 120022, 1, 'own-team', NULL, 'N''s Castle, past Victory Road'),
  -- Zekrom or Reshiram: Zekrom
  (12042, 12, 12026, 120022, 2, 'own-team', NULL, 'At the top, with the Dark Stone (Black 2). You can skip this battle.'),
  -- Zekrom or Reshiram: Reshiram
  (12043, 12, 12027, 120022, 3, 'own-team', NULL, 'At the top, with the Light Stone (White 2). You can skip this battle.'),
  -- Kyurem: Kyurem
  (12044, 12, 12017, 120023, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Regirock: Regirock
  (12045, 12, 12028, 120038, 1, 'own-team', NULL, 'Rock Peak Chamber. You can skip this battle.'),
  -- Registeel: Registeel
  (12046, 12, 12029, 120039, 1, 'own-team', NULL, 'Iron Chamber. You can skip this battle.'),
  -- Regice: Regice
  (12047, 12, 12030, 120040, 1, 'own-team', NULL, 'Iceberg Chamber. You can skip this battle.'),
  -- Regigigas: Regigigas
  (12048, 12, 12031, 120025, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Heatran: Heatran
  (12049, 12, 12032, 120026, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Cresselia: Cresselia
  (12050, 12, 12033, 120027, 1, 'own-team', NULL, 'You can skip this battle.');

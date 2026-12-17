-- ============================================================================
-- Source
-- ============================================================================
-- The roadmap's own notes in 13_mainline_roadmap_steps/014_oras.sql, split by
-- game. Each game keeps only its own side of a two-version sentence, and
-- nothing else is added. Scope: Pokémon Omega Ruby / Alpha Sapphire shared
-- place steps.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Table: tracking.mainline_roadmap_step_game_notes
-- Place steps of Omega Ruby / Alpha Sapphire shared by both games whose note
-- differs between them, by their place on the roadmap (sort_order). A Play
-- reads its own game's note, so it never names the other game (#542).
-- ============================================================================
INSERT INTO tracking.mainline_roadmap_step_game_notes (
  version_group_id,
  sort_order,
  game_id,
  note
) VALUES
  -- Step 17: Petalburg Woods (Omega Ruby)
  (14, 17, 23, 'A Devon researcher is attacked by a Team Magma Grunt. Beat the Grunt and the researcher gives you an Exp. Share.'),
  -- Step 17: Petalburg Woods (Alpha Sapphire)
  (14, 17, 24, 'A Devon researcher is attacked by a Team Aqua Grunt. Beat the Grunt and the researcher gives you an Exp. Share.'),
  -- Step 67: Route 118 (Omega Ruby)
  (14, 67, 23, 'East of Mauville City, across the water. The Fisherman on the far shore gives you a Good Rod. Steven is on the beach when Latias flies down and carries you both off.'),
  -- Step 67: Route 118 (Alpha Sapphire)
  (14, 67, 24, 'East of Mauville City, across the water. The Fisherman on the far shore gives you a Good Rod. Steven is on the beach when Latios flies down and carries you both off.'),
  -- Step 84: Slateport City (Omega Ruby)
  (14, 84, 23, 'Fly to Slateport City. Captain Stern is being interviewed outside the harbour about an undersea cavern on Route 128. Maxie takes his submarine and leaves for Lilycove City.'),
  -- Step 84: Slateport City (Alpha Sapphire)
  (14, 84, 24, 'Fly to Slateport City. Captain Stern is being interviewed outside the harbour about an undersea cavern on Route 128. Archie takes his submarine and leaves for Lilycove City.'),
  -- Step 100: Sootopolis City (Omega Ruby)
  (14, 100, 23, 'A city in a crater, reached only by sea or sky. Everyone has shut themselves in. Wallace leads you and Steven to the Cave of Origin, where Maxie, Archie and their Admins hand you the Magma Suit.'),
  -- Step 100: Sootopolis City (Alpha Sapphire)
  (14, 100, 24, 'A city in a crater, reached only by sea or sky. Everyone has shut themselves in. Wallace leads you and Steven to the Cave of Origin, where Maxie, Archie and their Admins hand you the Aqua Suit.'),
  -- Step 102: Sootopolis City (Omega Ruby)
  (14, 102, 23, 'With the weather calm, Steven gives you the Eon Flute, which calls Latios to fly you over Hoenn. The Gym on the island is open, and Wallace uses Water types.'),
  -- Step 102: Sootopolis City (Alpha Sapphire)
  (14, 102, 24, 'With the weather calm, Steven gives you the Eon Flute, which calls Latias to fly you over Hoenn. The Gym on the island is open, and Wallace uses Water types.');

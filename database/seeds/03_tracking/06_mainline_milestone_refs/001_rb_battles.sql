-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge and Elite Four pages.
-- Cross-check: legacy Voydex Red / Blue tracking seeds.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii, Pokémon Database and the pret disassemblies.
-- Scope: Pokémon Red / Blue Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every required Red / Blue Story battle. The Pokémon League holds its six
-- battles in the order they are fought: Blue on Route 22, the Elite Four,
-- then Champion Blue. A battle that is a milestone names it, in the order it
-- is fought there. A battle fought on the way sits on its own step of the
-- route (13_mainline_roadmap_steps), right after the place it is fought at,
-- and leads to the next required milestone.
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
  -- Choose Starter: Blue
  (1001, 1, 1014, 10001, 1, 'own-team', NULL, 'Oak''s Lab, Pallet Town'),
  -- Route 22, on the way: Blue
  (1002, 1, 1014, NULL, NULL, 'own-team', NULL, 'Skipped if you stay off Route 22 until you beat Brock.'),
  -- Boulder Badge: Brock
  (1003, 1, 1001, 10003, 1, 'own-team', NULL, NULL),
  -- Cerulean City, on the way: Blue
  (1004, 1, 1014, NULL, NULL, 'own-team', NULL, 'At the north exit, before Nugget Bridge.'),
  -- Cascade Badge: Misty
  (1005, 1, 1002, 10005, 1, 'own-team', NULL, NULL),
  -- S.S. Anne: Blue
  (1006, 1, 1014, 10019, 1, 'own-team', NULL, 'S.S. Anne 2F, Vermilion City'),
  -- Thunder Badge: Lt. Surge
  (1007, 1, 1003, 10006, 1, 'own-team', NULL, NULL),
  -- Rainbow Badge: Erika
  (1008, 1, 1004, 10007, 1, 'own-team', NULL, NULL),
  -- Rocket Hideout: Giovanni
  (1009, 1, 1015, 10020, 1, 'own-team', NULL, 'Rocket Hideout B4F, Celadon City'),
  -- Pokémon Tower: Blue
  (1010, 1, 1014, 10021, 1, 'own-team', NULL, 'Pokémon Tower 2F, Lavender Town'),
  -- Pokémon Tower: Marowak
  (1011, 1, 1020, 10021, 2, 'own-team', NULL, 'Pokémon Tower 6F. You can''t catch it, so beat it to pass.'),
  -- Silph Co.: Blue
  (1012, 1, 1014, 10022, 1, 'own-team', NULL, 'Silph Co. 7F, Saffron City'),
  -- Silph Co.: Giovanni
  (1013, 1, 1015, 10022, 2, 'own-team', NULL, 'Silph Co. 11F, Saffron City'),
  -- Marsh Badge: Sabrina
  (1014, 1, 1006, 10009, 1, 'own-team', NULL, NULL),
  -- Soul Badge: Koga
  (1015, 1, 1005, 10008, 1, 'own-team', NULL, NULL),
  -- Zapdos: Zapdos
  (1016, 1, 1016, 10023, 1, 'own-team', NULL, 'Power Plant. You can skip this battle.'),
  -- Articuno: Articuno
  (1017, 1, 1017, 10024, 1, 'own-team', NULL, 'Seafoam Islands B4F. You can skip this battle.'),
  -- Volcano Badge: Blaine
  (1018, 1, 1007, 10011, 1, 'own-team', NULL, NULL),
  -- Earth Badge: Giovanni
  (1019, 1, 1008, 10012, 1, 'own-team', NULL, NULL),
  -- Route 22, on the way: Blue
  (1020, 1, 1014, NULL, NULL, 'own-team', NULL, NULL),
  -- Moltres: Moltres
  (1021, 1, 1018, 10025, 1, 'own-team', NULL, 'Victory Road 2F. You can skip this battle.'),
  -- Pokémon League: Lorelei
  (1022, 1, 1009, 10017, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Bruno
  (1023, 1, 1010, 10017, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Agatha
  (1024, 1, 1011, 10017, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Lance
  (1025, 1, 1012, 10017, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Blue
  (1026, 1, 1013, 10017, 5, 'own-team', NULL, NULL),
  -- Mewtwo: Mewtwo
  (1027, 1, 1019, 10026, 1, 'own-team', NULL, 'Cerulean Cave B1F. You can skip this battle.');

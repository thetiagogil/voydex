-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, Black / White, and First partner Pokémon pages.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii and Pokémon Database.
-- Scope: Pokémon Black / White Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Black / White Story battle, in Red / Blue's pattern. The Pokémon
-- League holds its nine battles in the order they are fought: Cheren on Route
-- 10, the Elite Four, Reshiram or Zekrom, N, then Ghetsis. A Gym lists only
-- its own battle and the battles on the way to it. A battle that is a
-- milestone names it, in the order it is fought there. A battle fought on the
-- way sits on its own step of the route (13_mainline_roadmap_steps), right
-- after the place it is fought at, and leads to the next required milestone.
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
  -- Choose Starter: Bianca
  (11001, 11, 11016, 110001, 1, 'own-team', NULL, 'In your room, right after you all pick.'),
  -- Choose Starter: Cheren
  (11002, 11, 11017, 110001, 2, 'own-team', NULL, 'In your room, after Bianca.'),
  -- Accumula Town, on the way: N
  (11003, 11, 11013, NULL, NULL, 'own-team', NULL, 'In the plaza, after Ghetsis''s speech.'),
  -- Route 2, on the way: Bianca
  (11004, 11, 11016, NULL, NULL, 'own-team', NULL, 'Just before Striaton City.'),
  -- Striaton City, on the way: Cheren
  (11005, 11, 11017, NULL, NULL, 'own-team', NULL, 'In the Trainers'' School.'),
  -- Trio Badge: Cilan / Chili / Cress
  (11006, 11, 11001, 110003, 1, 'own-team', NULL, NULL),
  -- Route 3, on the way: Cheren
  (11007, 11, 11017, NULL, NULL, 'own-team', NULL, 'At the fork past the Day Care.'),
  -- Nacrene City, on the way: N
  (11008, 11, 11013, NULL, NULL, 'own-team', NULL, 'Outside the museum.'),
  -- Basic Badge: Lenora
  (11009, 11, 11002, 110004, 1, 'own-team', NULL, NULL),
  -- Insect Badge: Burgh
  (11010, 11, 11003, 110005, 1, 'own-team', NULL, NULL),
  -- Castelia City, on the way: Bianca
  (11011, 11, 11016, NULL, NULL, 'own-team', NULL, 'At the gate to Route 4, after the Insect Badge.'),
  -- Route 4, on the way: Cheren
  (11012, 11, 11017, NULL, NULL, 'own-team', NULL, 'On your way north through the sand.'),
  -- Nimbasa City, on the way: N
  (11013, 11, 11013, NULL, NULL, 'own-team', NULL, 'After the Ferris wheel ride.'),
  -- Bolt Badge: Elesa
  (11014, 11, 11004, 110006, 1, 'own-team', NULL, NULL),
  -- Route 5, on the way: Cheren
  (11015, 11, 11017, NULL, NULL, 'own-team', NULL, 'Before the drawbridge.'),
  -- Quake Badge: Clay
  (11016, 11, 11005, 110007, 1, 'own-team', NULL, NULL),
  -- Driftveil City, on the way: Bianca
  (11017, 11, 11016, NULL, NULL, 'own-team', NULL, 'At the exit to Route 6, after the Quake Badge. Bianca gives you HM02 Fly afterward.'),
  -- Chargestone Cave, on the way: N
  (11018, 11, 11013, NULL, NULL, 'own-team', NULL, 'Near the exit.'),
  -- Jet Badge: Skyla
  (11019, 11, 11006, 110008, 1, 'own-team', NULL, NULL),
  -- Route 7, on the way: Cheren
  (11020, 11, 11017, NULL, NULL, 'own-team', NULL, 'At the entrance to Twist Mountain.'),
  -- Cobalion: Cobalion
  (11021, 11, 11020, 110028, 1, 'own-team', NULL, 'Mistralton Cave, Guidance Chamber. You can skip this battle.'),
  -- Terrakion: Terrakion
  (11022, 11, 11021, 110029, 1, 'own-team', NULL, 'Victory Road, Trial Chamber. You can skip this battle.'),
  -- Virizion: Virizion
  (11023, 11, 11022, 110030, 1, 'own-team', NULL, 'Pinwheel Forest, Rumination Field. You can skip this battle.'),
  -- Freeze Badge: Brycen
  (11024, 11, 11007, 110009, 1, 'own-team', NULL, NULL),
  -- Route 8, on the way: Bianca
  (11025, 11, 11016, NULL, NULL, 'own-team', NULL, 'On your way to Tubeline Bridge.'),
  -- Legend Badge: Drayden / Iris
  (11026, 11, 11008, 110010, 1, 'own-team', NULL, NULL),
  -- Roaming Tornadus or Thundurus: Tornadus
  (11027, 11, 11023, 110020, 1, 'own-team', NULL, 'Roams Unova''s routes (Black). You can skip this battle.'),
  -- Roaming Tornadus or Thundurus: Thundurus
  (11028, 11, 11024, 110020, 2, 'own-team', NULL, 'Roams Unova''s routes (White). You can skip this battle.'),
  -- Route 10, on the way: Cheren
  (11029, 11, 11017, NULL, NULL, 'own-team', NULL, 'Before the badge gates.'),
  -- Pokémon League: Shauntal
  (11030, 11, 11009, 110016, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Grimsley
  (11031, 11, 11010, 110016, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Caitlin
  (11032, 11, 11011, 110016, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Marshal
  (11033, 11, 11012, 110016, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Reshiram
  (11034, 11, 11018, 110016, 5, 'own-team', NULL, 'N''s Castle, throne room (Black). You have to catch it.'),
  -- Pokémon League: Zekrom
  (11035, 11, 11019, 110016, 6, 'own-team', NULL, 'N''s Castle, throne room (White). You have to catch it.'),
  -- Pokémon League: N
  (11036, 11, 11013, 110016, 7, 'own-team', NULL, 'N''s Castle, throne room'),
  -- Pokémon League: Ghetsis
  (11037, 11, 11014, 110016, 8, 'own-team', NULL, 'Right after N'),
  -- Champion Alder: Alder
  (11038, 11, 11015, 110017, 1, 'own-team', NULL, NULL),
  -- Kyurem: Kyurem
  (11039, 11, 11025, 110021, 1, 'own-team', NULL, 'You can skip this battle.'),
  -- Landorus: Landorus
  (11040, 11, 11026, 110022, 1, 'own-team', NULL, 'You can skip this battle.');

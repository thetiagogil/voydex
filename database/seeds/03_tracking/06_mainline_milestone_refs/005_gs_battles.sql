-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, Lance, and Red pages.
-- Cross-check: Pokémon Gold / Silver source pages.
-- Legendary encounters: Bulbapedia, cross-checked with the pret disassemblies.
-- Rocket Executives: the pret pokegold and pokecrystal disassemblies' trainer parties
-- and set moves, cross-checked with Bulbapedia's Petrel, Ariana, Archer and Proton
-- pages. The games call them Executive; the names are the ones HeartGold / SoulSilver
-- gave them, which Bulbapedia applies back to these battles. The Rocket HQ Executive
-- (Petrel) has no set moves and gets the game's default. Move order follows the game.
-- The Slowpoke Well is led by a Grunt in these games, so it has no Executive battle.
-- Scope: Pokémon Gold / Silver Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Gold / Silver Story battle, in Red / Blue's pattern. The Pokémon
-- League holds its six battles in the order they are fought: Silver in
-- Victory Road, the Elite Four, then Champion Lance. A Gym lists only its own
-- battle, so the Rocket Executives of the Mahogany hideout are on the Team
-- Rocket HQ milestone. Moon (before the Volcano Badge). A battle that is a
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
  -- Cherrygrove City, on the way: Silver
  (3001, 3, 3023, NULL, NULL, 'own-team', NULL, 'On the east side of town, on your way back with the Mystery Egg.'),
  -- Zephyr Badge: Falkner
  (3002, 3, 3001, 30003, 1, 'own-team', NULL, NULL),
  -- Hive Badge: Bugsy
  (3003, 3, 3002, 30004, 1, 'own-team', NULL, NULL),
  -- Azalea Town, on the way: Silver
  (3004, 3, 3023, NULL, NULL, 'own-team', NULL, 'At the west exit, on the way to Ilex Forest.'),
  -- Plain Badge: Whitney
  (3005, 3, 3003, 30005, 1, 'own-team', NULL, NULL),
  -- Burned Tower: Silver
  (3006, 3, 3023, 30026, 1, 'own-team', NULL, 'Burned Tower 1F. You can skip this battle.'),
  -- Roaming Raikou: Raikou
  (3007, 3, 3024, 30028, 1, 'own-team', NULL, 'Roams Johto routes (29-46) after the Burned Tower. You can skip this battle.'),
  -- Roaming Entei: Entei
  (3008, 3, 3025, 30029, 1, 'own-team', NULL, 'Roams Johto routes (29-46) after the Burned Tower. You can skip this battle.'),
  -- Roaming Suicune: Suicune
  (3009, 3, 3026, 30030, 1, 'own-team', NULL, 'Roams Johto routes (29-46) after the Burned Tower. You can skip this battle.'),
  -- Fog Badge: Morty
  (3010, 3, 3004, 30006, 1, 'own-team', NULL, NULL),
  -- Storm Badge: Chuck
  (3011, 3, 3005, 30007, 1, 'own-team', NULL, NULL),
  -- Mineral Badge: Jasmine
  (3012, 3, 3006, 30008, 1, 'own-team', NULL, NULL),
  -- Team Rocket HQ: Petrel
  (3013, 3, 3031, 30037, 1, 'own-team', NULL, 'Team Rocket HQ B3F, in the boss''s room'),
  -- Team Rocket HQ: Ariana
  (3014, 3, 3032, 30037, 2, 'own-team', NULL, 'Team Rocket HQ B2F, by the transmitter. Lance takes on the Team Rocket Grunt beside her.'),
  -- Glacier Badge: Pryce
  (3015, 3, 3007, 30009, 1, 'own-team', NULL, NULL),
  -- Goldenrod Radio Tower, on the way: Petrel
  (3016, 3, 3031, NULL, NULL, 'own-team', NULL, 'Goldenrod Radio Tower 5F, disguised as the Director'),
  -- Goldenrod Underground, on the way: Silver
  (3017, 3, 3023, NULL, NULL, 'own-team', NULL, 'In the basement, before the shutter switches.'),
  -- Radio Tower: Proton
  (3018, 3, 3034, 30027, 1, 'own-team', NULL, 'Goldenrod Radio Tower 4F'),
  -- Radio Tower: Ariana
  (3019, 3, 3032, 30027, 2, 'own-team', NULL, 'Goldenrod Radio Tower 5F'),
  -- Radio Tower: Archer
  (3020, 3, 3033, 30027, 3, 'own-team', NULL, 'Goldenrod Radio Tower 5F, in the broadcasting studio'),
  -- Ho-Oh: Ho-Oh
  (3021, 3, 3027, 30031, 1, 'own-team', NULL, 'Tin Tower roof. You can skip this battle.'),
  -- Ho-Oh: Ho-Oh
  (3022, 3, 3028, 30031, 2, 'own-team', NULL, 'Tin Tower roof. You can skip this battle.'),
  -- Lugia: Lugia
  (3023, 3, 3029, 30032, 1, 'own-team', NULL, 'Whirl Islands, Lugia''s chamber (B2F). You can skip this battle.'),
  -- Lugia: Lugia
  (3024, 3, 3030, 30032, 2, 'own-team', NULL, 'Whirl Islands, Lugia''s chamber (B2F). You can skip this battle.'),
  -- Rising Badge: Clair
  (3025, 3, 3008, 30010, 1, 'own-team', NULL, NULL),
  -- Victory Road, on the way: Silver
  (3026, 3, 3023, NULL, NULL, 'own-team', NULL, NULL),
  -- Pokémon League: Will
  (3027, 3, 3009, 30015, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Koga
  (3028, 3, 3010, 30015, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Bruno
  (3029, 3, 3011, 30015, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Karen
  (3030, 3, 3012, 30015, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Lance
  (3031, 3, 3013, 30015, 5, 'own-team', NULL, NULL),
  -- Thunder Badge: Lt. Surge
  (3032, 3, 3016, 30019, 1, 'own-team', NULL, NULL),
  -- Marsh Badge: Sabrina
  (3033, 3, 3019, 30022, 1, 'own-team', NULL, NULL),
  -- Cascade Badge: Misty
  (3034, 3, 3015, 30018, 1, 'own-team', NULL, NULL),
  -- Rainbow Badge: Erika
  (3035, 3, 3017, 30020, 1, 'own-team', NULL, NULL),
  -- Soul Badge: Janine
  (3036, 3, 3018, 30021, 1, 'own-team', NULL, NULL),
  -- Boulder Badge: Brock
  (3037, 3, 3014, 30017, 1, 'own-team', NULL, NULL),
  -- Mt. Moon, on the way: Silver
  (3038, 3, 3023, NULL, NULL, 'own-team', NULL, 'Skipped if you stay out of Mt. Moon.'),
  -- Volcano Badge: Blaine
  (3039, 3, 3020, 30023, 1, 'own-team', NULL, NULL),
  -- Earth Badge: Blue
  (3040, 3, 3021, 30024, 1, 'own-team', NULL, NULL),
  -- Red: Red
  (3041, 3, 3022, 30025, 1, 'own-team', NULL, NULL);

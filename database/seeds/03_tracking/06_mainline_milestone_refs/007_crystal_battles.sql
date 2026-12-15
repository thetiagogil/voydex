-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, Lance, and Red pages.
-- Cross-check: Pokémon Crystal source page.
-- Legendary encounters: Bulbapedia, cross-checked with the pret disassemblies.
-- Celebi: event-only on the original cartridge; the 3DS Virtual Console release gives the GS Ball after the Hall of Fame.
-- Rocket Executives: the pret pokegold and pokecrystal disassemblies' trainer parties
-- and set moves, cross-checked with Bulbapedia's Petrel, Ariana, Archer and Proton
-- pages. The games call them Executive; the names are the ones HeartGold / SoulSilver
-- gave them, which Bulbapedia applies back to these battles. The Rocket HQ Executive
-- (Petrel) has no set moves and gets the game's default. Move order follows the game.
-- The Slowpoke Well is led by a Grunt in these games, so it has no Executive battle.
-- Eusine: the pret pokecrystal disassembly's trainer party and set moves (Cianwood City).
-- Scope: Pokémon Crystal Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every Crystal Story battle, in Red / Blue's pattern. The Pokémon League
-- holds its six battles in the order they are fought: Silver in Victory Road,
-- the Elite Four, then Champion Lance. A Gym lists only its own battle, so
-- the Rocket Executives of the Mahogany hideout are on the Team Rocket HQ
-- milestone. Eusine's battle in Cianwood City can be skipped. Moon, and
-- Eusine in Cianwood City. A battle that is a milestone names it, in the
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
  -- Cherrygrove City, on the way: Silver
  (4001, 4, 4023, NULL, NULL, 'own-team', NULL, 'On the east side of town, on your way back with the Mystery Egg.'),
  -- Zephyr Badge: Falkner
  (4002, 4, 4001, 40003, 1, 'own-team', NULL, NULL),
  -- Hive Badge: Bugsy
  (4003, 4, 4002, 40004, 1, 'own-team', NULL, NULL),
  -- Azalea Town, on the way: Silver
  (4004, 4, 4023, NULL, NULL, 'own-team', NULL, 'At the west exit, on the way to Ilex Forest.'),
  -- Plain Badge: Whitney
  (4005, 4, 4003, 40005, 1, 'own-team', NULL, NULL),
  -- Burned Tower: Silver
  (4006, 4, 4023, 40026, 1, 'own-team', NULL, 'Burned Tower 1F, before the floor gives way.'),
  -- Roaming Raikou: Raikou
  (4007, 4, 4024, 40028, 1, 'own-team', NULL, 'Roams Johto routes (29-46) after the Burned Tower. You can skip this battle.'),
  -- Roaming Entei: Entei
  (4008, 4, 4025, 40029, 1, 'own-team', NULL, 'Roams Johto routes (29-46) after the Burned Tower. You can skip this battle.'),
  -- Fog Badge: Morty
  (4009, 4, 4004, 40006, 1, 'own-team', NULL, NULL),
  -- Storm Badge: Chuck
  (4010, 4, 4005, 40007, 1, 'own-team', NULL, NULL),
  -- Cianwood City, on the way: Eusine
  (4011, 4, 4034, NULL, NULL, 'own-team', NULL, 'On the north shore, once Suicune has run off. You can skip this battle.'),
  -- Mineral Badge: Jasmine
  (4012, 4, 4006, 40008, 1, 'own-team', NULL, NULL),
  -- Team Rocket HQ: Petrel
  (4013, 4, 4030, 40037, 1, 'own-team', NULL, 'Team Rocket HQ B3F, in the boss''s room'),
  -- Team Rocket HQ: Ariana
  (4014, 4, 4031, 40037, 2, 'own-team', NULL, 'Team Rocket HQ B2F, by the transmitter. Lance takes on the Team Rocket Grunt beside her.'),
  -- Glacier Badge: Pryce
  (4015, 4, 4007, 40009, 1, 'own-team', NULL, NULL),
  -- Goldenrod Radio Tower, on the way: Petrel
  (4016, 4, 4030, NULL, NULL, 'own-team', NULL, 'Goldenrod Radio Tower 5F, disguised as the Director'),
  -- Goldenrod Underground, on the way: Silver
  (4017, 4, 4023, NULL, NULL, 'own-team', NULL, 'In the basement, before the shutter switches.'),
  -- Radio Tower: Proton
  (4018, 4, 4033, 40027, 1, 'own-team', NULL, 'Goldenrod Radio Tower 4F'),
  -- Radio Tower: Ariana
  (4019, 4, 4031, 40027, 2, 'own-team', NULL, 'Goldenrod Radio Tower 5F'),
  -- Radio Tower: Archer
  (4020, 4, 4032, 40027, 3, 'own-team', NULL, 'Goldenrod Radio Tower 5F, in the broadcasting studio'),
  -- Suicune: Suicune
  (4021, 4, 4026, 40039, 1, 'own-team', NULL, 'Tin Tower 1F. You can skip this battle.'),
  -- Rising Badge: Clair
  (4022, 4, 4008, 40010, 1, 'own-team', NULL, NULL),
  -- Victory Road, on the way: Silver
  (4023, 4, 4023, NULL, NULL, 'own-team', NULL, NULL),
  -- Pokémon League: Will
  (4024, 4, 4009, 40015, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Koga
  (4025, 4, 4010, 40015, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Bruno
  (4026, 4, 4011, 40015, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Karen
  (4027, 4, 4012, 40015, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Lance
  (4028, 4, 4013, 40015, 5, 'own-team', NULL, NULL),
  -- Ho-Oh: Ho-Oh
  (4029, 4, 4027, 40030, 1, 'own-team', NULL, 'Tin Tower roof. You can skip this battle.'),
  -- Celebi: Celebi
  (4030, 4, 4029, 40032, 1, 'own-team', NULL, 'Ilex Forest shrine. You can skip this battle.'),
  -- Thunder Badge: Lt. Surge
  (4031, 4, 4016, 40019, 1, 'own-team', NULL, NULL),
  -- Marsh Badge: Sabrina
  (4032, 4, 4019, 40022, 1, 'own-team', NULL, NULL),
  -- Cascade Badge: Misty
  (4033, 4, 4015, 40018, 1, 'own-team', NULL, NULL),
  -- Rainbow Badge: Erika
  (4034, 4, 4017, 40020, 1, 'own-team', NULL, NULL),
  -- Soul Badge: Janine
  (4035, 4, 4018, 40021, 1, 'own-team', NULL, NULL),
  -- Boulder Badge: Brock
  (4036, 4, 4014, 40017, 1, 'own-team', NULL, NULL),
  -- Lugia: Lugia
  (4037, 4, 4028, 40031, 1, 'own-team', NULL, 'Whirl Islands, Lugia''s chamber (B2F). You can skip this battle.'),
  -- Mt. Moon, on the way: Silver
  (4038, 4, 4023, NULL, NULL, 'own-team', NULL, 'Skipped if you stay out of Mt. Moon.'),
  -- Volcano Badge: Blaine
  (4039, 4, 4020, 40023, 1, 'own-team', NULL, NULL),
  -- Earth Badge: Blue
  (4040, 4, 4021, 40024, 1, 'own-team', NULL, NULL),
  -- Red: Red
  (4041, 4, 4022, 40025, 1, 'own-team', NULL, NULL);

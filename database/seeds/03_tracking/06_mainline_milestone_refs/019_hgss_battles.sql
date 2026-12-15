-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Bulbapedia Badge, Elite Four, and HeartGold / SoulSilver pages.
-- Cross-check: Pokémon HeartGold / SoulSilver source page.
-- Legendary encounters: Bulbapedia, cross-checked with Serebii, Pokémon Database and the pret disassemblies.
-- Rocket Executives (Proton, Petrel, Ariana, Archer): the pret pokeheartgold trainer
-- data, cross-checked with Bulbapedia's trainer and Goldenrod Radio Tower pages.
-- Where the two differ the game wins: the Grunt beside Ariana has Hypnosis on Drowzee,
-- Petrel's last Koffing in the Radio Tower has Smog, and move order follows the game.
-- Proton's and Petrel's first teams have no set moves; they get the game's default.
-- Dragon's Den Multi Battle (Clair & Lance, Silver beside you): Bulbapedia's Dragon's
-- Den page; it opens after Silver's rematch at Mt. Moon and can be skipped.
-- Eusine and the Kimono Girls: the pret pokeheartgold trainer data (parties and set moves).
-- Scope: Pokémon HeartGold / SoulSilver Story battles.
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every HeartGold / SoulSilver Story battle, in Red / Blue's pattern. The
-- Pokémon League holds its six battles in the order they are fought: Silver
-- in Victory Road, the Elite Four, then Champion Lance. A Gym lists only its
-- own battle, so the Rocket Executives are on the Slowpoke Well, Team Rocket
-- HQ and Radio Tower milestones. The five Kimono Girls are one opponent with
-- their five Pokémon in the order they are fought. Moon, Eusine in Cianwood
-- City. Ho-Oh on the Bell Tower and Lugia in the Whirl Islands come after the
-- Kimono Girls, so they stay on that beat and name their place in the note. A
-- battle that is a milestone names it, in the order it is fought there. A
-- battle fought on the way sits on its own step of the route
-- (13_mainline_roadmap_steps), right after the place it is fought at, and
-- leads to the next required milestone.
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
  (10001, 10, 10023, NULL, NULL, 'own-team', NULL, 'On the east side of town, on your way back with the Mystery Egg.'),
  -- Zephyr Badge: Falkner
  (10002, 10, 10001, 100003, 1, 'own-team', NULL, NULL),
  -- Slowpoke Well: Proton
  (10003, 10, 10040, 100042, 1, 'own-team', NULL, 'At the bottom of the well'),
  -- Hive Badge: Bugsy
  (10004, 10, 10002, 100004, 1, 'own-team', NULL, NULL),
  -- Azalea Town, on the way: Silver
  (10005, 10, 10023, NULL, NULL, 'own-team', NULL, 'At the west exit, on the way to Ilex Forest.'),
  -- Plain Badge: Whitney
  (10006, 10, 10003, 100005, 1, 'own-team', NULL, NULL),
  -- Burned Tower: Silver
  (10007, 10, 10023, 100028, 1, 'own-team', NULL, 'Burned Tower 1F, by the ladder down'),
  -- Roaming Raikou: Raikou
  (10008, 10, 10026, 100031, 1, 'own-team', NULL, 'Roams Johto''s routes after the Burned Tower. You can skip this battle.'),
  -- Roaming Entei: Entei
  (10009, 10, 10027, 100032, 1, 'own-team', NULL, 'Roams Johto''s routes after the Burned Tower. You can skip this battle.'),
  -- Fog Badge: Morty
  (10010, 10, 10004, 100006, 1, 'own-team', NULL, NULL),
  -- Storm Badge: Chuck
  (10011, 10, 10005, 100007, 1, 'own-team', NULL, NULL),
  -- Cianwood City, on the way: Eusine
  (10012, 10, 10046, NULL, NULL, 'own-team', NULL, 'On the north shore, once Suicune has run off. You can skip this battle.'),
  -- Mineral Badge: Jasmine
  (10013, 10, 10006, 100008, 1, 'own-team', NULL, NULL),
  -- Team Rocket HQ: Petrel
  (10014, 10, 10041, 100046, 1, 'own-team', NULL, 'Team Rocket HQ B3F, in the boss''s room'),
  -- Team Rocket HQ: Ariana & Grunt
  (10015, 10, 10043, 100046, 2, 'own-team', NULL, 'Team Rocket HQ B2F, by the transmitter. A Multi Battle with Lance at your side.'),
  -- Glacier Badge: Pryce
  (10016, 10, 10007, 100009, 1, 'own-team', NULL, NULL),
  -- Goldenrod Radio Tower, on the way: Petrel
  (10017, 10, 10041, NULL, NULL, 'own-team', NULL, 'Goldenrod Radio Tower 5F, disguised as the Director'),
  -- Goldenrod Underground, on the way: Silver
  (10018, 10, 10023, NULL, NULL, 'own-team', NULL, 'In the basement, before the shutter switches.'),
  -- Radio Tower: Proton
  (10019, 10, 10040, 100029, 1, 'own-team', NULL, 'Goldenrod Radio Tower 4F'),
  -- Radio Tower: Ariana
  (10020, 10, 10042, 100029, 2, 'own-team', NULL, 'Goldenrod Radio Tower 5F'),
  -- Radio Tower: Archer
  (10021, 10, 10044, 100029, 3, 'own-team', NULL, 'Goldenrod Radio Tower, observation deck'),
  -- Rising Badge: Clair
  (10022, 10, 10008, 100010, 1, 'own-team', NULL, NULL),
  -- Kimono Girls: Kimono Girls
  (10023, 10, 10047, 100030, 1, 'own-team', NULL, 'Five battles in a row: Zuki, Naoko, Miki, Sayo and Kuni, one Pokémon each'),
  -- Bell Tower, on the way: Ho-Oh
  (10024, 10, 10024, NULL, NULL, 'own-team', NULL, 'On the roof of the Bell Tower, once the Kimono Girls have danced (HeartGold)'),
  -- Whirl Islands, on the way: Lugia
  (10025, 10, 10025, NULL, NULL, 'own-team', NULL, 'In the deepest chamber of the Whirl Islands, once the Kimono Girls have danced (SoulSilver)'),
  -- Victory Road, on the way: Silver
  (10026, 10, 10023, NULL, NULL, 'own-team', NULL, NULL),
  -- Pokémon League: Will
  (10027, 10, 10009, 100015, 1, 'own-team', NULL, NULL),
  -- Pokémon League: Koga
  (10028, 10, 10010, 100015, 2, 'own-team', NULL, NULL),
  -- Pokémon League: Bruno
  (10029, 10, 10011, 100015, 3, 'own-team', NULL, NULL),
  -- Pokémon League: Karen
  (10030, 10, 10012, 100015, 4, 'own-team', NULL, NULL),
  -- Pokémon League: Lance
  (10031, 10, 10013, 100015, 5, 'own-team', NULL, NULL),
  -- Thunder Badge: Lt. Surge
  (10032, 10, 10016, 100019, 1, 'own-team', NULL, NULL),
  -- Marsh Badge: Sabrina
  (10033, 10, 10019, 100022, 1, 'own-team', NULL, NULL),
  -- Cascade Badge: Misty
  (10034, 10, 10015, 100018, 1, 'own-team', NULL, NULL),
  -- Rainbow Badge: Erika
  (10035, 10, 10017, 100020, 1, 'own-team', NULL, NULL),
  -- Soul Badge: Janine
  (10036, 10, 10018, 100021, 1, 'own-team', NULL, NULL),
  -- Boulder Badge: Brock
  (10037, 10, 10014, 100017, 1, 'own-team', NULL, NULL),
  -- Mt. Moon, on the way: Silver
  (10038, 10, 10023, NULL, NULL, 'own-team', NULL, 'Skipped if you stay out of Mt. Moon.'),
  -- Volcano Badge: Blaine
  (10039, 10, 10020, 100023, 1, 'own-team', NULL, NULL),
  -- Earth Badge: Blue
  (10040, 10, 10021, 100024, 1, 'own-team', NULL, NULL),
  -- Red: Red
  (10041, 10, 10022, 100025, 1, 'own-team', NULL, NULL),
  -- Suicune: Suicune
  (10042, 10, 10030, 100034, 1, 'own-team', NULL, 'Outside Bill''s house. You can skip this battle.'),
  -- Roaming Latias or Latios: Latias
  (10043, 10, 10028, 100033, 1, 'own-team', NULL, 'Roams Kanto''s routes. You can skip this battle.'),
  -- Roaming Latias or Latios: Latios
  (10044, 10, 10029, 100033, 2, 'own-team', NULL, 'Roams Kanto''s routes. You can skip this battle.'),
  -- Zapdos: Zapdos
  (10045, 10, 10031, 100035, 1, 'own-team', NULL, 'Route 10, outside the Power Plant. You can skip this battle.'),
  -- Articuno: Articuno
  (10046, 10, 10032, 100036, 1, 'own-team', NULL, 'Seafoam Islands B4F. You can skip this battle.'),
  -- Moltres: Moltres
  (10047, 10, 10033, 100037, 1, 'own-team', NULL, 'Moltres''s chamber. You can skip this battle.'),
  -- Mewtwo: Mewtwo
  (10048, 10, 10034, 100038, 1, 'own-team', NULL, 'Cerulean Cave B1F. You can skip this battle.'),
  -- Lugia: Lugia
  (10049, 10, 10035, 100048, 1, 'own-team', NULL, 'Whirl Islands, Lugia''s chamber. You can skip this battle.'),
  -- Ho-Oh: Ho-Oh
  (10050, 10, 10036, 100049, 1, 'own-team', NULL, 'Bell Tower roof. You can skip this battle.'),
  -- Kyogre or Groudon: Kyogre
  (10051, 10, 10037, 100050, 1, 'own-team', NULL, 'With the Blue Orb. You can skip this battle.'),
  -- Kyogre or Groudon: Groudon
  (10052, 10, 10038, 100050, 2, 'own-team', NULL, 'With the Red Orb. You can skip this battle.'),
  -- Rayquaza: Rayquaza
  (10053, 10, 10039, 100051, 1, 'own-team', NULL, 'With the Jade Orb. You can skip this battle.'),
  -- Dragon's Den: Clair & Lance
  (10054, 10, 10045, 100041, 1, 'own-team', NULL, 'A Multi Battle with Silver at your side. You can skip this battle.');

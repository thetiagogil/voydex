-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex local test accounts (README.md in this folder).
-- ============================================================================
-- File Scope
-- ============================================================================
-- Every test account's Plays, their settings and add-on content. A Play's id
-- is md5('voydex-test:play:' || its key), and the later files find a Play by
-- that key. New trainer has none.
--
-- - One journey: one Scarlet Play in the middle of the story.
-- - Every game: one filled-in Play per version group, from the first steps to
--   100%, and a blank Play beside each one.
-- - Plans: three Plays the Plans are checked against.
-- - Water Specialist, Pokémon Trainer: the Plays behind each Statistics title.
--   They record little: no trainer name, one Play with no time played, and
--   Pokémon Trainer's first Play has no start date either.
-- - Long and full: many Plays, every status, archived Plays, two 100% runs
--   and the longest Play name the app takes (200 characters).
-- ============================================================================

WITH test_plays (
  play_key,
  account_key,
  game_slug,
  status_id,
  name,
  trainer_name,
  started_on,
  completed_on,
  playtime_minutes,
  notes,
  save_notes,
  archived_at,
  last_opened_at
) AS (
  VALUES
    ('journey:scarlet', 'journey', 'scarlet', 2, 'Scarlet - First run', 'Ana', DATE '2026-10-01', NULL::date, 1920, 'First time in Paldea. Taking all three paths at once.', 'Saved at the Pokémon Center in Levincia.', NULL::timestamptz, '2026-12-20 19:00:00+00'::timestamptz),
    ('plans:sword', 'plans', 'sword', 2, 'Sword - Following the Plan', 'Pat', DATE '2026-09-01', NULL, 1260, NULL, NULL, NULL, '2026-12-20 18:00:00+00'),
    ('plans:platinum', 'plans', 'platinum', 4, 'Platinum - Champion', 'Pat', DATE '2026-03-01', DATE '2026-05-10', 2820, NULL, NULL, NULL, NULL),
    ('plans:red', 'plans', 'red', 3, 'Red - No Plan', 'Pat', DATE '2026-11-01', NULL, 420, NULL, NULL, NULL, NULL),
    ('specialist:red', 'specialist', 'red', 4, 'Red - Tidal Run', NULL, DATE '2025-03-01', NULL, 1840, NULL, NULL, NULL, NULL),
    ('specialist:gold', 'specialist', 'gold', 3, 'Gold - Whirl Islands', NULL, DATE '2025-06-10', NULL, NULL, NULL, NULL, NULL, NULL),
    ('specialist:sword', 'specialist', 'sword', 2, 'Sword - Wild Area Waves', NULL, DATE '2026-02-14', NULL, 760, NULL, NULL, NULL, NULL),
    ('trainer:red', 'trainer', 'red', 4, 'Red - First Journey', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
    ('trainer:firered', 'trainer', 'firered', 2, 'FireRed - Back to Kanto', NULL, DATE '2026-04-20', NULL, NULL, NULL, NULL, NULL, NULL),
    -- Long and full: the longest name the app takes, then one Play per
    -- status and more, archived ones and two 100% runs.
    ('long:longest', 'long', 'sun', 2, 'Sun - The run where every Pokémon gets a name from a book on the shelf, every trial is done without items, and every evening ends with a note on what happened, so this name is two hundred letters long', 'Christabelle', DATE '2026-08-01', NULL, 3100,
      'This run started as a joke and turned into the longest notes I have ever kept. Every Pokémon is named after a character from a book on the shelf next to the TV, and the rule is that the name has to fit the Pokémon''s personality, not its looks.' || chr(10) || chr(10) || 'The trials are done without items. When a trial needs more than three tries, the team trains for one evening before the next attempt, and the notes say what went wrong each time.' || chr(10) || chr(10) || 'The plan is to finish the island challenge before the summer ends and then go after every Totem Sticker in the postgame.',
      'Saved in the Pokémon Center at the foot of the volcano after the third try at the trial. The team needs about four levels before the next try, and the Rotom Dex still says to head to the next island, which can wait.',
      NULL, '2026-12-21 09:00:00+00'),
    ('long:100-lgp', 'long', 'lets-go-pikachu', 4, 'Let''s Go Pikachu - Every Pokédex entry and every Master Trainer', 'Christabelle', DATE '2025-01-04', DATE '2025-04-30', 5400, NULL, NULL, NULL, NULL),
    ('long:100-crystal', 'long', 'crystal', 4, 'Crystal - 100% after three years of weekends', 'Christabelle', DATE '2022-06-01', DATE '2025-06-01', 9100, NULL, NULL, NULL, NULL),
    ('long:not-started-violet', 'long', 'violet', 1, 'Violet - Waiting for a free weekend', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
    ('long:not-started-b2', 'long', 'black-2', 1, 'Black 2', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
    ('long:not-started-za', 'long', 'legends-za', 1, 'Legends Z-A - Saved for the holidays', NULL, NULL, NULL, NULL, NULL, NULL, NULL, NULL),
    ('long:playing-emerald', 'long', 'emerald', 2, 'Emerald - Hoenn again', 'Christabelle', DATE '2026-11-02', NULL, 610, NULL, NULL, NULL, NULL),
    ('long:playing-hg', 'long', 'heartgold', 2, 'HeartGold - With the Pokéwalker in my pocket every day', 'Christabelle', DATE '2026-10-12', NULL, 980, NULL, NULL, NULL, NULL),
    ('long:playing-shield', 'long', 'shield', 2, 'Shield', 'Christabelle', DATE '2026-12-01', NULL, 130, NULL, NULL, NULL, NULL),
    ('long:paused-pearl', 'long', 'pearl', 3, 'Pearl - Paused for now', 'Christabelle', DATE '2026-02-02', NULL, 700, NULL, NULL, NULL, NULL),
    ('long:paused-or', 'long', 'omega-ruby', 3, 'Omega Ruby - Paused until the next long trip', 'Christabelle', DATE '2026-04-04', NULL, 820, NULL, NULL, NULL, NULL),
    ('long:paused-x', 'long', 'x', 3, 'X - On hold', 'Christabelle', DATE '2026-05-05', NULL, 450, NULL, NULL, NULL, NULL),
    ('long:paused-sp', 'long', 'shining-pearl', 3, 'Shining Pearl - Grinding in the Underground', 'Christabelle', DATE '2026-06-06', NULL, 1330, NULL, NULL, NULL, NULL),
    ('long:completed-red', 'long', 'red', 4, 'Red - Hall of Fame', 'Christabelle', DATE '2024-01-10', DATE '2024-03-01', 1900, NULL, NULL, NULL, NULL),
    ('long:completed-gold', 'long', 'gold', 4, 'Gold - Champion', 'Christabelle', DATE '2024-04-10', DATE '2024-07-01', 2300, NULL, NULL, NULL, NULL),
    ('long:completed-white', 'long', 'white', 4, 'White - Story done, the rest can wait', 'Christabelle', DATE '2024-08-10', DATE '2024-10-01', 2100, NULL, NULL, NULL, NULL),
    ('long:completed-bd', 'long', 'brilliant-diamond', 4, 'Brilliant Diamond - Champion again', 'Christabelle', DATE '2024-11-10', DATE '2025-01-01', 2500, NULL, NULL, NULL, NULL),
    ('long:abandoned-blue', 'long', 'blue', 5, 'Blue - Lost the save file', 'Christabelle', DATE '2023-01-10', NULL, 300, NULL, NULL, NULL, NULL),
    ('long:abandoned-sapphire', 'long', 'sapphire', 5, 'Sapphire - The battery ran dry', 'Christabelle', DATE '2023-03-10', NULL, 1200, NULL, NULL, NULL, NULL),
    ('long:abandoned-moon', 'long', 'moon', 5, 'Moon', 'Christabelle', DATE '2023-05-10', NULL, 240, NULL, NULL, NULL, NULL),
    ('long:abandoned-lge', 'long', 'lets-go-eevee', 5, 'Let''s Go Eevee - Too easy with the Candy', 'Christabelle', DATE '2023-07-10', NULL, 360, NULL, NULL, NULL, NULL),
    ('long:archived-fr', 'long', 'firered', 5, 'FireRed - Nuzlocke that ended at the second gym', 'Christabelle', DATE '2022-01-10', NULL, 200, NULL, NULL, '2023-01-01 10:00:00+00', NULL),
    ('long:archived-lg', 'long', 'leafgreen', 4, 'LeafGreen - First run ever', 'Christabelle', DATE '2021-01-10', DATE '2021-05-01', 1700, NULL, NULL, '2023-01-02 10:00:00+00', NULL),
    ('long:archived-silver', 'long', 'silver', 3, 'Silver - Archived', 'Christabelle', DATE '2021-06-10', NULL, 600, NULL, NULL, '2023-01-03 10:00:00+00', NULL),
    ('long:archived-y', 'long', 'y', 4, 'Y - Old save', 'Christabelle', DATE '2021-09-10', DATE '2021-12-01', 1500, NULL, NULL, '2023-01-04 10:00:00+00', NULL),
    ('long:archived-pla', 'long', 'legends-arceus', 2, 'Legends Arceus - Archived halfway', 'Christabelle', DATE '2022-02-10', NULL, 900, NULL, NULL, '2023-01-05 10:00:00+00', NULL)
),
-- Every game: a filled-in Play per version group, at a stage of the
-- journey, and a blank Play of the version group's other game (or the same
-- game when there is only one).
every_game (version_group_id, populated_game_id, blank_game_id, stage_key, status_id) AS (
  VALUES
    (1, 1, 2, 'early', 2),
    (2, 3, 3, 'middle', 2),
    (3, 4, 5, 'late', 3),
    (4, 6, 6, 'story', 4),
    (5, 7, 8, 'postgame', 4),
    (6, 9, 10, 'early', 2),
    (7, 11, 11, 'middle', 2),
    (8, 12, 13, 'late', 3),
    (9, 14, 14, 'story', 4),
    (10, 15, 16, 'postgame', 4),
    (11, 17, 18, 'early', 2),
    (12, 19, 20, 'middle', 5),
    (13, 21, 22, 'late', 3),
    (14, 23, 24, 'story', 4),
    (15, 25, 26, 'postgame', 4),
    (16, 27, 28, 'early', 2),
    (17, 29, 30, 'middle', 2),
    (18, 31, 32, 'late', 3),
    (21, 33, 34, 'story', 4),
    (22, 35, 35, 'postgame', 4),
    (23, 36, 37, 'complete', 4),
    (26, 38, 38, 'middle', 2)
),
every_plays AS (
  SELECT
    'every:' || every_game.version_group_id AS play_key,
    'every' AS account_key,
    populated_games.slug AS game_slug,
    every_game.status_id,
    REGEXP_REPLACE(populated_games.name, '^Pokémon ', '') || ' - ' || CASE every_game.stage_key
      WHEN 'early' THEN 'Early days'
      WHEN 'middle' THEN 'Midgame'
      WHEN 'late' THEN 'Late game'
      WHEN 'story' THEN 'Story done'
      WHEN 'postgame' THEN 'Postgame'
      ELSE '100%'
    END AS name,
    (ARRAY['Alex', 'Bea', 'Cal', 'Dawn', 'Eli', 'Fern', 'Gloria', 'Hilbert'])[(ROW_NUMBER() OVER (ORDER BY every_game.version_group_id) - 1) % 8 + 1] AS trainer_name,
    DATE '2025-01-01' + (every_game.version_group_id * 7) AS started_on,
    CASE WHEN every_game.stage_key IN ('story', 'postgame', 'complete') THEN DATE '2025-01-01' + (every_game.version_group_id * 7 + 45) ELSE NULL END AS completed_on,
    -- Two Plays have no time played recorded.
    CASE
      WHEN every_game.version_group_id IN (6, 13) THEN NULL
      ELSE CASE every_game.stage_key
      WHEN 'early' THEN 300
      WHEN 'middle' THEN 900
      WHEN 'late' THEN 1700
      WHEN 'story' THEN 2600
      WHEN 'postgame' THEN 3800
      ELSE 6200
      END
    END AS playtime_minutes,
    NULL::text AS notes,
    NULL::text AS save_notes,
    NULL::timestamptz AS archived_at,
    NULL::timestamptz AS last_opened_at
  FROM
    every_game
    JOIN reference.games AS populated_games ON populated_games.id = every_game.populated_game_id
UNION ALL
  SELECT
    'every:blank:' || every_game.version_group_id,
    'every',
    blank_games.slug,
    1,
    REGEXP_REPLACE(blank_games.name, '^Pokémon ', ''),
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    NULL,
    NULL
  FROM
    every_game
    JOIN reference.games AS blank_games ON blank_games.id = every_game.blank_game_id
),
all_plays AS (
  SELECT * FROM test_plays
UNION ALL
  SELECT * FROM every_plays
)
INSERT INTO gameplay.mainline_plays (
  id,
  user_id,
  game_id,
  version_group_id,
  status_id,
  name,
  trainer_name,
  platform_id,
  started_on,
  completed_on,
  playtime_minutes,
  notes,
  save_notes,
  archived_at,
  last_opened_at,
  created_at,
  updated_at
)
SELECT
  md5('voydex-test:play:' || all_plays.play_key)::uuid,
  md5('voydex-test:account:' || all_plays.account_key)::uuid,
  games.id,
  games.version_group_id,
  all_plays.status_id,
  all_plays.name,
  all_plays.trainer_name,
  (
    SELECT game_platforms.platform_id
    FROM reference.game_platforms
    WHERE game_platforms.game_id = games.id
    ORDER BY (game_platforms.release_kind = 'native') DESC, game_platforms.sort_order
    LIMIT 1
  ),
  all_plays.started_on,
  all_plays.completed_on,
  all_plays.playtime_minutes,
  all_plays.notes,
  all_plays.save_notes,
  all_plays.archived_at,
  all_plays.last_opened_at,
  COALESCE(all_plays.started_on, DATE '2026-07-01')::timestamptz + INTERVAL '10 hours',
  COALESCE(all_plays.completed_on, all_plays.started_on, DATE '2026-07-01')::timestamptz + INTERVAL '20 hours'
FROM
  all_plays
  JOIN reference.games ON games.slug = all_plays.game_slug;

-- Settings: every Play but Every game's blank ones, which keep none so a
-- Play with nothing saved yet stays covered.
INSERT INTO gameplay.mainline_play_settings (
  play_id,
  pokedex_tracking_enabled,
  include_pokedex_in_completion,
  include_collectibles_in_completion,
  include_optional_pokedexes_in_completion,
  include_optional_pokedex_entries_in_completion
)
SELECT
  mainline_plays.id,
  TRUE,
  TRUE,
  TRUE,
  mainline_plays.version_group_id IN (10, 18, 22, 23, 26)
    AND mainline_plays.user_id = md5('voydex-test:account:every')::uuid,
  TRUE
FROM gameplay.mainline_plays
WHERE mainline_plays.id <> md5('voydex-test:play:every:blank:' || mainline_plays.version_group_id)::uuid;

-- Add-on content: Every game's filled-in Plays take every add-on their game
-- has (Isle of Armor, Crown Tundra, Teal Mask, Indigo Disk, Mega Dimension).
INSERT INTO gameplay.mainline_play_optional_content_scopes (
  play_id,
  game_id,
  version_group_id
)
SELECT
  mainline_plays.id,
  mainline_plays.game_id,
  child_scopes.id
FROM
  gameplay.mainline_plays
  JOIN reference.version_groups AS child_scopes ON child_scopes.parent_version_group_id = mainline_plays.version_group_id
WHERE mainline_plays.id = md5('voydex-test:play:every:' || mainline_plays.version_group_id)::uuid;

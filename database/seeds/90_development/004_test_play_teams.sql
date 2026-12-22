-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex local test accounts (README.md in this folder).
-- ============================================================================
-- File Scope
-- ============================================================================
-- The test accounts' Pokémon: teams, reserves, retired and replaced
-- Pokémon, their moves, tags and the Plays' rules. Every Pokémon is one the
-- game has (its form included), every move one it learns there by its level,
-- every held item one that exists in its generation. How much is recorded
-- differs on purpose: a few Plays keep everything (where each Pokémon was
-- met included, read from the game's own encounters), most keep the usual,
-- and some Pokémon have no level, no nature or ability, fewer than four
-- moves or none. A Pokémon's id is
-- md5('voydex-test:pokemon:' || play key || ':' || its key).
-- ============================================================================

WITH roster_definition (
  play_key,
  record_key,
  roster_state_id,
  slot,
  species_slug,
  form_slug,
  level,
  nickname,
  is_shiny,
  held_item_slug,
  ball_slug,
  tera_slug,
  is_mvp,
  notes
) AS (
  VALUES
    -- One journey: a mid-story Scarlet team, two in reserve, one retired
    -- and one replaced.
    ('journey:scarlet', 'crocalor', 1, 1, 'crocalor', NULL, 35, 'Salsa', FALSE, 'charcoal', 'poke-ball', 'fire', TRUE, 'The starter. Carries every gym so far.'),
    ('journey:scarlet', 'pawmo', 1, 2, 'pawmo', NULL, 33, NULL, FALSE, 'magnet', 'quick-ball', 'electric', FALSE, NULL),
    ('journey:scarlet', 'tinkatuff', 1, 3, 'tinkatuff', NULL, 34, 'Hammer', FALSE, 'metal-coat', 'great-ball', 'fairy', FALSE, NULL),
    ('journey:scarlet', 'armarouge', 1, 4, 'armarouge', NULL, 36, NULL, FALSE, 'life-orb', 'great-ball', 'psychic', FALSE, 'Joined after the Squawkabilly fight.'),
    ('journey:scarlet', 'lokix', 1, 5, 'lokix', NULL, 33, NULL, FALSE, 'black-belt', 'poke-ball', 'bug', FALSE, NULL),
    ('journey:scarlet', 'flamigo', 1, 6, 'flamigo', NULL, 32, NULL, TRUE, 'focus-sash', 'ultra-ball', 'flying', FALSE, 'Shiny, met in South Province.'),
    ('journey:scarlet', 'gyarados', 2, 7, 'gyarados', NULL, 38, NULL, FALSE, 'leftovers', 'dusk-ball', 'water', FALSE, NULL),
    ('journey:scarlet', 'wattrel', 2, 8, 'wattrel', NULL, 31, NULL, FALSE, 'sharp-beak', 'quick-ball', 'electric', FALSE, NULL),
    ('journey:scarlet', 'lechonk', 3, NULL, 'lechonk', NULL, 12, NULL, FALSE, 'oran-berry', 'poke-ball', 'normal', FALSE, 'First catch. Retired after the first gym.'),
    ('journey:scarlet', 'squawkabilly', 4, NULL, 'squawkabilly', NULL, 27, NULL, FALSE, 'silk-scarf', 'poke-ball', 'normal', FALSE, 'Replaced by Armarouge.'),
    -- Plans: the Sword Play the Active Plan is checked against.
    ('plans:sword', 'rillaboom', 1, 1, 'rillaboom', NULL, 42, NULL, FALSE, 'miracle-seed', 'poke-ball', NULL, TRUE, NULL),
    ('plans:sword', 'corviknight', 1, 2, 'corviknight', NULL, 40, NULL, FALSE, 'leftovers', 'great-ball', NULL, FALSE, NULL),
    ('plans:sword', 'chewtle', 1, 3, 'chewtle', NULL, 21, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('plans:sword', 'grimmsnarl', 1, 4, 'grimmsnarl', NULL, 44, NULL, FALSE, NULL, 'ultra-ball', NULL, FALSE, NULL),
    ('plans:sword', 'toxtricity', 1, 5, 'toxtricity', 'toxtricity-low-key', 38, NULL, FALSE, 'magnet', 'poke-ball', NULL, FALSE, NULL),
    ('plans:sword', 'centiskorch', 1, 6, 'centiskorch', NULL, 37, NULL, FALSE, NULL, 'great-ball', NULL, FALSE, NULL),
    ('plans:sword', 'wooloo', 2, 7, 'wooloo', NULL, 15, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('plans:sword', 'eldegoss', 3, NULL, 'eldegoss', NULL, 30, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('plans:sword', 'boltund', 4, NULL, 'boltund', NULL, 33, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    -- Plans: the Platinum Play the Archived Plan is checked against.
    ('plans:platinum', 'infernape', 1, 1, 'infernape', NULL, 56, NULL, FALSE, 'charcoal', 'poke-ball', NULL, TRUE, NULL),
    ('plans:platinum', 'gallade', 1, 2, 'gallade', NULL, 52, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('plans:platinum', 'garchomp', 1, 3, 'garchomp', NULL, 55, NULL, FALSE, 'dragon-fang', 'ultra-ball', NULL, FALSE, NULL),
    ('plans:platinum', 'rotom', 1, 4, 'rotom', 'rotom-wash', 50, NULL, FALSE, NULL, 'dusk-ball', NULL, FALSE, NULL),
    ('plans:platinum', 'floatzel', 1, 5, 'floatzel', NULL, 50, NULL, FALSE, NULL, 'great-ball', NULL, FALSE, NULL),
    ('plans:platinum', 'lucario', 1, 6, 'lucario', NULL, 53, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('plans:platinum', 'luxray', 3, NULL, 'luxray', NULL, 45, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('plans:platinum', 'staraptor', 4, NULL, 'staraptor', NULL, 48, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    -- Plans: the Red Play that follows no Plan.
    ('plans:red', 'charizard', 1, 1, 'charizard', NULL, 40, NULL, FALSE, NULL, 'poke-ball', NULL, TRUE, NULL),
    ('plans:red', 'pidgeot', 1, 2, 'pidgeot', NULL, 38, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('plans:red', 'snorlax', 1, 3, 'snorlax', NULL, 37, NULL, FALSE, NULL, 'great-ball', NULL, FALSE, NULL),
    ('plans:red', 'nidoking', 1, 4, 'nidoking', NULL, 37, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('plans:red', 'jolteon', 1, 5, 'jolteon', NULL, 35, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('plans:red', 'lapras', 1, 6, 'lapras', NULL, 35, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    -- Water Specialist: Water-heavy teams.
    ('specialist:red', 'wartortle', 1, 1, 'wartortle', NULL, 34, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:red', 'lapras', 1, 2, 'lapras', NULL, 38, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:red', 'gyarados', 1, 3, 'gyarados', NULL, 40, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:red', 'starmie', 1, 4, 'starmie', NULL, 36, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:red', 'vaporeon', 1, 5, 'vaporeon', NULL, 37, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:red', 'pikachu', 1, 6, 'pikachu', NULL, 30, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:gold', 'feraligatr', 1, 1, 'feraligatr', NULL, 44, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:gold', 'lanturn', 1, 2, 'lanturn', NULL, 38, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:gold', 'quagsire', 1, 3, 'quagsire', NULL, 36, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:gold', 'azumarill', 1, 4, 'azumarill', NULL, 35, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:gold', 'kingdra', 1, 5, 'kingdra', NULL, 45, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:gold', 'gyarados', 1, 6, 'gyarados', NULL, 41, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:sword', 'inteleon', 1, 1, 'inteleon', NULL, 52, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:sword', 'drednaw', 1, 2, 'drednaw', NULL, 48, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:sword', 'gyarados', 1, 3, 'gyarados', NULL, 50, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:sword', 'lapras', 1, 4, 'lapras', NULL, 49, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:sword', 'barraskewda', 1, 5, 'barraskewda', NULL, 47, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('specialist:sword', 'corviknight', 1, 6, 'corviknight', NULL, 51, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    -- Pokémon Trainer: types spread evenly.
    ('trainer:red', 'charmeleon', 1, 1, 'charmeleon', NULL, 30, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('trainer:red', 'wartortle', 1, 2, 'wartortle', NULL, 28, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('trainer:red', 'ivysaur', 1, 3, 'ivysaur', NULL, 27, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('trainer:red', 'pikachu', 1, 4, 'pikachu', NULL, 26, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('trainer:red', 'pidgeotto', 1, 5, 'pidgeotto', NULL, 25, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('trainer:red', 'geodude', 1, 6, 'geodude', NULL, 24, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('trainer:firered', 'charizard', 1, 1, 'charizard', NULL, 46, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('trainer:firered', 'blastoise', 1, 2, 'blastoise', NULL, 44, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('trainer:firered', 'venusaur', 1, 3, 'venusaur', NULL, 43, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('trainer:firered', 'raichu', 1, 4, 'raichu', NULL, 41, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('trainer:firered', 'snorlax', 1, 5, 'snorlax', NULL, 42, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    ('trainer:firered', 'golem', 1, 6, 'golem', NULL, 40, NULL, FALSE, NULL, NULL, NULL, FALSE, NULL),
    -- Long and full: a full roster of twelve with the longest nicknames the
    -- games take (12 letters), and the two 100% runs' teams.
    ('long:longest', 'decidueye', 1, 1, 'decidueye', NULL, 58, 'Featherstone', FALSE, 'miracle-seed', 'poke-ball', NULL, TRUE, 'Named for the bookmark that never left chapter three.'),
    ('long:longest', 'lycanroc', 1, 2, 'lycanroc', NULL, 55, 'Thunderclaps', FALSE, 'focus-sash', 'quick-ball', NULL, FALSE, NULL),
    ('long:longest', 'salazzle', 1, 3, 'salazzle', NULL, 54, 'Moonwhistler', FALSE, 'charcoal', 'dusk-ball', NULL, FALSE, NULL),
    ('long:longest', 'araquanid', 1, 4, 'araquanid', NULL, 53, 'Stormbringer', FALSE, 'mystic-water', 'great-ball', NULL, FALSE, NULL),
    ('long:longest', 'mudsdale', 1, 5, 'mudsdale', NULL, 55, 'Copperkettle', FALSE, 'soft-sand', 'ultra-ball', NULL, FALSE, NULL),
    ('long:longest', 'mimikyu', 1, 6, 'mimikyu', NULL, 56, 'Lanternlight', TRUE, 'life-orb', 'luxury-ball', NULL, FALSE, NULL),
    ('long:longest', 'toucannon', 2, 7, 'toucannon', NULL, 50, 'Marigoldglow', FALSE, 'silk-scarf', 'poke-ball', NULL, FALSE, NULL),
    ('long:longest', 'vikavolt', 2, 8, 'vikavolt', NULL, 49, 'Nightingales', FALSE, 'magnet', 'poke-ball', NULL, FALSE, NULL),
    ('long:longest', 'ribombee', 2, 9, 'ribombee', NULL, 47, 'Tumbleweedie', FALSE, 'pixie-plate', 'quick-ball', NULL, FALSE, NULL),
    ('long:longest', 'golisopod', 2, 10, 'golisopod', NULL, 52, 'Butterscotch', FALSE, 'assault-vest', 'dusk-ball', NULL, FALSE, NULL),
    ('long:longest', 'bewear', 2, 11, 'bewear', NULL, 51, 'Starlightsky', FALSE, 'black-belt', 'great-ball', NULL, FALSE, NULL),
    ('long:longest', 'kommo-o', 2, 12, 'kommo-o', NULL, 57, 'Peppermintea', FALSE, 'dragon-fang', 'ultra-ball', NULL, FALSE, NULL),
    ('long:100-lgp', 'pikachu', 1, 1, 'pikachu', 'pikachu-partner', 80, NULL, FALSE, NULL, 'poke-ball', NULL, TRUE, NULL),
    ('long:100-lgp', 'venusaur', 1, 2, 'venusaur', NULL, 76, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('long:100-lgp', 'charizard', 1, 3, 'charizard', NULL, 77, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('long:100-lgp', 'blastoise', 1, 4, 'blastoise', NULL, 76, NULL, FALSE, NULL, 'poke-ball', NULL, FALSE, NULL),
    ('long:100-lgp', 'alakazam', 1, 5, 'alakazam', NULL, 74, NULL, FALSE, NULL, 'great-ball', NULL, FALSE, NULL),
    ('long:100-lgp', 'snorlax', 1, 6, 'snorlax', NULL, 75, NULL, FALSE, NULL, 'ultra-ball', NULL, FALSE, NULL),
    ('long:100-crystal', 'typhlosion', 1, 1, 'typhlosion', NULL, 78, NULL, FALSE, 'charcoal', 'poke-ball', NULL, TRUE, NULL),
    ('long:100-crystal', 'ampharos', 1, 2, 'ampharos', NULL, 72, NULL, FALSE, 'magnet', 'poke-ball', NULL, FALSE, NULL),
    ('long:100-crystal', 'crobat', 1, 3, 'crobat', NULL, 73, NULL, FALSE, NULL, 'great-ball', NULL, FALSE, NULL),
    ('long:100-crystal', 'heracross', 1, 4, 'heracross', NULL, 71, NULL, FALSE, 'black-belt', 'ultra-ball', NULL, FALSE, NULL),
    ('long:100-crystal', 'espeon', 1, 5, 'espeon', NULL, 74, NULL, FALSE, 'twisted-spoon', 'poke-ball', NULL, FALSE, NULL),
    ('long:100-crystal', 'lapras', 1, 6, 'lapras', NULL, 70, NULL, FALSE, 'mystic-water', 'poke-ball', NULL, FALSE, NULL)
),
-- Every game: six Pokémon per filled-in Play, at the levels of its stage.
every_team (version_group_id, slot, species_slug, form_slug) AS (
  VALUES
    (1, 1, 'ivysaur', NULL), (1, 2, 'nidorino', NULL), (1, 3, 'pikachu', NULL), (1, 4, 'pidgeotto', NULL), (1, 5, 'butterfree', NULL), (1, 6, 'geodude', NULL),
    (2, 1, 'pikachu', NULL), (2, 2, 'charmeleon', NULL), (2, 3, 'wartortle', NULL), (2, 4, 'ivysaur', NULL), (2, 5, 'kadabra', NULL), (2, 6, 'snorlax', NULL),
    (3, 1, 'typhlosion', NULL), (3, 2, 'ampharos', NULL), (3, 3, 'crobat', NULL), (3, 4, 'heracross', NULL), (3, 5, 'espeon', NULL), (3, 6, 'lapras', NULL),
    (4, 1, 'feraligatr', NULL), (4, 2, 'arcanine', NULL), (4, 3, 'espeon', NULL), (4, 4, 'scizor', NULL), (4, 5, 'donphan', NULL), (4, 6, 'dragonite', NULL),
    (5, 1, 'swampert', NULL), (5, 2, 'gardevoir', NULL), (5, 3, 'breloom', NULL), (5, 4, 'manectric', NULL), (5, 5, 'flygon', NULL), (5, 6, 'walrein', NULL),
    (6, 1, 'charmeleon', NULL), (6, 2, 'nidorino', NULL), (6, 3, 'pikachu', NULL), (6, 4, 'pidgeotto', NULL), (6, 5, 'butterfree', NULL), (6, 6, 'gloom', NULL),
    (7, 1, 'grovyle', NULL), (7, 2, 'kirlia', NULL), (7, 3, 'hariyama', NULL), (7, 4, 'manectric', NULL), (7, 5, 'vibrava', NULL), (7, 6, 'azumarill', NULL),
    (8, 1, 'infernape', NULL), (8, 2, 'staraptor', NULL), (8, 3, 'luxray', NULL), (8, 4, 'roserade', NULL), (8, 5, 'floatzel', NULL), (8, 6, 'garchomp', NULL),
    (9, 1, 'torterra', NULL), (9, 2, 'staraptor', NULL), (9, 3, 'houndoom', NULL), (9, 4, 'gallade', NULL), (9, 5, 'vaporeon', NULL), (9, 6, 'garchomp', NULL),
    (10, 1, 'typhlosion', NULL), (10, 2, 'ampharos', NULL), (10, 3, 'crobat', NULL), (10, 4, 'heracross', NULL), (10, 5, 'mamoswine', NULL), (10, 6, 'dragonite', NULL),
    (11, 1, 'dewott', NULL), (11, 2, 'herdier', NULL), (11, 3, 'sandile', NULL), (11, 4, 'darumaka', NULL), (11, 5, 'petilil', NULL), (11, 6, 'tranquill', NULL),
    (12, 1, 'servine', NULL), (12, 2, 'lucario', NULL), (12, 3, 'growlithe', NULL), (12, 4, 'krokorok', NULL), (12, 5, 'ducklett', NULL), (12, 6, 'axew', NULL),
    (13, 1, 'greninja', NULL), (13, 2, 'talonflame', NULL), (13, 3, 'venusaur', NULL), (13, 4, 'aegislash', NULL), (13, 5, 'heliolisk', NULL), (13, 6, 'goodra', NULL),
    (14, 1, 'swampert', NULL), (14, 2, 'gardevoir', NULL), (14, 3, 'breloom', NULL), (14, 4, 'manectric', NULL), (14, 5, 'flygon', NULL), (14, 6, 'metagross', NULL),
    (15, 1, 'decidueye', NULL), (15, 2, 'lycanroc', NULL), (15, 3, 'salazzle', NULL), (15, 4, 'araquanid', NULL), (15, 5, 'mudsdale', NULL), (15, 6, 'mimikyu', NULL),
    (16, 1, 'brionne', NULL), (16, 2, 'trumbeak', NULL), (16, 3, 'charjabug', NULL), (16, 4, 'rockruff', NULL), (16, 5, 'mudbray', NULL), (16, 6, 'cutiefly', NULL),
    (17, 1, 'pikachu', 'pikachu-partner'), (17, 2, 'ivysaur', NULL), (17, 3, 'charmeleon', NULL), (17, 4, 'wartortle', NULL), (17, 5, 'kadabra', NULL), (17, 6, 'snorlax', NULL),
    (18, 1, 'rillaboom', NULL), (18, 2, 'corviknight', NULL), (18, 3, 'drednaw', NULL), (18, 4, 'toxtricity', NULL), (18, 5, 'grimmsnarl', NULL), (18, 6, 'dragapult', NULL),
    (21, 1, 'empoleon', NULL), (21, 2, 'staraptor', NULL), (21, 3, 'luxray', NULL), (21, 4, 'roserade', NULL), (21, 5, 'houndoom', NULL), (21, 6, 'garchomp', NULL),
    (22, 1, 'typhlosion', 'hisuian-typhlosion'), (22, 2, 'staraptor', NULL), (22, 3, 'luxray', NULL), (22, 4, 'kleavor', NULL), (22, 5, 'basculegion', NULL), (22, 6, 'goodra', 'hisuian-goodra'),
    (23, 1, 'skeledirge', NULL), (23, 2, 'pawmot', NULL), (23, 3, 'tinkaton', NULL), (23, 4, 'palafin', NULL), (23, 5, 'baxcalibur', NULL), (23, 6, 'kilowattrel', NULL),
    (26, 1, 'quilladin', NULL), (26, 2, 'fletchinder', NULL), (26, 3, 'flaaffy', NULL), (26, 4, 'lucario', NULL), (26, 5, 'kirlia', NULL), (26, 6, 'dragonair', NULL)
),
every_stage (version_group_id, base_level) AS (
  VALUES
    (1, 17), (2, 31), (3, 47), (4, 57), (5, 69), (6, 17), (7, 31), (8, 47), (9, 57), (10, 69), (11, 17),
    (12, 31), (13, 47), (14, 57), (15, 69), (16, 17), (17, 31), (18, 47), (21, 57), (22, 69), (23, 79), (26, 31)
),
all_roster AS (
  SELECT * FROM roster_definition
UNION ALL
  SELECT
    'every:' || every_team.version_group_id,
    every_team.species_slug,
    1,
    every_team.slot,
    every_team.species_slug,
    every_team.form_slug,
    every_stage.base_level + every_team.slot,
    CASE WHEN every_team.slot = 1 THEN (ARRAY['Ace', 'Buddy', 'Comet', 'Scout'])[(every_team.version_group_id - 1) % 4 + 1] ELSE NULL END,
    every_team.version_group_id IN (4, 15, 22, 23) AND every_team.slot = 6,
    -- The 100% Play records a held item, its own ball and a Tera Type on
    -- every Pokémon.
    CASE WHEN every_team.version_group_id = 23 THEN (ARRAY['charcoal', 'magnet', 'leftovers', 'mystic-water', 'never-melt-ice', 'sharp-beak'])[every_team.slot] ELSE NULL END,
    CASE WHEN every_team.version_group_id = 23 THEN (ARRAY['poke-ball', 'quick-ball', 'great-ball', 'dusk-ball', 'ultra-ball', 'luxury-ball'])[every_team.slot] ELSE 'poke-ball' END,
    CASE WHEN every_team.version_group_id = 23 THEN (ARRAY['fire', 'electric', 'fairy', 'water', 'dragon', 'electric'])[every_team.slot] ELSE NULL END,
    every_team.slot = 1,
    NULL
  FROM
    every_team
    JOIN every_stage USING (version_group_id)
),
-- Pokémon recorded with less than usual: how many moves they have, whether
-- their level is known, and whether the rest (gender, nature, ability, ball)
-- is.
recorded_less (play_key, record_key, move_count, keeps_level, keeps_details) AS (
  VALUES
    ('trainer:red', 'pidgeotto', 2, TRUE, FALSE),
    ('trainer:red', 'geodude', 0, TRUE, FALSE),
    ('trainer:firered', 'blastoise', 3, TRUE, FALSE),
    ('trainer:firered', 'venusaur', 2, TRUE, FALSE),
    ('trainer:firered', 'raichu', 1, TRUE, FALSE),
    ('trainer:firered', 'snorlax', 0, TRUE, FALSE),
    ('trainer:firered', 'golem', 0, FALSE, FALSE),
    ('specialist:gold', 'quagsire', 0, TRUE, TRUE),
    ('specialist:gold', 'azumarill', 2, TRUE, TRUE),
    ('every:6', 'butterfree', 0, TRUE, FALSE),
    ('every:6', 'gloom', 2, TRUE, TRUE),
    ('every:11', 'petilil', 1, TRUE, TRUE),
    ('every:11', 'tranquill', 0, FALSE, FALSE),
    ('every:16', 'cutiefly', 3, TRUE, TRUE)
),
-- Plays that record everything, where each Pokémon was met included.
fully_recorded (play_key) AS (
  VALUES
    ('journey:scarlet'),
    ('long:longest'),
    ('every:23')
),
resolved_roster AS (
  SELECT
    all_roster.*,
    COALESCE(recorded_less.keeps_level, TRUE) AS keeps_level,
    COALESCE(recorded_less.keeps_details, TRUE) AS keeps_details,
    met.location_name AS met_location_name,
    met.level_min AS met_level_min,
    mainline_plays.id AS play_id,
    games.generation_id,
    pokemon_species.id AS species_id,
    pokemon_species.female_ratio_eighths,
    chosen_form.form_id,
    chosen_attributes.primary_ability_id
  FROM
    all_roster
    JOIN gameplay.mainline_plays ON mainline_plays.id = md5('voydex-test:play:' || all_roster.play_key)::uuid
    JOIN reference.games ON games.id = mainline_plays.game_id
    JOIN reference.pokemon_species ON pokemon_species.slug = all_roster.species_slug
    -- The form the game has: the one asked for, or the default.
    JOIN LATERAL (
      SELECT pokemon_forms.id AS form_id
      FROM
        views.reference_resolved_pokemon_availability AS availability
        JOIN reference.pokemon_forms ON pokemon_forms.id = availability.form_id
      WHERE
        availability.target_version_group_id = mainline_plays.version_group_id
        AND availability.species_id = pokemon_species.id
        AND (availability.game_id IS NULL OR availability.game_id = mainline_plays.game_id)
        AND (all_roster.form_slug IS NULL OR pokemon_forms.slug = all_roster.form_slug)
      ORDER BY pokemon_forms.is_default DESC, pokemon_forms.form_order
      LIMIT 1
    ) AS chosen_form ON TRUE
    LEFT JOIN LATERAL (
      SELECT pokemon_attributes.primary_ability_id
      FROM reference.pokemon_attributes
      WHERE
        pokemon_attributes.species_id = pokemon_species.id
        AND pokemon_attributes.form_id = chosen_form.form_id
        AND pokemon_attributes.generation_start_id <= games.generation_id
      ORDER BY pokemon_attributes.generation_start_id DESC
      LIMIT 1
    ) AS chosen_attributes ON TRUE
    LEFT JOIN recorded_less ON recorded_less.play_key = all_roster.play_key
      AND recorded_less.record_key = all_roster.record_key
    -- Where the game first has the Pokémon or an earlier stage of it, at or
    -- under its level.
    LEFT JOIN LATERAL (
      SELECT
        locations.name AS location_name,
        pokemon_encounters.level_min
      FROM
        reference.pokemon_encounters
        JOIN reference.pokemon_species AS met_species ON met_species.id = pokemon_encounters.species_id
        JOIN reference.locations ON locations.id = pokemon_encounters.location_id
      WHERE
        all_roster.play_key IN (SELECT fully_recorded.play_key FROM fully_recorded)
        AND met_species.evolution_family_id = pokemon_species.evolution_family_id
        AND pokemon_encounters.version_group_id = mainline_plays.version_group_id
        AND (pokemon_encounters.game_id IS NULL OR pokemon_encounters.game_id = mainline_plays.game_id)
        AND pokemon_encounters.level_min <= all_roster.level
      ORDER BY pokemon_encounters.level_min, locations.name, pokemon_encounters.id
      LIMIT 1
    ) AS met ON TRUE
)
INSERT INTO gameplay.mainline_play_pokemon (
  id,
  play_id,
  roster_state_id,
  slot,
  species_id,
  form_id,
  nickname,
  level,
  gender,
  is_shiny,
  nature_id,
  ability_id,
  held_item_id,
  tera_type_id,
  met_location_label,
  met_level,
  ball_item_id,
  personal_notes,
  is_mvp
)
SELECT
  md5('voydex-test:pokemon:' || resolved_roster.play_key || ':' || resolved_roster.record_key)::uuid,
  resolved_roster.play_id,
  resolved_roster.roster_state_id,
  resolved_roster.slot,
  resolved_roster.species_id,
  resolved_roster.form_id,
  resolved_roster.nickname,
  CASE WHEN resolved_roster.keeps_level THEN resolved_roster.level ELSE NULL END,
  -- Generation I has no genders, then each species' own ratio.
  CASE
    WHEN resolved_roster.generation_id = 1 OR NOT resolved_roster.keeps_details THEN 'unknown'
    WHEN resolved_roster.female_ratio_eighths IS NULL THEN 'genderless'
    WHEN resolved_roster.female_ratio_eighths = 0 THEN 'male'
    WHEN resolved_roster.female_ratio_eighths = 8 THEN 'female'
    WHEN COALESCE(resolved_roster.slot, 0) % 2 = 0 THEN 'female'
    ELSE 'male'
  END,
  resolved_roster.is_shiny AND resolved_roster.generation_id >= 2,
  -- Natures and abilities arrived in Generation III.
  CASE WHEN resolved_roster.generation_id >= 3 AND resolved_roster.keeps_details THEN ((resolved_roster.level + COALESCE(resolved_roster.slot, 3)) % 25) + 1 ELSE NULL END,
  CASE WHEN resolved_roster.generation_id >= 3 AND resolved_roster.keeps_details THEN resolved_roster.primary_ability_id ELSE NULL END,
  held_items.id,
  tera_types.id,
  COALESCE(resolved_roster.met_location_name, CASE WHEN resolved_roster.slot = 1 THEN 'First partner' ELSE NULL END),
  COALESCE(resolved_roster.met_level_min, CASE WHEN resolved_roster.slot = 1 THEN 5 ELSE NULL END),
  CASE WHEN resolved_roster.keeps_details THEN balls.id ELSE NULL END,
  resolved_roster.notes,
  resolved_roster.is_mvp
FROM
  resolved_roster
  LEFT JOIN reference.items AS held_items ON held_items.slug = resolved_roster.held_item_slug
    AND held_items.introduced_generation_id <= resolved_roster.generation_id
  LEFT JOIN reference.items AS balls ON balls.slug = resolved_roster.ball_slug
    AND balls.introduced_generation_id <= resolved_roster.generation_id
  LEFT JOIN reference.tera_types ON tera_types.slug = resolved_roster.tera_slug;

-- Four moves each (fewer or none where less is recorded), picked from what
-- the Pokémon learns in its game by its level, the same way every time.
-- The list of who has fewer is the one above.
WITH recorded_less (play_key, record_key, move_count) AS (
  VALUES
    ('trainer:red', 'pidgeotto', 2),
    ('trainer:red', 'geodude', 0),
    ('trainer:firered', 'blastoise', 3),
    ('trainer:firered', 'venusaur', 2),
    ('trainer:firered', 'raichu', 1),
    ('trainer:firered', 'snorlax', 0),
    ('trainer:firered', 'golem', 0),
    ('specialist:gold', 'quagsire', 0),
    ('specialist:gold', 'azumarill', 2),
    ('every:6', 'butterfree', 0),
    ('every:6', 'gloom', 2),
    ('every:11', 'petilil', 1),
    ('every:11', 'tranquill', 0),
    ('every:16', 'cutiefly', 3)
),
move_candidates AS (
  SELECT DISTINCT ON (mainline_play_pokemon.id, learnsets.move_id)
    mainline_play_pokemon.id AS play_pokemon_id,
    learnsets.move_id
  FROM
    gameplay.mainline_play_pokemon
    JOIN gameplay.mainline_plays ON mainline_plays.id = mainline_play_pokemon.play_id
    JOIN views.reference_resolved_pokemon_learnsets AS learnsets ON learnsets.target_version_group_id = mainline_plays.version_group_id
      AND learnsets.species_id = mainline_play_pokemon.species_id
      AND learnsets.form_id = mainline_play_pokemon.form_id
      AND (learnsets.game_id IS NULL OR learnsets.game_id = mainline_plays.game_id)
      AND (learnsets.level_learned_at IS NULL OR learnsets.level_learned_at <= mainline_play_pokemon.level)
  ORDER BY
    mainline_play_pokemon.id,
    learnsets.move_id,
    (learnsets.game_id = mainline_plays.game_id) DESC,
    learnsets.sort_order DESC
),
ranked_moves AS (
  SELECT
    move_candidates.*,
    ROW_NUMBER() OVER (PARTITION BY play_pokemon_id ORDER BY md5(play_pokemon_id::text || ':' || move_id)) AS move_slot
  FROM move_candidates
)
INSERT INTO gameplay.mainline_play_pokemon_moves (play_pokemon_id, slot, move_id)
SELECT ranked_moves.play_pokemon_id, ranked_moves.move_slot, ranked_moves.move_id
FROM
  ranked_moves
  LEFT JOIN recorded_less ON md5('voydex-test:pokemon:' || recorded_less.play_key || ':' || recorded_less.record_key)::uuid = ranked_moves.play_pokemon_id
WHERE ranked_moves.move_slot <= COALESCE(recorded_less.move_count, 4);

WITH play_tags (play_key, account_key, tag_slug) AS (
  VALUES
    ('journey:scarlet', 'journey', 'main-save'),
    ('journey:scarlet', 'journey', 'blind-run'),
    ('long:longest', 'long', 'favourite-runs'),
    ('long:longest', 'long', 'nuzlocke'),
    ('long:longest', 'long', 'shiny-hunt'),
    ('long:longest', 'long', 'kids'),
    ('long:longest', 'long', 'handheld'),
    ('long:longest', 'long', 'speedrun'),
    ('long:longest', 'long', 'living-dex'),
    ('long:longest', 'long', 'no-items'),
    ('long:longest', 'long', 'monotype'),
    ('long:longest', 'long', 'second-try'),
    ('long:longest', 'long', 'long-name'),
    ('long:longest', 'long', 'starters'),
    ('long:100-lgp', 'long', 'living-dex'),
    ('long:100-crystal', 'long', 'living-dex'),
    ('long:archived-fr', 'long', 'nuzlocke'),
    ('long:playing-hg', 'long', 'long-name'),
    ('long:paused-or', 'long', 'kids')
),
every_tags AS (
  SELECT
    'every:' || every_stage.version_group_id AS play_key,
    'every' AS account_key,
    every_stage.tag_slug
  FROM
    (
      VALUES
        (1, 'early'), (2, 'midgame'), (3, 'late'), (4, 'story-done'), (5, 'postgame'), (6, 'early'), (7, 'midgame'), (8, 'late'),
        (9, 'story-done'), (10, 'postgame'), (11, 'early'), (12, 'midgame'), (13, 'late'), (14, 'story-done'), (15, 'postgame'),
        (16, 'early'), (17, 'midgame'), (18, 'late'), (21, 'story-done'), (22, 'postgame'), (23, 'one-hundred'), (26, 'midgame'),
        (3, 'challenge'), (6, 'challenge'), (9, 'challenge'), (12, 'challenge'), (15, 'challenge'), (18, 'challenge'), (21, 'challenge')
    ) AS every_stage (version_group_id, tag_slug)
)
INSERT INTO gameplay.mainline_play_tags (play_id, tag_id, user_id)
SELECT
  md5('voydex-test:play:' || all_tags.play_key)::uuid,
  md5('voydex-test:tag:' || all_tags.account_key || ':' || all_tags.tag_slug)::uuid,
  md5('voydex-test:account:' || all_tags.account_key)::uuid
FROM
  (
    SELECT * FROM play_tags
  UNION ALL
    SELECT * FROM every_tags
  ) AS all_tags;

WITH pokemon_tags (play_key, record_key, account_key, tag_slug) AS (
  VALUES
    ('journey:scarlet', 'crocalor', 'journey', 'ace'),
    ('long:longest', 'decidueye', 'long', 'favourite-runs'),
    ('long:longest', 'decidueye', 'long', 'starters'),
    ('long:longest', 'mimikyu', 'long', 'shiny-hunt'),
    ('long:longest', 'mimikyu', 'long', 'long-name'),
    ('every:1', 'pikachu', 'every', 'early'),
    ('every:4', 'dragonite', 'every', 'story-done'),
    ('every:15', 'decidueye', 'every', 'postgame'),
    ('every:23', 'skeledirge', 'every', 'one-hundred')
)
INSERT INTO gameplay.mainline_play_pokemon_tags (play_pokemon_id, play_id, tag_id, user_id)
SELECT
  md5('voydex-test:pokemon:' || play_key || ':' || record_key)::uuid,
  md5('voydex-test:play:' || play_key)::uuid,
  md5('voydex-test:tag:' || account_key || ':' || tag_slug)::uuid,
  md5('voydex-test:account:' || account_key)::uuid
FROM pokemon_tags;

-- Rules on the Plays: mostly Voydex's own, some with a Play option set
-- (Monotype's type, shinies for First catch per area), and the accounts'
-- own rules.
WITH rule_assignments (play_key, account_key, rule_slug, config_override) AS (
  VALUES
    ('journey:scarlet', 'journey', 'level_caps', NULL::jsonb),
    ('journey:scarlet', 'journey', 'no_battle_items', NULL),
    ('journey:scarlet', 'journey', 'set_battle_mode', NULL),
    ('journey:scarlet', 'journey', 'no_healing_in_battle', NULL),
    ('every:3', 'every', 'level_caps', NULL),
    ('every:6', 'every', 'first_catch_per_area', '{"shinies_always_catchable":true}'::jsonb),
    ('every:6', 'every', 'release_on_faint', NULL),
    ('every:6', 'every', 'nickname_everything', NULL),
    ('every:9', 'every', 'no_battle_items', NULL),
    -- No Pokémon reuse, counting whole evolution families.
    ('every:9', 'every', 'no_pokemon_reuse', '{"reuse_scope":"evolution_family"}'::jsonb),
    ('every:12', 'every', 'first_catch_per_area', NULL),
    -- Monotype: Water (type 3).
    ('every:15', 'every', 'monotype', '{"type_id":3}'::jsonb),
    ('every:18', 'every', 'no_battle_items', NULL),
    ('every:23', 'every', 'level_caps', NULL),
    ('every:23', 'every', 'set_battle_mode', NULL),
    ('long:longest', 'long', 'fresh_families', NULL),
    ('long:longest', 'long', 'no_centers', NULL),
    ('long:longest', 'long', 'one_box', NULL),
    ('long:longest', 'long', 'nickname_everything', NULL),
    ('long:longest', 'long', 'no_battle_items', NULL),
    ('long:archived-fr', 'long', 'first_catch_per_area', NULL),
    ('long:archived-fr', 'long', 'release_on_faint', NULL)
)
INSERT INTO gameplay.mainline_play_challenge_rules (play_id, challenge_rule_id, config_override)
SELECT
  md5('voydex-test:play:' || rule_assignments.play_key)::uuid,
  mainline_challenge_rules.id,
  rule_assignments.config_override
FROM
  rule_assignments
  JOIN gameplay.mainline_challenge_rules ON mainline_challenge_rules.slug = rule_assignments.rule_slug
    AND (
      mainline_challenge_rules.user_id IS NULL
      OR mainline_challenge_rules.user_id = md5('voydex-test:account:' || rule_assignments.account_key)::uuid
    );

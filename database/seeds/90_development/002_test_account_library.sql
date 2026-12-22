-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex local test accounts (README.md in this folder).
-- ============================================================================
-- File Scope
-- ============================================================================
-- What the test accounts keep outside their Plays: tags, their own rules and
-- presets, the Games library and favourite Pokémon. Long and full fills each
-- one with the longest text the app takes (tag 40, rule and preset name 80,
-- rule description 300 characters) and long lists.
-- ============================================================================

WITH test_tags (account_key, slug, name) AS (
  VALUES
    ('journey', 'main-save', 'Main save'),
    ('journey', 'blind-run', 'Blind run'),
    ('journey', 'ace', 'Ace'),
    ('every', 'early', 'Early'),
    ('every', 'midgame', 'Midgame'),
    ('every', 'late', 'Late'),
    ('every', 'story-done', 'Story done'),
    ('every', 'postgame', 'Postgame'),
    ('every', 'one-hundred', '100%'),
    ('every', 'challenge', 'Challenge'),
    ('long', 'favourite-runs', 'Favourite runs'),
    ('long', 'nuzlocke', 'Nuzlocke'),
    ('long', 'shiny-hunt', 'Shiny hunt'),
    ('long', 'kids', 'Played with the kids'),
    ('long', 'handheld', 'Handheld only'),
    ('long', 'speedrun', 'Speedrun practice'),
    ('long', 'living-dex', 'Living Pokédex'),
    ('long', 'no-items', 'No items'),
    ('long', 'monotype', 'Monotype'),
    ('long', 'second-try', 'Second try'),
    ('long', 'long-name', 'A tag name that uses all forty letters!!'),
    ('long', 'starters', 'Starters only')
)
INSERT INTO public.tags (id, user_id, slug, name)
SELECT
  md5('voydex-test:tag:' || account_key || ':' || slug)::uuid,
  md5('voydex-test:account:' || account_key)::uuid,
  slug,
  name
FROM test_tags;

WITH test_rules (account_key, slug, rule_type_id, name, description) AS (
  VALUES
    ('journey', 'no_healing_in_battle', 4, 'No healing in battle', 'Heal only between battles.'),
    ('long', 'fresh_families', 3, 'Fresh evolution families in every run, never one used in a finished Play before.', 'Pick only evolution families that no finished Play of mine has used. When a family has been used, every stage of it is out, even a branch I never caught. Trades count. Gifts count. A Pokémon that joined for one battle only counts. Starters are the one exception. Each legendary Pokémon is one family.'),
    ('long', 'no_centers', 4, 'No Poké Center healing', 'Heal only with items between battles.'),
    ('long', 'one_box', 5, 'One box', NULL)
)
INSERT INTO gameplay.mainline_challenge_rules (id, user_id, rule_type_id, slug, name, description, config)
SELECT
  md5('voydex-test:rule:' || account_key || ':' || slug)::uuid,
  md5('voydex-test:account:' || account_key)::uuid,
  rule_type_id,
  slug,
  name,
  description,
  '{}'::jsonb
FROM test_rules;

WITH test_presets (account_key, slug, name, description) AS (
  VALUES
    ('journey', 'my_usual_run', 'My usual run', 'What every run of mine keeps.'),
    ('long', 'hardcore', 'Hardcore run with every rule I have ever liked, kept for the hardest replays too', 'Each rule here made a run better at least once. Use it when a game is easy enough to need it, and drop a rule only when the game itself makes it impossible, such as a forced battle with no Poké Center before it. Keep notes on what you dropped and why, so the next run can try every one of them again.'),
    ('long', 'quick_nuzlocke', 'Quick Nuzlocke', 'The two rules a short run needs.'),
    ('long', 'house_rules', 'House rules', NULL)
)
INSERT INTO gameplay.mainline_challenge_rule_sets (id, user_id, slug, name, description)
SELECT
  md5('voydex-test:preset:' || account_key || ':' || slug)::uuid,
  md5('voydex-test:account:' || account_key)::uuid,
  slug,
  name,
  description
FROM test_presets;

WITH preset_rules (account_key, preset_slug, rule_slug) AS (
  VALUES
    ('journey', 'my_usual_run', 'level_caps'),
    ('journey', 'my_usual_run', 'no_healing_in_battle'),
    ('long', 'hardcore', 'first_catch_per_area'),
    ('long', 'hardcore', 'release_on_faint'),
    ('long', 'hardcore', 'nickname_everything'),
    ('long', 'hardcore', 'level_caps'),
    ('long', 'hardcore', 'no_battle_items'),
    ('long', 'hardcore', 'set_battle_mode'),
    ('long', 'hardcore', 'fresh_families'),
    ('long', 'hardcore', 'no_centers'),
    ('long', 'quick_nuzlocke', 'first_catch_per_area'),
    ('long', 'quick_nuzlocke', 'release_on_faint'),
    ('long', 'house_rules', 'fresh_families'),
    ('long', 'house_rules', 'no_centers'),
    ('long', 'house_rules', 'one_box')
)
INSERT INTO gameplay.mainline_challenge_rule_set_rules (rule_set_id, challenge_rule_id)
SELECT
  md5('voydex-test:preset:' || preset_rules.account_key || ':' || preset_rules.preset_slug)::uuid,
  mainline_challenge_rules.id
FROM
  preset_rules
  JOIN gameplay.mainline_challenge_rules ON mainline_challenge_rules.slug = preset_rules.rule_slug
    AND (
      mainline_challenge_rules.user_id IS NULL
      OR mainline_challenge_rules.user_id = md5('voydex-test:account:' || preset_rules.account_key)::uuid
    );

-- The Games library: a few games for One journey, Plans and Water
-- Specialist, every game for Every game and Long and full, each status in
-- turn. Pokémon Trainer keeps none.
WITH small_libraries (account_key, game_slug, library_status_id) AS (
  VALUES
    ('journey', 'scarlet', 3),
    ('journey', 'violet', 1),
    ('journey', 'legends-za', 2),
    ('journey', 'sword', 4),
    ('journey', 'lets-go-eevee', 5),
    ('plans', 'sword', 3),
    ('plans', 'platinum', 4),
    ('plans', 'red', 3),
    ('plans', 'shield', 2),
    ('plans', 'legends-arceus', 1),
    ('specialist', 'red', 4),
    ('specialist', 'gold', 3),
    ('specialist', 'sword', 3),
    ('specialist', 'crystal', 5)
)
INSERT INTO gameplay.user_game_library_entries (user_id, game_id, library_status_id, notes)
SELECT
  md5('voydex-test:account:' || small_libraries.account_key)::uuid,
  games.id,
  small_libraries.library_status_id,
  CASE WHEN small_libraries.account_key = 'journey' AND small_libraries.game_slug = 'violet' THEN 'For a second run with Violet''s own Pokémon.' ELSE NULL END
FROM
  small_libraries
  JOIN reference.games ON games.slug = small_libraries.game_slug
UNION ALL
SELECT
  md5('voydex-test:account:every')::uuid,
  games.id,
  ((games.id - 1) % 5) + 1,
  CASE WHEN games.id % 7 = 0 THEN 'A short note on this game.' ELSE NULL END
FROM reference.games
UNION ALL
SELECT
  md5('voydex-test:account:long')::uuid,
  games.id,
  ((games.id + 2) % 5) + 1,
  'A long note on ' || games.name || ' to see how notes wrap. It goes on about which version to buy, where the copy is, who it was lent to and when it should come back, and then it keeps going a little longer so that it needs more than two lines anywhere it is shown.'
FROM reference.games;

-- Favourite Pokémon: one for Pokémon Trainer, a few for the others (forms
-- that are not the default included), and for Long and full every
-- first-generation Pokémon, so the Favourites list needs to load more.
INSERT INTO gameplay.user_favourite_pokemon (user_id, species_id, form_id)
SELECT
  md5('voydex-test:account:' || favourites.account_key)::uuid,
  pokemon_forms.species_id,
  pokemon_forms.id
FROM
  (
    VALUES
      ('journey', 'fuecoco'),
      ('journey', 'tinkaton'),
      ('journey', 'flamigo'),
      ('every', 'pikachu'),
      ('every', 'eevee'),
      ('every', 'gengar'),
      ('every', 'lucario'),
      ('every', 'garchomp'),
      ('plans', 'rillaboom'),
      ('plans', 'garchomp'),
      ('plans', 'lucario'),
      ('plans', 'toxtricity-low-key'),
      ('plans', 'rotom-wash'),
      ('plans', 'alolan-raichu'),
      ('specialist', 'squirtle'),
      ('specialist', 'gyarados'),
      ('specialist', 'lapras'),
      ('specialist', 'vaporeon'),
      ('specialist', 'starmie'),
      ('specialist', 'kingdra'),
      ('specialist', 'milotic'),
      ('specialist', 'swampert'),
      ('trainer', 'eevee')
  ) AS favourites (account_key, form_slug)
  JOIN reference.pokemon_forms ON pokemon_forms.slug = favourites.form_slug
UNION ALL
SELECT
  md5('voydex-test:account:long')::uuid,
  pokemon_forms.species_id,
  pokemon_forms.id
FROM
  reference.pokemon_forms
  JOIN reference.pokemon_species ON pokemon_species.id = pokemon_forms.species_id
WHERE
  pokemon_forms.is_default
  AND pokemon_species.introduced_generation_id = 1;

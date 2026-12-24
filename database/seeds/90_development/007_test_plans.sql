-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex local test accounts (README.md in this folder).
-- ============================================================================
-- File Scope
-- ============================================================================
-- Team Plans. The Plans account holds every way a Plan's target can stand
-- in a Play, and every kind of Plan:
--
-- - Sword main team (Active, followed by the Sword Play): done with the same
--   build, done with another build, not evolved yet, evolved past it,
--   another form, never caught. Four Pokémon in the Play are outside it.
-- - Platinum League team (Archived, followed by the Platinum Play): done,
--   another branch of the family, another build, retired, replaced, never
--   caught.
-- - Rain team idea, Backup team, Kanto idea (Draft and Active, followed by
--   no Play, some with open slots), Old Kanto team (Archived, no Play).
-- - The Red Play follows no Plan.
--
-- One journey follows a Plan it is halfway through, and Long and full one
-- with the longest name the app takes (200 characters). A Plan compares
-- with its Play when the app reads it, so only the Plan itself is stored.
-- ============================================================================

WITH test_plans (plan_key, account_key, game_slug, is_archived, name, notes) AS (
  VALUES
    ('plans:sword-main', 'plans', 'sword', FALSE, 'Sword main team', 'The team for the Champion Cup.'),
    ('plans:sword-rain', 'plans', 'sword', FALSE, 'Rain team idea', NULL),
    ('plans:platinum-league', 'plans', 'platinum', TRUE, 'Platinum League team', 'Kept for the record after the League.'),
    ('plans:platinum-backup', 'plans', 'platinum', FALSE, 'Backup team', NULL),
    ('plans:red-idea', 'plans', 'red', FALSE, 'Kanto idea', NULL),
    ('plans:red-classic', 'plans', 'red', TRUE, 'Old Kanto team', NULL),
    ('journey:scarlet-final', 'journey', 'scarlet', FALSE, 'Scarlet final team', 'Everyone fully evolved before the Elite Four.'),
    ('long:longest-plan', 'long', 'sun', FALSE, 'The team for the island challenge, with one Pokémon for every trial, a backup for the Totems that call for help, and a plan for the Elite Four that the notes keep changing, so this name is really long', 'Kept short on purpose.')
)
INSERT INTO planning.mainline_team_plans (
  id,
  user_id,
  game_id,
  version_group_id,
  is_either_version,
  name,
  notes,
  archived_at,
  created_at,
  updated_at
)
SELECT
  md5('voydex-test:plan:' || test_plans.plan_key)::uuid,
  md5('voydex-test:account:' || test_plans.account_key)::uuid,
  games.id,
  games.version_group_id,
  FALSE,
  test_plans.name,
  test_plans.notes,
  CASE WHEN test_plans.is_archived THEN '2026-08-02 10:00:00+00'::timestamptz ELSE NULL END,
  '2026-08-01 10:00:00+00',
  '2026-08-02 10:00:00+00'
FROM
  test_plans
  JOIN reference.games ON games.slug = test_plans.game_slug;

-- A target's build: 'same' copies the Play's Pokémon (nature, ability, item,
-- moves), 'changed' changes its nature, item and last move, so it reads as
-- done with another build. No build leaves the target as just a Pokémon.
WITH member_definition (plan_key, slot, species_slug, form_slug, play_key, record_key, build, changed_item_slug, notes) AS (
  VALUES
    ('plans:sword-main', 1, 'rillaboom', NULL, 'plans:sword', 'rillaboom', 'same', NULL, 'The lead.'),
    ('plans:sword-main', 2, 'corviknight', NULL, 'plans:sword', 'corviknight', 'changed', 'rocky-helmet', NULL),
    ('plans:sword-main', 3, 'drednaw', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:sword-main', 4, 'morgrem', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:sword-main', 5, 'toxtricity', 'toxtricity', NULL, NULL, NULL, NULL, 'The Amped form.'),
    ('plans:sword-main', 6, 'dragapult', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:sword-rain', 1, 'drednaw', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:sword-rain', 2, 'pelipper', NULL, NULL, NULL, NULL, NULL, 'Sets the rain.'),
    ('plans:sword-rain', 3, 'barraskewda', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:platinum-league', 1, 'infernape', NULL, 'plans:platinum', 'infernape', 'same', NULL, NULL),
    ('plans:platinum-league', 2, 'gardevoir', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:platinum-league', 3, 'garchomp', NULL, 'plans:platinum', 'garchomp', 'changed', 'life-orb', NULL),
    ('plans:platinum-league', 4, 'luxray', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:platinum-league', 5, 'staraptor', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:platinum-league', 6, 'togekiss', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:platinum-backup', 1, 'roserade', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:platinum-backup', 2, 'lucario', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:platinum-backup', 3, 'floatzel', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:red-idea', 1, 'lapras', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:red-idea', 2, 'jolteon', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:red-classic', 1, 'charizard', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:red-classic', 2, 'pidgeot', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:red-classic', 3, 'snorlax', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:red-classic', 4, 'nidoking', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:red-classic', 5, 'alakazam', NULL, NULL, NULL, NULL, NULL, NULL),
    ('plans:red-classic', 6, 'gengar', NULL, NULL, NULL, NULL, NULL, NULL),
    ('journey:scarlet-final', 1, 'skeledirge', NULL, NULL, NULL, NULL, NULL, NULL),
    ('journey:scarlet-final', 2, 'pawmot', NULL, NULL, NULL, NULL, NULL, NULL),
    ('journey:scarlet-final', 3, 'tinkaton', NULL, NULL, NULL, NULL, NULL, NULL),
    ('journey:scarlet-final', 4, 'armarouge', NULL, 'journey:scarlet', 'armarouge', 'same', NULL, NULL),
    ('journey:scarlet-final', 5, 'lokix', NULL, NULL, NULL, NULL, NULL, NULL),
    ('journey:scarlet-final', 6, 'baxcalibur', NULL, NULL, NULL, NULL, NULL, 'Not caught yet.'),
    ('long:longest-plan', 1, 'decidueye', NULL, 'long:longest', 'decidueye', 'same', NULL, NULL),
    ('long:longest-plan', 2, 'lycanroc', NULL, 'long:longest', 'lycanroc', 'same', NULL, NULL),
    ('long:longest-plan', 3, 'salazzle', NULL, 'long:longest', 'salazzle', 'same', NULL, NULL),
    ('long:longest-plan', 4, 'araquanid', NULL, 'long:longest', 'araquanid', 'same', NULL, NULL),
    ('long:longest-plan', 5, 'mudsdale', NULL, 'long:longest', 'mudsdale', 'same', NULL, NULL),
    ('long:longest-plan', 6, 'mimikyu', NULL, 'long:longest', 'mimikyu', 'same', NULL, NULL)
)
INSERT INTO planning.mainline_team_plan_members (
  id,
  team_plan_id,
  slot,
  target_species_id,
  target_form_id,
  notes,
  gender,
  nature_id,
  ability_id,
  held_item_id
)
SELECT
  md5('voydex-test:plan-member:' || member_definition.plan_key || ':' || member_definition.slot)::uuid,
  mainline_team_plans.id,
  member_definition.slot,
  pokemon_species.id,
  chosen_form.form_id,
  member_definition.notes,
  CASE WHEN play_pokemon.gender IN ('male', 'female', 'genderless') THEN play_pokemon.gender ELSE NULL END,
  CASE member_definition.build
    WHEN 'same' THEN play_pokemon.nature_id
    WHEN 'changed' THEN play_pokemon.nature_id % 25 + 1
    ELSE NULL
  END,
  play_pokemon.ability_id,
  CASE member_definition.build
    WHEN 'same' THEN play_pokemon.held_item_id
    WHEN 'changed' THEN changed_items.id
    ELSE NULL
  END
FROM
  member_definition
  JOIN planning.mainline_team_plans ON mainline_team_plans.id = md5('voydex-test:plan:' || member_definition.plan_key)::uuid
  JOIN reference.pokemon_species ON pokemon_species.slug = member_definition.species_slug
  -- The form the Plan's game has: the one asked for, or the default.
  JOIN LATERAL (
    SELECT pokemon_forms.id AS form_id
    FROM
      views.reference_resolved_pokemon_availability AS availability
      JOIN reference.pokemon_forms ON pokemon_forms.id = availability.form_id
    WHERE
      availability.target_version_group_id = mainline_team_plans.version_group_id
      AND availability.species_id = pokemon_species.id
      AND (availability.game_id IS NULL OR availability.game_id = mainline_team_plans.game_id)
      AND (member_definition.form_slug IS NULL OR pokemon_forms.slug = member_definition.form_slug)
    ORDER BY pokemon_forms.is_default DESC, pokemon_forms.form_order
    LIMIT 1
  ) AS chosen_form ON TRUE
  LEFT JOIN gameplay.mainline_play_pokemon AS play_pokemon ON play_pokemon.id = md5('voydex-test:pokemon:' || member_definition.play_key || ':' || member_definition.record_key)::uuid
  LEFT JOIN reference.items AS changed_items ON changed_items.slug = member_definition.changed_item_slug;

-- Planned moves for the targets with a build: the Play's own four, and for
-- 'changed' a fourth the Pokémon learns in the game but doesn't know.
WITH member_builds (plan_key, slot, play_key, record_key, build) AS (
  VALUES
    ('plans:sword-main', 1, 'plans:sword', 'rillaboom', 'same'),
    ('plans:sword-main', 2, 'plans:sword', 'corviknight', 'changed'),
    ('plans:platinum-league', 1, 'plans:platinum', 'infernape', 'same'),
    ('plans:platinum-league', 3, 'plans:platinum', 'garchomp', 'changed'),
    ('journey:scarlet-final', 4, 'journey:scarlet', 'armarouge', 'same'),
    ('long:longest-plan', 1, 'long:longest', 'decidueye', 'same'),
    ('long:longest-plan', 2, 'long:longest', 'lycanroc', 'same'),
    ('long:longest-plan', 3, 'long:longest', 'salazzle', 'same'),
    ('long:longest-plan', 4, 'long:longest', 'araquanid', 'same'),
    ('long:longest-plan', 5, 'long:longest', 'mudsdale', 'same'),
    ('long:longest-plan', 6, 'long:longest', 'mimikyu', 'same')
),
resolved_builds AS (
  SELECT
    md5('voydex-test:plan-member:' || member_builds.plan_key || ':' || member_builds.slot)::uuid AS team_plan_member_id,
    member_builds.build,
    play_pokemon.id AS play_pokemon_id,
    play_pokemon.species_id,
    play_pokemon.form_id,
    play_pokemon.level,
    mainline_plays.game_id,
    mainline_plays.version_group_id
  FROM
    member_builds
    JOIN gameplay.mainline_play_pokemon AS play_pokemon ON play_pokemon.id = md5('voydex-test:pokemon:' || member_builds.play_key || ':' || member_builds.record_key)::uuid
    JOIN gameplay.mainline_plays ON mainline_plays.id = play_pokemon.play_id
),
changed_moves AS (
  SELECT DISTINCT ON (resolved_builds.team_plan_member_id)
    resolved_builds.team_plan_member_id,
    learnsets.move_id
  FROM
    resolved_builds
    JOIN views.reference_resolved_pokemon_learnsets AS learnsets ON learnsets.target_version_group_id = resolved_builds.version_group_id
      AND learnsets.species_id = resolved_builds.species_id
      AND learnsets.form_id = resolved_builds.form_id
      AND (learnsets.game_id IS NULL OR learnsets.game_id = resolved_builds.game_id)
      AND (learnsets.level_learned_at IS NULL OR learnsets.level_learned_at <= resolved_builds.level)
  WHERE
    resolved_builds.build = 'changed'
    AND NOT EXISTS (
      SELECT 1
      FROM gameplay.mainline_play_pokemon_moves AS known_moves
      WHERE known_moves.play_pokemon_id = resolved_builds.play_pokemon_id
        AND known_moves.move_id = learnsets.move_id
    )
  ORDER BY resolved_builds.team_plan_member_id, md5(resolved_builds.team_plan_member_id::text || ':' || learnsets.move_id)
)
INSERT INTO planning.mainline_team_plan_member_moves (team_plan_member_id, slot, move_id)
SELECT
  resolved_builds.team_plan_member_id,
  play_moves.slot,
  play_moves.move_id
FROM
  resolved_builds
  JOIN gameplay.mainline_play_pokemon_moves AS play_moves ON play_moves.play_pokemon_id = resolved_builds.play_pokemon_id
WHERE resolved_builds.build = 'same' OR play_moves.slot < 4
UNION ALL
SELECT
  changed_moves.team_plan_member_id,
  4,
  changed_moves.move_id
FROM changed_moves;

WITH plan_links (play_key, plan_key, account_key) AS (
  VALUES
    ('plans:sword', 'plans:sword-main', 'plans'),
    ('plans:platinum', 'plans:platinum-league', 'plans'),
    ('journey:scarlet', 'journey:scarlet-final', 'journey'),
    ('long:longest', 'long:longest-plan', 'long')
)
INSERT INTO planning.mainline_play_plan_links (
  id,
  play_id,
  team_plan_id,
  user_id,
  game_id,
  version_group_id,
  created_at
)
SELECT
  md5('voydex-test:play-plan-link:' || plan_links.play_key)::uuid,
  mainline_plays.id,
  md5('voydex-test:plan:' || plan_links.plan_key)::uuid,
  mainline_plays.user_id,
  mainline_plays.game_id,
  mainline_plays.version_group_id,
  '2026-08-03 10:00:00+00'
FROM
  plan_links
  JOIN gameplay.mainline_plays ON mainline_plays.id = md5('voydex-test:play:' || plan_links.play_key)::uuid;

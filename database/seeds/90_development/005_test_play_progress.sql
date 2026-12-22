-- ============================================================================
-- Source
-- ============================================================================
-- Primary: Voydex local test accounts (README.md in this folder).
-- ============================================================================
-- File Scope
-- ============================================================================
-- Story, Pokédex and collectible progress: each Play completes a share of
-- each, in story order, so a Play reads as early, midgame, story done or
-- 100%. The 100% runs reach it through the app's own completion view.
-- ============================================================================

WITH progress_ratios (play_key, milestone_ratio, pokedex_ratio, collectible_ratio) AS (
  VALUES
    ('journey:scarlet', 0.50::numeric, 0.40::numeric, 0.30::numeric),
    ('plans:sword', 0.45, 0.30, 0.20),
    ('plans:platinum', 1.00, 0.60, 0.50),
    ('plans:red', 0.30, 0.20, 0.10),
    ('long:longest', 0.40, 0.35, 0.25),
    ('long:100-lgp', 1.00, 1.00, 1.00),
    ('long:100-crystal', 1.00, 1.00, 1.00),
    ('long:playing-emerald', 0.20, 0.15, 0.10),
    ('long:playing-hg', 0.35, 0.25, 0.20),
    ('long:playing-shield', 0.05, 0.05, 0.05),
    ('long:paused-pearl', 0.30, 0.20, 0.10),
    ('long:paused-or', 0.40, 0.30, 0.20),
    ('long:paused-x', 0.25, 0.20, 0.10),
    ('long:paused-sp', 0.55, 0.45, 0.30),
    ('long:completed-red', 1.00, 0.50, 0.40),
    ('long:completed-gold', 1.00, 0.55, 0.40),
    ('long:completed-white', 1.00, 0.60, 0.50),
    ('long:completed-bd', 1.00, 0.65, 0.50),
    ('long:abandoned-blue', 0.10, 0.05, 0.05),
    ('long:abandoned-sapphire', 0.20, 0.10, 0.10),
    ('long:abandoned-moon', 0.05, 0.05, 0.05),
    ('long:abandoned-lge', 0.15, 0.10, 0.05),
    ('long:archived-fr', 0.10, 0.10, 0.05),
    ('long:archived-lg', 1.00, 0.70, 0.60),
    ('long:archived-silver', 0.40, 0.30, 0.20),
    ('long:archived-y', 1.00, 0.50, 0.40),
    ('long:archived-pla', 0.50, 0.40, 0.30),
    ('every:1', 0.15, 0.15, 0.15),
    ('every:2', 0.45, 0.45, 0.45),
    ('every:3', 0.75, 0.75, 0.75),
    ('every:4', 1.00, 0.68, 0.70),
    ('every:5', 1.00, 0.92, 0.90),
    ('every:6', 0.15, 0.15, 0.15),
    ('every:7', 0.45, 0.45, 0.45),
    ('every:8', 0.75, 0.75, 0.75),
    ('every:9', 1.00, 0.68, 0.70),
    ('every:10', 1.00, 0.92, 0.90),
    ('every:11', 0.15, 0.15, 0.15),
    ('every:12', 0.45, 0.45, 0.45),
    ('every:13', 0.75, 0.75, 0.75),
    ('every:14', 1.00, 0.68, 0.70),
    ('every:15', 1.00, 0.92, 0.90),
    ('every:16', 0.15, 0.15, 0.15),
    ('every:17', 0.45, 0.45, 0.45),
    ('every:18', 0.75, 0.75, 0.75),
    ('every:21', 1.00, 0.68, 0.70),
    ('every:22', 1.00, 0.92, 0.90),
    ('every:23', 1.00, 1.00, 1.00),
    ('every:26', 0.45, 0.45, 0.45)
),
play_ratios AS (
  SELECT
    mainline_plays.id AS play_id,
    mainline_plays.game_id,
    mainline_plays.version_group_id,
    COALESCE(mainline_plays.started_on, DATE '2026-07-01') AS started_on,
    progress_ratios.milestone_ratio,
    progress_ratios.pokedex_ratio,
    progress_ratios.collectible_ratio
  FROM
    progress_ratios
    JOIN gameplay.mainline_plays ON mainline_plays.id = md5('voydex-test:play:' || progress_ratios.play_key)::uuid
),
-- A Play's base game, then each add-on it takes.
play_scopes AS (
  SELECT
    play_ratios.*,
    play_ratios.version_group_id AS scope_version_group_id
  FROM play_ratios
UNION ALL
  SELECT
    play_ratios.*,
    optional_content_scopes.version_group_id
  FROM
    play_ratios
    JOIN gameplay.mainline_play_optional_content_scopes AS optional_content_scopes ON optional_content_scopes.play_id = play_ratios.play_id
),
-- Story order: the base game before its add-ons, then each category, then
-- each milestone, so a Play completes its journey from the start.
eligible_milestones AS (
  SELECT DISTINCT
    play_scopes.play_id,
    play_scopes.started_on,
    play_scopes.milestone_ratio,
    mainline_milestones.id AS milestone_id,
    play_scopes.scope_version_group_id <> play_scopes.version_group_id AS is_add_on,
    play_scopes.scope_version_group_id,
    mainline_categories.sort_order AS category_sort_order,
    mainline_milestones.sort_order,
    mainline_milestones.is_required_for_completion
  FROM
    play_scopes
    JOIN tracking.mainline_milestones ON mainline_milestones.version_group_id = play_scopes.scope_version_group_id
      AND (mainline_milestones.game_id IS NULL OR mainline_milestones.game_id = play_scopes.game_id)
    JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
),
ranked_milestones AS (
  SELECT
    eligible_milestones.*,
    ROW_NUMBER() OVER (PARTITION BY play_id, is_required_for_completion ORDER BY is_add_on, scope_version_group_id, category_sort_order, sort_order, milestone_id) AS milestone_rank,
    COUNT(*) OVER (PARTITION BY play_id, is_required_for_completion) AS milestone_count,
    ROW_NUMBER() OVER (PARTITION BY play_id ORDER BY is_add_on, scope_version_group_id, category_sort_order, sort_order, milestone_id) AS journey_rank
  FROM eligible_milestones
)
INSERT INTO gameplay.mainline_play_milestone_progress (
  play_id,
  milestone_id,
  completed_at,
  notes
)
SELECT
  play_id,
  milestone_id,
  started_on + TIME '12:00' + ((journey_rank - 1) || ' days')::interval,
  NULL
FROM ranked_milestones
WHERE
  milestone_rank <= CEIL(milestone_count * CASE WHEN is_required_for_completion THEN milestone_ratio ELSE milestone_ratio * 0.55 END)
  AND (is_required_for_completion OR milestone_ratio >= 0.45);

-- A milestone that asks for a choice takes its first option.
INSERT INTO gameplay.mainline_play_milestone_decisions (
  play_id,
  milestone_id,
  decision_option_id
)
SELECT
  mainline_play_milestone_progress.play_id,
  mainline_play_milestone_progress.milestone_id,
  selected_option.id
FROM
  gameplay.mainline_play_milestone_progress
  JOIN LATERAL (
    SELECT mainline_milestone_decision_options.id
    FROM tracking.mainline_milestone_decision_options
    WHERE mainline_milestone_decision_options.milestone_id = mainline_play_milestone_progress.milestone_id
    ORDER BY mainline_milestone_decision_options.sort_order
    LIMIT 1
  ) AS selected_option ON TRUE;

WITH progress_ratios (play_key, collectible_ratio) AS (
  SELECT play_key, collectible_ratio
  FROM (
    VALUES
      ('journey:scarlet', 0.30::numeric), ('plans:sword', 0.20), ('plans:platinum', 0.50), ('plans:red', 0.10),
      ('long:longest', 0.25), ('long:100-lgp', 1.00), ('long:100-crystal', 1.00), ('long:playing-emerald', 0.10),
      ('long:playing-hg', 0.20), ('long:playing-shield', 0.05), ('long:paused-pearl', 0.10), ('long:paused-or', 0.20),
      ('long:paused-x', 0.10), ('long:paused-sp', 0.30), ('long:completed-red', 0.40), ('long:completed-gold', 0.40),
      ('long:completed-white', 0.50), ('long:completed-bd', 0.50), ('long:abandoned-blue', 0.05), ('long:abandoned-sapphire', 0.10),
      ('long:abandoned-moon', 0.05), ('long:abandoned-lge', 0.05), ('long:archived-fr', 0.05), ('long:archived-lg', 0.60),
      ('long:archived-silver', 0.20), ('long:archived-y', 0.40), ('long:archived-pla', 0.30),
      ('every:1', 0.15), ('every:2', 0.45), ('every:3', 0.75), ('every:4', 0.70), ('every:5', 0.90), ('every:6', 0.15),
      ('every:7', 0.45), ('every:8', 0.75), ('every:9', 0.70), ('every:10', 0.90), ('every:11', 0.15), ('every:12', 0.45),
      ('every:13', 0.75), ('every:14', 0.70), ('every:15', 0.90), ('every:16', 0.15), ('every:17', 0.45), ('every:18', 0.75),
      ('every:21', 0.70), ('every:22', 0.90), ('every:23', 1.00), ('every:26', 0.45)
  ) AS ratios (play_key, collectible_ratio)
),
play_scopes AS (
  SELECT mainline_plays.id AS play_id, mainline_plays.game_id, mainline_plays.version_group_id, progress_ratios.collectible_ratio
  FROM
    progress_ratios
    JOIN gameplay.mainline_plays ON mainline_plays.id = md5('voydex-test:play:' || progress_ratios.play_key)::uuid
UNION ALL
  SELECT mainline_plays.id, optional_content_scopes.game_id, optional_content_scopes.version_group_id, progress_ratios.collectible_ratio
  FROM
    progress_ratios
    JOIN gameplay.mainline_plays ON mainline_plays.id = md5('voydex-test:play:' || progress_ratios.play_key)::uuid
    JOIN gameplay.mainline_play_optional_content_scopes AS optional_content_scopes ON optional_content_scopes.play_id = mainline_plays.id
),
eligible_entries AS (
  SELECT DISTINCT
    play_scopes.play_id,
    play_scopes.collectible_ratio,
    mainline_collectible_entries.id AS collectible_entry_id,
    mainline_collectibles.sort_order AS collectible_order,
    mainline_collectible_entries.sort_order AS entry_order
  FROM
    play_scopes
    JOIN tracking.mainline_collectibles ON mainline_collectibles.version_group_id = play_scopes.version_group_id
      AND (mainline_collectibles.game_id IS NULL OR mainline_collectibles.game_id = play_scopes.game_id)
    JOIN tracking.mainline_collectible_entries ON mainline_collectible_entries.collectible_id = mainline_collectibles.id
),
ranked_entries AS (
  SELECT
    eligible_entries.*,
    ROW_NUMBER() OVER (PARTITION BY play_id ORDER BY collectible_order, entry_order, collectible_entry_id) AS entry_rank,
    COUNT(*) OVER (PARTITION BY play_id) AS entry_count
  FROM eligible_entries
)
INSERT INTO gameplay.mainline_play_collectible_entry_progress (
  play_id,
  collectible_entry_id,
  collected_at
)
SELECT
  play_id,
  collectible_entry_id,
  '2025-03-01 12:00:00+00'::timestamptz + (entry_rank || ' hours')::interval
FROM ranked_entries
WHERE entry_rank <= CEIL(entry_count * collectible_ratio);

-- Pokédex: the share caught, and a few more seen but not caught.
WITH progress_ratios (play_key, caught_ratio) AS (
  SELECT play_key, caught_ratio
  FROM (
    VALUES
      ('journey:scarlet', 0.40::numeric), ('plans:sword', 0.30), ('plans:platinum', 0.60), ('plans:red', 0.20),
      ('long:longest', 0.35), ('long:100-lgp', 1.00), ('long:100-crystal', 1.00), ('long:playing-emerald', 0.15),
      ('long:playing-hg', 0.25), ('long:playing-shield', 0.05), ('long:paused-pearl', 0.20), ('long:paused-or', 0.30),
      ('long:paused-x', 0.20), ('long:paused-sp', 0.45), ('long:completed-red', 0.50), ('long:completed-gold', 0.55),
      ('long:completed-white', 0.60), ('long:completed-bd', 0.65), ('long:abandoned-blue', 0.05), ('long:abandoned-sapphire', 0.10),
      ('long:abandoned-moon', 0.05), ('long:abandoned-lge', 0.10), ('long:archived-fr', 0.10), ('long:archived-lg', 0.70),
      ('long:archived-silver', 0.30), ('long:archived-y', 0.50), ('long:archived-pla', 0.40),
      ('every:1', 0.15), ('every:2', 0.45), ('every:3', 0.75), ('every:4', 0.68), ('every:5', 0.92), ('every:6', 0.15),
      ('every:7', 0.45), ('every:8', 0.75), ('every:9', 0.68), ('every:10', 0.92), ('every:11', 0.15), ('every:12', 0.45),
      ('every:13', 0.75), ('every:14', 0.68), ('every:15', 0.92), ('every:16', 0.15), ('every:17', 0.45), ('every:18', 0.75),
      ('every:21', 0.68), ('every:22', 0.92), ('every:23', 1.00), ('every:26', 0.45)
  ) AS ratios (play_key, caught_ratio)
),
play_scopes AS (
  SELECT mainline_plays.id AS play_id, mainline_plays.version_group_id, progress_ratios.caught_ratio
  FROM
    progress_ratios
    JOIN gameplay.mainline_plays ON mainline_plays.id = md5('voydex-test:play:' || progress_ratios.play_key)::uuid
UNION ALL
  SELECT mainline_plays.id, optional_content_scopes.version_group_id, progress_ratios.caught_ratio
  FROM
    progress_ratios
    JOIN gameplay.mainline_plays ON mainline_plays.id = md5('voydex-test:play:' || progress_ratios.play_key)::uuid
    JOIN gameplay.mainline_play_optional_content_scopes AS optional_content_scopes ON optional_content_scopes.play_id = mainline_plays.id
),
eligible_species AS (
  SELECT DISTINCT
    play_scopes.play_id,
    play_scopes.caught_ratio,
    pokedex_entries.species_id
  FROM
    play_scopes
    JOIN gameplay.mainline_play_settings ON mainline_play_settings.play_id = play_scopes.play_id
    JOIN reference.pokedex ON pokedex.version_group_id = play_scopes.version_group_id
    JOIN reference.pokedex_entries ON pokedex_entries.pokedex_id = pokedex.id
  WHERE
    mainline_play_settings.include_pokedex_in_completion
    AND pokedex.is_completion_relevant
    AND (pokedex.pokedex_kind NOT IN ('national', 'special') OR mainline_play_settings.include_optional_pokedexes_in_completion)
    AND (pokedex_entries.is_source_required_for_completion OR mainline_play_settings.include_optional_pokedex_entries_in_completion)
),
ranked_species AS (
  SELECT
    eligible_species.*,
    ROW_NUMBER() OVER (PARTITION BY play_id ORDER BY species_id) AS species_rank,
    COUNT(*) OVER (PARTITION BY play_id) AS species_count
  FROM eligible_species
)
INSERT INTO gameplay.mainline_play_pokedex_species_progress (
  play_id,
  species_id,
  is_seen,
  is_caught,
  seen_at,
  caught_at
)
SELECT
  play_id,
  species_id,
  TRUE,
  species_rank <= CEIL(species_count * caught_ratio),
  '2025-02-01 12:00:00+00'::timestamptz + (species_rank || ' hours')::interval,
  CASE WHEN species_rank <= CEIL(species_count * caught_ratio) THEN '2025-02-02 12:00:00+00'::timestamptz + (species_rank || ' hours')::interval ELSE NULL END
FROM ranked_species
WHERE species_rank <= CEIL(species_count * LEAST(1.00, caught_ratio + 0.15));

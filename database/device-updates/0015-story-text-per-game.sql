-- Story text per game (#542): a milestone or a roadmap step shared by both
-- games of a pair can carry each game's own words, so a Play never names the
-- other game ("Reshiram" in Omega Ruby, not "Reshiram or Zekrom"). The
-- milestone details, the History view and a recorded milestone's moment read
-- them. The rows arrive with the next game data swap.
CREATE TABLE tracking.mainline_milestone_game_texts (
    milestone_id integer NOT NULL,
    version_group_id integer NOT NULL,
    game_id integer NOT NULL,
    name text NOT NULL,
    description text,
    history_title text,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT mainline_milestone_game_texts_pkey PRIMARY KEY (milestone_id, game_id),
    CONSTRAINT mainline_milestone_game_texts_milestone_version_group_fkey FOREIGN KEY (milestone_id, version_group_id) REFERENCES tracking.mainline_milestones (id, version_group_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT mainline_milestone_game_texts_game_scope_fkey FOREIGN KEY (game_id, version_group_id) REFERENCES reference.game_content_scopes (game_id, version_group_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT mainline_milestone_game_texts_name_length_check CHECK (CHAR_LENGTH(BTRIM(name)) BETWEEN 1 AND 200),
    CONSTRAINT mainline_milestone_game_texts_description_length_check CHECK (description IS NULL OR CHAR_LENGTH(BTRIM(description)) BETWEEN 1 AND 2000),
    CONSTRAINT mainline_milestone_game_texts_history_title_length_check CHECK (history_title IS NULL OR CHAR_LENGTH(BTRIM(history_title)) BETWEEN 1 AND 60)
);

CREATE INDEX mainline_milestone_game_texts_version_group_idx ON tracking.mainline_milestone_game_texts (version_group_id, game_id);

COMMENT ON TABLE tracking.mainline_milestone_game_texts IS 'A shared milestone''s words in one game of its version group, where the two games differ (Reshiram in Omega Ruby, Zekrom in Alpha Sapphire). A Play of that game reads these in place of the milestone''s own name, description and history title, so it never names the other game. The milestone keeps one ID for both games.';

COMMENT ON COLUMN tracking.mainline_milestone_game_texts.name IS 'The milestone''s name in this game.';

COMMENT ON COLUMN tracking.mainline_milestone_game_texts.description IS 'The milestone''s description in this game.';

COMMENT ON COLUMN tracking.mainline_milestone_game_texts.history_title IS 'What History says in this game once the milestone is recorded. NULL where a rule writes it, as on the milestone.';

CREATE TABLE tracking.mainline_roadmap_step_game_notes (
    version_group_id integer NOT NULL,
    sort_order integer NOT NULL,
    game_id integer NOT NULL,
    note text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT mainline_roadmap_step_game_notes_pkey PRIMARY KEY (version_group_id, sort_order, game_id),
    CONSTRAINT mainline_roadmap_step_game_notes_step_fkey FOREIGN KEY (version_group_id, sort_order) REFERENCES tracking.mainline_roadmap_steps (version_group_id, sort_order) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT mainline_roadmap_step_game_notes_game_scope_fkey FOREIGN KEY (game_id, version_group_id) REFERENCES reference.game_content_scopes (game_id, version_group_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT mainline_roadmap_step_game_notes_note_length_check CHECK (CHAR_LENGTH(BTRIM(note)) BETWEEN 1 AND 300)
);

COMMENT ON TABLE tracking.mainline_roadmap_step_game_notes IS 'A shared place step''s note in one game of its version group, where the two games differ (Latias flies down in Omega Ruby, Latios in Alpha Sapphire). A Play of that game reads it in place of the step''s own note, so it never names the other game.';

COMMENT ON COLUMN tracking.mainline_roadmap_step_game_notes.sort_order IS 'The step it is for, by its place on the version group''s roadmap.';

ALTER TABLE tracking.mainline_milestone_game_texts ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE tracking.mainline_milestone_game_texts FROM anon, authenticated;

GRANT SELECT ON TABLE tracking.mainline_milestone_game_texts TO authenticated;

GRANT ALL ON TABLE tracking.mainline_milestone_game_texts TO service_role;

CREATE POLICY mainline_milestone_game_texts_read_all ON tracking.mainline_milestone_game_texts
    FOR SELECT TO authenticated
    USING (TRUE);

ALTER TABLE tracking.mainline_roadmap_step_game_notes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE tracking.mainline_roadmap_step_game_notes FROM anon, authenticated;

GRANT SELECT ON TABLE tracking.mainline_roadmap_step_game_notes TO authenticated;

GRANT ALL ON TABLE tracking.mainline_roadmap_step_game_notes TO service_role;

CREATE POLICY mainline_roadmap_step_game_notes_read_all ON tracking.mainline_roadmap_step_game_notes
    FOR SELECT TO authenticated
    USING (TRUE);

DROP VIEW views.mainline_play_milestone_detail;

DROP VIEW views.mainline_play_timeline_detail;

CREATE VIEW views.mainline_play_milestone_detail WITH ( security_invoker = TRUE
) AS
SELECT
    mainline_plays.id AS play_id,
    mainline_plays.user_id,
    mainline_milestones.id AS milestone_id,
    mainline_milestones.version_group_id,
    version_groups.slug AS version_group_slug,
    version_groups.name AS version_group_name,
    mainline_milestones.game_id,
    games.slug AS milestone_game_slug,
    games.name AS milestone_game_name,
    mainline_milestones.category_id,
    mainline_categories.slug AS category_slug,
    mainline_categories.name AS category_name,
    mainline_categories.category_kind,
    mainline_categories.sort_order AS category_sort_order,
    mainline_milestones.milestone_type_id,
    mainline_milestone_types.slug AS milestone_type_slug,
    mainline_milestone_types.name AS milestone_type_name,
    mainline_milestones.snapshot_policy_id,
    mainline_snapshot_policies.slug AS snapshot_policy_slug,
    mainline_snapshot_policies.name AS snapshot_policy_name,
    mainline_milestones.parent_milestone_id,
    mainline_milestones.slug AS milestone_slug,
    COALESCE(
        milestone_game_texts.name, mainline_milestones.name
) AS milestone_name,
    CASE WHEN milestone_game_texts.milestone_id IS NULL THEN
        mainline_milestones.description
    ELSE
        milestone_game_texts.description
    END AS description,
    CASE WHEN milestone_game_texts.milestone_id IS NULL THEN
        mainline_milestones.history_title
    ELSE
        milestone_game_texts.history_title
    END AS history_title,
    mainline_milestones.sort_order,
    mainline_milestones.is_required_for_completion,
    mainline_milestones.location_id,
    milestone_locations.name AS location_name,
    (
        COALESCE(
            mainline_play_settings.story_tracking_enabled, TRUE
)
        AND mainline_milestones.is_required_for_completion
) AS is_included_in_completion,
    (
        mainline_play_milestone_progress.play_id IS NOT NULL
) AS is_completed,
mainline_play_milestone_progress.completed_at,
mainline_play_milestone_progress.notes AS progress_notes,
completion_events.id AS completion_event_id,
completion_events.happened_at AS completion_event_happened_at,
completion_events.timeline_order AS completion_event_timeline_order,
COALESCE(completion_event_snapshots.team_snapshot_count, 0) AS completion_event_team_snapshot_count,
mainline_play_milestone_decisions.decision_option_id AS selected_decision_option_id,
selected_decision_options.slug AS selected_decision_option_slug,
selected_decision_options.label AS selected_decision_option_label,
COALESCE(prerequisites.prerequisites, '[]'::jsonb) AS prerequisites,
COALESCE(decision_options.decision_options, '[]'::jsonb) AS decision_options,
COALESCE(pokemon_refs.pokemon_refs, '[]'::jsonb) AS pokemon_refs,
COALESCE(opponent_refs.opponent_refs, '[]'::jsonb) AS opponent_refs,
COALESCE(badge_refs.badge_refs, '[]'::jsonb) AS badge_refs,
COALESCE(collectible_refs.collectible_refs, '[]'::jsonb) AS collectible_refs
FROM
    gameplay.mainline_plays
    LEFT JOIN gameplay.mainline_play_settings ON mainline_play_settings.play_id = mainline_plays.id
    JOIN tracking.mainline_milestones ON (mainline_milestones.version_group_id = mainline_plays.version_group_id
            OR EXISTS (
                SELECT
                    1
                FROM
                    gameplay.mainline_play_optional_content_scopes
            WHERE
                mainline_play_optional_content_scopes.play_id = mainline_plays.id
                AND mainline_play_optional_content_scopes.version_group_id = mainline_milestones.version_group_id))
    AND (mainline_milestones.game_id IS NULL
        OR mainline_milestones.game_id = mainline_plays.game_id)
    JOIN reference.version_groups ON version_groups.id = mainline_milestones.version_group_id
    LEFT JOIN tracking.mainline_milestone_game_texts AS milestone_game_texts ON milestone_game_texts.milestone_id = mainline_milestones.id
        AND milestone_game_texts.game_id = mainline_plays.game_id
    LEFT JOIN reference.games ON games.id = mainline_milestones.game_id
    LEFT JOIN reference.locations AS milestone_locations ON milestone_locations.id = mainline_milestones.location_id
    JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
        AND mainline_categories.version_group_id = mainline_milestones.version_group_id
    JOIN tracking.mainline_milestone_types ON mainline_milestone_types.id = mainline_milestones.milestone_type_id
    JOIN tracking.mainline_snapshot_policies ON mainline_snapshot_policies.id = mainline_milestones.snapshot_policy_id
    LEFT JOIN gameplay.mainline_play_milestone_progress ON mainline_play_milestone_progress.play_id = mainline_plays.id
        AND mainline_play_milestone_progress.milestone_id = mainline_milestones.id
    LEFT JOIN gameplay.mainline_play_events AS completion_events ON completion_events.play_id = mainline_plays.id
        AND completion_events.milestone_id = mainline_milestones.id
    LEFT JOIN gameplay.mainline_play_milestone_decisions ON mainline_play_milestone_decisions.play_id = mainline_plays.id
        AND mainline_play_milestone_decisions.milestone_id = mainline_milestones.id
    LEFT JOIN tracking.mainline_milestone_decision_options AS selected_decision_options ON selected_decision_options.id = mainline_play_milestone_decisions.decision_option_id
        AND selected_decision_options.milestone_id = mainline_milestones.id
    LEFT JOIN LATERAL (
        SELECT
            COUNT(*) AS team_snapshot_count
        FROM
            gameplay.mainline_play_event_team_snapshots
        WHERE
            mainline_play_event_team_snapshots.event_id = completion_events.id) AS completion_event_snapshots ON TRUE
    LEFT JOIN LATERAL (
        SELECT
            jsonb_agg(jsonb_build_object('prerequisite_milestone_id', prerequisite_milestones.id, 'prerequisite_milestone_slug', prerequisite_milestones.slug, 'prerequisite_milestone_name', COALESCE(prerequisite_game_texts.name, prerequisite_milestones.name), 'prerequisite_category_id', prerequisite_milestones.category_id, 'prerequisite_kind_id', mainline_milestone_prerequisite_kinds.id, 'prerequisite_kind_slug', mainline_milestone_prerequisite_kinds.slug, 'prerequisite_kind_name', mainline_milestone_prerequisite_kinds.name, 'notes', mainline_milestone_prerequisites.notes, 'sort_order', mainline_milestone_prerequisites.sort_order)
            ORDER BY mainline_milestone_prerequisites.sort_order) AS prerequisites
        FROM
            tracking.mainline_milestone_prerequisites
            JOIN tracking.mainline_milestones AS prerequisite_milestones ON prerequisite_milestones.id = mainline_milestone_prerequisites.prerequisite_milestone_id
                AND prerequisite_milestones.version_group_id = mainline_milestone_prerequisites.version_group_id
            JOIN tracking.mainline_milestone_prerequisite_kinds ON mainline_milestone_prerequisite_kinds.id = mainline_milestone_prerequisites.prerequisite_kind_id
            LEFT JOIN tracking.mainline_milestone_game_texts AS prerequisite_game_texts ON prerequisite_game_texts.milestone_id = prerequisite_milestones.id
                AND prerequisite_game_texts.game_id = mainline_plays.game_id
        WHERE
            mainline_milestone_prerequisites.milestone_id = mainline_milestones.id
            AND (prerequisite_milestones.game_id IS NULL
                OR prerequisite_milestones.game_id = mainline_plays.game_id)) AS prerequisites ON TRUE
    LEFT JOIN LATERAL (
        SELECT
            jsonb_agg(jsonb_build_object('decision_option_id', mainline_milestone_decision_options.id, 'slug', mainline_milestone_decision_options.slug, 'label', mainline_milestone_decision_options.label, 'description', mainline_milestone_decision_options.description, 'pokemon_species_id', mainline_milestone_decision_options.pokemon_species_id, 'pokemon_species_name', pokemon_species.name, 'pokemon_form_id', mainline_milestone_decision_options.pokemon_form_id, 'pokemon_form_name', pokemon_forms.name, 'item_id', mainline_milestone_decision_options.item_id, 'item_name', items.name, 'sort_order', mainline_milestone_decision_options.sort_order)
            ORDER BY mainline_milestone_decision_options.sort_order) AS decision_options
        FROM
            tracking.mainline_milestone_decision_options
        LEFT JOIN reference.pokemon_species ON pokemon_species.id = mainline_milestone_decision_options.pokemon_species_id
        LEFT JOIN reference.pokemon_forms ON pokemon_forms.species_id = mainline_milestone_decision_options.pokemon_species_id
            AND pokemon_forms.id = mainline_milestone_decision_options.pokemon_form_id
    LEFT JOIN reference.items ON items.id = mainline_milestone_decision_options.item_id
WHERE
    mainline_milestone_decision_options.milestone_id = mainline_milestones.id) AS decision_options ON TRUE
    LEFT JOIN LATERAL (
        SELECT
            jsonb_agg(jsonb_build_object('relation_kind', mainline_milestone_pokemon_refs.relation_kind, 'species_id', mainline_milestone_pokemon_refs.species_id, 'species_name', pokemon_species.name, 'form_id', mainline_milestone_pokemon_refs.form_id, 'form_name', pokemon_forms.name, 'notes', mainline_milestone_pokemon_refs.notes, 'sort_order', mainline_milestone_pokemon_refs.sort_order)
            ORDER BY mainline_milestone_pokemon_refs.sort_order) AS pokemon_refs
        FROM
            tracking.mainline_milestone_pokemon_refs
            JOIN reference.pokemon_species ON pokemon_species.id = mainline_milestone_pokemon_refs.species_id
            LEFT JOIN reference.pokemon_forms ON pokemon_forms.species_id = mainline_milestone_pokemon_refs.species_id
                AND pokemon_forms.id = mainline_milestone_pokemon_refs.form_id
        WHERE
            mainline_milestone_pokemon_refs.milestone_id = mainline_milestones.id) AS pokemon_refs ON TRUE
    LEFT JOIN LATERAL (
        SELECT
            jsonb_agg(jsonb_build_object('battle_id', mainline_story_battles.battle_id, 'opponent_id', mainline_opponents.id, 'slug', mainline_opponents.slug, 'name', mainline_opponents.name, 'opponent_role', mainline_opponents.opponent_role, 'primary_type_id', mainline_opponents.primary_type_id, 'secondary_type_id', mainline_opponents.secondary_type_id, 'sprite_slug', mainline_opponents.sprite_slug, 'notes', mainline_story_battles.notes, 'player_side', mainline_story_battles.player_side, 'team_size_limit', mainline_story_battles.team_size_limit, 'location_id', mainline_story_battles.location_id, 'location_name', battle_locations.name, 'sort_order', mainline_story_battles.sort_order)
            ORDER BY mainline_story_battles.sort_order) AS opponent_refs
        FROM
            views.mainline_story_battles
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_story_battles.opponent_id
            LEFT JOIN reference.locations AS battle_locations ON battle_locations.id = mainline_story_battles.location_id
        WHERE
            mainline_story_battles.milestone_id = mainline_milestones.id
            AND (mainline_story_battles.game_id IS NULL
                OR mainline_story_battles.game_id = mainline_plays.game_id)) AS opponent_refs ON TRUE
    LEFT JOIN LATERAL (
        SELECT
            jsonb_agg(jsonb_build_object('relation_kind', mainline_milestone_badge_refs.relation_kind, 'badge_id', mainline_badges.id, 'slug', mainline_badges.slug, 'name', mainline_badges.name, 'type_id', mainline_badges.type_id, 'sprite_slug', mainline_badges.sprite_slug, 'badge_sort_order', mainline_badges.sort_order, 'notes', mainline_milestone_badge_refs.notes, 'sort_order', mainline_milestone_badge_refs.sort_order)
            ORDER BY mainline_milestone_badge_refs.sort_order) AS badge_refs
        FROM
            tracking.mainline_milestone_badge_refs
            JOIN tracking.mainline_badges ON mainline_badges.id = mainline_milestone_badge_refs.badge_id
                AND mainline_badges.version_group_id = mainline_milestone_badge_refs.version_group_id
        WHERE
            mainline_milestone_badge_refs.milestone_id = mainline_milestones.id) AS badge_refs ON TRUE
    LEFT JOIN LATERAL (
        SELECT
            jsonb_agg(jsonb_build_object('relation_kind', mainline_milestone_collectible_refs.relation_kind, 'collectible_id', mainline_collectibles.id, 'collectible_slug', mainline_collectibles.slug, 'collectible_name', mainline_collectibles.name, 'collectible_entry_id', mainline_collectible_entries.id, 'collectible_entry_slug', mainline_collectible_entries.slug, 'collectible_entry_name', mainline_collectible_entries.name, 'notes', mainline_milestone_collectible_refs.notes, 'sort_order', mainline_milestone_collectible_refs.sort_order)
            ORDER BY mainline_milestone_collectible_refs.sort_order) AS collectible_refs
        FROM
            tracking.mainline_milestone_collectible_refs
            JOIN tracking.mainline_collectibles ON mainline_collectibles.id = mainline_milestone_collectible_refs.collectible_id
                AND mainline_collectibles.version_group_id = mainline_milestone_collectible_refs.version_group_id
        LEFT JOIN tracking.mainline_collectible_entries ON mainline_collectible_entries.id = mainline_milestone_collectible_refs.collectible_entry_id
            AND mainline_collectible_entries.collectible_id = mainline_milestone_collectible_refs.collectible_id
    WHERE
        mainline_milestone_collectible_refs.milestone_id = mainline_milestones.id) AS collectible_refs ON TRUE;

COMMENT ON VIEW views.mainline_play_milestone_detail IS 'Story milestones available to each play with their place, progress, prerequisites, decisions, static refs (its battles: its own, and those on the way to it with their place), and linked completion event state. Uses security_invoker.';

CREATE VIEW views.mainline_play_timeline_detail WITH ( security_invoker = TRUE
) AS
SELECT
    mainline_play_events.id AS event_id,
    mainline_play_events.play_id,
    mainline_play_events.event_type_id,
    event_types.slug AS event_type_slug,
    event_types.name AS event_type_name,
    mainline_play_events.event_origin_id,
    event_origins.slug AS event_origin_slug,
    event_origins.name AS event_origin_name,
    mainline_play_events.title,
    mainline_play_events.body,
    mainline_play_events.happened_at,
    mainline_play_events.timeline_order,
    mainline_play_events.milestone_id,
    mainline_milestones.slug AS milestone_slug,
    COALESCE(
        milestone_game_texts.name, mainline_milestones.name
) AS milestone_name,
    CASE WHEN milestone_game_texts.milestone_id IS NULL THEN
        mainline_milestones.description
    ELSE
        milestone_game_texts.description
    END AS milestone_description,
    mainline_play_events.is_pinned,
    mainline_play_events.created_at,
    mainline_play_events.updated_at,
    COALESCE(
        pokemon_refs.pokemon_refs, '[]'::jsonb
) AS pokemon_refs,
    COALESCE(
        team_snapshots.team_snapshots, '[]'::jsonb
) AS team_snapshots
FROM
    gameplay.mainline_play_events
    JOIN gameplay.mainline_play_event_types AS event_types ON event_types.id = mainline_play_events.event_type_id
    JOIN gameplay.mainline_play_event_origins AS event_origins ON event_origins.id = mainline_play_events.event_origin_id
    JOIN gameplay.mainline_plays ON mainline_plays.id = mainline_play_events.play_id
    LEFT JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_play_events.milestone_id
    LEFT JOIN tracking.mainline_milestone_game_texts AS milestone_game_texts ON milestone_game_texts.milestone_id = mainline_milestones.id
        AND milestone_game_texts.game_id = mainline_plays.game_id
    LEFT JOIN LATERAL (
        SELECT
            jsonb_agg(
                jsonb_build_object(
                    'role', mainline_play_event_pokemon_refs.role, 'sort_order', mainline_play_event_pokemon_refs.sort_order, 'play_pokemon_id', mainline_play_event_pokemon_refs.play_pokemon_id, 'species_id', mainline_play_event_pokemon_refs.species_id, 'species_name', pokemon_species.name, 'form_id', mainline_play_event_pokemon_refs.form_id, 'form_name', pokemon_forms.name, 'nickname', mainline_play_event_pokemon_refs.nickname, 'level', mainline_play_event_pokemon_refs.level
) ORDER BY mainline_play_event_pokemon_refs.sort_order
) AS pokemon_refs
        FROM
            gameplay.mainline_play_event_pokemon_refs
            JOIN reference.pokemon_species ON pokemon_species.id = mainline_play_event_pokemon_refs.species_id
            JOIN reference.pokemon_forms ON pokemon_forms.species_id = mainline_play_event_pokemon_refs.species_id
                AND pokemon_forms.id = mainline_play_event_pokemon_refs.form_id
        WHERE
            mainline_play_event_pokemon_refs.event_id = mainline_play_events.id
) AS pokemon_refs ON TRUE
    LEFT JOIN LATERAL (
        SELECT
            jsonb_agg(
                jsonb_build_object(
                    'snapshot_id', mainline_play_event_team_snapshots.id, 'position', mainline_play_event_team_snapshots.position, 'play_pokemon_id', mainline_play_event_team_snapshots.play_pokemon_id, 'species_id', mainline_play_event_team_snapshots.species_id, 'species_name', pokemon_species.name, 'form_id', mainline_play_event_team_snapshots.form_id, 'form_name', pokemon_forms.name, 'nickname', mainline_play_event_team_snapshots.nickname, 'level', mainline_play_event_team_snapshots.level, 'gender', mainline_play_event_team_snapshots.gender, 'is_shiny', mainline_play_event_team_snapshots.is_shiny, 'nature_id', mainline_play_event_team_snapshots.nature_id, 'nature_name', natures.name, 'ability_id', mainline_play_event_team_snapshots.ability_id, 'ability_name', abilities.name, 'held_item_id', mainline_play_event_team_snapshots.held_item_id, 'held_item_name', held_items.name, 'notes', mainline_play_event_team_snapshots.notes, 'moves', COALESCE(
                        snapshot_moves.moves, '[]'::jsonb
)
) ORDER BY mainline_play_event_team_snapshots.position
) AS team_snapshots
        FROM
            gameplay.mainline_play_event_team_snapshots
            JOIN reference.pokemon_species ON pokemon_species.id = mainline_play_event_team_snapshots.species_id
            JOIN reference.pokemon_forms ON pokemon_forms.species_id = mainline_play_event_team_snapshots.species_id
                AND pokemon_forms.id = mainline_play_event_team_snapshots.form_id
        LEFT JOIN reference.natures ON natures.id = mainline_play_event_team_snapshots.nature_id
        LEFT JOIN reference.abilities ON abilities.id = mainline_play_event_team_snapshots.ability_id
        LEFT JOIN reference.items AS held_items ON held_items.id = mainline_play_event_team_snapshots.held_item_id
        LEFT JOIN LATERAL (
            SELECT
                jsonb_agg(
                    jsonb_build_object(
                        'slot', mainline_play_event_team_snapshot_moves.slot, 'move_id', moves.id, 'slug', moves.slug, 'name', moves.name
) ORDER BY mainline_play_event_team_snapshot_moves.slot
) AS moves
            FROM
                gameplay.mainline_play_event_team_snapshot_moves
                JOIN reference.moves ON moves.id = mainline_play_event_team_snapshot_moves.move_id
            WHERE
                mainline_play_event_team_snapshot_moves.snapshot_id = mainline_play_event_team_snapshots.id
) AS snapshot_moves ON TRUE
        WHERE
            mainline_play_event_team_snapshots.event_id = mainline_play_events.id
) AS team_snapshots ON TRUE;

COMMENT ON VIEW views.mainline_play_timeline_detail IS 'Timeline events with display labels and attached Pokémon history. Uses security_invoker.';

REVOKE ALL ON TABLE views.mainline_play_milestone_detail FROM PUBLIC, anon, authenticated;

REVOKE ALL ON TABLE views.mainline_play_timeline_detail FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE views.mainline_play_milestone_detail TO service_role;

GRANT SELECT ON TABLE views.mainline_play_timeline_detail TO service_role;

CREATE OR REPLACE FUNCTION gameplay.complete_mainline_play_milestone (p_play_id uuid, p_milestone_id integer, p_completed_at timestamptz DEFAULT NOW(), p_progress_notes text DEFAULT NULL, p_decision_option_id integer DEFAULT NULL, p_record_earlier_milestone_ids integer[] DEFAULT '{}'::integer[], p_create_event boolean DEFAULT FALSE, p_event_title text DEFAULT NULL, p_event_body text DEFAULT NULL, p_event_happened_at timestamptz DEFAULT NULL, p_include_team_snapshot boolean DEFAULT FALSE, p_replace_progress_notes boolean DEFAULT FALSE, p_replace_decision boolean DEFAULT FALSE)
    RETURNS TABLE (
        play_id uuid,
        milestone_id integer,
        completion_event_id uuid,
        completed_milestone_ids integer[],
        snapshot_count integer)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_target_milestone tracking.mainline_milestones%ROWTYPE;
    v_target_category_sort_order integer;
    v_play_game_id integer;
    v_requested_earlier_ids integer[];
    v_completion_milestone_ids integer[];
    v_invalid_earlier_ids integer[];
    v_unmet_required_prerequisite_ids integer[];
    v_event_id uuid;
    v_event_title text;
    v_event_type_id integer;
    v_event_origin_id integer;
    v_next_timeline_order integer;
    v_inserted_snapshot_count integer := 0;
BEGIN
    IF p_play_id IS NULL THEN
        RAISE EXCEPTION 'play_id is required'
            USING ERRCODE = '23502';
    END IF;
    IF p_milestone_id IS NULL THEN
        RAISE EXCEPTION 'milestone_id is required'
            USING ERRCODE = '23502';
    END IF;
    p_progress_notes := NULLIF (BTRIM(p_progress_notes), '');
    p_event_title := NULLIF (BTRIM(p_event_title), '');
    p_event_body := NULLIF (BTRIM(p_event_body), '');
    IF p_include_team_snapshot AND NOT p_create_event THEN
        RAISE EXCEPTION 'A team snapshot requires a linked timeline event'
            USING ERRCODE = '23514';
    END IF;
    PERFORM
        pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_play_id::text)::bigint);
    SELECT
        mainline_milestones.*
    INTO
        v_target_milestone
    FROM
        tracking.mainline_milestones
    WHERE
        mainline_milestones.id = p_milestone_id;
    IF v_target_milestone.id IS NULL THEN
        RAISE EXCEPTION 'Unknown milestone_id %', p_milestone_id
            USING ERRCODE = '23503';
    END IF;
    IF NOT EXISTS (
        SELECT
            1
        FROM
            gameplay.mainline_plays
        WHERE
            mainline_plays.id = p_play_id) THEN
    RAISE EXCEPTION 'Unknown or unavailable play_id %', p_play_id
        USING ERRCODE = '23503';
END IF;
    IF NOT EXISTS (
        SELECT
            1
        FROM
            gameplay.mainline_plays
        WHERE
            mainline_plays.id = p_play_id
            AND (v_target_milestone.game_id IS NULL
                OR mainline_plays.game_id = v_target_milestone.game_id)
            AND (mainline_plays.version_group_id = v_target_milestone.version_group_id
                OR EXISTS (
                    SELECT
                        1
                    FROM
                        gameplay.mainline_play_optional_content_scopes
                    WHERE
                        mainline_play_optional_content_scopes.play_id = mainline_plays.id
                        AND mainline_play_optional_content_scopes.version_group_id = v_target_milestone.version_group_id))) THEN
        RAISE EXCEPTION 'Milestone % is not available for play %', p_milestone_id, p_play_id
    USING ERRCODE = '23514';
END IF;
    SELECT
        mainline_plays.game_id
    INTO
        v_play_game_id
    FROM
        gameplay.mainline_plays
    WHERE
        mainline_plays.id = p_play_id;
    SELECT
        COALESCE(ARRAY_AGG(DISTINCT requested_id ORDER BY requested_id), '{}'::integer[])
    INTO
        v_requested_earlier_ids
    FROM
        UNNEST(COALESCE(p_record_earlier_milestone_ids, '{}'::integer[])) AS requested (requested_id)
WHERE
    requested_id IS NOT NULL
    AND requested_id <> p_milestone_id;
    IF CARDINALITY(v_requested_earlier_ids) > 0 THEN
        IF EXISTS (
            SELECT
                1
            FROM
                reference.version_groups
            WHERE
                version_groups.id = v_target_milestone.version_group_id
                AND version_groups.is_open_world) THEN
        RAISE EXCEPTION 'Milestone % is in an open-world story, so earlier milestones are recorded one by one', p_milestone_id
            USING ERRCODE = '23514';
    END IF;
    SELECT
        mainline_categories.sort_order
    INTO
        v_target_category_sort_order
    FROM
        tracking.mainline_categories
    WHERE
        mainline_categories.id = v_target_milestone.category_id;
    -- Earlier means Story's order: category, then the milestone's own order.
    -- Required milestones and choices only; a choice's decision stays unrecorded.
    SELECT
        COALESCE(ARRAY_AGG(requested_id ORDER BY requested_id), '{}'::integer[])
    INTO
        v_invalid_earlier_ids
    FROM
        UNNEST(v_requested_earlier_ids) AS requested (requested_id)
WHERE
    NOT EXISTS (
        SELECT
            1
        FROM
            tracking.mainline_milestones
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN tracking.mainline_milestone_types ON mainline_milestone_types.id = mainline_milestones.milestone_type_id
        WHERE
            mainline_milestones.id = requested_id
            AND mainline_milestones.version_group_id = v_target_milestone.version_group_id
            AND (mainline_milestones.is_required_for_completion
                OR mainline_milestone_types.slug = 'decision')
            AND (mainline_milestones.game_id IS NULL
                OR mainline_milestones.game_id = v_play_game_id)
            AND (mainline_categories.sort_order,
                mainline_categories.id,
                mainline_milestones.sort_order,
                mainline_milestones.id) < (v_target_category_sort_order,
                v_target_milestone.category_id,
                v_target_milestone.sort_order,
                v_target_milestone.id));
    IF CARDINALITY(v_invalid_earlier_ids) > 0 THEN
        RAISE EXCEPTION 'Milestones % are not required milestones or choices before milestone %', v_invalid_earlier_ids, p_milestone_id
            USING ERRCODE = '23514';
    END IF;
    -- One already recorded keeps its own record.
    SELECT
        COALESCE(ARRAY_AGG(requested_id ORDER BY requested_id), '{}'::integer[])
    INTO
        v_requested_earlier_ids
    FROM
        UNNEST(v_requested_earlier_ids) AS requested (requested_id)
WHERE
    NOT EXISTS (
        SELECT
            1
        FROM
            gameplay.mainline_play_milestone_progress
        WHERE
            mainline_play_milestone_progress.play_id = p_play_id
            AND mainline_play_milestone_progress.milestone_id = requested_id);
END IF;
    WITH RECURSIVE blocking_prerequisites AS (
        SELECT
            mainline_milestone_prerequisites.prerequisite_milestone_id
        FROM
            tracking.mainline_milestone_prerequisites
            JOIN tracking.mainline_milestone_prerequisite_kinds ON mainline_milestone_prerequisite_kinds.id = mainline_milestone_prerequisites.prerequisite_kind_id
        WHERE
            mainline_milestone_prerequisites.milestone_id = p_milestone_id
            AND mainline_milestone_prerequisite_kinds.slug IN ('required', 'story-unlock')
        UNION
        SELECT
            nested_prerequisites.prerequisite_milestone_id
        FROM
            blocking_prerequisites
            JOIN tracking.mainline_milestone_prerequisites AS nested_prerequisites ON nested_prerequisites.milestone_id = blocking_prerequisites.prerequisite_milestone_id
            JOIN tracking.mainline_milestone_prerequisite_kinds AS nested_kinds ON nested_kinds.id = nested_prerequisites.prerequisite_kind_id
        WHERE
            nested_kinds.slug IN ('required', 'story-unlock'))
    SELECT
        COALESCE(ARRAY_AGG(blocking_prerequisites.prerequisite_milestone_id ORDER BY blocking_prerequisites.prerequisite_milestone_id), '{}'::integer[])
    INTO
        v_unmet_required_prerequisite_ids
    FROM
        blocking_prerequisites
    WHERE
        NOT (blocking_prerequisites.prerequisite_milestone_id = ANY (v_requested_earlier_ids))
        AND NOT EXISTS (
            SELECT
                1
            FROM
                gameplay.mainline_play_milestone_progress
            WHERE
                mainline_play_milestone_progress.play_id = p_play_id
                AND mainline_play_milestone_progress.milestone_id = blocking_prerequisites.prerequisite_milestone_id);
    IF ARRAY_LENGTH(v_unmet_required_prerequisite_ids, 1) IS NOT NULL THEN
        RAISE EXCEPTION 'Milestone % requires completed milestones %', p_milestone_id, v_unmet_required_prerequisite_ids
            USING ERRCODE = '23514';
    END IF;
    SELECT
        ARRAY_AGG(milestone_ids.milestone_id ORDER BY milestone_ids.sort_order)
    INTO
        v_completion_milestone_ids
    FROM (
        SELECT
            requested_id AS milestone_id,
            ROW_NUMBER() OVER (ORDER BY requested_id) AS sort_order
        FROM
            UNNEST(v_requested_earlier_ids) AS requested (requested_id)
        UNION ALL
        SELECT
            p_milestone_id,
            2147483647) AS milestone_ids;
INSERT INTO gameplay.mainline_play_milestone_progress (play_id, milestone_id, completed_at, notes)
SELECT
    p_play_id,
    milestone_ids.milestone_id,
    p_completed_at,
    CASE WHEN milestone_ids.milestone_id = p_milestone_id THEN
        p_progress_notes
    ELSE
        NULL
    END
FROM
    UNNEST(v_completion_milestone_ids) AS milestone_ids (milestone_id)
ON CONFLICT ON CONSTRAINT play_milestone_progress_primary_key
    DO UPDATE SET
        completed_at = EXCLUDED.completed_at,
        notes = CASE WHEN gameplay.mainline_play_milestone_progress.milestone_id = p_milestone_id THEN
            CASE WHEN p_replace_progress_notes THEN
                EXCLUDED.notes
            ELSE
                COALESCE(EXCLUDED.notes, gameplay.mainline_play_milestone_progress.notes)
            END
        ELSE
            gameplay.mainline_play_milestone_progress.notes
        END,
        updated_at = NOW();
    IF p_replace_decision AND p_decision_option_id IS NULL THEN
        DELETE FROM gameplay.mainline_play_milestone_decisions
        WHERE mainline_play_milestone_decisions.play_id = p_play_id
            AND mainline_play_milestone_decisions.milestone_id = p_milestone_id;
    ELSIF p_decision_option_id IS NOT NULL THEN
        INSERT INTO gameplay.mainline_play_milestone_decisions (play_id, milestone_id, decision_option_id)
            VALUES (p_play_id, p_milestone_id, p_decision_option_id)
        ON CONFLICT ON CONSTRAINT play_milestone_decisions_primary_key
            DO UPDATE SET
                decision_option_id = EXCLUDED.decision_option_id,
                updated_at = NOW();
    END IF;
    IF p_create_event THEN
        v_event_title := COALESCE(NULLIF (BTRIM(p_event_title), ''), (
                SELECT
                    mainline_milestone_game_texts.name
                FROM tracking.mainline_milestone_game_texts
                WHERE
                    mainline_milestone_game_texts.milestone_id = v_target_milestone.id
                    AND mainline_milestone_game_texts.game_id = v_play_game_id), v_target_milestone.name);
        v_event_type_id := CASE WHEN v_target_milestone.milestone_type_id = 13 THEN
            7
        ELSE
            1
        END;
        v_event_origin_id := 3;
        SELECT
            mainline_play_events.id
        INTO
            v_event_id
        FROM
            gameplay.mainline_play_events
        WHERE
            mainline_play_events.play_id = p_play_id
            AND mainline_play_events.milestone_id = p_milestone_id;
        IF v_event_id IS NULL THEN
            SELECT
                COALESCE(MAX(mainline_play_events.timeline_order), 0) + 1
            INTO
                v_next_timeline_order
            FROM
                gameplay.mainline_play_events
            WHERE
                mainline_play_events.play_id = p_play_id;
            INSERT INTO gameplay.mainline_play_events (play_id, event_type_id, event_origin_id, title, body, happened_at, timeline_order, milestone_id)
                VALUES (p_play_id, v_event_type_id, v_event_origin_id, v_event_title, p_event_body, COALESCE(p_event_happened_at, p_completed_at), v_next_timeline_order, p_milestone_id)
            RETURNING
                id
            INTO
                v_event_id;
        ELSE
            UPDATE
                gameplay.mainline_play_events
            SET
                event_type_id = v_event_type_id,
                event_origin_id = v_event_origin_id,
                title = v_event_title,
                body = COALESCE(p_event_body, gameplay.mainline_play_events.body),
                happened_at = COALESCE(p_event_happened_at, p_completed_at, gameplay.mainline_play_events.happened_at),
                updated_at = NOW()
            WHERE
                mainline_play_events.id = v_event_id
            RETURNING
                mainline_play_events.id
            INTO
                v_event_id;
        END IF;
        IF p_include_team_snapshot THEN
            DELETE FROM gameplay.mainline_play_event_team_snapshots
            WHERE event_id = v_event_id;
            INSERT INTO gameplay.mainline_play_event_team_snapshots (event_id, play_id, play_pokemon_id, position, species_id, form_id, nickname, level, gender, is_shiny, nature_id, ability_id, held_item_id)
            SELECT
                v_event_id,
                p_play_id,
                mainline_play_pokemon.id,
                mainline_play_pokemon.slot,
                mainline_play_pokemon.species_id,
                mainline_play_pokemon.form_id,
                mainline_play_pokemon.nickname,
                mainline_play_pokemon.level,
                mainline_play_pokemon.gender,
                mainline_play_pokemon.is_shiny,
                mainline_play_pokemon.nature_id,
                mainline_play_pokemon.ability_id,
                mainline_play_pokemon.held_item_id
            FROM
                gameplay.mainline_play_pokemon
            WHERE
                mainline_play_pokemon.play_id = p_play_id
                AND mainline_play_pokemon.roster_state_id = 1
                AND mainline_play_pokemon.slot BETWEEN 1 AND 6
            ORDER BY
                mainline_play_pokemon.slot;
            GET DIAGNOSTICS v_inserted_snapshot_count = ROW_COUNT;
            INSERT INTO gameplay.mainline_play_event_team_snapshot_moves (snapshot_id, slot, move_id)
            SELECT
                mainline_play_event_team_snapshots.id,
                mainline_play_pokemon_moves.slot,
                mainline_play_pokemon_moves.move_id
            FROM
                gameplay.mainline_play_event_team_snapshots
                JOIN gameplay.mainline_play_pokemon_moves ON mainline_play_pokemon_moves.play_pokemon_id = mainline_play_event_team_snapshots.play_pokemon_id
            WHERE
                mainline_play_event_team_snapshots.event_id = v_event_id
                AND mainline_play_event_team_snapshots.play_id = p_play_id
            ON CONFLICT (snapshot_id,
                slot)
                DO NOTHING;
        END IF;
    END IF;
    RETURN QUERY
    SELECT
        p_play_id,
        p_milestone_id,
        v_event_id,
        v_completion_milestone_ids,
        v_inserted_snapshot_count;
END;
$$;

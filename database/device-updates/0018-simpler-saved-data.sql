-- Saved data before launch (#202): what a Play, a Plan and the game data keep
-- gets simpler, and what a trainer saved moves with it.
--
-- The views that read what changes go first and come back at the end.
DROP VIEW views.mainline_play_team_plan_detail, views.reference_resolved_pokemon_learnsets, views.reference_resolved_item_availability, views.reference_resolved_pokemon_availability, views.mainline_team_plan_summary, views.mainline_play_collectible_detail, views.mainline_play_pokedex_detail, views.mainline_play_team_detail, views.mainline_play_milestone_detail, views.mainline_play_overview, views.mainline_play_completion_summary, views.mainline_play_summary;

DROP FUNCTION gameplay.retire_mainline_play_pokemon (UUID, TEXT, BOOLEAN, TEXT, TEXT, TIMESTAMPTZ);

DROP FUNCTION gameplay.replace_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], TEXT, BOOLEAN, TEXT, TEXT, TIMESTAMPTZ);

DROP FUNCTION planning.link_mainline_team_plan_to_play (UUID, UUID, BOOLEAN, BOOLEAN);

-- Moving the data is not a change a trainer made: it leaves no change record
-- and no Play counts as just played.
SET session_replication_role = replica;

-- A Story choice has a written ID: its milestone's ID followed by two digits.
-- A choice already recorded follows its option.
ALTER TABLE tracking.mainline_milestone_decision_options
    ALTER COLUMN id DROP IDENTITY;

UPDATE
    gameplay.mainline_play_milestone_decisions
SET
    decision_option_id = mainline_milestone_decision_options.milestone_id * 100 + mainline_milestone_decision_options.sort_order
FROM
    tracking.mainline_milestone_decision_options
WHERE
    mainline_milestone_decision_options.id = mainline_play_milestone_decisions.decision_option_id;

UPDATE
    tracking.mainline_milestone_decision_options
SET
    id = milestone_id * 100 + sort_order;

-- A badge names the milestone that hands it out; the table that linked the
-- two goes.
ALTER TABLE tracking.mainline_badges
    ADD COLUMN milestone_id integer;

UPDATE
    tracking.mainline_badges
SET
    milestone_id = mainline_milestone_badge_refs.milestone_id
FROM
    tracking.mainline_milestone_badge_refs
WHERE
    mainline_milestone_badge_refs.badge_id = mainline_badges.id;

DELETE FROM tracking.mainline_badges
WHERE milestone_id IS NULL;

ALTER TABLE tracking.mainline_badges
    ALTER COLUMN milestone_id SET NOT NULL,
    ADD CONSTRAINT mainline_badges_milestone_version_group_fkey FOREIGN KEY (milestone_id, version_group_id) REFERENCES tracking.mainline_milestones (id, version_group_id) ON UPDATE CASCADE ON DELETE CASCADE;

CREATE UNIQUE INDEX mainline_badges_milestone_unique ON tracking.mainline_badges (milestone_id);

DROP TABLE tracking.mainline_milestone_badge_refs;

DROP FUNCTION private.enforce_mainline_milestone_badge_ref_game_scope ();

CREATE FUNCTION private.enforce_mainline_badge_milestone_game_scope ()
    RETURNS TRIGGER
    LANGUAGE plpgsql
    SET search_path = ''
    AS $$
DECLARE
    milestone_game_id integer;
BEGIN
    SELECT
        mainline_milestones.game_id
    INTO
        milestone_game_id
    FROM
        tracking.mainline_milestones
    WHERE
        mainline_milestones.id = NEW.milestone_id;
    IF milestone_game_id IS NOT NULL AND NEW.game_id IS NOT NULL AND milestone_game_id <> NEW.game_id THEN
        RAISE EXCEPTION 'Milestone % and badge % belong to different games', NEW.milestone_id, NEW.id
            USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.enforce_mainline_badge_milestone_game_scope () FROM PUBLIC;

REVOKE ALL ON FUNCTION private.enforce_mainline_badge_milestone_game_scope () FROM anon;

REVOKE ALL ON FUNCTION private.enforce_mainline_badge_milestone_game_scope () FROM authenticated;

GRANT EXECUTE ON FUNCTION private.enforce_mainline_badge_milestone_game_scope () TO service_role;

CREATE TRIGGER enforce_mainline_badge_milestone_game_scope
    BEFORE INSERT OR UPDATE OF milestone_id,
    game_id ON tracking.mainline_badges
    FOR EACH ROW
    EXECUTE FUNCTION private.enforce_mainline_badge_milestone_game_scope ();

-- Every game-data row only ever added something, so the marker that said so
-- goes.
ALTER TABLE reference.pokemon_availability
    DROP COLUMN scope_operation;

ALTER TABLE reference.move_availability
    DROP COLUMN scope_operation;

ALTER TABLE reference.item_availability
    DROP COLUMN scope_operation;

ALTER TABLE reference.move_machines
    DROP COLUMN scope_operation;

ALTER TABLE reference.pokemon_learnsets
    DROP COLUMN scope_operation;

-- A Play keeps its own settings. Each Play takes what its settings row held,
-- and the records of when a setting last changed move with it.
ALTER TABLE gameplay.mainline_plays
    ADD COLUMN story_tracking_enabled boolean NOT NULL DEFAULT TRUE,
    ADD COLUMN pokedex_tracking_enabled boolean NOT NULL DEFAULT TRUE,
    ADD COLUMN pokedex_mode text NOT NULL DEFAULT 'caught_and_seen',
    ADD COLUMN collectibles_tracking_enabled boolean NOT NULL DEFAULT TRUE,
    ADD COLUMN include_pokedex_in_completion boolean NOT NULL DEFAULT TRUE,
    ADD COLUMN include_collectibles_in_completion boolean NOT NULL DEFAULT TRUE,
    ADD COLUMN include_optional_pokedexes_in_completion boolean NOT NULL DEFAULT FALSE,
    ADD COLUMN include_optional_pokedex_entries_in_completion boolean NOT NULL DEFAULT TRUE;

UPDATE
    gameplay.mainline_plays
SET
    story_tracking_enabled = mainline_play_settings.story_tracking_enabled,
    pokedex_tracking_enabled = mainline_play_settings.pokedex_tracking_enabled,
    pokedex_mode = mainline_play_settings.pokedex_mode,
    collectibles_tracking_enabled = mainline_play_settings.collectibles_tracking_enabled,
    include_pokedex_in_completion = mainline_play_settings.include_pokedex_in_completion,
    include_collectibles_in_completion = mainline_play_settings.include_collectibles_in_completion,
    include_optional_pokedexes_in_completion = mainline_play_settings.include_optional_pokedexes_in_completion,
    include_optional_pokedex_entries_in_completion = mainline_play_settings.include_optional_pokedex_entries_in_completion
FROM
    gameplay.mainline_play_settings
WHERE
    mainline_play_settings.play_id = mainline_plays.id;

ALTER TABLE gameplay.mainline_plays
    ADD CONSTRAINT plays_pokedex_mode_check CHECK (pokedex_mode IN ('caught_only', 'caught_and_seen')),
    ADD CONSTRAINT plays_collectibles_tracking_completion_check CHECK (collectibles_tracking_enabled OR NOT include_collectibles_in_completion),
    ADD CONSTRAINT plays_tracking_completion_check CHECK (pokedex_tracking_enabled OR NOT include_pokedex_in_completion),
    ADD CONSTRAINT plays_opt_dex_entries_requires_dex_completion_check CHECK (include_pokedex_in_completion OR NOT include_optional_pokedex_entries_in_completion),
    ADD CONSTRAINT plays_opt_dexes_requires_dex_completion_check CHECK (include_pokedex_in_completion OR NOT include_optional_pokedexes_in_completion);

UPDATE
    device.changes
SET
    table_name = 'gameplay.mainline_plays'
WHERE
    table_name = 'gameplay.mainline_play_settings'
    AND column_name IN ('story_tracking_enabled', 'pokedex_tracking_enabled', 'pokedex_mode', 'collectibles_tracking_enabled', 'include_pokedex_in_completion', 'include_collectibles_in_completion', 'include_optional_pokedexes_in_completion', 'include_optional_pokedex_entries_in_completion');

DROP TABLE gameplay.mainline_play_settings;

-- A Plan is archived with a date, as a Play is. An archived Plan keeps the
-- day it last changed as that date.
ALTER TABLE planning.mainline_team_plans
    ADD COLUMN archived_at timestamptz;

UPDATE
    planning.mainline_team_plans
SET
    archived_at = updated_at
WHERE
    status_id = 3;

ALTER TABLE planning.mainline_team_plans
    DROP COLUMN status_id;

DROP TABLE planning.mainline_team_plan_statuses;

UPDATE
    device.changes
SET
    column_name = 'archived_at'
WHERE
    table_name = 'planning.mainline_team_plans'
    AND column_name = 'status_id';

-- What no screen shows goes: the Games wishlist, tags on a Pokémon, the MVP
-- mark, a retired Pokémon's final status and "created from a Plan". A row in
-- a Play's Pokédex means seen, so its seen flag (always on) goes too.
DROP TABLE gameplay.mainline_play_pokemon_tags;

DROP TABLE gameplay.user_game_library_entries;

DROP TABLE gameplay.user_game_library_statuses;

ALTER TABLE gameplay.mainline_play_pokemon
    DROP COLUMN is_mvp,
    DROP COLUMN final_status;

ALTER TABLE planning.mainline_play_plan_links
    DROP COLUMN created_from_plan;

ALTER TABLE gameplay.mainline_play_pokedex_species_progress
    DROP COLUMN is_seen;

DELETE FROM device.changes
WHERE table_name IN ('gameplay.mainline_play_settings', 'gameplay.mainline_play_pokemon_tags', 'gameplay.user_game_library_entries')
    OR (table_name = 'gameplay.mainline_play_pokemon'
        AND column_name IN ('is_mvp', 'final_status'))
    OR (table_name = 'planning.mainline_play_plan_links'
        AND column_name = 'created_from_plan')
    OR (table_name = 'gameplay.mainline_play_pokedex_species_progress'
        AND column_name = 'is_seen');

SET session_replication_role = origin;

CREATE FUNCTION gameplay.retire_mainline_play_pokemon (p_play_pokemon_id uuid, p_create_event boolean DEFAULT TRUE, p_event_title text DEFAULT NULL, p_event_body text DEFAULT NULL, p_event_happened_at timestamptz DEFAULT NOW())
    RETURNS TABLE (
        result_play_pokemon_id uuid,
        result_event_id uuid)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_play_pokemon gameplay.mainline_play_pokemon%ROWTYPE;
    v_event_id uuid;
    v_next_timeline_order integer;
    v_species_name text;
BEGIN
    p_event_title := NULLIF (BTRIM(p_event_title), '');
    p_event_body := NULLIF (BTRIM(p_event_body), '');
    SELECT
        mainline_play_pokemon.*
    INTO
        v_play_pokemon
    FROM
        gameplay.mainline_play_pokemon
    WHERE
        mainline_play_pokemon.id = p_play_pokemon_id
    FOR UPDATE;
    IF v_play_pokemon.id IS NULL THEN
        RAISE EXCEPTION 'Unknown or unavailable play_pokemon_id %', p_play_pokemon_id
            USING ERRCODE = '23503';
    END IF;
    PERFORM
        pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_play_pokemon.play_id::text)::bigint);
    SELECT
        pokemon_species.name
    INTO
        v_species_name
    FROM
        reference.pokemon_species
    WHERE
        pokemon_species.id = v_play_pokemon.species_id;
    UPDATE
        gameplay.mainline_play_pokemon
    SET
        roster_state_id = 3,
        slot = NULL,
        updated_at = NOW()
    WHERE
        mainline_play_pokemon.id = p_play_pokemon_id;
    IF p_create_event THEN
        SELECT
            COALESCE(MAX(mainline_play_events.timeline_order), 0) + 1
        INTO
            v_next_timeline_order
        FROM
            gameplay.mainline_play_events
        WHERE
            mainline_play_events.play_id = v_play_pokemon.play_id;
        INSERT INTO gameplay.mainline_play_events (play_id, event_type_id, event_origin_id, title, body, happened_at, timeline_order)
            VALUES (v_play_pokemon.play_id, 4, 2, COALESCE(p_event_title, 'Retired ' || COALESCE(v_species_name, 'Pokémon')), p_event_body, p_event_happened_at, v_next_timeline_order)
        RETURNING
            id
        INTO
            v_event_id;
        INSERT INTO gameplay.mainline_play_event_pokemon_refs (event_id, play_id, play_pokemon_id, role, species_id, form_id, nickname, level, sort_order)
            VALUES (v_event_id, v_play_pokemon.play_id, p_play_pokemon_id, 'subject', v_play_pokemon.species_id, v_play_pokemon.form_id, v_play_pokemon.nickname, v_play_pokemon.level, 1);
    END IF;
    RETURN QUERY
    SELECT
        p_play_pokemon_id,
        v_event_id;
END;
$$;

REVOKE ALL ON FUNCTION gameplay.retire_mainline_play_pokemon (UUID, BOOLEAN, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;

REVOKE ALL ON FUNCTION gameplay.retire_mainline_play_pokemon (UUID, BOOLEAN, TEXT, TEXT, TIMESTAMPTZ) FROM anon;

GRANT EXECUTE ON FUNCTION gameplay.retire_mainline_play_pokemon (UUID, BOOLEAN, TEXT, TEXT, TIMESTAMPTZ) TO service_role;

COMMENT ON FUNCTION gameplay.retire_mainline_play_pokemon (UUID, BOOLEAN, TEXT, TEXT, TIMESTAMPTZ) IS 'Moves a play Pokémon to retired state and optionally writes a Pokémon Retired event/ref. Runs as SECURITY INVOKER.';

CREATE FUNCTION gameplay.replace_mainline_play_pokemon (p_replaced_play_pokemon_id uuid, p_replacement_species_id integer, p_replacement_form_id integer, p_replacement_roster_state_id integer DEFAULT NULL, p_replacement_slot integer DEFAULT NULL, p_replacement_nickname text DEFAULT NULL, p_replacement_level integer DEFAULT NULL, p_replacement_gender text DEFAULT 'unknown', p_replacement_is_shiny boolean DEFAULT FALSE, p_replacement_nature_id integer DEFAULT NULL, p_replacement_ability_id integer DEFAULT NULL, p_replacement_held_item_id integer DEFAULT NULL, p_replacement_met_location_label text DEFAULT NULL, p_replacement_met_level integer DEFAULT NULL, p_replacement_ball_item_id integer DEFAULT NULL, p_replacement_personal_notes text DEFAULT NULL, p_replacement_move_ids integer[] DEFAULT '{}'::integer[], p_create_event boolean DEFAULT TRUE, p_event_title text DEFAULT NULL, p_event_body text DEFAULT NULL, p_event_happened_at timestamptz DEFAULT NOW())
    RETURNS TABLE (
        result_replaced_play_pokemon_id uuid,
        result_replacement_play_pokemon_id uuid,
        result_event_id uuid)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_replaced_pokemon gameplay.mainline_play_pokemon%ROWTYPE;
    v_replacement_play_pokemon_id uuid;
    v_replacement_roster_state_id integer;
    v_replacement_slot integer;
    v_event_id uuid;
    v_next_timeline_order integer;
    v_replaced_species_name text;
    v_replacement_species_name text;
BEGIN
    p_replacement_nickname := NULLIF (BTRIM(p_replacement_nickname), '');
    p_replacement_gender := COALESCE(NULLIF (BTRIM(p_replacement_gender), ''), 'unknown');
    p_replacement_met_location_label := NULLIF (BTRIM(p_replacement_met_location_label), '');
    p_replacement_personal_notes := NULLIF (BTRIM(p_replacement_personal_notes), '');
    p_event_title := NULLIF (BTRIM(p_event_title), '');
    p_event_body := NULLIF (BTRIM(p_event_body), '');
    p_replacement_move_ids := COALESCE(p_replacement_move_ids, '{}'::integer[]);
    IF CARDINALITY(p_replacement_move_ids) > 4 THEN
        RAISE EXCEPTION 'A play Pokémon can have at most four current moves'
            USING ERRCODE = '23514';
    END IF;
    SELECT
        mainline_play_pokemon.*
    INTO
        v_replaced_pokemon
    FROM
        gameplay.mainline_play_pokemon
    WHERE
        mainline_play_pokemon.id = p_replaced_play_pokemon_id
    FOR UPDATE;
    IF v_replaced_pokemon.id IS NULL THEN
        RAISE EXCEPTION 'Unknown or unavailable play_pokemon_id %', p_replaced_play_pokemon_id
            USING ERRCODE = '23503';
    END IF;
    IF v_replaced_pokemon.roster_state_id NOT IN (1, 2) OR v_replaced_pokemon.slot IS NULL THEN
        RAISE EXCEPTION 'Only current active or reserve Pokémon can be replaced'
            USING ERRCODE = '23514';
    END IF;
    PERFORM
        pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_replaced_pokemon.play_id::text)::bigint);
    v_replacement_roster_state_id := COALESCE(p_replacement_roster_state_id, v_replaced_pokemon.roster_state_id);
    v_replacement_slot := COALESCE(p_replacement_slot, v_replaced_pokemon.slot);
    SELECT
        pokemon_species.name
    INTO
        v_replaced_species_name
    FROM
        reference.pokemon_species
    WHERE
        pokemon_species.id = v_replaced_pokemon.species_id;
    SELECT
        pokemon_species.name
    INTO
        v_replacement_species_name
    FROM
        reference.pokemon_species
    WHERE
        pokemon_species.id = p_replacement_species_id;
    UPDATE
        gameplay.mainline_play_pokemon
    SET
        roster_state_id = 4,
        slot = NULL,
        updated_at = NOW()
    WHERE
        mainline_play_pokemon.id = p_replaced_play_pokemon_id;
    INSERT INTO gameplay.mainline_play_pokemon (play_id, roster_state_id, slot, species_id, form_id, nickname, level, gender, is_shiny, nature_id, ability_id, held_item_id, met_location_label, met_level, ball_item_id, personal_notes)
        VALUES (v_replaced_pokemon.play_id, v_replacement_roster_state_id, v_replacement_slot, p_replacement_species_id, p_replacement_form_id, p_replacement_nickname, p_replacement_level, p_replacement_gender, p_replacement_is_shiny, p_replacement_nature_id, p_replacement_ability_id, p_replacement_held_item_id, p_replacement_met_location_label, p_replacement_met_level, p_replacement_ball_item_id, p_replacement_personal_notes)
    RETURNING
        id
    INTO
        v_replacement_play_pokemon_id;
    INSERT INTO gameplay.mainline_play_pokemon_moves (play_pokemon_id, slot, move_id)
    SELECT
        v_replacement_play_pokemon_id,
        moves.move_slot::integer,
        moves.move_id
    FROM
        UNNEST(p_replacement_move_ids)
    WITH ORDINALITY AS moves (move_id, move_slot)
WHERE
    moves.move_id IS NOT NULL;
    IF p_create_event THEN
        SELECT
            COALESCE(MAX(mainline_play_events.timeline_order), 0) + 1
        INTO
            v_next_timeline_order
        FROM
            gameplay.mainline_play_events
        WHERE
            mainline_play_events.play_id = v_replaced_pokemon.play_id;
        INSERT INTO gameplay.mainline_play_events (play_id, event_type_id, event_origin_id, title, body, happened_at, timeline_order)
            VALUES (v_replaced_pokemon.play_id, 5, 2, COALESCE(p_event_title, 'Replaced ' || COALESCE(v_replaced_species_name, 'Pokémon') || ' with ' || COALESCE(v_replacement_species_name, 'Pokémon')), p_event_body, p_event_happened_at, v_next_timeline_order)
        RETURNING
            id
        INTO
            v_event_id;
        INSERT INTO gameplay.mainline_play_event_pokemon_refs (event_id, play_id, play_pokemon_id, role, species_id, form_id, nickname, level, sort_order)
        VALUES
            (v_event_id, v_replaced_pokemon.play_id, p_replaced_play_pokemon_id, 'replaced', v_replaced_pokemon.species_id, v_replaced_pokemon.form_id, v_replaced_pokemon.nickname, v_replaced_pokemon.level, 1),
            (v_event_id, v_replaced_pokemon.play_id, v_replacement_play_pokemon_id, 'replacement', p_replacement_species_id, p_replacement_form_id, p_replacement_nickname, p_replacement_level, 2);
    END IF;
    RETURN QUERY
    SELECT
        p_replaced_play_pokemon_id,
        v_replacement_play_pokemon_id,
        v_event_id;
END;
$$;

REVOKE ALL ON FUNCTION gameplay.replace_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;

REVOKE ALL ON FUNCTION gameplay.replace_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ) FROM anon;

GRANT EXECUTE ON FUNCTION gameplay.replace_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ) TO service_role;

COMMENT ON FUNCTION gameplay.replace_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ) IS 'Replaces a current play Pokémon, inserts the replacement Pokémon, and optionally writes replaced/replacement event refs. Runs as SECURITY INVOKER.';

CREATE OR REPLACE FUNCTION gameplay.create_mainline_play (p_game_id integer, p_name text, p_started_on date DEFAULT NULL, p_trainer_name text DEFAULT NULL, p_expansion_version_group_ids integer[] DEFAULT '{}'::integer[], p_partner_species_id integer DEFAULT NULL, p_partner_form_id integer DEFAULT NULL, p_challenge_rules jsonb DEFAULT '[]'::jsonb, p_track_story boolean DEFAULT NULL, p_pokedex_mode text DEFAULT NULL, p_track_collectibles boolean DEFAULT NULL)
    RETURNS TABLE (
        result_play_id uuid,
        result_partner_play_pokemon_id uuid,
        result_partner_event_id uuid,
        result_partner_milestone_id integer,
        result_partner_decision_option_id integer)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_user_id uuid := auth.uid ();
    v_game reference.games%ROWTYPE;
    v_status_id integer;
    v_expansion_ids integer[];
    v_invalid_expansion_ids integer[];
    v_play_id uuid;
    v_partner_milestone_id integer;
    v_partner_snapshot_policy_slug text;
    v_partner_decision_option_id integer;
    v_partner_species_id integer;
    v_partner_form_id integer;
    v_partner_species_name text;
    v_partner_play_pokemon_id uuid;
    v_partner_event_id uuid;
    v_preferences public.user_preferences%ROWTYPE;
    v_track_story boolean;
    v_pokedex_mode text;
    v_track_collectibles boolean;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'An authenticated user is required to start a Play'
            USING ERRCODE = '42501';
    END IF;
    IF p_game_id IS NULL THEN
        RAISE EXCEPTION 'game_id is required'
            USING ERRCODE = '23502';
    END IF;
    p_name := NULLIF (BTRIM(p_name), '');
    p_trainer_name := NULLIF (BTRIM(p_trainer_name), '');
    IF p_name IS NULL THEN
        RAISE EXCEPTION 'name is required'
            USING ERRCODE = '23502';
    END IF;
    IF (p_partner_species_id IS NULL) <> (p_partner_form_id IS NULL) THEN
        RAISE EXCEPTION 'A partner needs both species_id and form_id'
            USING ERRCODE = '22023';
    END IF;
    IF jsonb_typeof(COALESCE(p_challenge_rules, '[]'::jsonb)) <> 'array' THEN
        RAISE EXCEPTION 'challenge_rules must be a list'
            USING ERRCODE = '22023';
    END IF;
    IF p_pokedex_mode IS NOT NULL AND p_pokedex_mode NOT IN ('caught_only', 'caught_and_seen') THEN
        RAISE EXCEPTION 'pokedex_mode must be caught_only or caught_and_seen'
            USING ERRCODE = '22023';
    END IF;
    -- Tracking choices left out fall back to the caller's saved New Play
    -- defaults, and to the table defaults when nothing is saved.
    SELECT
        user_preferences.*
    INTO
        v_preferences
    FROM
        public.user_preferences
    WHERE
        user_preferences.user_id = v_user_id;
    v_track_story := COALESCE(p_track_story, v_preferences.default_track_story, TRUE);
    v_pokedex_mode := COALESCE(p_pokedex_mode, v_preferences.default_pokedex_mode, 'caught_and_seen');
    v_track_collectibles := COALESCE(p_track_collectibles, v_preferences.default_track_collectibles, TRUE);
    SELECT
        games.*
    INTO
        v_game
    FROM
        reference.games
    WHERE
        games.id = p_game_id;
    IF v_game.id IS NULL THEN
        RAISE EXCEPTION 'Unknown game_id %', p_game_id
            USING ERRCODE = '23503';
    END IF;
    SELECT
        mainline_play_statuses.id
    INTO
        v_status_id
    FROM
        gameplay.mainline_play_statuses
    WHERE
        mainline_play_statuses.slug = 'playing';
    IF v_status_id IS NULL THEN
        RAISE EXCEPTION 'Play status playing is not set up'
            USING ERRCODE = '23503';
    END IF;
    SELECT
        COALESCE(ARRAY_AGG(DISTINCT requested_id ORDER BY requested_id), '{}'::integer[])
    INTO
        v_expansion_ids
    FROM
        UNNEST(COALESCE(p_expansion_version_group_ids, '{}'::integer[])) AS requested (requested_id)
        WHERE
            requested_id IS NOT NULL;
    SELECT
        COALESCE(ARRAY_AGG(requested_id ORDER BY requested_id), '{}'::integer[])
    INTO
        v_invalid_expansion_ids
    FROM
        UNNEST(v_expansion_ids) AS requested (requested_id)
        WHERE
            NOT EXISTS (
                SELECT
                    1
                FROM
                    reference.game_content_scopes
                WHERE
                    game_content_scopes.game_id = v_game.id
                    AND game_content_scopes.version_group_id = requested_id
                    AND NOT game_content_scopes.is_base_scope);
    IF ARRAY_LENGTH(v_invalid_expansion_ids, 1) IS NOT NULL THEN
        RAISE EXCEPTION 'Version groups % are not expansions of game %', v_invalid_expansion_ids, v_game.id
            USING ERRCODE = '23514';
    END IF;
    INSERT INTO gameplay.mainline_plays (user_id, game_id, version_group_id, status_id, name, trainer_name, started_on, story_tracking_enabled, pokedex_mode, collectibles_tracking_enabled, include_collectibles_in_completion)
        VALUES (v_user_id, v_game.id, v_game.version_group_id, v_status_id, p_name, p_trainer_name, p_started_on, v_track_story, v_pokedex_mode, v_track_collectibles, v_track_collectibles)
    RETURNING
        id
    INTO
        v_play_id;
    PERFORM
        pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_play_id::text)::bigint);
    INSERT INTO gameplay.mainline_play_optional_content_scopes (play_id, game_id, version_group_id)
    SELECT
        v_play_id,
        v_game.id,
        expansion_ids.version_group_id
    FROM
        UNNEST(v_expansion_ids) AS expansion_ids (version_group_id);
    -- The rules it starts with, each once, with its options; the rule-scope
    -- trigger refuses another trainer's rule or an option the rule lacks.
    INSERT INTO gameplay.mainline_play_challenge_rules (play_id, challenge_rule_id, config_override)
    SELECT DISTINCT ON (requested.rule_id)
        v_play_id,
        requested.rule_id,
        NULLIF (requested.config, '{}'::jsonb)
    FROM
        jsonb_to_recordset(COALESCE(p_challenge_rules, '[]'::jsonb)) AS requested (rule_id uuid,
                config jsonb)
        WHERE
            requested.rule_id IS NOT NULL
        ORDER BY
            requested.rule_id;
    IF p_partner_species_id IS NOT NULL THEN
        v_partner_milestone_id := gameplay.find_mainline_partner_milestone (v_game.id);
        SELECT
            mainline_snapshot_policies.slug
        INTO
            v_partner_snapshot_policy_slug
        FROM
            tracking.mainline_milestones
            JOIN tracking.mainline_snapshot_policies ON mainline_snapshot_policies.id = mainline_milestones.snapshot_policy_id
        WHERE
            mainline_milestones.id = v_partner_milestone_id;
        -- The picked partner's option: its exact form, else its species.
        IF v_partner_milestone_id IS NOT NULL THEN
            SELECT
                mainline_milestone_decision_options.id,
                mainline_milestone_decision_options.pokemon_species_id,
                mainline_milestone_decision_options.pokemon_form_id
            INTO
                v_partner_decision_option_id,
                v_partner_species_id,
                v_partner_form_id
            FROM
                tracking.mainline_milestone_decision_options
            WHERE
                mainline_milestone_decision_options.milestone_id = v_partner_milestone_id
                AND mainline_milestone_decision_options.pokemon_species_id = p_partner_species_id
            ORDER BY
                (mainline_milestone_decision_options.pokemon_form_id = p_partner_form_id) DESC,
                mainline_milestone_decision_options.sort_order
            LIMIT 1;
        END IF;
        IF v_partner_decision_option_id IS NOT NULL THEN
            SELECT
                pokemon_species.name
            INTO
                v_partner_species_name
            FROM
                reference.pokemon_species
            WHERE
                pokemon_species.id = v_partner_species_id;
            SELECT
                added.result_play_pokemon_id
            INTO
                v_partner_play_pokemon_id
            FROM
                gameplay.add_mainline_play_pokemon (p_play_id => v_play_id, p_roster_state_id => 1, p_slot => 1, p_species_id => v_partner_species_id, p_form_id => v_partner_form_id, p_create_event => FALSE) AS added;
            SELECT
                completed.completion_event_id
            INTO
                v_partner_event_id
            FROM
                gameplay.complete_mainline_play_milestone (p_play_id => v_play_id, p_milestone_id => v_partner_milestone_id, p_completed_at => NOW(), p_decision_option_id => v_partner_decision_option_id, p_create_event => TRUE, p_event_title => COALESCE(v_partner_species_name, 'Your partner') || ' chose you', p_event_body => 'Your partner, the first milestone of this Play.', p_include_team_snapshot => v_partner_snapshot_policy_slug <> 'none', p_replace_decision => TRUE) AS completed;
        ELSE
            -- No partner choice in this game (or not this partner): it joins
            -- the team in slot 1 with its own Added moment.
            v_partner_milestone_id := NULL;
            SELECT
                added.result_play_pokemon_id,
                added.result_event_id
            INTO
                v_partner_play_pokemon_id,
                v_partner_event_id
            FROM
                gameplay.add_mainline_play_pokemon (p_play_id => v_play_id, p_roster_state_id => 1, p_slot => 1, p_species_id => p_partner_species_id, p_form_id => p_partner_form_id, p_create_event => TRUE) AS added;
        END IF;
    END IF;
    RETURN QUERY
    SELECT
        v_play_id,
        v_partner_play_pokemon_id,
        v_partner_event_id,
        v_partner_milestone_id,
        v_partner_decision_option_id;
END;
$$;

CREATE FUNCTION planning.link_mainline_team_plan_to_play (p_play_id uuid, p_team_plan_id uuid, p_replace_existing boolean DEFAULT FALSE)
    RETURNS TABLE (
        result_play_plan_link_id uuid)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_play gameplay.mainline_plays%ROWTYPE;
    v_team_plan planning.mainline_team_plans%ROWTYPE;
    v_existing_play_plan_link planning.mainline_play_plan_links%ROWTYPE;
    v_play_plan_link_id uuid;
BEGIN
    IF p_play_id IS NULL THEN
        RAISE EXCEPTION 'play_id is required'
            USING ERRCODE = '23502';
    END IF;
    IF p_team_plan_id IS NULL THEN
        RAISE EXCEPTION 'team_plan_id is required'
            USING ERRCODE = '23502';
    END IF;
    SELECT
        mainline_plays.*
    INTO
        v_play
    FROM
        gameplay.mainline_plays
    WHERE
        mainline_plays.id = p_play_id
    FOR UPDATE;
    IF v_play.id IS NULL THEN
        RAISE EXCEPTION 'Unknown or unavailable play_id %', p_play_id
            USING ERRCODE = '23503';
    END IF;
    SELECT
        mainline_team_plans.*
    INTO
        v_team_plan
    FROM
        planning.mainline_team_plans
    WHERE
        mainline_team_plans.id = p_team_plan_id
    FOR UPDATE;
    IF v_team_plan.id IS NULL THEN
        RAISE EXCEPTION 'Unknown or unavailable team_plan_id %', p_team_plan_id
            USING ERRCODE = '23503';
    END IF;
    -- A Plan is for either game of its version group.
    IF v_play.user_id <> v_team_plan.user_id OR v_play.version_group_id <> v_team_plan.version_group_id THEN
        RAISE EXCEPTION 'Play and team plan must have the same owner and version group'
            USING ERRCODE = '23514';
    END IF;
    SELECT
        mainline_play_plan_links.*
    INTO
        v_existing_play_plan_link
    FROM
        planning.mainline_play_plan_links
    WHERE
        mainline_play_plan_links.play_id = v_play.id
    FOR UPDATE;
    IF v_existing_play_plan_link.id IS NOT NULL AND v_existing_play_plan_link.team_plan_id <> v_team_plan.id AND NOT COALESCE(p_replace_existing, FALSE) THEN
        RAISE EXCEPTION 'Play already has a linked team plan. Unlink or replace it explicitly before linking another team plan.'
            USING ERRCODE = '23505';
    END IF;
    IF v_existing_play_plan_link.id IS NULL THEN
        INSERT INTO planning.mainline_play_plan_links (play_id, team_plan_id, user_id, game_id, version_group_id)
            VALUES (v_play.id, v_team_plan.id, v_play.user_id, v_play.game_id, v_play.version_group_id)
        RETURNING
            id
        INTO
            v_play_plan_link_id;
    ELSIF v_existing_play_plan_link.team_plan_id <> v_team_plan.id THEN
        -- Following another Plan: the link moves to it.
        UPDATE
            planning.mainline_play_plan_links
        SET
            team_plan_id = v_team_plan.id
        WHERE
            mainline_play_plan_links.id = v_existing_play_plan_link.id
        RETURNING
            id
        INTO
            v_play_plan_link_id;
    ELSE
        v_play_plan_link_id := v_existing_play_plan_link.id;
    END IF;
    RETURN QUERY
    SELECT
        v_play_plan_link_id;
END;
$$;

REVOKE ALL ON FUNCTION planning.link_mainline_team_plan_to_play (UUID, UUID, BOOLEAN) FROM PUBLIC;

REVOKE ALL ON FUNCTION planning.link_mainline_team_plan_to_play (UUID, UUID, BOOLEAN) FROM anon;

GRANT EXECUTE ON FUNCTION planning.link_mainline_team_plan_to_play (UUID, UUID, BOOLEAN) TO service_role;

COMMENT ON FUNCTION planning.link_mainline_team_plan_to_play (UUID, UUID, BOOLEAN) IS 'Links a mainline play to its single reusable team Plan, moving an existing link when asked. Plan comparison is derived at read time instead of stored in per-member relationship rows.';

CREATE OR REPLACE FUNCTION planning.save_mainline_team_plan (p_version_group_id integer, p_name text, p_members jsonb DEFAULT '[]'::jsonb, p_expansion_version_group_ids integer[] DEFAULT '{}'::integer[], p_team_plan_id uuid DEFAULT NULL, p_game_id integer DEFAULT NULL)
    RETURNS TABLE (
        result_team_plan_id uuid,
        result_created boolean)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_user_id uuid := auth.uid ();
    v_version_group reference.version_groups%ROWTYPE;
    v_existing_plan planning.mainline_team_plans%ROWTYPE;
    v_game_id integer;
    v_plan_id uuid;
    v_created boolean;
    v_expansion_ids integer[];
    v_invalid_expansion_ids integer[];
    v_member record;
    v_member_id uuid;
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'An authenticated user is required to save a Plan'
            USING ERRCODE = '42501';
    END IF;
    IF p_version_group_id IS NULL THEN
        RAISE EXCEPTION 'version_group_id is required'
            USING ERRCODE = '23502';
    END IF;
    p_name := NULLIF (BTRIM(p_name), '');
    IF p_name IS NULL THEN
        RAISE EXCEPTION 'name is required'
            USING ERRCODE = '23502';
    END IF;
    p_members := COALESCE(p_members, '[]'::jsonb);
    IF jsonb_typeof(p_members) <> 'array' THEN
        RAISE EXCEPTION 'members must be a JSON array'
            USING ERRCODE = '22023';
    END IF;
    IF EXISTS (
        SELECT
            1
        FROM
            jsonb_array_elements(p_members) AS members (member)
        WHERE
            jsonb_typeof(members.member) <> 'object'
            OR jsonb_typeof(COALESCE(members.member -> 'move_ids', '[]'::jsonb))
            NOT IN ('array', 'null')) THEN
    RAISE EXCEPTION 'Each member must be a JSON object whose move_ids is an array'
        USING ERRCODE = '22023';
END IF;
    IF jsonb_array_length(p_members) > 6 THEN
        RAISE EXCEPTION 'A Plan can have at most six members'
            USING ERRCODE = '23514';
    END IF;
    IF EXISTS (
        SELECT
            1
        FROM
            jsonb_array_elements(p_members) AS members (member)
        WHERE
            jsonb_typeof(members.member -> 'move_ids') = 'array'
            AND jsonb_array_length(members.member -> 'move_ids') > 4) THEN
    RAISE EXCEPTION 'A planned Pokémon can have at most four moves'
    USING ERRCODE = '23514';
END IF;
    IF EXISTS (
        SELECT
            1
        FROM
            jsonb_to_recordset(p_members) AS members (slot integer)
        GROUP BY
            members.slot
        HAVING
            members.slot IS NULL
            OR COUNT(*) > 1) THEN
    RAISE EXCEPTION 'Every Plan member needs its own slot' USING ERRCODE = '23514';
END IF;
    SELECT
        version_groups.*
    INTO
        v_version_group
    FROM
        reference.version_groups
    WHERE
        version_groups.id = p_version_group_id;
    IF v_version_group.id IS NULL THEN
        RAISE EXCEPTION 'Unknown version_group_id %', p_version_group_id
            USING ERRCODE = '23503';
    END IF;
    IF v_version_group.parent_version_group_id IS NOT NULL THEN
        RAISE EXCEPTION 'Version group % is an expansion, not a game a Plan can be for', p_version_group_id
            USING ERRCODE = '23514';
    END IF;
    IF p_team_plan_id IS NOT NULL THEN
        SELECT
            mainline_team_plans.*
        INTO
            v_existing_plan
        FROM
            planning.mainline_team_plans
        WHERE
            mainline_team_plans.id = p_team_plan_id
        FOR UPDATE;
        IF v_existing_plan.id IS NULL THEN
            RAISE EXCEPTION 'Unknown or unavailable team_plan_id %', p_team_plan_id
                USING ERRCODE = '23503';
        END IF;
    END IF;
    -- The Plan's game: the version asked for, else (either version) the
    -- version group's first game, kept for its cover.
    IF p_game_id IS NOT NULL THEN
        IF NOT EXISTS (
            SELECT
                1
            FROM
                reference.games
            WHERE
                games.id = p_game_id
                AND games.version_group_id = p_version_group_id) THEN
        RAISE EXCEPTION 'Game % is not part of version group %', p_game_id, p_version_group_id
            USING ERRCODE = '23514';
    END IF;
    v_game_id := p_game_id;
ELSE
    SELECT
        games.id
    INTO
        v_game_id
    FROM
        reference.games
    WHERE
        games.version_group_id = p_version_group_id
    ORDER BY
        games.sort_order,
        games.id
    LIMIT 1;
    IF v_game_id IS NULL THEN
        RAISE EXCEPTION 'Version group % has no games', p_version_group_id
            USING ERRCODE = '23503';
    END IF;
END IF;
    SELECT
        COALESCE(ARRAY_AGG(DISTINCT requested_id ORDER BY requested_id), '{}'::integer[])
    INTO
        v_expansion_ids
    FROM
        UNNEST(COALESCE(p_expansion_version_group_ids, '{}'::integer[])) AS requested (requested_id)
WHERE
    requested_id IS NOT NULL;
    SELECT
        COALESCE(ARRAY_AGG(requested_id ORDER BY requested_id), '{}'::integer[])
    INTO
        v_invalid_expansion_ids
    FROM
        UNNEST(v_expansion_ids) AS requested (requested_id)
WHERE
    NOT EXISTS (
        SELECT
            1
        FROM
            reference.game_content_scopes
            JOIN reference.version_groups ON version_groups.id = game_content_scopes.version_group_id
        WHERE
            game_content_scopes.game_id = v_game_id
            AND game_content_scopes.version_group_id = requested_id
            AND NOT game_content_scopes.is_base_scope
            AND version_groups.parent_version_group_id = p_version_group_id);
    IF ARRAY_LENGTH(v_invalid_expansion_ids, 1) IS NOT NULL THEN
        RAISE EXCEPTION 'Version groups % are not expansions of version group %', v_invalid_expansion_ids, p_version_group_id
            USING ERRCODE = '23514';
    END IF;
    IF v_existing_plan.id IS NULL THEN
        INSERT INTO planning.mainline_team_plans (user_id, game_id, version_group_id, is_either_version, name)
            VALUES (v_user_id, v_game_id, p_version_group_id, p_game_id IS NULL, p_name)
        RETURNING
            id
        INTO
            v_plan_id;
        v_created := TRUE;
    ELSE
        v_plan_id := v_existing_plan.id;
        v_created := FALSE;
        -- The version may change while Plays follow: each checks its own game.
        IF v_existing_plan.version_group_id <> p_version_group_id AND EXISTS (
            SELECT
                1
            FROM
                planning.mainline_play_plan_links
            WHERE
                mainline_play_plan_links.team_plan_id = v_plan_id) THEN
            RAISE EXCEPTION 'A Play follows team plan %, so its game cannot change', v_plan_id
                USING ERRCODE = '55000';
        END IF;
        -- Expansions are rewritten below; clearing them first lets the game change.
        DELETE FROM planning.mainline_team_plan_optional_content_scopes
        WHERE mainline_team_plan_optional_content_scopes.team_plan_id = v_plan_id;
        UPDATE
            planning.mainline_team_plans
        SET
            game_id = v_game_id,
            version_group_id = p_version_group_id,
            is_either_version = p_game_id IS NULL,
            name = p_name
        WHERE
            mainline_team_plans.id = v_plan_id;
        -- Planned moves cascade with their members.
        DELETE FROM planning.mainline_team_plan_members
        WHERE mainline_team_plan_members.team_plan_id = v_plan_id;
    END IF;
    FOR v_member IN
    SELECT
        members.*
    FROM
        jsonb_to_recordset(p_members) AS members (slot integer,
        target_species_id integer,
        target_form_id integer,
        notes text,
        gender text,
        nature_id integer,
        ability_id integer,
        held_item_id integer,
        move_ids jsonb)
ORDER BY
    members.slot LOOP
        INSERT INTO planning.mainline_team_plan_members (team_plan_id, slot, target_species_id, target_form_id, notes, gender, nature_id, ability_id, held_item_id)
            VALUES (v_plan_id, v_member.slot, v_member.target_species_id, v_member.target_form_id, NULLIF (BTRIM(v_member.notes), ''), v_member.gender, v_member.nature_id, v_member.ability_id, v_member.held_item_id)
        RETURNING
            id
        INTO
            v_member_id;
        -- move_ids holds the four move slots in order; null leaves a slot empty.
        INSERT INTO planning.mainline_team_plan_member_moves (team_plan_member_id, slot, move_id)
        SELECT
            v_member_id,
            moves.move_slot::integer,
            (moves.move_id #>> '{}')::integer
        FROM
            jsonb_array_elements(COALESCE(NULLIF (v_member.move_ids, 'null'::jsonb), '[]'::jsonb))
            WITH ORDINALITY AS moves (move_id, move_slot)
        WHERE
            jsonb_typeof(moves.move_id) <> 'null';
    END LOOP;
INSERT INTO planning.mainline_team_plan_optional_content_scopes (team_plan_id, game_id, version_group_id)
SELECT
    v_plan_id,
    v_game_id,
    expansion_ids.version_group_id
FROM
    UNNEST(v_expansion_ids) AS expansion_ids (version_group_id);
    RETURN QUERY
    SELECT
        v_plan_id,
        v_created;
END;
$$;

CREATE VIEW views.mainline_play_summary WITH ( security_invoker = TRUE
) AS
SELECT
    mainline_plays.id AS play_id,
    mainline_plays.user_id,
    mainline_plays.name AS play_name,
    mainline_plays.trainer_name,
    mainline_plays.game_id,
    games.slug AS game_slug,
    games.name AS game_name,
    mainline_plays.version_group_id,
    version_groups.slug AS version_group_slug,
    version_groups.name AS version_group_name,
    games.generation_id,
    generations.slug AS generation_slug,
    generations.name AS generation_name,
    mainline_plays.status_id,
    mainline_play_statuses.slug AS status_slug,
    mainline_play_statuses.name AS status_name,
    mainline_plays.started_on,
    mainline_plays.completed_on,
    mainline_plays.playtime_minutes,
    mainline_plays.archived_at,
    mainline_plays.created_at,
    mainline_plays.updated_at,
    mainline_plays.last_opened_at,
    (
        SELECT
            COUNT(
                *
)
        FROM
            gameplay.mainline_play_pokemon
        WHERE
            mainline_play_pokemon.play_id = mainline_plays.id
            AND mainline_play_pokemon.roster_state_id = 1
) AS active_team_count,
    (
        SELECT
            COUNT(
                *
)
        FROM
            gameplay.mainline_play_pokemon
        WHERE
            mainline_play_pokemon.play_id = mainline_plays.id
            AND mainline_play_pokemon.roster_state_id = 2
) AS reserve_team_count,
    (
        SELECT
            COUNT(
                *
)
        FROM
            gameplay.mainline_play_pokemon
        WHERE
            mainline_play_pokemon.play_id = mainline_plays.id
            AND mainline_play_pokemon.roster_state_id IN (
                3, 4
)
) AS historical_pokemon_count,
    (
        SELECT
            COUNT(
                *
)
        FROM
            gameplay.mainline_play_milestone_progress
            JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_play_milestone_progress.milestone_id
        WHERE
            mainline_play_milestone_progress.play_id = mainline_plays.id
            AND (
                mainline_milestones.game_id IS NULL
                OR mainline_milestones.game_id = mainline_plays.game_id
)
            AND (
                mainline_milestones.version_group_id = mainline_plays.version_group_id
                OR EXISTS (
                    SELECT
                        1
                    FROM
                        gameplay.mainline_play_optional_content_scopes
                    WHERE
                        mainline_play_optional_content_scopes.play_id = mainline_plays.id
                        AND mainline_play_optional_content_scopes.version_group_id = mainline_milestones.version_group_id
)
)
) AS completed_milestone_count,
        (
            SELECT
                COUNT(
                    *
)
            FROM
                gameplay.mainline_play_collectible_entry_progress
                JOIN tracking.mainline_collectible_entries ON mainline_collectible_entries.id = mainline_play_collectible_entry_progress.collectible_entry_id
                JOIN tracking.mainline_collectibles ON mainline_collectibles.id = mainline_collectible_entries.collectible_id
            WHERE
                mainline_play_collectible_entry_progress.play_id = mainline_plays.id
                AND (
                    mainline_collectibles.game_id IS NULL
                    OR mainline_collectibles.game_id = mainline_plays.game_id
)
                AND (
                    mainline_collectibles.version_group_id = mainline_plays.version_group_id
                    OR EXISTS (
                        SELECT
                            1
                        FROM
                            gameplay.mainline_play_optional_content_scopes
                        WHERE
                            mainline_play_optional_content_scopes.play_id = mainline_plays.id
                            AND mainline_play_optional_content_scopes.version_group_id = mainline_collectibles.version_group_id
)
)
) AS collected_entry_count,
            (
                SELECT
                    COUNT(
                        *
)
                FROM
                    gameplay.mainline_play_pokedex_species_progress
                WHERE
                    mainline_play_pokedex_species_progress.play_id = mainline_plays.id
                    AND mainline_plays.include_pokedex_in_completion
                    AND EXISTS (
                        SELECT
                            1
                        FROM
                            reference.pokedex_entries
                            JOIN reference.pokedex ON pokedex.id = pokedex_entries.pokedex_id
                        WHERE
                            pokedex_entries.species_id = mainline_play_pokedex_species_progress.species_id
                            AND pokedex.is_completion_relevant
                            AND (
                                pokedex.pokedex_kind NOT IN (
                                    'national', 'special'
)
                                OR mainline_plays.include_optional_pokedexes_in_completion
)
                            AND (
                                pokedex_entries.is_source_required_for_completion
                                OR mainline_plays.include_optional_pokedex_entries_in_completion
)
                            AND (
                                pokedex.version_group_id = mainline_plays.version_group_id
                                OR EXISTS (
                                    SELECT
                                        1
                                    FROM
                                        gameplay.mainline_play_optional_content_scopes
                                    WHERE
                                        mainline_play_optional_content_scopes.play_id = mainline_plays.id
                                        AND mainline_play_optional_content_scopes.version_group_id = pokedex.version_group_id
)
)
)
) AS pokedex_seen_count,
                    (
                        SELECT
                            COUNT(
                                *
)
                        FROM
                            gameplay.mainline_play_pokedex_species_progress
                        WHERE
                            mainline_play_pokedex_species_progress.play_id = mainline_plays.id
                            AND mainline_play_pokedex_species_progress.is_caught
                            AND mainline_plays.include_pokedex_in_completion
                            AND EXISTS (
                                SELECT
                                    1
                                FROM
                                    reference.pokedex_entries
                                    JOIN reference.pokedex ON pokedex.id = pokedex_entries.pokedex_id
                                WHERE
                                    pokedex_entries.species_id = mainline_play_pokedex_species_progress.species_id
                                    AND pokedex.is_completion_relevant
                                    AND (
                                        pokedex.pokedex_kind NOT IN (
                                            'national', 'special'
)
                                        OR mainline_plays.include_optional_pokedexes_in_completion
)
                                    AND (
                                        pokedex_entries.is_source_required_for_completion
                                        OR mainline_plays.include_optional_pokedex_entries_in_completion
)
                                    AND (
                                        pokedex.version_group_id = mainline_plays.version_group_id
                                        OR EXISTS (
                                            SELECT
                                                1
                                            FROM
                                                gameplay.mainline_play_optional_content_scopes
                                            WHERE
                                                mainline_play_optional_content_scopes.play_id = mainline_plays.id
                                                AND mainline_play_optional_content_scopes.version_group_id = pokedex.version_group_id
)
)
)
) AS pokedex_caught_count,
                            (
                                SELECT
                                    COUNT(
                                        *
)
                                FROM
                                    gameplay.mainline_play_events
                                WHERE
                                    mainline_play_events.play_id = mainline_plays.id
) AS timeline_event_count
                        FROM
                            gameplay.mainline_plays
                        JOIN gameplay.mainline_play_statuses ON mainline_play_statuses.id = mainline_plays.status_id
                        JOIN reference.games ON games.id = mainline_plays.game_id
                        JOIN reference.version_groups ON version_groups.id = mainline_plays.version_group_id
                        JOIN reference.generations ON generations.id = games.generation_id;

COMMENT ON VIEW views.mainline_play_summary IS 'Compact play summary rows. Uses security_invoker.';

CREATE VIEW views.mainline_play_completion_summary WITH ( security_invoker = TRUE
) AS
WITH play_settings AS (
    SELECT
        mainline_plays.id AS play_id,
        mainline_plays.user_id,
        mainline_plays.game_id,
        mainline_plays.version_group_id,
        mainline_plays.story_tracking_enabled,
        mainline_plays.collectibles_tracking_enabled,
        mainline_plays.include_pokedex_in_completion,
        mainline_plays.include_collectibles_in_completion,
        mainline_plays.include_optional_pokedexes_in_completion,
        mainline_plays.include_optional_pokedex_entries_in_completion
    FROM
        gameplay.mainline_plays
),
play_scopes AS (
    SELECT
        play_settings.play_id,
        play_settings.game_id,
        play_settings.version_group_id
    FROM
        play_settings
UNION ALL
SELECT
    mainline_play_optional_content_scopes.play_id,
    mainline_play_optional_content_scopes.game_id,
    mainline_play_optional_content_scopes.version_group_id
FROM
    gameplay.mainline_play_optional_content_scopes
),
eligible_milestones AS (
    SELECT DISTINCT
        play_scopes.play_id,
        mainline_milestones.id AS milestone_id
    FROM
        play_scopes
        JOIN play_settings ON play_settings.play_id = play_scopes.play_id
        JOIN tracking.mainline_milestones ON mainline_milestones.version_group_id = play_scopes.version_group_id
            AND (mainline_milestones.game_id IS NULL
                OR mainline_milestones.game_id = play_scopes.game_id)
    WHERE
        play_settings.story_tracking_enabled
        AND mainline_milestones.is_required_for_completion
),
milestone_counts AS (
    SELECT
        eligible_milestones.play_id,
        COUNT(*) AS required_milestone_count,
        COUNT(mainline_play_milestone_progress.milestone_id) AS completed_required_milestone_count
    FROM
        eligible_milestones
        LEFT JOIN gameplay.mainline_play_milestone_progress ON mainline_play_milestone_progress.play_id = eligible_milestones.play_id
            AND mainline_play_milestone_progress.milestone_id = eligible_milestones.milestone_id
    GROUP BY
        eligible_milestones.play_id
),
eligible_collectible_entries AS (
    SELECT DISTINCT
        play_settings.play_id,
        mainline_collectible_entries.id AS collectible_entry_id
    FROM
        play_settings
        JOIN play_scopes ON play_scopes.play_id = play_settings.play_id
        JOIN tracking.mainline_collectibles ON mainline_collectibles.version_group_id = play_scopes.version_group_id
            AND (mainline_collectibles.game_id IS NULL
                OR mainline_collectibles.game_id = play_scopes.game_id)
        JOIN tracking.mainline_collectible_entries ON mainline_collectible_entries.collectible_id = mainline_collectibles.id
    WHERE
        play_settings.collectibles_tracking_enabled
        AND play_settings.include_collectibles_in_completion
        AND mainline_collectibles.is_required_for_completion
),
collectible_counts AS (
    SELECT
        eligible_collectible_entries.play_id,
        COUNT(*) AS required_collectible_entry_count,
        COUNT(mainline_play_collectible_entry_progress.collectible_entry_id) AS collected_required_collectible_entry_count
    FROM
        eligible_collectible_entries
        LEFT JOIN gameplay.mainline_play_collectible_entry_progress ON mainline_play_collectible_entry_progress.play_id = eligible_collectible_entries.play_id
            AND mainline_play_collectible_entry_progress.collectible_entry_id = eligible_collectible_entries.collectible_entry_id
    GROUP BY
        eligible_collectible_entries.play_id
),
eligible_pokedex_species AS (
    SELECT DISTINCT
        play_settings.play_id,
        pokedex_entries.species_id
    FROM
        play_settings
        JOIN play_scopes ON play_scopes.play_id = play_settings.play_id
        JOIN reference.pokedex ON pokedex.version_group_id = play_scopes.version_group_id
        JOIN reference.pokedex_entries ON pokedex_entries.pokedex_id = pokedex.id
    WHERE
        play_settings.include_pokedex_in_completion
        AND pokedex.is_completion_relevant
        AND (pokedex.pokedex_kind NOT IN ('national', 'special')
            OR play_settings.include_optional_pokedexes_in_completion)
        AND (pokedex_entries.is_source_required_for_completion
            OR play_settings.include_optional_pokedex_entries_in_completion)
),
pokedex_counts AS (
    SELECT
        eligible_pokedex_species.play_id,
        COUNT(*) AS required_pokedex_species_count,
        COUNT(mainline_play_pokedex_species_progress.species_id) AS seen_required_pokedex_species_count,
        COUNT(mainline_play_pokedex_species_progress.species_id) FILTER (WHERE mainline_play_pokedex_species_progress.is_caught) AS caught_required_pokedex_species_count
    FROM
        eligible_pokedex_species
        LEFT JOIN gameplay.mainline_play_pokedex_species_progress ON mainline_play_pokedex_species_progress.play_id = eligible_pokedex_species.play_id
            AND mainline_play_pokedex_species_progress.species_id = eligible_pokedex_species.species_id
    GROUP BY
        eligible_pokedex_species.play_id
),
completion_counts AS (
    SELECT
        play_settings.play_id,
        play_settings.user_id,
        COALESCE(milestone_counts.required_milestone_count, 0) AS required_milestone_count,
        COALESCE(milestone_counts.completed_required_milestone_count, 0) AS completed_required_milestone_count,
        COALESCE(collectible_counts.required_collectible_entry_count, 0) AS required_collectible_entry_count,
        COALESCE(collectible_counts.collected_required_collectible_entry_count, 0) AS collected_required_collectible_entry_count,
        COALESCE(pokedex_counts.required_pokedex_species_count, 0) AS required_pokedex_species_count,
        COALESCE(pokedex_counts.seen_required_pokedex_species_count, 0) AS seen_required_pokedex_species_count,
        COALESCE(pokedex_counts.caught_required_pokedex_species_count, 0) AS caught_required_pokedex_species_count
    FROM
        play_settings
        LEFT JOIN milestone_counts ON milestone_counts.play_id = play_settings.play_id
        LEFT JOIN collectible_counts ON collectible_counts.play_id = play_settings.play_id
        LEFT JOIN pokedex_counts ON pokedex_counts.play_id = play_settings.play_id
),
completion_totals AS (
    SELECT
        completion_counts.*,
        (completion_counts.required_milestone_count + completion_counts.required_collectible_entry_count + completion_counts.required_pokedex_species_count) AS total_completion_unit_count,
        (completion_counts.completed_required_milestone_count + completion_counts.collected_required_collectible_entry_count + completion_counts.caught_required_pokedex_species_count) AS completed_completion_unit_count
    FROM
        completion_counts
)
SELECT
    completion_totals.play_id,
    completion_totals.user_id,
    completion_totals.required_milestone_count,
    completion_totals.completed_required_milestone_count,
    CASE WHEN completion_totals.required_milestone_count = 0 THEN
        0
    ELSE
        ROUND((completion_totals.completed_required_milestone_count::numeric * 100) / completion_totals.required_milestone_count, 2)
    END AS milestone_completion_percent,
    completion_totals.required_collectible_entry_count,
    completion_totals.collected_required_collectible_entry_count,
    CASE WHEN completion_totals.required_collectible_entry_count = 0 THEN
        0
    ELSE
        ROUND((completion_totals.collected_required_collectible_entry_count::numeric * 100) / completion_totals.required_collectible_entry_count, 2)
    END AS collectible_completion_percent,
    completion_totals.required_pokedex_species_count,
    completion_totals.seen_required_pokedex_species_count,
    completion_totals.caught_required_pokedex_species_count,
    CASE WHEN completion_totals.required_pokedex_species_count = 0 THEN
        0
    ELSE
        ROUND((completion_totals.caught_required_pokedex_species_count::numeric * 100) / completion_totals.required_pokedex_species_count, 2)
    END AS pokedex_completion_percent,
    completion_totals.total_completion_unit_count,
    completion_totals.completed_completion_unit_count,
    CASE WHEN completion_totals.total_completion_unit_count = 0 THEN
        0
    ELSE
        ROUND((completion_totals.completed_completion_unit_count::numeric * 100) / completion_totals.total_completion_unit_count, 2)
    END AS overall_completion_percent
FROM
    completion_totals;

COMMENT ON VIEW views.mainline_play_completion_summary IS 'Derived completion counts and percentages per play. Uses security_invoker.';

CREATE VIEW views.mainline_play_overview WITH ( security_invoker = TRUE
) AS
SELECT
    mainline_play_summary.*,
    mainline_plays.story_tracking_enabled,
    mainline_plays.pokedex_tracking_enabled,
    mainline_plays.pokedex_mode,
    mainline_plays.collectibles_tracking_enabled,
    mainline_plays.include_pokedex_in_completion,
    mainline_plays.include_collectibles_in_completion,
    mainline_plays.include_optional_pokedexes_in_completion,
    mainline_plays.include_optional_pokedex_entries_in_completion,
    COALESCE(
        mainline_play_completion_summary.required_milestone_count, 0
) AS required_milestone_count,
    COALESCE(
        mainline_play_completion_summary.completed_required_milestone_count, 0
) AS completed_required_milestone_count,
    COALESCE(
        mainline_play_completion_summary.milestone_completion_percent, 0
) AS milestone_completion_percent,
    COALESCE(
        mainline_play_completion_summary.required_collectible_entry_count, 0
) AS required_collectible_entry_count,
    COALESCE(
        mainline_play_completion_summary.collected_required_collectible_entry_count, 0
) AS collected_required_collectible_entry_count,
    COALESCE(
        mainline_play_completion_summary.collectible_completion_percent, 0
) AS collectible_completion_percent,
    COALESCE(
        mainline_play_completion_summary.required_pokedex_species_count, 0
) AS required_pokedex_species_count,
    COALESCE(
        mainline_play_completion_summary.seen_required_pokedex_species_count, 0
) AS seen_required_pokedex_species_count,
    COALESCE(
        mainline_play_completion_summary.caught_required_pokedex_species_count, 0
) AS caught_required_pokedex_species_count,
    COALESCE(
        mainline_play_completion_summary.pokedex_completion_percent, 0
) AS pokedex_completion_percent,
    COALESCE(
        mainline_play_completion_summary.total_completion_unit_count, 0
) AS total_completion_unit_count,
    COALESCE(
        mainline_play_completion_summary.completed_completion_unit_count, 0
) AS completed_completion_unit_count,
    COALESCE(
        mainline_play_completion_summary.overall_completion_percent, 0
) AS overall_completion_percent,
    COALESCE(
        optional_content.optional_content_scopes, '[]'::jsonb
) AS optional_content_scopes
FROM
    views.mainline_play_summary
    JOIN gameplay.mainline_plays ON mainline_plays.id = mainline_play_summary.play_id
    LEFT JOIN views.mainline_play_completion_summary ON mainline_play_completion_summary.play_id = mainline_play_summary.play_id
    LEFT JOIN LATERAL (
        SELECT
            jsonb_agg(
                jsonb_build_object(
                    'version_group_id', version_groups.id, 'slug', version_groups.slug, 'name', version_groups.name
) ORDER BY game_content_scopes.sort_order
) AS optional_content_scopes
        FROM
            gameplay.mainline_play_optional_content_scopes
            JOIN reference.game_content_scopes ON game_content_scopes.game_id = mainline_play_optional_content_scopes.game_id
                AND game_content_scopes.version_group_id = mainline_play_optional_content_scopes.version_group_id
            JOIN reference.version_groups ON version_groups.id = mainline_play_optional_content_scopes.version_group_id
        WHERE
            mainline_play_optional_content_scopes.play_id = mainline_play_summary.play_id
) AS optional_content ON TRUE;

COMMENT ON VIEW views.mainline_play_overview IS 'Play hub overview with settings and optional content. Uses security_invoker.';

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
        mainline_plays.story_tracking_enabled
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
COALESCE(badge_refs.badge_refs, '[]'::jsonb) AS badge_refs
FROM
    gameplay.mainline_plays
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
            jsonb_agg(jsonb_build_object('badge_id', mainline_badges.id, 'slug', mainline_badges.slug, 'name', mainline_badges.name, 'type_id', mainline_badges.type_id, 'sprite_slug', mainline_badges.sprite_slug, 'badge_sort_order', mainline_badges.sort_order)) AS badge_refs
        FROM
            tracking.mainline_badges
        WHERE
            mainline_badges.milestone_id = mainline_milestones.id) AS badge_refs ON TRUE;

COMMENT ON VIEW views.mainline_play_milestone_detail IS 'Story milestones available to each play with their place, progress, prerequisites, decisions, static refs (its battles: its own, and those on the way to it with their place), and linked completion event state. Uses security_invoker.';

CREATE VIEW views.mainline_play_team_detail WITH ( security_invoker = TRUE
) AS
SELECT
    mainline_play_pokemon.id AS play_pokemon_id,
    mainline_play_pokemon.play_id,
    mainline_play_pokemon.roster_state_id,
    roster_states.slug AS roster_state_slug,
    roster_states.name AS roster_state_name,
    mainline_play_pokemon.slot,
    mainline_play_pokemon.species_id,
    pokemon_species.slug AS species_slug,
    pokemon_species.name AS species_name,
    pokemon_species.national_number,
    pokemon_species.evolution_family_id,
    mainline_play_pokemon.form_id,
    pokemon_forms.slug AS form_slug,
    pokemon_forms.name AS form_name,
    pokemon_forms.is_default AS is_default_form,
    mainline_play_pokemon.nickname,
    mainline_play_pokemon.level,
    mainline_play_pokemon.gender,
    mainline_play_pokemon.is_shiny,
    mainline_play_pokemon.nature_id,
    natures.name AS nature_name,
    mainline_play_pokemon.ability_id,
    abilities.name AS ability_name,
    mainline_play_pokemon.held_item_id,
    held_items.name AS held_item_name,
    mainline_play_pokemon.tera_type_id,
    tera_types.slug AS tera_type_slug,
    tera_types.name AS tera_type_name,
    mainline_play_pokemon.has_gigantamax_factor,
    mainline_play_pokemon.ball_item_id,
    ball_items.name AS ball_item_name,
    mainline_play_pokemon.met_location_label,
    mainline_play_pokemon.met_level,
    mainline_play_pokemon.personal_notes,
    mainline_play_pokemon.created_at,
    mainline_play_pokemon.updated_at,
    COALESCE(
        moves.moves, '[]'::jsonb
) AS moves,
    pokemon_fixed_tera_types.tera_type_id AS fixed_tera_type_id,
    fixed_tera_types.slug AS fixed_tera_type_slug,
    fixed_tera_types.name AS fixed_tera_type_name
FROM
    gameplay.mainline_play_pokemon
    JOIN gameplay.mainline_play_pokemon_roster_states AS roster_states ON roster_states.id = mainline_play_pokemon.roster_state_id
    JOIN reference.pokemon_species ON pokemon_species.id = mainline_play_pokemon.species_id
    JOIN reference.pokemon_forms ON pokemon_forms.species_id = mainline_play_pokemon.species_id
        AND pokemon_forms.id = mainline_play_pokemon.form_id
    LEFT JOIN reference.natures ON natures.id = mainline_play_pokemon.nature_id
    LEFT JOIN reference.abilities ON abilities.id = mainline_play_pokemon.ability_id
    LEFT JOIN reference.items AS held_items ON held_items.id = mainline_play_pokemon.held_item_id
    LEFT JOIN reference.tera_types ON tera_types.id = mainline_play_pokemon.tera_type_id
    LEFT JOIN reference.pokemon_fixed_tera_types ON pokemon_fixed_tera_types.form_id = mainline_play_pokemon.form_id
    LEFT JOIN reference.tera_types AS fixed_tera_types ON fixed_tera_types.id = pokemon_fixed_tera_types.tera_type_id
    LEFT JOIN reference.items AS ball_items ON ball_items.id = mainline_play_pokemon.ball_item_id
    LEFT JOIN LATERAL (
        SELECT
            jsonb_agg(
                jsonb_build_object(
                    'slot', mainline_play_pokemon_moves.slot, 'move_id', moves.id, 'slug', moves.slug, 'name', moves.name
) ORDER BY mainline_play_pokemon_moves.slot
) AS moves
        FROM
            gameplay.mainline_play_pokemon_moves
            JOIN reference.moves ON moves.id = mainline_play_pokemon_moves.move_id
        WHERE
            mainline_play_pokemon_moves.play_pokemon_id = mainline_play_pokemon.id
) AS moves ON TRUE;

COMMENT ON VIEW views.mainline_play_team_detail IS 'Pokémon team detail rows with display identity, move slots and the form''s fixed Tera Type, if any. Uses security_invoker.';

CREATE VIEW views.mainline_play_pokedex_detail WITH ( security_invoker = TRUE
) AS
SELECT
    mainline_plays.id AS play_id,
    mainline_plays.user_id,
    pokedex.id AS pokedex_id,
    pokedex.slug AS pokedex_slug,
    pokedex.name AS pokedex_name,
    pokedex.pokedex_kind,
    pokedex.is_completion_relevant,
    (
        pokedex.pokedex_kind IN (
            'national', 'special'
)
) AS is_optional_pokedex_scope,
    pokedex_entries.pokedex_number,
    pokedex_entries.is_source_required_for_completion,
    (
        mainline_plays.include_pokedex_in_completion
        AND pokedex.is_completion_relevant
        AND (
            pokedex.pokedex_kind NOT IN (
                'national', 'special'
)
            OR mainline_plays.include_optional_pokedexes_in_completion
)
        AND (
            pokedex_entries.is_source_required_for_completion
            OR mainline_plays.include_optional_pokedex_entries_in_completion
)
) AS is_included_in_completion,
    pokedex_entries.species_id,
    pokemon_species.slug AS species_slug,
    pokemon_species.name AS species_name,
    pokemon_species.national_number,
    pokemon_species.is_mythical,
    pokedex_entries.display_form_id,
    display_forms.slug AS display_form_slug,
    display_forms.name AS display_form_name,
    mainline_play_pokedex_species_progress.species_id IS NOT NULL AS is_seen,
    COALESCE(
        mainline_play_pokedex_species_progress.is_caught, FALSE
) AS is_caught,
    mainline_play_pokedex_species_progress.seen_at,
    mainline_play_pokedex_species_progress.caught_at
FROM
    gameplay.mainline_plays
    JOIN reference.pokedex ON pokedex.version_group_id = mainline_plays.version_group_id
        OR EXISTS (
            SELECT
                1
            FROM
                gameplay.mainline_play_optional_content_scopes
        WHERE
            mainline_play_optional_content_scopes.play_id = mainline_plays.id
            AND mainline_play_optional_content_scopes.version_group_id = pokedex.version_group_id)
    JOIN reference.pokedex_entries ON pokedex_entries.pokedex_id = pokedex.id
    JOIN reference.pokemon_species ON pokemon_species.id = pokedex_entries.species_id
    LEFT JOIN reference.pokemon_forms AS display_forms ON display_forms.species_id = pokedex_entries.species_id
        AND display_forms.id = pokedex_entries.display_form_id
    LEFT JOIN gameplay.mainline_play_pokedex_species_progress ON mainline_play_pokedex_species_progress.play_id = mainline_plays.id
        AND mainline_play_pokedex_species_progress.species_id = pokedex_entries.species_id;

COMMENT ON VIEW views.mainline_play_pokedex_detail IS 'Available Pokedex entries for each play with species-level progress. Uses security_invoker.';

CREATE VIEW views.mainline_play_collectible_detail WITH ( security_invoker = TRUE
) AS
SELECT
    mainline_plays.id AS play_id,
    mainline_plays.user_id,
    mainline_collectibles.id AS collectible_id,
    mainline_collectibles.slug AS collectible_slug,
    mainline_collectibles.name AS collectible_name,
    mainline_collectibles.version_group_id,
    mainline_collectibles.game_id,
    mainline_collectible_types.id AS collectible_type_id,
    mainline_collectible_types.slug AS collectible_type_slug,
    mainline_collectible_types.name AS collectible_type_name,
    mainline_collectibles.is_required_for_completion,
    mainline_plays.collectibles_tracking_enabled,
    (
        mainline_plays.collectibles_tracking_enabled
        AND mainline_plays.include_collectibles_in_completion
        AND mainline_collectibles.is_required_for_completion
) AS is_included_in_completion,
    mainline_collectible_entries.id AS collectible_entry_id,
    mainline_collectible_entries.slug AS collectible_entry_slug,
    mainline_collectible_entries.name AS collectible_entry_name,
    mainline_collectible_entries.location_label,
    mainline_collectible_entries.sub_location_label,
    mainline_collectible_entries.description,
    mainline_collectible_entries.sort_order AS collectible_entry_sort_order,
    (
        mainline_play_collectible_entry_progress.play_id IS NOT NULL
) AS is_collected,
mainline_play_collectible_entry_progress.collected_at
FROM
    gameplay.mainline_plays
    JOIN tracking.mainline_collectibles ON (mainline_collectibles.version_group_id = mainline_plays.version_group_id
            OR EXISTS (
                SELECT
                    1
                FROM
                    gameplay.mainline_play_optional_content_scopes
            WHERE
                mainline_play_optional_content_scopes.play_id = mainline_plays.id
                AND mainline_play_optional_content_scopes.version_group_id = mainline_collectibles.version_group_id))
    AND (mainline_collectibles.game_id IS NULL
        OR mainline_collectibles.game_id = mainline_plays.game_id)
    JOIN tracking.mainline_collectible_types ON mainline_collectible_types.id = mainline_collectibles.collectible_type_id
    JOIN tracking.mainline_collectible_entries ON mainline_collectible_entries.collectible_id = mainline_collectibles.id
    LEFT JOIN gameplay.mainline_play_collectible_entry_progress ON mainline_play_collectible_entry_progress.play_id = mainline_plays.id
        AND mainline_play_collectible_entry_progress.collectible_entry_id = mainline_collectible_entries.id;

COMMENT ON VIEW views.mainline_play_collectible_detail IS 'Available collectible entries for each play with collected state. Uses security_invoker.';

CREATE VIEW views.mainline_team_plan_summary WITH ( security_invoker = TRUE
) AS
SELECT
    mainline_team_plans.id AS team_plan_id,
    mainline_team_plans.user_id,
    mainline_team_plans.name AS team_plan_name,
    mainline_team_plans.game_id,
    games.slug AS game_slug,
    games.name AS game_name,
    mainline_team_plans.is_either_version,
    mainline_team_plans.version_group_id,
    version_groups.slug AS version_group_slug,
    version_groups.name AS version_group_name,
    games.generation_id,
    generations.slug AS generation_slug,
    generations.name AS generation_name,
    mainline_team_plans.archived_at,
    mainline_team_plans.notes,
    mainline_team_plans.created_at,
    mainline_team_plans.updated_at,
    (
        SELECT
            COUNT(
                *
)
        FROM
            planning.mainline_team_plan_members
        WHERE
            mainline_team_plan_members.team_plan_id = mainline_team_plans.id
) AS member_count,
    (
        SELECT
            COUNT(
                *
)
        FROM
            planning.mainline_play_plan_links
        WHERE
            mainline_play_plan_links.team_plan_id = mainline_team_plans.id
) AS linked_play_count,
    (
        SELECT
            COUNT(
                *
)
        FROM
            planning.mainline_team_plan_optional_content_scopes
        WHERE
            mainline_team_plan_optional_content_scopes.team_plan_id = mainline_team_plans.id
) AS optional_content_scope_count
FROM
    planning.mainline_team_plans
    JOIN reference.games ON games.id = mainline_team_plans.game_id
    JOIN reference.version_groups ON version_groups.id = mainline_team_plans.version_group_id
    JOIN reference.generations ON generations.id = games.generation_id;

COMMENT ON VIEW views.mainline_team_plan_summary IS 'Compact team Plan summary rows with ordered-member and linked-Play counts. Uses security_invoker.';

CREATE VIEW views.reference_resolved_pokemon_availability WITH ( security_invoker = TRUE
) AS
WITH ranked_rows AS (
    SELECT
        content_scope_closure.target_version_group_id,
        pokemon_availability.version_group_id AS source_version_group_id,
        pokemon_availability.id,
        pokemon_availability.species_id,
        pokemon_availability.form_id,
        pokemon_availability.game_id,
        pokemon_availability.availability_method_id,
        pokemon_availability.notes,
        pokemon_availability.created_at,
        ROW_NUMBER() OVER (PARTITION BY content_scope_closure.target_version_group_id,
            pokemon_availability.species_id,
            pokemon_availability.form_id,
            COALESCE(pokemon_availability.game_id, 0),
            pokemon_availability.availability_method_id ORDER BY content_scope_closure.resolution_order DESC,
            pokemon_availability.id DESC) AS resolution_rank
    FROM
        views.reference_content_scope_closure AS content_scope_closure
        JOIN reference.pokemon_availability ON pokemon_availability.version_group_id = content_scope_closure.included_version_group_id
)
SELECT
    ranked_rows.target_version_group_id,
    ranked_rows.source_version_group_id,
    ranked_rows.id,
    ranked_rows.species_id,
    ranked_rows.form_id,
    ranked_rows.game_id,
    ranked_rows.availability_method_id,
    ranked_rows.notes,
    ranked_rows.created_at
FROM
    ranked_rows
WHERE
    ranked_rows.resolution_rank = 1;

CREATE VIEW views.reference_resolved_item_availability WITH ( security_invoker = TRUE
) AS
WITH ranked_rows AS (
    SELECT
        content_scope_closure.target_version_group_id,
        item_availability.version_group_id AS source_version_group_id,
        item_availability.id,
        item_availability.item_id,
        item_availability.game_id,
        item_availability.availability_method_id,
        item_availability.notes,
        item_availability.created_at,
        ROW_NUMBER() OVER (PARTITION BY content_scope_closure.target_version_group_id,
            item_availability.item_id,
            COALESCE(item_availability.game_id, 0),
            COALESCE(item_availability.availability_method_id, 0) ORDER BY content_scope_closure.resolution_order DESC,
            item_availability.id DESC) AS resolution_rank
    FROM
        views.reference_content_scope_closure AS content_scope_closure
        JOIN reference.item_availability ON item_availability.version_group_id = content_scope_closure.included_version_group_id
)
SELECT
    ranked_rows.target_version_group_id,
    ranked_rows.source_version_group_id,
    ranked_rows.id,
    ranked_rows.item_id,
    ranked_rows.game_id,
    ranked_rows.availability_method_id,
    ranked_rows.notes,
    ranked_rows.created_at
FROM
    ranked_rows
WHERE
    ranked_rows.resolution_rank = 1;

CREATE VIEW views.reference_resolved_pokemon_learnsets WITH ( security_invoker = TRUE
) AS
WITH ranked_rows AS (
    SELECT
        content_scope_closure.target_version_group_id,
        pokemon_learnsets.version_group_id AS source_version_group_id,
        pokemon_learnsets.id,
        pokemon_learnsets.species_id,
        pokemon_learnsets.form_id,
        pokemon_learnsets.move_id,
        pokemon_learnsets.game_id,
        pokemon_learnsets.learn_method_id,
        pokemon_learnsets.level_learned_at,
        pokemon_learnsets.source_item_id,
        pokemon_learnsets.move_machine_id,
        move_machines.machine_label,
        pokemon_learnsets.condition_summary,
        pokemon_learnsets.sort_order,
        pokemon_learnsets.created_at,
        ROW_NUMBER() OVER (PARTITION BY content_scope_closure.target_version_group_id,
            pokemon_learnsets.species_id,
            pokemon_learnsets.form_id,
            pokemon_learnsets.move_id,
            COALESCE(pokemon_learnsets.game_id, 0),
            pokemon_learnsets.learn_method_id,
            COALESCE(pokemon_learnsets.level_learned_at, 0),
            COALESCE(pokemon_learnsets.source_item_id, 0),
            COALESCE(move_machines.machine_label, 'no-machine'),
            COALESCE(pokemon_learnsets.condition_summary, '') ORDER BY content_scope_closure.resolution_order DESC,
            pokemon_learnsets.sort_order DESC,
            pokemon_learnsets.id DESC) AS resolution_rank
    FROM
        views.reference_content_scope_closure AS content_scope_closure
        JOIN reference.pokemon_learnsets ON pokemon_learnsets.version_group_id = content_scope_closure.included_version_group_id
        LEFT JOIN reference.move_machines ON move_machines.id = pokemon_learnsets.move_machine_id
)
SELECT
    ranked_rows.target_version_group_id,
    ranked_rows.source_version_group_id,
    ranked_rows.id,
    ranked_rows.species_id,
    ranked_rows.form_id,
    ranked_rows.move_id,
    ranked_rows.game_id,
    ranked_rows.learn_method_id,
    ranked_rows.level_learned_at,
    ranked_rows.source_item_id,
    ranked_rows.move_machine_id,
    ranked_rows.machine_label,
    ranked_rows.condition_summary,
    ranked_rows.sort_order,
    ranked_rows.created_at
FROM
    ranked_rows
WHERE
    ranked_rows.resolution_rank = 1;

CREATE VIEW views.mainline_play_team_plan_detail WITH ( security_invoker = TRUE
) AS
SELECT
    mainline_play_plan_links.id AS play_plan_link_id,
    mainline_play_plan_links.play_id,
    mainline_play_plan_links.team_plan_id,
    mainline_play_plan_links.user_id,
    mainline_play_plan_links.game_id,
    games.slug AS game_slug,
    games.name AS game_name,
    mainline_play_plan_links.version_group_id,
    version_groups.slug AS version_group_slug,
    version_groups.name AS version_group_name,
    games.generation_id,
    generations.slug AS generation_slug,
    generations.name AS generation_name,
    mainline_play_plan_links.created_at AS linked_plan_at,
    mainline_team_plans.name AS team_plan_name,
    mainline_team_plans.archived_at AS team_plan_archived_at,
    mainline_team_plans.notes AS team_plan_notes,
    mainline_team_plans.updated_at AS team_plan_updated_at,
    linked_plays.linked_play_count,
    mainline_team_plan_members.id AS team_plan_member_id,
    mainline_team_plan_members.slot,
    mainline_team_plan_members.target_species_id,
    target_species.slug AS target_species_slug,
    target_species.name AS target_species_name,
    target_species.national_number AS target_national_number,
    target_species.evolution_family_id AS target_evolution_family_id,
    mainline_team_plan_members.target_form_id,
    target_forms.slug AS target_form_slug,
    target_forms.name AS target_form_name,
    mainline_team_plan_members.notes AS team_plan_member_notes,
    mainline_team_plan_members.gender AS planned_gender,
    mainline_team_plan_members.nature_id AS planned_nature_id,
    planned_natures.name AS planned_nature_name,
    mainline_team_plan_members.ability_id AS planned_ability_id,
    planned_abilities.name AS planned_ability_name,
    mainline_team_plan_members.held_item_id AS planned_held_item_id,
    planned_held_items.name AS planned_held_item_name,
    COALESCE(
        moves.moves, '[]'::jsonb
) AS planned_moves
FROM
    planning.mainline_play_plan_links
    JOIN planning.mainline_team_plans ON mainline_team_plans.id = mainline_play_plan_links.team_plan_id
    JOIN reference.games ON games.id = mainline_play_plan_links.game_id
    JOIN reference.version_groups ON version_groups.id = mainline_play_plan_links.version_group_id
    JOIN reference.generations ON generations.id = games.generation_id
    LEFT JOIN planning.mainline_team_plan_members ON mainline_team_plan_members.team_plan_id = mainline_team_plans.id
    LEFT JOIN reference.pokemon_species AS target_species ON target_species.id = mainline_team_plan_members.target_species_id
    LEFT JOIN reference.pokemon_forms AS target_forms ON target_forms.species_id = mainline_team_plan_members.target_species_id
        AND target_forms.id = mainline_team_plan_members.target_form_id
    LEFT JOIN reference.natures AS planned_natures ON planned_natures.id = mainline_team_plan_members.nature_id
    LEFT JOIN reference.abilities AS planned_abilities ON planned_abilities.id = mainline_team_plan_members.ability_id
    LEFT JOIN reference.items AS planned_held_items ON planned_held_items.id = mainline_team_plan_members.held_item_id
    LEFT JOIN LATERAL (
        SELECT
            COUNT(
                *
) AS linked_play_count
        FROM
            planning.mainline_play_plan_links AS plan_usage
        WHERE
            plan_usage.team_plan_id = mainline_team_plans.id
) AS linked_plays ON TRUE
    LEFT JOIN LATERAL (
        SELECT
            jsonb_agg(
                jsonb_build_object(
                    'slot', mainline_team_plan_member_moves.slot, 'move_id', reference_moves.id, 'slug', reference_moves.slug, 'name', reference_moves.name
) ORDER BY mainline_team_plan_member_moves.slot
) AS moves
        FROM
            planning.mainline_team_plan_member_moves
            JOIN reference.moves AS reference_moves ON reference_moves.id = mainline_team_plan_member_moves.move_id
        WHERE
            mainline_team_plan_member_moves.team_plan_member_id = mainline_team_plan_members.id
) AS moves ON TRUE;

COMMENT ON VIEW views.mainline_play_team_plan_detail IS 'Play-scoped reusable Plan context and ordered planned members. Automatic comparison with current and historical Play Pokémon is derived by the application at read time.';

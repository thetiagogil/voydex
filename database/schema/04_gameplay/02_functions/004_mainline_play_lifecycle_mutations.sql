-- ============================================================================
-- Functions: gameplay mainline play lifecycle mutations
-- Client-callable helpers for starting a Play, saving its general settings,
-- choosing or undoing its partner, and adding free-form History moments in
-- one transaction each.
-- ============================================================================
CREATE FUNCTION gameplay.find_mainline_partner_milestone (p_game_id integer)
    RETURNS integer
    LANGUAGE sql
    STABLE
    SECURITY INVOKER
    SET search_path = ''
    AS $$
    -- The partner milestone is the game's first milestone, in Story order,
    -- when its decision is a choice of Pokémon. A game that hands you your
    -- partner (Yellow, the Let's Go games) opens on another milestone and has
    -- none: a later choice of Pokémon (a fossil) is never the partner.
    SELECT
        CASE WHEN EXISTS (
            SELECT
                1
            FROM
                tracking.mainline_milestone_decision_options
            WHERE
                mainline_milestone_decision_options.milestone_id = mainline_milestones.id
                AND mainline_milestone_decision_options.pokemon_species_id IS NOT NULL) THEN
            mainline_milestones.id
        END
    FROM
        reference.games
        JOIN tracking.mainline_milestones ON mainline_milestones.version_group_id = games.version_group_id
            AND (mainline_milestones.game_id IS NULL
                OR mainline_milestones.game_id = games.id)
        JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            AND mainline_categories.version_group_id = mainline_milestones.version_group_id
    WHERE
        games.id = p_game_id
    ORDER BY
        mainline_categories.sort_order,
        mainline_milestones.sort_order,
        mainline_milestones.id
    LIMIT 1;
$$;

CREATE FUNCTION gameplay.add_mainline_play_event (p_play_id uuid, p_event_type_slug text, p_event_origin_slug text, p_title text, p_body text DEFAULT NULL, p_happened_at timestamptz DEFAULT NOW())
    RETURNS TABLE (
        result_event_id uuid,
        result_timeline_order integer)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_event_type_id integer;
    v_event_origin_id integer;
    v_next_timeline_order integer;
    v_event_id uuid;
BEGIN
    IF p_play_id IS NULL THEN
        RAISE EXCEPTION 'play_id is required'
            USING ERRCODE = '23502';
    END IF;
    p_title := NULLIF (BTRIM(p_title), '');
    p_body := NULLIF (BTRIM(p_body), '');
    IF p_title IS NULL THEN
        RAISE EXCEPTION 'title is required'
            USING ERRCODE = '23502';
    END IF;
    SELECT
        mainline_play_event_types.id
    INTO
        v_event_type_id
    FROM
        gameplay.mainline_play_event_types
    WHERE
        mainline_play_event_types.slug = p_event_type_slug;
    IF v_event_type_id IS NULL THEN
        RAISE EXCEPTION 'Unknown event type %', p_event_type_slug
            USING ERRCODE = '23503';
    END IF;
    SELECT
        mainline_play_event_origins.id
    INTO
        v_event_origin_id
    FROM
        gameplay.mainline_play_event_origins
    WHERE
        mainline_play_event_origins.slug = p_event_origin_slug;
    IF v_event_origin_id IS NULL THEN
        RAISE EXCEPTION 'Unknown event origin %', p_event_origin_slug
            USING ERRCODE = '23503';
    END IF;
    -- Milestone, Pokémon and Hall of Fame moments carry linked rows and are
    -- written by their own functions; this helper only adds free-form moments.
    IF p_event_type_slug NOT IN ('journal_note', 'status_change') THEN
        RAISE EXCEPTION 'Event type % is recorded by its own action', p_event_type_slug
            USING ERRCODE = '23514';
    END IF;
    IF p_event_origin_slug NOT IN ('manual', 'recorded_action') THEN
        RAISE EXCEPTION 'Event origin % is recorded by its own action', p_event_origin_slug
            USING ERRCODE = '23514';
    END IF;
    PERFORM
        pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_play_id::text)::bigint);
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
    SELECT
        COALESCE(MAX(mainline_play_events.timeline_order), 0) + 1
    INTO
        v_next_timeline_order
    FROM
        gameplay.mainline_play_events
    WHERE
        mainline_play_events.play_id = p_play_id;
    INSERT INTO gameplay.mainline_play_events (play_id, event_type_id, event_origin_id, title, body, happened_at, timeline_order)
        VALUES (p_play_id, v_event_type_id, v_event_origin_id, p_title, p_body, p_happened_at, v_next_timeline_order)
    RETURNING
        id
    INTO
        v_event_id;
    RETURN QUERY
    SELECT
        v_event_id,
        v_next_timeline_order;
END;
$$;

CREATE FUNCTION gameplay.create_mainline_play (p_game_id integer, p_name text, p_started_on date DEFAULT NULL, p_trainer_name text DEFAULT NULL, p_expansion_version_group_ids integer[] DEFAULT '{}'::integer[], p_partner_species_id integer DEFAULT NULL, p_partner_form_id integer DEFAULT NULL, p_challenge_rules jsonb DEFAULT '[]'::jsonb, p_track_story boolean DEFAULT NULL, p_pokedex_mode text DEFAULT NULL, p_track_collectibles boolean DEFAULT NULL)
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
    INSERT INTO gameplay.mainline_plays (user_id, game_id, version_group_id, status_id, name, trainer_name, started_on)
        VALUES (v_user_id, v_game.id, v_game.version_group_id, v_status_id, p_name, p_trainer_name, p_started_on)
    RETURNING
        id
    INTO
        v_play_id;
    PERFORM
        pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(v_play_id::text)::bigint);
    INSERT INTO gameplay.mainline_play_settings (play_id, story_tracking_enabled, pokedex_mode, collectibles_tracking_enabled, include_collectibles_in_completion)
        VALUES (v_play_id, v_track_story, v_pokedex_mode, v_track_collectibles, v_track_collectibles);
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

CREATE FUNCTION gameplay.update_mainline_play_general_settings (p_play_id uuid, p_name text, p_status_id integer, p_trainer_name text DEFAULT NULL, p_started_on date DEFAULT NULL, p_playtime_minutes integer DEFAULT NULL)
    RETURNS TABLE (
        result_play_id uuid,
        result_status_event_id uuid)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_play gameplay.mainline_plays%ROWTYPE;
    v_status_name text;
    v_status_event_id uuid;
BEGIN
    IF p_play_id IS NULL THEN
        RAISE EXCEPTION 'play_id is required'
            USING ERRCODE = '23502';
    END IF;
    p_name := NULLIF (BTRIM(p_name), '');
    p_trainer_name := NULLIF (BTRIM(p_trainer_name), '');
    IF p_name IS NULL THEN
        RAISE EXCEPTION 'name is required'
            USING ERRCODE = '23502';
    END IF;
    IF p_status_id IS NULL THEN
        RAISE EXCEPTION 'status_id is required'
            USING ERRCODE = '23502';
    END IF;
    SELECT
        mainline_play_statuses.name
    INTO
        v_status_name
    FROM
        gameplay.mainline_play_statuses
    WHERE
        mainline_play_statuses.id = p_status_id;
    IF v_status_name IS NULL THEN
        RAISE EXCEPTION 'Unknown status_id %', p_status_id
            USING ERRCODE = '23503';
    END IF;
    PERFORM
        pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_play_id::text)::bigint);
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
    UPDATE
        gameplay.mainline_plays
    SET
        name = p_name,
        trainer_name = p_trainer_name,
        started_on = p_started_on,
        playtime_minutes = p_playtime_minutes,
        status_id = p_status_id
    WHERE
        mainline_plays.id = p_play_id;
    -- A status change is a moment titled with the new status; the other
    -- fields are settings edits and are not.
    IF v_play.status_id <> p_status_id THEN
        SELECT
            added.result_event_id
        INTO
            v_status_event_id
        FROM
            gameplay.add_mainline_play_event (p_play_id => p_play_id, p_event_type_slug => 'status_change', p_event_origin_slug => 'recorded_action', p_title => v_status_name) AS added;
    END IF;
    RETURN QUERY
    SELECT
        p_play_id,
        v_status_event_id;
END;
$$;

CREATE FUNCTION gameplay.choose_mainline_play_partner (p_play_id uuid, p_decision_option_id integer)
    RETURNS TABLE (
        result_milestone_id integer,
        result_partner_play_pokemon_id uuid,
        result_event_id uuid,
        result_partner_name text)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_play gameplay.mainline_plays%ROWTYPE;
    v_milestone_id integer;
    v_snapshot_policy_slug text;
    v_option tracking.mainline_milestone_decision_options%ROWTYPE;
    v_partner_name text;
    v_partner_play_pokemon_id uuid;
    v_event_id uuid;
BEGIN
    IF p_play_id IS NULL THEN
        RAISE EXCEPTION 'play_id is required'
            USING ERRCODE = '23502';
    END IF;
    IF p_decision_option_id IS NULL THEN
        RAISE EXCEPTION 'decision_option_id is required'
            USING ERRCODE = '23502';
    END IF;
    PERFORM
        pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_play_id::text)::bigint);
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
    v_milestone_id := gameplay.find_mainline_partner_milestone (v_play.game_id);
    SELECT
        mainline_milestone_decision_options.*
    INTO
        v_option
    FROM
        tracking.mainline_milestone_decision_options
    WHERE
        mainline_milestone_decision_options.id = p_decision_option_id
        AND mainline_milestone_decision_options.milestone_id = v_milestone_id
        AND mainline_milestone_decision_options.pokemon_species_id IS NOT NULL;
    IF v_option.id IS NULL THEN
        RAISE EXCEPTION 'Decision option % is not a partner choice of play %', p_decision_option_id, p_play_id
            USING ERRCODE = '23503';
    END IF;
    IF EXISTS (
        SELECT
            1
        FROM
            gameplay.mainline_play_milestone_progress
        WHERE
            mainline_play_milestone_progress.play_id = p_play_id
            AND mainline_play_milestone_progress.milestone_id = v_milestone_id) THEN
    RAISE EXCEPTION 'The partner of play % is already recorded', p_play_id
        USING ERRCODE = '23505';
END IF;
    SELECT
        mainline_snapshot_policies.slug
    INTO
        v_snapshot_policy_slug
    FROM
        tracking.mainline_milestones
        JOIN tracking.mainline_snapshot_policies ON mainline_snapshot_policies.id = mainline_milestones.snapshot_policy_id
    WHERE
        mainline_milestones.id = v_milestone_id;
    SELECT
        pokemon_species.name
    INTO
        v_partner_name
    FROM
        reference.pokemon_species
    WHERE
        pokemon_species.id = v_option.pokemon_species_id;
    v_partner_name := COALESCE(v_partner_name, 'Your partner');
    -- Only an empty team gets the partner; otherwise it is already there.
    IF NOT EXISTS (
        SELECT
            1
        FROM
            gameplay.mainline_play_pokemon
        WHERE
            mainline_play_pokemon.play_id = p_play_id
            AND mainline_play_pokemon.roster_state_id IN (1, 2)) THEN
    SELECT
        added.result_play_pokemon_id
    INTO
        v_partner_play_pokemon_id
    FROM
        gameplay.add_mainline_play_pokemon (p_play_id => p_play_id, p_roster_state_id => 1, p_slot => 1, p_species_id => v_option.pokemon_species_id, p_form_id => v_option.pokemon_form_id, p_create_event => FALSE) AS added;
END IF;
    SELECT
        completed.completion_event_id
    INTO
        v_event_id
    FROM
        gameplay.complete_mainline_play_milestone (p_play_id => p_play_id, p_milestone_id => v_milestone_id, p_completed_at => NOW(), p_decision_option_id => v_option.id, p_create_event => TRUE, p_event_title => v_partner_name || ' chose you', p_event_body => 'Your partner, the first milestone of this Play.', p_include_team_snapshot => v_snapshot_policy_slug <> 'none', p_replace_decision => TRUE) AS completed;
    RETURN QUERY
    SELECT
        v_milestone_id,
        v_partner_play_pokemon_id,
        v_event_id,
        v_partner_name;
END;
$$;

CREATE FUNCTION gameplay.undo_mainline_play_partner (p_play_id uuid, p_partner_play_pokemon_id uuid DEFAULT NULL)
    RETURNS TABLE (
        result_milestone_id integer,
        result_removed_play_pokemon_id uuid)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_play gameplay.mainline_plays%ROWTYPE;
    v_milestone_id integer;
    v_removed_play_pokemon_id uuid;
BEGIN
    IF p_play_id IS NULL THEN
        RAISE EXCEPTION 'play_id is required'
            USING ERRCODE = '23502';
    END IF;
    PERFORM
        pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtext(p_play_id::text)::bigint);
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
    v_milestone_id := gameplay.find_mainline_partner_milestone (v_play.game_id);
    IF v_milestone_id IS NULL THEN
        RAISE EXCEPTION 'Play % has no partner choice', p_play_id
            USING ERRCODE = '23514';
    END IF;
    -- Refuses when the partner isn't recorded or anything recorded since
    -- depends on it; removes its decision, moment and snapshot otherwise.
    PERFORM
        gameplay.mark_mainline_play_milestone_incomplete (p_play_id => p_play_id, p_milestone_id => v_milestone_id, p_expected_affected_milestone_ids => ARRAY[v_milestone_id]);
    IF p_partner_play_pokemon_id IS NOT NULL THEN
        DELETE FROM gameplay.mainline_play_pokemon
        WHERE mainline_play_pokemon.id = p_partner_play_pokemon_id
            AND mainline_play_pokemon.play_id = p_play_id
        RETURNING
            mainline_play_pokemon.id
        INTO
            v_removed_play_pokemon_id;
        IF v_removed_play_pokemon_id IS NULL THEN
            RAISE EXCEPTION 'Unknown or unavailable play_pokemon_id %', p_partner_play_pokemon_id
                USING ERRCODE = '23503';
        END IF;
    END IF;
    RETURN QUERY
    SELECT
        v_milestone_id,
        v_removed_play_pokemon_id;
END;
$$;

REVOKE ALL ON FUNCTION gameplay.add_mainline_play_event (UUID, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ) FROM PUBLIC;

REVOKE ALL ON FUNCTION gameplay.add_mainline_play_event (UUID, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ) FROM anon;

GRANT EXECUTE ON FUNCTION gameplay.add_mainline_play_event (UUID, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ) TO service_role;

REVOKE ALL ON FUNCTION gameplay.create_mainline_play (INTEGER, TEXT, DATE, TEXT, INTEGER[], INTEGER, INTEGER, JSONB, BOOLEAN, TEXT, BOOLEAN) FROM PUBLIC;

REVOKE ALL ON FUNCTION gameplay.create_mainline_play (INTEGER, TEXT, DATE, TEXT, INTEGER[], INTEGER, INTEGER, JSONB, BOOLEAN, TEXT, BOOLEAN) FROM anon;

GRANT EXECUTE ON FUNCTION gameplay.create_mainline_play (INTEGER, TEXT, DATE, TEXT, INTEGER[], INTEGER, INTEGER, JSONB, BOOLEAN, TEXT, BOOLEAN) TO service_role;

REVOKE ALL ON FUNCTION gameplay.find_mainline_partner_milestone (INTEGER) FROM PUBLIC;

REVOKE ALL ON FUNCTION gameplay.find_mainline_partner_milestone (INTEGER) FROM anon;

GRANT EXECUTE ON FUNCTION gameplay.find_mainline_partner_milestone (INTEGER) TO service_role;

REVOKE ALL ON FUNCTION gameplay.update_mainline_play_general_settings (UUID, TEXT, INTEGER, TEXT, DATE, INTEGER) FROM PUBLIC;

REVOKE ALL ON FUNCTION gameplay.update_mainline_play_general_settings (UUID, TEXT, INTEGER, TEXT, DATE, INTEGER) FROM anon;

GRANT EXECUTE ON FUNCTION gameplay.update_mainline_play_general_settings (UUID, TEXT, INTEGER, TEXT, DATE, INTEGER) TO service_role;

REVOKE ALL ON FUNCTION gameplay.choose_mainline_play_partner (UUID, INTEGER) FROM PUBLIC;

REVOKE ALL ON FUNCTION gameplay.choose_mainline_play_partner (UUID, INTEGER) FROM anon;

GRANT EXECUTE ON FUNCTION gameplay.choose_mainline_play_partner (UUID, INTEGER) TO service_role;

REVOKE ALL ON FUNCTION gameplay.undo_mainline_play_partner (UUID, UUID) FROM PUBLIC;

REVOKE ALL ON FUNCTION gameplay.undo_mainline_play_partner (UUID, UUID) FROM anon;

GRANT EXECUTE ON FUNCTION gameplay.undo_mainline_play_partner (UUID, UUID) TO service_role;

COMMENT ON FUNCTION gameplay.add_mainline_play_event (UUID, TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ) IS 'Adds one free-form moment (journal note or status change, manual or recorded-action origin) at the end of a Play timeline under the Play advisory lock. Runs as SECURITY INVOKER.';

COMMENT ON FUNCTION gameplay.create_mainline_play (INTEGER, TEXT, DATE, TEXT, INTEGER[], INTEGER, INTEGER, JSONB, BOOLEAN, TEXT, BOOLEAN) IS 'Atomically starts a playing Play for the caller with its settings (Story, Pokédex mode and collectible tracking, from the arguments, else the caller''s saved New Play defaults, else on / caught_and_seen / on), owned expansions, challenge rules (each with its options), and optional first partner: recorded through the game partner milestone and decision when the game offers that partner as a choice, otherwise added to slot 1 with its own Added moment. Runs as SECURITY INVOKER.';

COMMENT ON FUNCTION gameplay.find_mainline_partner_milestone (INTEGER) IS 'The game''s partner milestone: its first milestone, in Story order, when its decision is a choice of Pokémon. Null when the game hands you your partner: a later choice of Pokémon (a fossil) is never the partner. Shared by the partner write functions. Runs as SECURITY INVOKER over client-readable tracking data.';

COMMENT ON FUNCTION gameplay.update_mainline_play_general_settings (UUID, TEXT, INTEGER, TEXT, DATE, INTEGER) IS 'Atomically saves a Play''s general settings (name, trainer, start day, playtime and status; every field is written) and, when the status actually changes, adds one recorded-action status-change moment titled with the new status. Runs as SECURITY INVOKER.';

COMMENT ON FUNCTION gameplay.choose_mainline_play_partner (UUID, INTEGER) IS 'Atomically records a Play''s partner choice: resolves the game partner milestone, accepts only one of its Pokémon options, adds the partner to slot 1 when the team is empty (no Added moment), and completes the milestone with that decision and one "<Species> chose you" moment. Runs as SECURITY INVOKER.';

COMMENT ON FUNCTION gameplay.undo_mainline_play_partner (UUID, UUID) IS 'Atomically undoes a Play''s partner choice: marks the partner milestone incomplete (refused when anything recorded since depends on it), removing its decision, moment and snapshot, and deletes the partner Pokémon that choice added. Runs as SECURITY INVOKER.';

-- Where a Pokémon was met (#202): a place of the game can be picked. One
-- typed before stays as it was typed.
--
-- The view and the saves that read and write it go first and come back at
-- the end.
DROP VIEW views.mainline_play_team_detail;

DROP FUNCTION gameplay.add_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ);

DROP FUNCTION gameplay.replace_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ);

DROP FUNCTION gameplay.update_mainline_play_pokemon (UUID, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], INTEGER, BOOLEAN);

ALTER TABLE gameplay.mainline_play_pokemon
    ADD COLUMN met_location_id integer REFERENCES reference.locations (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    ADD CONSTRAINT play_pokemon_met_location_one_check CHECK (met_location_id IS NULL OR met_location_label IS NULL);

CREATE INDEX play_pokemon_met_location_idx ON gameplay.mainline_play_pokemon (met_location_id)
WHERE
    met_location_id IS NOT NULL;

COMMENT ON COLUMN gameplay.mainline_play_pokemon.met_location_id IS 'Where it was met, as a place of the game. A place the game''s list lacks is typed into met_location_label instead, and only one of the two is set.';

CREATE FUNCTION gameplay.add_mainline_play_pokemon (p_play_id uuid, p_roster_state_id integer, p_slot integer, p_species_id integer, p_form_id integer, p_nickname text DEFAULT NULL, p_level integer DEFAULT NULL, p_gender text DEFAULT 'unknown', p_is_shiny boolean DEFAULT FALSE, p_nature_id integer DEFAULT NULL, p_ability_id integer DEFAULT NULL, p_held_item_id integer DEFAULT NULL, p_met_location_label text DEFAULT NULL, p_met_level integer DEFAULT NULL, p_ball_item_id integer DEFAULT NULL, p_personal_notes text DEFAULT NULL, p_move_ids integer[] DEFAULT '{}'::integer[], p_create_event boolean DEFAULT TRUE, p_event_title text DEFAULT NULL, p_event_body text DEFAULT NULL, p_event_happened_at timestamptz DEFAULT NOW(), p_met_location_id integer DEFAULT NULL)
    RETURNS TABLE (
        result_play_pokemon_id uuid,
        result_event_id uuid)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_play_pokemon_id uuid;
    v_event_id uuid;
    v_next_timeline_order integer;
    v_species_name text;
BEGIN
    IF p_play_id IS NULL THEN
        RAISE EXCEPTION 'play_id is required'
            USING ERRCODE = '23502';
    END IF;
    p_nickname := NULLIF (BTRIM(p_nickname), '');
    p_gender := COALESCE(NULLIF (BTRIM(p_gender), ''), 'unknown');
    p_met_location_label := NULLIF (BTRIM(p_met_location_label), '');
    -- A place of the game stands in for a typed one.
    IF p_met_location_id IS NOT NULL THEN
        p_met_location_label := NULL;
    END IF;
    p_personal_notes := NULLIF (BTRIM(p_personal_notes), '');
    p_event_title := NULLIF (BTRIM(p_event_title), '');
    p_event_body := NULLIF (BTRIM(p_event_body), '');
    p_move_ids := COALESCE(p_move_ids, '{}'::integer[]);
    IF CARDINALITY(p_move_ids) > 4 THEN
        RAISE EXCEPTION 'A play Pokémon can have at most four current moves'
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
            mainline_plays.id = p_play_id
        FOR UPDATE) THEN
RAISE EXCEPTION 'Unknown or unavailable play_id %', p_play_id
        USING ERRCODE = '23503';
END IF;
    SELECT
        pokemon_species.name
    INTO
        v_species_name
    FROM
        reference.pokemon_species
    WHERE
        pokemon_species.id = p_species_id;
    INSERT INTO gameplay.mainline_play_pokemon (play_id, roster_state_id, slot, species_id, form_id, nickname, level, gender, is_shiny, nature_id, ability_id, held_item_id, met_location_label, met_location_id, met_level, ball_item_id, personal_notes)
        VALUES (p_play_id, p_roster_state_id, p_slot, p_species_id, p_form_id, p_nickname, p_level, p_gender, p_is_shiny, p_nature_id, p_ability_id, p_held_item_id, p_met_location_label, p_met_location_id, p_met_level, p_ball_item_id, p_personal_notes)
    RETURNING
        id
    INTO
        v_play_pokemon_id;
    INSERT INTO gameplay.mainline_play_pokemon_moves (play_pokemon_id, slot, move_id)
    SELECT
        v_play_pokemon_id,
        moves.move_slot::integer,
        moves.move_id
    FROM
        UNNEST(p_move_ids)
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
            mainline_play_events.play_id = p_play_id;
        INSERT INTO gameplay.mainline_play_events (play_id, event_type_id, event_origin_id, title, body, happened_at, timeline_order)
            VALUES (p_play_id, 2, 2, COALESCE(p_event_title, 'Added ' || COALESCE(v_species_name, 'Pokémon')), p_event_body, p_event_happened_at, v_next_timeline_order)
        RETURNING
            id
        INTO
            v_event_id;
        INSERT INTO gameplay.mainline_play_event_pokemon_refs (event_id, play_id, play_pokemon_id, role, species_id, form_id, nickname, level, sort_order)
            VALUES (v_event_id, p_play_id, v_play_pokemon_id, 'subject', p_species_id, p_form_id, p_nickname, p_level, 1);
    END IF;
    RETURN QUERY
    SELECT
        v_play_pokemon_id,
        v_event_id;
END;
$$;

REVOKE ALL ON FUNCTION gameplay.add_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ, INTEGER) FROM PUBLIC;

REVOKE ALL ON FUNCTION gameplay.add_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ, INTEGER) FROM anon;

GRANT EXECUTE ON FUNCTION gameplay.add_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ, INTEGER) TO service_role;

COMMENT ON FUNCTION gameplay.add_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ, INTEGER) IS 'Adds a play Pokémon with optional current moves and optional Pokémon Added timeline event/ref. Runs as SECURITY INVOKER.';

CREATE FUNCTION gameplay.replace_mainline_play_pokemon (p_replaced_play_pokemon_id uuid, p_replacement_species_id integer, p_replacement_form_id integer, p_replacement_roster_state_id integer DEFAULT NULL, p_replacement_slot integer DEFAULT NULL, p_replacement_nickname text DEFAULT NULL, p_replacement_level integer DEFAULT NULL, p_replacement_gender text DEFAULT 'unknown', p_replacement_is_shiny boolean DEFAULT FALSE, p_replacement_nature_id integer DEFAULT NULL, p_replacement_ability_id integer DEFAULT NULL, p_replacement_held_item_id integer DEFAULT NULL, p_replacement_met_location_label text DEFAULT NULL, p_replacement_met_level integer DEFAULT NULL, p_replacement_ball_item_id integer DEFAULT NULL, p_replacement_personal_notes text DEFAULT NULL, p_replacement_move_ids integer[] DEFAULT '{}'::integer[], p_create_event boolean DEFAULT TRUE, p_event_title text DEFAULT NULL, p_event_body text DEFAULT NULL, p_event_happened_at timestamptz DEFAULT NOW(), p_replacement_met_location_id integer DEFAULT NULL)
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
    -- A place of the game stands in for a typed one.
    IF p_replacement_met_location_id IS NOT NULL THEN
        p_replacement_met_location_label := NULL;
    END IF;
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
    INSERT INTO gameplay.mainline_play_pokemon (play_id, roster_state_id, slot, species_id, form_id, nickname, level, gender, is_shiny, nature_id, ability_id, held_item_id, met_location_label, met_location_id, met_level, ball_item_id, personal_notes)
        VALUES (v_replaced_pokemon.play_id, v_replacement_roster_state_id, v_replacement_slot, p_replacement_species_id, p_replacement_form_id, p_replacement_nickname, p_replacement_level, p_replacement_gender, p_replacement_is_shiny, p_replacement_nature_id, p_replacement_ability_id, p_replacement_held_item_id, p_replacement_met_location_label, p_replacement_met_location_id, p_replacement_met_level, p_replacement_ball_item_id, p_replacement_personal_notes)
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

REVOKE ALL ON FUNCTION gameplay.replace_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ, INTEGER) FROM PUBLIC;

REVOKE ALL ON FUNCTION gameplay.replace_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ, INTEGER) FROM anon;

GRANT EXECUTE ON FUNCTION gameplay.replace_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ, INTEGER) TO service_role;

COMMENT ON FUNCTION gameplay.replace_mainline_play_pokemon (UUID, INTEGER, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], BOOLEAN, TEXT, TEXT, TIMESTAMPTZ, INTEGER) IS 'Replaces a current play Pokémon, inserts the replacement Pokémon, and optionally writes replaced/replacement event refs. Runs as SECURITY INVOKER.';

CREATE FUNCTION gameplay.update_mainline_play_pokemon (p_play_pokemon_id uuid, p_nickname text DEFAULT NULL, p_level integer DEFAULT NULL, p_gender text DEFAULT 'unknown', p_is_shiny boolean DEFAULT FALSE, p_nature_id integer DEFAULT NULL, p_ability_id integer DEFAULT NULL, p_held_item_id integer DEFAULT NULL, p_met_location_label text DEFAULT NULL, p_met_level integer DEFAULT NULL, p_ball_item_id integer DEFAULT NULL, p_personal_notes text DEFAULT NULL, p_move_ids integer[] DEFAULT '{}'::integer[], p_tera_type_id integer DEFAULT NULL, p_has_gigantamax_factor boolean DEFAULT FALSE, p_met_location_id integer DEFAULT NULL)
    RETURNS TABLE (
        result_play_pokemon_id uuid,
        result_move_count integer)
    LANGUAGE plpgsql
    SECURITY INVOKER
    SET search_path = ''
    AS $$
DECLARE
    v_play_pokemon gameplay.mainline_play_pokemon%ROWTYPE;
    v_move_count integer;
    v_form_id integer;
    v_generation_id integer;
    v_version_group_id integer;
BEGIN
    IF p_play_pokemon_id IS NULL THEN
        RAISE EXCEPTION 'play_pokemon_id is required'
            USING ERRCODE = '23502';
    END IF;
    p_nickname := NULLIF (BTRIM(p_nickname), '');
    p_gender := COALESCE(NULLIF (BTRIM(p_gender), ''), 'unknown');
    p_met_location_label := NULLIF (BTRIM(p_met_location_label), '');
    -- A place of the game stands in for a typed one.
    IF p_met_location_id IS NOT NULL THEN
        p_met_location_label := NULL;
    END IF;
    p_personal_notes := NULLIF (BTRIM(p_personal_notes), '');
    p_move_ids := COALESCE(p_move_ids, '{}'::integer[]);
    IF CARDINALITY(p_move_ids) > 4 THEN
        RAISE EXCEPTION 'A play Pokémon can have at most four current moves'
            USING ERRCODE = '23514';
    END IF;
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
        version_groups.generation_id,
        mainline_plays.version_group_id
    INTO
        v_generation_id,
        v_version_group_id
    FROM
        gameplay.mainline_plays
        JOIN reference.version_groups ON version_groups.id = mainline_plays.version_group_id
    WHERE
        mainline_plays.id = v_play_pokemon.play_id;
    -- A form driven by a held item follows a change of held item in the
    -- Play's game (Arceus's Plates, Silvally's Memories, Genesect's Drives,
    -- Ogerpon's masks): taking one selects its form, and taking away the item
    -- that selected the current form brings back the default. A game without
    -- held items never changes it here.
    WITH held_item_forms AS (
        SELECT
            requirements.form_id,
            requirements.item_id
        FROM
            reference.pokemon_form_item_requirements AS requirements
            JOIN reference.pokemon_forms ON pokemon_forms.id = requirements.form_id
            JOIN reference.pokemon_form_rules ON pokemon_form_rules.form_id = requirements.form_id
        WHERE
            pokemon_forms.species_id = v_play_pokemon.species_id
            AND pokemon_form_rules.form_class = 'form'
            AND requirements.requirement_kind IN ('required_held_item', 'alternative_held_item')
            AND requirements.generation_start_id <= v_generation_id
            AND (requirements.generation_end_id IS NULL
                OR requirements.generation_end_id >= v_generation_id)
            AND (requirements.version_group_start_id IS NULL
                OR requirements.version_group_start_id <= v_version_group_id)
            AND (requirements.version_group_end_id IS NULL
                OR requirements.version_group_end_id >= v_version_group_id))
    SELECT
        COALESCE((
            SELECT
                held_item_forms.form_id
            FROM held_item_forms
            WHERE
                held_item_forms.item_id = p_held_item_id ORDER BY held_item_forms.form_id LIMIT 1), CASE WHEN EXISTS (
        SELECT
            1
        FROM held_item_forms
    WHERE
        held_item_forms.form_id = v_play_pokemon.form_id
        AND held_item_forms.item_id = v_play_pokemon.held_item_id) THEN
(
    SELECT
        pokemon_forms.id
    FROM reference.pokemon_forms
WHERE
    pokemon_forms.species_id = v_play_pokemon.species_id
        AND pokemon_forms.is_default)
    END, v_play_pokemon.form_id)
    INTO
        v_form_id;
    UPDATE
        gameplay.mainline_play_pokemon
    SET
        nickname = p_nickname,
        level = p_level,
        gender = p_gender,
        is_shiny = COALESCE(p_is_shiny, FALSE),
        nature_id = p_nature_id,
        ability_id = p_ability_id,
        form_id = v_form_id,
        held_item_id = p_held_item_id,
        -- When the held item changes its form, a recorded Tera Type follows a
        -- form whose Tera Type is fixed.
        tera_type_id = CASE WHEN p_tera_type_id IS NULL
            OR v_form_id = v_play_pokemon.form_id THEN
            p_tera_type_id
        ELSE
            COALESCE((
                SELECT
                    pokemon_fixed_tera_types.tera_type_id
                FROM reference.pokemon_fixed_tera_types
                WHERE
                    pokemon_fixed_tera_types.form_id = v_form_id), p_tera_type_id)
        END,
        has_gigantamax_factor = COALESCE(p_has_gigantamax_factor, FALSE),
        met_location_label = p_met_location_label,
        met_location_id = p_met_location_id,
        met_level = p_met_level,
        ball_item_id = p_ball_item_id,
        personal_notes = p_personal_notes
    WHERE
        mainline_play_pokemon.id = p_play_pokemon_id;
    DELETE FROM gameplay.mainline_play_pokemon_moves
    WHERE mainline_play_pokemon_moves.play_pokemon_id = p_play_pokemon_id;
    INSERT INTO gameplay.mainline_play_pokemon_moves (play_pokemon_id, slot, move_id)
    SELECT
        p_play_pokemon_id,
        moves.move_slot::integer,
        moves.move_id
    FROM
        UNNEST(p_move_ids)
    WITH ORDINALITY AS moves (move_id, move_slot)
WHERE
    moves.move_id IS NOT NULL;
    GET DIAGNOSTICS v_move_count = ROW_COUNT;
    RETURN QUERY
    SELECT
        p_play_pokemon_id,
        v_move_count;
END;
$$;

REVOKE ALL ON FUNCTION gameplay.update_mainline_play_pokemon (UUID, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], INTEGER, BOOLEAN, INTEGER) FROM PUBLIC;

REVOKE ALL ON FUNCTION gameplay.update_mainline_play_pokemon (UUID, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], INTEGER, BOOLEAN, INTEGER) FROM anon;

GRANT EXECUTE ON FUNCTION gameplay.update_mainline_play_pokemon (UUID, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], INTEGER, BOOLEAN, INTEGER) TO service_role;

COMMENT ON FUNCTION gameplay.update_mainline_play_pokemon (UUID, TEXT, INTEGER, TEXT, BOOLEAN, INTEGER, INTEGER, INTEGER, TEXT, INTEGER, INTEGER, TEXT, INTEGER[], INTEGER, BOOLEAN, INTEGER) IS 'Atomically saves a play Pokémon''s editable details (every field is written; an omitted value clears it) and replaces its current moves in slot order, at most four. A form driven by a held item follows a change of held item in the Play''s game. A details edit is not a History moment. Runs as SECURITY INVOKER.';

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
    mainline_play_pokemon.met_location_id,
    met_locations.name AS met_location_name,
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
    LEFT JOIN reference.locations AS met_locations ON met_locations.id = mainline_play_pokemon.met_location_id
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

COMMENT ON VIEW views.mainline_play_team_detail IS 'Pokémon team detail rows with display identity, move slots, the place it was met and the form''s fixed Tera Type, if any. Uses security_invoker.';

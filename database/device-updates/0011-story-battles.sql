-- Every Story battle is its own row (#311): a battle that is a milestone
-- names it, and any other sits on its own step of the route. Opponent teams
-- hang off the battle. The milestone and opponent links go, and the teams'
-- rows leave until the next game data swap brings them back on their battles.
DROP VIEW views.mainline_play_milestone_detail;

DELETE FROM tracking.mainline_opponent_team_member_moves;

DELETE FROM tracking.mainline_opponent_team_members;

DROP TABLE tracking.mainline_milestone_opponent_refs CASCADE;

DROP FUNCTION private.enforce_mainline_milestone_opponent_ref_game_scope ();

CREATE TABLE tracking.mainline_battles (
    id integer PRIMARY KEY,
    version_group_id integer NOT NULL REFERENCES reference.version_groups (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    opponent_id integer NOT NULL,
    milestone_id integer,
    sort_order integer,
    player_side text NOT NULL DEFAULT 'own-team',
    team_size_limit integer,
    notes text,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT mainline_battles_id_positive_check CHECK (id > 0),
    CONSTRAINT mainline_battles_opponent_version_group_fkey FOREIGN KEY (opponent_id, version_group_id) REFERENCES tracking.mainline_opponents (id, version_group_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT mainline_battles_milestone_version_group_fkey FOREIGN KEY (milestone_id, version_group_id) REFERENCES tracking.mainline_milestones (id, version_group_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT mainline_battles_milestone_sort_order_pair_check CHECK ((milestone_id IS NULL) = (sort_order IS NULL)),
    CONSTRAINT mainline_battles_sort_order_positive_check CHECK (sort_order IS NULL OR sort_order > 0),
    CONSTRAINT mainline_battles_notes_length_check CHECK (notes IS NULL OR CHAR_LENGTH(BTRIM(notes)) BETWEEN 1 AND 1000),
    CONSTRAINT mainline_battles_player_side_check CHECK (player_side IN ('own-team', 'lent-pokemon', 'one-own-pokemon', 'not-a-battle')),
    CONSTRAINT mainline_battles_team_size_limit_range_check CHECK (team_size_limit IS NULL OR team_size_limit BETWEEN 1 AND 5),
    CONSTRAINT mainline_battles_team_size_limit_own_team_check CHECK (team_size_limit IS NULL OR player_side = 'own-team'),
    CONSTRAINT mainline_battles_id_version_group_unique UNIQUE (id, version_group_id)
);

CREATE UNIQUE INDEX mainline_battles_milestone_sort_order_unique ON tracking.mainline_battles (milestone_id, sort_order)
WHERE
    milestone_id IS NOT NULL;

CREATE INDEX mainline_battles_version_group_idx ON tracking.mainline_battles (version_group_id);

CREATE INDEX mainline_battles_opponent_idx ON tracking.mainline_battles (opponent_id);

COMMENT ON TABLE tracking.mainline_battles IS 'Every Story battle. A battle that is a milestone (Brock for the Boulder Badge) names it; any other sits on its own step of the route (tracking.mainline_roadmap_steps.battle_id), right after the place it is fought at, and leads to the next required milestone. An opponent may have many battles.';

COMMENT ON COLUMN tracking.mainline_battles.milestone_id IS 'The milestone this battle is, fought at its place. NULL for a battle on the way, which sits on a step of the route instead.';

COMMENT ON COLUMN tracking.mainline_battles.sort_order IS 'The order a milestone''s battles are fought in, counting 1, 2, 3. NULL for a battle on the way, which the route orders.';

COMMENT ON COLUMN tracking.mainline_battles.player_side IS 'What the player battles with: own-team, a lent-pokemon given for the fight, one-own-pokemon alone (such as the ride legendary), or not-a-battle where the fight is mostly dodging and balms.';

COMMENT ON COLUMN tracking.mainline_battles.team_size_limit IS 'How many of their own Pokémon the player may bring to this battle, where the game limits it (Emerald''s Space Center Multi Battle: three). NULL means the whole team; only for own-team battles.';

CREATE FUNCTION private.enforce_mainline_battle_game_scope ()
    RETURNS TRIGGER
    LANGUAGE plpgsql
    SET search_path = ''
    AS $$
DECLARE
    milestone_game_id integer;
    opponent_game_id integer;
BEGIN
    IF NEW.milestone_id IS NULL THEN
        RETURN NEW;
    END IF;
    SELECT
        mainline_milestones.game_id
    INTO
        milestone_game_id
    FROM
        tracking.mainline_milestones
    WHERE
        mainline_milestones.id = NEW.milestone_id;
    SELECT
        mainline_opponents.game_id
    INTO
        opponent_game_id
    FROM
        tracking.mainline_opponents
    WHERE
        mainline_opponents.id = NEW.opponent_id;
    IF milestone_game_id IS NOT NULL AND opponent_game_id IS NOT NULL AND milestone_game_id <> opponent_game_id THEN
        RAISE EXCEPTION 'Milestone % and opponent % belong to different games', NEW.milestone_id, NEW.opponent_id
            USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.enforce_mainline_battle_game_scope () FROM PUBLIC;

REVOKE ALL ON FUNCTION private.enforce_mainline_battle_game_scope () FROM anon;

REVOKE ALL ON FUNCTION private.enforce_mainline_battle_game_scope () FROM authenticated;

GRANT EXECUTE ON FUNCTION private.enforce_mainline_battle_game_scope () TO service_role;

CREATE TRIGGER enforce_mainline_battle_game_scope
    BEFORE INSERT OR UPDATE OF milestone_id,
    opponent_id,
    version_group_id ON tracking.mainline_battles
    FOR EACH ROW
    EXECUTE FUNCTION private.enforce_mainline_battle_game_scope ();

COMMENT ON FUNCTION private.enforce_mainline_battle_game_scope () IS 'Prevents a battle that is a milestone from naming an opponent of another game.';

ALTER TABLE tracking.mainline_battles ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE tracking.mainline_battles FROM anon, authenticated;

GRANT SELECT ON TABLE tracking.mainline_battles TO anon, authenticated;

GRANT ALL ON TABLE tracking.mainline_battles TO service_role;

CREATE POLICY mainline_battles_read_all ON tracking.mainline_battles
    FOR SELECT TO anon, authenticated
    USING (TRUE);

DROP TRIGGER enforce_mainline_opponent_team_member_scope ON tracking.mainline_opponent_team_members;

DROP INDEX tracking.mainline_opponent_team_members_opponent_idx;

ALTER TABLE tracking.mainline_opponent_team_members
    DROP COLUMN milestone_id,
    DROP COLUMN opponent_id,
    ADD COLUMN battle_id integer NOT NULL,
    ADD CONSTRAINT mainline_opponent_team_members_battle_fkey FOREIGN KEY (battle_id, version_group_id) REFERENCES tracking.mainline_battles (id, version_group_id) ON UPDATE CASCADE ON DELETE CASCADE,
    ADD CONSTRAINT mainline_opponent_team_members_slot_unique UNIQUE NULLS NOT DISTINCT (battle_id, ally_opponent_id, game_id, decision_milestone_id, decision_option_slug, variant_slug, slot);

COMMENT ON COLUMN tracking.mainline_opponent_team_members.battle_id IS 'The Story battle this team is for, so a rematch has its own team. The rows are the battle''s opponent''s Pokémon, or an ally''s where ally_opponent_id is set.';

COMMENT ON COLUMN tracking.mainline_opponent_team_members.ally_opponent_id IS 'Set when the row is not the opponent''s Pokémon but an ally''s, fighting beside the player against the battle''s opponent (a Multi Battle partner). NULL for the opponent''s own team.';

CREATE OR REPLACE FUNCTION private.enforce_mainline_opponent_team_member_scope ()
    RETURNS TRIGGER
    LANGUAGE plpgsql
    SET search_path = ''
    AS $$
DECLARE
    battle_opponent_id integer;
    opponent_game_id integer;
    ally_game_id integer;
    battle_game_id integer;
    decision_version_group_id integer;
BEGIN
    SELECT
        mainline_battles.opponent_id,
        mainline_opponents.game_id,
        -- A milestone's battle takes its milestone's game, a battle on the way its step's.
        COALESCE(mainline_milestones.game_id, mainline_roadmap_steps.game_id)
    INTO
        battle_opponent_id,
        opponent_game_id,
        battle_game_id
    FROM
        tracking.mainline_battles
        JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_battles.opponent_id
        LEFT JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_battles.milestone_id
        LEFT JOIN tracking.mainline_roadmap_steps ON mainline_roadmap_steps.battle_id = mainline_battles.id
    WHERE
        mainline_battles.id = NEW.battle_id;
    IF opponent_game_id IS NOT NULL AND NEW.game_id IS NOT NULL THEN
        RAISE EXCEPTION 'Opponent % already belongs to one game; its team cannot name another', battle_opponent_id
            USING ERRCODE = '23514';
    END IF;
    IF battle_game_id IS NOT NULL AND NEW.game_id IS NOT NULL AND NEW.game_id <> battle_game_id THEN
        RAISE EXCEPTION 'Story battle % belongs to game %; its team cannot name another', NEW.battle_id, battle_game_id
            USING ERRCODE = '23514';
    END IF;
    IF NEW.ally_opponent_id IS NOT NULL THEN
        IF NEW.ally_opponent_id = battle_opponent_id THEN
            RAISE EXCEPTION 'Opponent % cannot fight beside the player against themself', NEW.ally_opponent_id
                USING ERRCODE = '23514';
        END IF;
        SELECT
            mainline_opponents.game_id
        INTO
            ally_game_id
        FROM
            tracking.mainline_opponents
        WHERE
            mainline_opponents.id = NEW.ally_opponent_id;
        -- The battle's game: the row's, else its milestone's or step's, else its opponent's.
        IF ally_game_id IS NOT NULL AND COALESCE(NEW.game_id, battle_game_id, opponent_game_id) IS DISTINCT FROM ally_game_id THEN
            RAISE EXCEPTION 'Ally % belongs to game %; it cannot fight beside the player in another game', NEW.ally_opponent_id, ally_game_id
                USING ERRCODE = '23514';
        END IF;
    END IF;
    IF NEW.decision_milestone_id IS NOT NULL THEN
        SELECT
            mainline_milestones.version_group_id
        INTO
            decision_version_group_id
        FROM
            tracking.mainline_milestones
        WHERE
            mainline_milestones.id = NEW.decision_milestone_id;
        IF decision_version_group_id IS DISTINCT FROM NEW.version_group_id THEN
            RAISE EXCEPTION 'Decision milestone % and battle % belong to different version groups', NEW.decision_milestone_id, NEW.battle_id
                USING ERRCODE = '23514';
        END IF;
    END IF;
    RETURN NEW;
END;
$$;

CREATE TRIGGER enforce_mainline_opponent_team_member_scope
    BEFORE INSERT OR UPDATE OF battle_id,
    ally_opponent_id,
    version_group_id,
    game_id,
    decision_milestone_id ON tracking.mainline_opponent_team_members
    FOR EACH ROW
    EXECUTE FUNCTION private.enforce_mainline_opponent_team_member_scope ();

COMMENT ON FUNCTION private.enforce_mainline_opponent_team_member_scope () IS 'Keeps an opponent team row, and an ally''s, in its battle''s game, and in its version group.';

ALTER TABLE tracking.mainline_roadmap_steps
    ADD COLUMN battle_id integer,
    ADD CONSTRAINT mainline_roadmap_steps_battle_version_group_fkey FOREIGN KEY (battle_id, version_group_id) REFERENCES tracking.mainline_battles (id, version_group_id) ON UPDATE CASCADE ON DELETE CASCADE,
    ADD CONSTRAINT mainline_roadmap_steps_battle_place_check CHECK (battle_id IS NULL OR (location_id IS NOT NULL AND note IS NULL));

CREATE UNIQUE INDEX mainline_roadmap_steps_battle_unique ON tracking.mainline_roadmap_steps (battle_id)
WHERE
    battle_id IS NOT NULL;

COMMENT ON TABLE tracking.mainline_roadmap_steps IS 'A version group''s Story roadmap in walkthrough order. A step is a place you pass (location_id), a battle fought there on the way (location_id and battle_id, right after the place), or a milestone (milestone_id), which carries its own place. Places may repeat (revisits); a milestone and a battle appear once.';

COMMENT ON COLUMN tracking.mainline_roadmap_steps.battle_id IS 'A battle fought on the way, at this step''s place, right after the place step it follows. It leads to the next required milestone on the route. NULL on any other step. A battle that is a milestone has no step of its own.';

CREATE VIEW views.mainline_story_battles WITH ( security_invoker = TRUE
) AS
WITH placed AS (
    SELECT
        mainline_battles.id AS battle_id,
        mainline_battles.version_group_id,
        mainline_battles.opponent_id,
        mainline_battles.milestone_id AS own_milestone_id,
        mainline_battles.sort_order AS own_sort_order,
        mainline_battles.player_side,
        mainline_battles.team_size_limit,
        mainline_battles.notes,
        mainline_roadmap_steps.id AS roadmap_step_id,
        mainline_roadmap_steps.sort_order AS step_sort_order,
        mainline_roadmap_steps.location_id AS step_location_id,
        mainline_roadmap_steps.game_id AS step_game_id,
        mainline_opponents.game_id AS opponent_game_id,
        toward.milestone_id AS toward_milestone_id
    FROM
        tracking.mainline_battles
        LEFT JOIN tracking.mainline_roadmap_steps ON mainline_roadmap_steps.battle_id = mainline_battles.id
        JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_battles.opponent_id
        -- A battle on the way leads to the next required milestone its game
        -- reaches, or past the last of them to the next milestone of any kind.
        LEFT JOIN LATERAL (
            SELECT
                next_steps.milestone_id
            FROM
                tracking.mainline_roadmap_steps AS next_steps
                JOIN tracking.mainline_milestones AS next_milestones ON next_milestones.id = next_steps.milestone_id
            WHERE
                mainline_roadmap_steps.id IS NOT NULL
                AND next_steps.version_group_id = mainline_roadmap_steps.version_group_id
                AND next_steps.sort_order > mainline_roadmap_steps.sort_order
                AND (next_milestones.game_id IS NULL
                    OR COALESCE(mainline_roadmap_steps.game_id, mainline_opponents.game_id) IS NULL
                    OR next_milestones.game_id = COALESCE(mainline_roadmap_steps.game_id, mainline_opponents.game_id))
            ORDER BY
                next_milestones.is_required_for_completion DESC,
                next_steps.sort_order
            LIMIT 1) AS toward ON TRUE
)
SELECT
    placed.battle_id,
    placed.version_group_id,
    placed.opponent_id,
    COALESCE(placed.own_milestone_id, placed.toward_milestone_id) AS milestone_id,
    (placed.own_milestone_id IS NOT NULL) AS is_milestone_battle,
    placed.roadmap_step_id,
    placed.step_location_id AS location_id,
    COALESCE(placed.step_game_id, own_milestones.game_id, placed.opponent_game_id) AS game_id,
    ROW_NUMBER() OVER (PARTITION BY COALESCE(placed.own_milestone_id, placed.toward_milestone_id) ORDER BY placed.own_milestone_id IS NOT NULL,
        placed.step_sort_order,
        placed.own_sort_order,
        placed.battle_id)::integer AS sort_order,
    placed.player_side,
    placed.team_size_limit,
    placed.notes
FROM
    placed
    LEFT JOIN tracking.mainline_milestones AS own_milestones ON own_milestones.id = placed.own_milestone_id;

COMMENT ON VIEW views.mainline_story_battles IS 'Every Story battle with the milestone it counts toward: its own when it is a milestone, else the next required milestone after its step on the route (past the last one, the next milestone of any kind). location_id is the place of a battle on the way (NULL at its milestone''s place); sort_order orders a milestone''s battles, the ones on the way first. Uses security_invoker.';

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
    mainline_milestones.name AS milestone_name,
    mainline_milestones.description,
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
            jsonb_agg(jsonb_build_object('prerequisite_milestone_id', prerequisite_milestones.id, 'prerequisite_milestone_slug', prerequisite_milestones.slug, 'prerequisite_milestone_name', prerequisite_milestones.name, 'prerequisite_category_id', prerequisite_milestones.category_id, 'prerequisite_kind_id', mainline_milestone_prerequisite_kinds.id, 'prerequisite_kind_slug', mainline_milestone_prerequisite_kinds.slug, 'prerequisite_kind_name', mainline_milestone_prerequisite_kinds.name, 'notes', mainline_milestone_prerequisites.notes, 'sort_order', mainline_milestone_prerequisites.sort_order)
            ORDER BY mainline_milestone_prerequisites.sort_order) AS prerequisites
        FROM
            tracking.mainline_milestone_prerequisites
            JOIN tracking.mainline_milestones AS prerequisite_milestones ON prerequisite_milestones.id = mainline_milestone_prerequisites.prerequisite_milestone_id
                AND prerequisite_milestones.version_group_id = mainline_milestone_prerequisites.version_group_id
            JOIN tracking.mainline_milestone_prerequisite_kinds ON mainline_milestone_prerequisite_kinds.id = mainline_milestone_prerequisites.prerequisite_kind_id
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

REVOKE ALL ON TABLE views.mainline_story_battles FROM PUBLIC, anon, authenticated;

REVOKE ALL ON TABLE views.mainline_play_milestone_detail FROM PUBLIC, anon, authenticated;

GRANT SELECT ON TABLE views.mainline_story_battles TO service_role;

GRANT SELECT ON TABLE views.mainline_play_milestone_detail TO service_role;

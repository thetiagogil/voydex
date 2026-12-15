-- ============================================================================
-- Table: tracking.mainline_battles
-- Every Story battle: who you fight, and either the milestone it is or the
-- step of the route it sits on.
-- ============================================================================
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

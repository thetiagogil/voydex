-- Places you passed on the Story route. A roadmap step's id becomes fixed for
-- good (the version group's id times 1000 plus a number of its own), so a
-- Play can point at a place step and keep pointing at it when places are
-- added before it. The fixed ids arrive with the next game data swap. Each
-- passed place is a row of yours, one per visit: it is backed up, synced and
-- exported like the rest of a Play.
ALTER TABLE tracking.mainline_roadmap_steps
    ALTER COLUMN id DROP IDENTITY;

COMMENT ON COLUMN tracking.mainline_roadmap_steps.id IS 'Fixed for good, since a Play''s passed places point at it: the version group''s id times 1000 plus a number of its own. A step keeps its id when steps are added before it, and a new step takes the group''s next free number.';

CREATE FUNCTION private.enforce_mainline_play_roadmap_step_scope ()
    RETURNS TRIGGER
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = ''
    AS $$
DECLARE
    step_version_group_id integer;
    step_game_id integer;
    step_is_place boolean;
BEGIN
    SELECT
        mainline_roadmap_steps.version_group_id,
        mainline_roadmap_steps.game_id,
        mainline_roadmap_steps.location_id IS NOT NULL
        AND mainline_roadmap_steps.battle_id IS NULL
    INTO
        step_version_group_id,
        step_game_id,
        step_is_place
    FROM
        tracking.mainline_roadmap_steps
    WHERE
        mainline_roadmap_steps.id = NEW.roadmap_step_id;
    IF step_version_group_id IS NULL THEN
        RAISE EXCEPTION 'Unknown roadmap_step_id %', NEW.roadmap_step_id
            USING ERRCODE = '23503';
    END IF;
    IF NOT step_is_place THEN
        RAISE EXCEPTION 'Roadmap step % is not a place', NEW.roadmap_step_id
            USING ERRCODE = '23514';
    END IF;
    IF NOT private.mainline_play_allows_tracking_scope (NEW.play_id, step_version_group_id, step_game_id) THEN
        RAISE EXCEPTION 'Roadmap step % is not available for play %', NEW.roadmap_step_id, NEW.play_id
            USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.enforce_mainline_play_roadmap_step_scope () FROM PUBLIC;

REVOKE ALL ON FUNCTION private.enforce_mainline_play_roadmap_step_scope () FROM anon;

REVOKE ALL ON FUNCTION private.enforce_mainline_play_roadmap_step_scope () FROM authenticated;

GRANT EXECUTE ON FUNCTION private.enforce_mainline_play_roadmap_step_scope () TO service_role;

COMMENT ON FUNCTION private.enforce_mainline_play_roadmap_step_scope () IS 'Keeps a Play''s passed places to place steps of its own roadmap: its version group or a selected expansion, and its game where a step belongs to one.';

CREATE TABLE gameplay.mainline_play_roadmap_step_progress (
    play_id uuid NOT NULL REFERENCES gameplay.mainline_plays (id) ON UPDATE CASCADE ON DELETE CASCADE,
    roadmap_step_id integer NOT NULL REFERENCES tracking.mainline_roadmap_steps (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT play_roadmap_step_progress_primary_key PRIMARY KEY (play_id, roadmap_step_id)
);

CREATE TRIGGER enforce_mainline_play_roadmap_step_scope
    BEFORE INSERT OR UPDATE OF play_id,
    roadmap_step_id ON gameplay.mainline_play_roadmap_step_progress
    FOR EACH ROW
    EXECUTE FUNCTION private.enforce_mainline_play_roadmap_step_scope ();

CREATE INDEX play_roadmap_step_progress_step_idx ON gameplay.mainline_play_roadmap_step_progress (roadmap_step_id);

COMMENT ON TABLE gameplay.mainline_play_roadmap_step_progress IS 'Sparse positive place progress on the Story roadmap. Row existence means the Play passed that place on that visit. It never counts towards Story''s percentage or completion, which milestones alone decide.';

COMMENT ON COLUMN gameplay.mainline_play_roadmap_step_progress.roadmap_step_id IS 'A place step of the Play''s roadmap. A place the story comes back to has one step per visit, so each visit is passed on its own.';

CREATE TRIGGER touch_play_after_change
    AFTER INSERT OR UPDATE OR DELETE ON gameplay.mainline_play_roadmap_step_progress
    FOR EACH ROW
    EXECUTE FUNCTION private.touch_play ();

REVOKE ALL ON TABLE gameplay.mainline_play_roadmap_step_progress FROM anon, authenticated;

GRANT ALL ON TABLE gameplay.mainline_play_roadmap_step_progress TO service_role;

CREATE TRIGGER record_device_change
    AFTER INSERT OR UPDATE OR DELETE ON gameplay.mainline_play_roadmap_step_progress
    FOR EACH ROW
    EXECUTE FUNCTION device.record_change ('play_id', 'roadmap_step_id');

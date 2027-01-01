-- ============================================================================
-- Table: gameplay.mainline_play_roadmap_step_progress
-- The places on its Story roadmap a Play has passed, one row per visit.
-- ============================================================================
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

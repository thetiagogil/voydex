-- ============================================================================
-- Table: tracking.mainline_roadmap_step_game_notes
-- A shared roadmap step's note for one game of its version group.
-- ============================================================================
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

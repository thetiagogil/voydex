-- ============================================================================
-- Table: tracking.mainline_milestone_game_texts
-- A shared milestone's words for one game of its version group.
-- ============================================================================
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

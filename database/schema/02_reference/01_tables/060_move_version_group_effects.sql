-- ============================================================================
-- Table: reference.move_version_group_effects
-- What a move does in a game where it works its own way.
-- ============================================================================
CREATE TABLE reference.move_version_group_effects (
    move_id integer NOT NULL REFERENCES reference.moves (id) ON UPDATE CASCADE ON DELETE CASCADE,
    version_group_id integer NOT NULL REFERENCES reference.version_groups (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    effect_summary text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT move_version_group_effects_primary_key PRIMARY KEY (move_id, version_group_id),
    CONSTRAINT move_version_group_effects_effect_summary_length_check CHECK (CHAR_LENGTH(BTRIM(effect_summary)) BETWEEN 1 AND 500)
);

CREATE INDEX move_version_group_effects_version_group_idx ON reference.move_version_group_effects (version_group_id);

COMMENT ON TABLE reference.move_version_group_effects IS 'What a move does in one version group, in our own words, where it differs from its generation row: every move of Legends: Arceus and Legends: Z-A, whose battles have their own rules, and single moves elsewhere (Teleport in Let''s Go). It replaces the generation row''s effect text for that version group only.';

-- ============================================================================
-- Table: reference.item_version_group_effects
-- What a held item does in a game where it works its own way.
-- ============================================================================
CREATE TABLE reference.item_version_group_effects (
    item_id integer NOT NULL REFERENCES reference.items (id) ON UPDATE CASCADE ON DELETE CASCADE,
    version_group_id integer NOT NULL REFERENCES reference.version_groups (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    effect_summary text NOT NULL,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT item_version_group_effects_primary_key PRIMARY KEY (item_id, version_group_id),
    CONSTRAINT item_version_group_effects_effect_summary_length_check CHECK (CHAR_LENGTH(BTRIM(effect_summary)) BETWEEN 1 AND 500)
);

CREATE INDEX item_version_group_effects_version_group_idx ON reference.item_version_group_effects (version_group_id);

COMMENT ON TABLE reference.item_version_group_effects IS 'What a held item does in one version group, in our own words, where it isn''t what the item''s own row says: Charcoal gives 10% in Gold and Silver, 20% later. Only games that have the item are listed. It replaces the item''s effect text for that version group only.';

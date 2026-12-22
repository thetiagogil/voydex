-- Per-game base stats (#574): a form's stats in one game that differ from its
-- generation's, such as Medicham's Attack in Legends: Z-A. The rows come with
-- the next game data swap.
CREATE TABLE reference.pokemon_version_group_attributes (
    species_id integer NOT NULL,
    form_id integer NOT NULL,
    version_group_id integer NOT NULL REFERENCES reference.version_groups (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    base_hp integer NOT NULL,
    base_attack integer NOT NULL,
    base_defense integer NOT NULL,
    base_special_attack integer NOT NULL,
    base_special_defense integer NOT NULL,
    base_speed integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT pokemon_version_group_attributes_primary_key PRIMARY KEY (species_id, form_id, version_group_id),
    CONSTRAINT pokemon_version_group_attributes_form_fkey FOREIGN KEY (species_id, form_id) REFERENCES reference.pokemon_forms (species_id, id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT pokemon_version_group_attributes_base_stats_check CHECK (base_hp BETWEEN 1 AND 255 AND base_attack BETWEEN 1 AND 255 AND base_defense BETWEEN 1 AND 255 AND base_special_attack BETWEEN 1 AND 255 AND base_special_defense BETWEEN 1 AND 255 AND base_speed BETWEEN 1 AND 255)
);

CREATE INDEX pokemon_version_group_attributes_form_idx ON reference.pokemon_version_group_attributes (form_id, version_group_id);

COMMENT ON TABLE reference.pokemon_version_group_attributes IS 'A form''s base stats in one game, where they differ from its generation row (Medicham''s Attack in Legends: Z-A). A row replaces the generation row''s stats for that version group only.';

COMMENT ON COLUMN reference.pokemon_version_group_attributes.version_group_id IS 'The game''s own version group. An expansion reads its base game''s row.';

ALTER TABLE reference.pokemon_version_group_attributes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE reference.pokemon_version_group_attributes FROM anon, authenticated;

GRANT SELECT ON TABLE reference.pokemon_version_group_attributes TO anon, authenticated;

GRANT ALL ON TABLE reference.pokemon_version_group_attributes TO service_role;

CREATE POLICY pokemon_version_group_attributes_read_all ON reference.pokemon_version_group_attributes
    FOR SELECT TO anon, authenticated
    USING (TRUE);

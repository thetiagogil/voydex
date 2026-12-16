-- Legends: Arceus move styles (#531): each move's numbers in its standard,
-- agile and strong styles. The rows come with the next game data swap.
CREATE TABLE reference.move_style_attributes (
    move_id integer NOT NULL REFERENCES reference.moves (id) ON UPDATE CASCADE ON DELETE CASCADE,
    version_group_id integer NOT NULL REFERENCES reference.version_groups (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    style text NOT NULL,
    power integer,
    accuracy integer,
    user_wait integer NOT NULL DEFAULT 0,
    target_wait integer NOT NULL DEFAULT 0,
    effect_chance integer,
    effect_turns integer,
    crit_stage integer NOT NULL DEFAULT 0,
    damage_hp_percent integer,
    max_hp_percent integer,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT move_style_attributes_primary_key PRIMARY KEY (move_id, version_group_id, style),
    CONSTRAINT move_style_attributes_style_check CHECK (style IN ('standard', 'agile', 'strong')),
    CONSTRAINT move_style_attributes_power_check CHECK (power IS NULL OR power BETWEEN 1 AND 300),
    CONSTRAINT move_style_attributes_accuracy_check CHECK (accuracy IS NULL OR accuracy BETWEEN 1 AND 100),
    CONSTRAINT move_style_attributes_user_wait_check CHECK (user_wait BETWEEN -10 AND 10),
    CONSTRAINT move_style_attributes_target_wait_check CHECK (target_wait BETWEEN 0 AND 10),
    CONSTRAINT move_style_attributes_effect_chance_check CHECK (effect_chance IS NULL OR effect_chance BETWEEN 1 AND 100),
    CONSTRAINT move_style_attributes_effect_turns_check CHECK (effect_turns IS NULL OR effect_turns BETWEEN 1 AND 10),
    CONSTRAINT move_style_attributes_crit_stage_check CHECK (crit_stage BETWEEN 0 AND 3),
    CONSTRAINT move_style_attributes_damage_hp_percent_check CHECK (damage_hp_percent IS NULL OR damage_hp_percent BETWEEN -100 AND 100),
    CONSTRAINT move_style_attributes_max_hp_percent_check CHECK (max_hp_percent IS NULL OR max_hp_percent BETWEEN -100 AND 100)
);

CREATE INDEX move_style_attributes_version_group_idx ON reference.move_style_attributes (version_group_id);

COMMENT ON TABLE reference.move_style_attributes IS 'A move''s numbers in each style of a game that has move styles (Legends: Arceus): standard, agile and strong. The standard row repeats the game''s own power and accuracy (reference.move_version_group_attributes, or the generation row where the game keeps it), so the three styles read side by side.';

COMMENT ON COLUMN reference.move_style_attributes.power IS 'Base power in this style. NULL for a status move.';

COMMENT ON COLUMN reference.move_style_attributes.accuracy IS 'Accuracy percentage in this style. NULL means it never misses.';

COMMENT ON COLUMN reference.move_style_attributes.user_wait IS 'What using the move adds to the user''s action time, its wait for its next turn on top of the wait its Speed gives. Negative brings its next turn sooner. Repeated agile uses in a row count for less, as the game plays them.';

COMMENT ON COLUMN reference.move_style_attributes.target_wait IS 'What the move adds to the target''s action time, pushing its next turn back.';

COMMENT ON COLUMN reference.move_style_attributes.effect_chance IS 'The chance, out of 100, of the move''s added effect (a status condition, a stat change or splinters). NULL when the move has no chance-based effect: a status move''s effect always happens.';

COMMENT ON COLUMN reference.move_style_attributes.effect_turns IS 'How many turns the move''s status condition, stat change or other timed effect lasts. NULL when it has none.';

COMMENT ON COLUMN reference.move_style_attributes.crit_stage IS 'Extra critical-hit stages: 1 for a move with a heightened critical-hit ratio, 2 in its strong style.';

COMMENT ON COLUMN reference.move_style_attributes.damage_hp_percent IS 'HP the user gets from the damage it deals, as a percentage of that damage: positive drains it, negative is recoil. NULL for neither.';

COMMENT ON COLUMN reference.move_style_attributes.max_hp_percent IS 'HP the user gets or pays as a percentage of its maximum HP: positive heals, negative costs it (Self-Destruct, Steel Beam). NULL for neither.';

ALTER TABLE reference.move_style_attributes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE reference.move_style_attributes FROM anon, authenticated;

GRANT SELECT ON TABLE reference.move_style_attributes TO anon, authenticated;

GRANT ALL ON TABLE reference.move_style_attributes TO service_role;

CREATE POLICY move_style_attributes_read_all ON reference.move_style_attributes
    FOR SELECT TO anon, authenticated
    USING (TRUE);

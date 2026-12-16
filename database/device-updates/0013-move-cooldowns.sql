-- Legends: Z-A move cooldowns (#532): each move's cooldown, wind-up,
-- execution, hits and effect time. The rows come with the next game data swap.
CREATE TABLE reference.move_real_time_attributes (
    move_id integer NOT NULL REFERENCES reference.moves (id) ON UPDATE CASCADE ON DELETE CASCADE,
    version_group_id integer NOT NULL REFERENCES reference.version_groups (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    cooldown_seconds integer NOT NULL,
    wind_up_frames integer NOT NULL,
    execution_frames integer NOT NULL,
    hits integer NOT NULL DEFAULT 1,
    effect_seconds numeric(4, 1),
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT move_real_time_attributes_primary_key PRIMARY KEY (move_id, version_group_id),
    CONSTRAINT move_real_time_attributes_cooldown_seconds_check CHECK (cooldown_seconds BETWEEN 1 AND 60),
    CONSTRAINT move_real_time_attributes_wind_up_frames_check CHECK (wind_up_frames BETWEEN 0 AND 300),
    CONSTRAINT move_real_time_attributes_execution_frames_check CHECK (execution_frames BETWEEN 0 AND 300),
    CONSTRAINT move_real_time_attributes_hits_check CHECK (hits BETWEEN 1 AND 10),
    CONSTRAINT move_real_time_attributes_effect_seconds_check CHECK (effect_seconds IS NULL OR effect_seconds > 0 AND effect_seconds <= 60)
);

CREATE INDEX move_real_time_attributes_version_group_idx ON reference.move_real_time_attributes (version_group_id);

COMMENT ON TABLE reference.move_real_time_attributes IS 'A move''s numbers in a game whose battles play out in real time (Legends: Z-A): its cooldown instead of PP, how long it takes to use and how many times it hits. Its power, type and category stay in reference.move_version_group_attributes or the generation row.';

COMMENT ON COLUMN reference.move_real_time_attributes.cooldown_seconds IS 'The base cooldown in seconds before the move can be used again, as the summary screen shows it. The user''s Speed shortens it, never under 3 seconds, and drowsy doubles it.';

COMMENT ON COLUMN reference.move_real_time_attributes.wind_up_frames IS 'Frames (30 a second) the user winds up before the move takes effect. Speed doesn''t change it, and a flinch cancels it.';

COMMENT ON COLUMN reference.move_real_time_attributes.execution_frames IS 'Frames (30 a second) the move takes to play out once it takes effect. Its cooldown starts after them.';

COMMENT ON COLUMN reference.move_real_time_attributes.hits IS 'How many times the move hits each use, each hit at the move''s power.';

COMMENT ON COLUMN reference.move_real_time_attributes.effect_seconds IS 'How many seconds the move''s timed effect lasts: a stat change, a screen or a field effect. NULL when it has none.';

ALTER TABLE reference.move_real_time_attributes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE reference.move_real_time_attributes FROM anon, authenticated;

GRANT SELECT ON TABLE reference.move_real_time_attributes TO anon, authenticated;

GRANT ALL ON TABLE reference.move_real_time_attributes TO service_role;

CREATE POLICY move_real_time_attributes_read_all ON reference.move_real_time_attributes
    FOR SELECT TO anon, authenticated
    USING (TRUE);

-- ============================================================================
-- Table: reference.move_boss_attributes
-- A move as a boss uses it in a game with boss battles (Legends: Z-A's rogue Megas).
-- ============================================================================
CREATE TABLE reference.move_boss_attributes (
    move_id integer NOT NULL REFERENCES reference.moves (id) ON UPDATE CASCADE ON DELETE CASCADE,
    version_group_id integer NOT NULL REFERENCES reference.version_groups (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    power integer NOT NULL,
    cooldown_seconds integer,
    wind_up_frames integer NOT NULL,
    execution_frames integer NOT NULL,
    hits integer NOT NULL DEFAULT 1,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT move_boss_attributes_primary_key PRIMARY KEY (move_id, version_group_id),
    CONSTRAINT move_boss_attributes_power_check CHECK (power BETWEEN 0 AND 300),
    CONSTRAINT move_boss_attributes_cooldown_seconds_check CHECK (cooldown_seconds IS NULL OR cooldown_seconds BETWEEN 1 AND 60),
    CONSTRAINT move_boss_attributes_wind_up_frames_check CHECK (wind_up_frames BETWEEN 0 AND 600),
    CONSTRAINT move_boss_attributes_execution_frames_check CHECK (execution_frames BETWEEN 0 AND 300),
    CONSTRAINT move_boss_attributes_hits_check CHECK (hits BETWEEN 1 AND 10)
);

CREATE INDEX move_boss_attributes_version_group_idx ON reference.move_boss_attributes (version_group_id);

COMMENT ON TABLE reference.move_boss_attributes IS 'A move as a boss uses it in a game with boss battles (Legends: Z-A''s rogue Megas, Zygarde and the Mega Dimension legendaries): its own power and timing in place of the move''s usual numbers. Its type and category stay the move''s own.';

COMMENT ON COLUMN reference.move_boss_attributes.power IS 'The boss version''s power. Often lower than the move''s own, as many boss moves hit an area or several times.';

COMMENT ON COLUMN reference.move_boss_attributes.cooldown_seconds IS 'Seconds before the boss can use it again. NULL where the game leaves the timing to the boss''s attack pattern, which has no published numbers.';

COMMENT ON COLUMN reference.move_boss_attributes.wind_up_frames IS 'Frames (30 a second) the boss winds up before the move takes effect.';

COMMENT ON COLUMN reference.move_boss_attributes.execution_frames IS 'Frames (30 a second) the move takes to play out once it takes effect.';

COMMENT ON COLUMN reference.move_boss_attributes.hits IS 'How many times the move hits each use, each hit at its power.';

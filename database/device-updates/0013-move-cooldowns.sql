-- Legends: Z-A move cooldowns (#532): each move's cooldown, wind-up,
-- execution, hits and effect time, the boss versions of moves, and how much
-- stronger each boss is. The rows come with the next game data swap.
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

ALTER TABLE reference.move_boss_attributes ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE reference.move_boss_attributes FROM anon, authenticated;

GRANT SELECT ON TABLE reference.move_boss_attributes TO anon, authenticated;

GRANT ALL ON TABLE reference.move_boss_attributes TO service_role;

CREATE POLICY move_boss_attributes_read_all ON reference.move_boss_attributes
    FOR SELECT TO anon, authenticated
    USING (TRUE);

CREATE TABLE tracking.mainline_opponent_boss_strengths (
    team_member_id integer PRIMARY KEY REFERENCES tracking.mainline_opponent_team_members (id) ON UPDATE CASCADE ON DELETE CASCADE,
    hp_multiplier numeric(3, 1) NOT NULL,
    attack_multiplier numeric(3, 1) NOT NULL DEFAULT 1,
    defense_multiplier numeric(3, 1) NOT NULL DEFAULT 1,
    special_attack_multiplier numeric(3, 1) NOT NULL DEFAULT 1,
    special_defense_multiplier numeric(3, 1) NOT NULL DEFAULT 1,
    speed_multiplier numeric(3, 1) NOT NULL DEFAULT 1,
    cuts_non_plus_damage boolean NOT NULL,
    cuts_super_effective_damage boolean NOT NULL,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT mainline_opponent_boss_strengths_multipliers_check CHECK (hp_multiplier >= 1 AND attack_multiplier >= 1 AND defense_multiplier >= 1 AND special_attack_multiplier >= 1 AND special_defense_multiplier >= 1 AND speed_multiplier >= 1)
);

COMMENT ON TABLE tracking.mainline_opponent_boss_strengths IS 'A boss opponent''s strength in a Story battle (a mainline_opponent_team_members row): its stats as multiples of its plain stats, and the damage cuts it takes. A boss uses the boss versions of its moves (reference.move_boss_attributes) where they exist.';

COMMENT ON COLUMN tracking.mainline_opponent_boss_strengths.hp_multiplier IS 'Its HP as a multiple of its plain HP. A boss fought in several phases in a row has the phases added up.';

COMMENT ON COLUMN tracking.mainline_opponent_boss_strengths.cuts_non_plus_damage IS 'It takes 0.3× damage from moves that are not Plus Moves (the rogue Mega arena).';

COMMENT ON COLUMN tracking.mainline_opponent_boss_strengths.cuts_super_effective_damage IS 'It takes a further 0.63× damage from moves that hit it for 4× or more.';

ALTER TABLE tracking.mainline_opponent_boss_strengths ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE tracking.mainline_opponent_boss_strengths FROM anon, authenticated;

GRANT SELECT ON TABLE tracking.mainline_opponent_boss_strengths TO authenticated;

GRANT ALL ON TABLE tracking.mainline_opponent_boss_strengths TO service_role;

CREATE POLICY mainline_opponent_boss_strengths_read_all ON tracking.mainline_opponent_boss_strengths
    FOR SELECT TO authenticated
    USING (TRUE);

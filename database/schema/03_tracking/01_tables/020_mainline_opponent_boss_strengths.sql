-- ============================================================================
-- Table: tracking.mainline_opponent_boss_strengths
-- How much stronger a boss is than its plain self (Legends: Z-A's rogue Megas).
-- ============================================================================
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

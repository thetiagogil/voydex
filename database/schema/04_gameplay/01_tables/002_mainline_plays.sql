-- ============================================================================
-- Table: gameplay.mainline_plays
-- User-owned Pokémon playthroughs.
-- ============================================================================
CREATE TABLE gameplay.mainline_plays (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid (),
    user_id uuid NOT NULL REFERENCES public.profiles (id) ON UPDATE CASCADE ON DELETE CASCADE,
    game_id integer NOT NULL,
    version_group_id integer NOT NULL,
    status_id integer NOT NULL REFERENCES gameplay.mainline_play_statuses (id) ON UPDATE CASCADE ON DELETE RESTRICT DEFAULT 1,
    name text NOT NULL,
    trainer_name text,
    platform_id integer REFERENCES reference.platforms (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    started_on date,
    completed_on date,
    playtime_minutes integer,
    notes text,
    archived_at timestamptz,
    last_opened_at timestamptz,
    story_tracking_enabled boolean NOT NULL DEFAULT TRUE,
    pokedex_tracking_enabled boolean NOT NULL DEFAULT TRUE,
    pokedex_mode text NOT NULL DEFAULT 'caught_and_seen',
    collectibles_tracking_enabled boolean NOT NULL DEFAULT TRUE,
    include_pokedex_in_completion boolean NOT NULL DEFAULT TRUE,
    include_collectibles_in_completion boolean NOT NULL DEFAULT TRUE,
    include_optional_pokedexes_in_completion boolean NOT NULL DEFAULT FALSE,
    include_optional_pokedex_entries_in_completion boolean NOT NULL DEFAULT TRUE,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    updated_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT plays_game_version_group_fkey FOREIGN KEY (game_id, version_group_id) REFERENCES reference.games (id, version_group_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT plays_id_game_unique UNIQUE (id, game_id),
    CONSTRAINT plays_id_user_unique UNIQUE (id, user_id),
    CONSTRAINT plays_id_user_game_version_group_unique UNIQUE (id, user_id, game_id, version_group_id),
    CONSTRAINT plays_name_length_check CHECK (CHAR_LENGTH(BTRIM(name)) BETWEEN 1 AND 200),
    CONSTRAINT plays_trainer_name_length_check CHECK (trainer_name IS NULL OR CHAR_LENGTH(BTRIM(trainer_name)) BETWEEN 1 AND 120),
    CONSTRAINT plays_completed_not_before_started_check CHECK (completed_on IS NULL OR started_on IS NULL OR completed_on >= started_on),
    CONSTRAINT plays_playtime_nonnegative_check CHECK (playtime_minutes IS NULL OR playtime_minutes >= 0),
    CONSTRAINT plays_notes_length_check CHECK (notes IS NULL OR CHAR_LENGTH(BTRIM(notes)) BETWEEN 1 AND 10000),
    CONSTRAINT plays_pokedex_mode_check CHECK (pokedex_mode IN ('caught_only', 'caught_and_seen')),
    CONSTRAINT plays_collectibles_tracking_completion_check CHECK (collectibles_tracking_enabled OR NOT include_collectibles_in_completion),
    CONSTRAINT plays_tracking_completion_check CHECK (pokedex_tracking_enabled OR NOT include_pokedex_in_completion),
    CONSTRAINT plays_opt_dex_entries_requires_dex_completion_check CHECK (include_pokedex_in_completion OR NOT include_optional_pokedex_entries_in_completion),
    CONSTRAINT plays_opt_dexes_requires_dex_completion_check CHECK (include_pokedex_in_completion OR NOT include_optional_pokedexes_in_completion)
);

-- Opening a Play only moves last_opened_at: it isn't a change to the Play.
CREATE TRIGGER set_plays_updated_at
    BEFORE UPDATE ON gameplay.mainline_plays
    FOR EACH ROW
    WHEN (OLD.last_opened_at IS NOT DISTINCT FROM NEW.last_opened_at OR (TO_JSONB (OLD) - 'last_opened_at') IS DISTINCT FROM (TO_JSONB (NEW) - 'last_opened_at'))
    EXECUTE FUNCTION private.set_updated_at ();

CREATE INDEX plays_user_updated_at_idx ON gameplay.mainline_plays (user_id, updated_at DESC);

CREATE INDEX plays_user_status_idx ON gameplay.mainline_plays (user_id, status_id);

CREATE INDEX plays_status_idx ON gameplay.mainline_plays (status_id);

CREATE INDEX plays_user_game_idx ON gameplay.mainline_plays (user_id, game_id);

CREATE INDEX plays_game_version_group_idx ON gameplay.mainline_plays (game_id, version_group_id);

CREATE INDEX plays_user_version_group_idx ON gameplay.mainline_plays (user_id, version_group_id);

CREATE INDEX plays_version_group_idx ON gameplay.mainline_plays (version_group_id);

CREATE INDEX plays_platform_idx ON gameplay.mainline_plays (platform_id)
WHERE
    platform_id IS NOT NULL;

CREATE INDEX plays_user_archived_idx ON gameplay.mainline_plays (user_id, archived_at);

COMMENT ON TABLE gameplay.mainline_plays IS 'Central user-owned playthrough/adventure entity.';

COMMENT ON COLUMN gameplay.mainline_plays.version_group_id IS 'Stored with game_id so optional content, tracking, and availability joins can use composite integrity.';

COMMENT ON COLUMN gameplay.mainline_plays.archived_at IS 'Archive marker separate from lifecycle status.';

COMMENT ON COLUMN gameplay.mainline_plays.last_opened_at IS 'When the owner last opened the Play, for Home''s shelf order; setting it alone leaves updated_at and History untouched.';

COMMENT ON COLUMN gameplay.mainline_plays.story_tracking_enabled IS 'When false, Story milestones are left out of the Play''s completion counts. Recorded progress is kept and returns when switched back on.';

COMMENT ON COLUMN gameplay.mainline_plays.pokedex_mode IS 'caught_only tracks caught Pokémon; caught_and_seen tracks both. Recorded seen state is kept either way.';

COMMENT ON COLUMN gameplay.mainline_plays.collectibles_tracking_enabled IS 'When false, collectible entries are left out of the Play''s completion counts and collectible tracking is off. Recorded progress is kept.';

COMMENT ON COLUMN gameplay.mainline_plays.include_optional_pokedexes_in_completion IS 'When true, optional Pokedex scopes such as National or special post-game Pokedexes count toward completion. DLC Pokedexes are controlled by selected optional content scopes.';

COMMENT ON COLUMN gameplay.mainline_plays.include_optional_pokedex_entries_in_completion IS 'When true, source-visible optional Pokedex entries count toward completion. Only meaningful when Pokedex completion is included.';

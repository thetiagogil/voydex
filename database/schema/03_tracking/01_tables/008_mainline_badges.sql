-- ============================================================================
-- Table: tracking.mainline_badges
-- Badge definitions by version group and optional game scope, each with the
-- milestone that hands it out.
-- ============================================================================
CREATE TABLE tracking.mainline_badges (
    id integer PRIMARY KEY,
    version_group_id integer NOT NULL REFERENCES reference.version_groups (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    milestone_id integer NOT NULL,
    game_id integer,
    slug text NOT NULL,
    name text NOT NULL,
    type_id integer REFERENCES reference.types (id) ON UPDATE CASCADE ON DELETE RESTRICT,
    sprite_slug text,
    kind text NOT NULL DEFAULT 'badge',
    sort_order integer NOT NULL,
    created_at timestamptz NOT NULL DEFAULT NOW(),
    CONSTRAINT mainline_badges_id_positive_check CHECK (id > 0),
    CONSTRAINT mainline_badges_milestone_version_group_fkey FOREIGN KEY (milestone_id, version_group_id) REFERENCES tracking.mainline_milestones (id, version_group_id) ON UPDATE CASCADE ON DELETE CASCADE,
    CONSTRAINT mainline_badges_game_scope_fkey FOREIGN KEY (game_id, version_group_id) REFERENCES reference.game_content_scopes (game_id, version_group_id) ON UPDATE CASCADE ON DELETE RESTRICT,
    CONSTRAINT mainline_badges_slug_format_check CHECK (slug = LOWER(slug) AND slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND CHAR_LENGTH(slug) <= 160),
    CONSTRAINT mainline_badges_name_length_check CHECK (CHAR_LENGTH(BTRIM(name)) BETWEEN 1 AND 200),
    CONSTRAINT mainline_badges_sprite_slug_format_check CHECK (sprite_slug IS NULL OR (sprite_slug = LOWER(sprite_slug) AND sprite_slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$' AND CHAR_LENGTH(sprite_slug) <= 160)),
    CONSTRAINT mainline_badges_kind_check CHECK (kind IN ('badge', 'z-crystal')),
    CONSTRAINT mainline_badges_sort_order_positive_check CHECK (sort_order > 0),
    CONSTRAINT mainline_badges_id_version_group_unique UNIQUE (id, version_group_id)
);

CREATE UNIQUE INDEX mainline_badges_version_group_slug_unique ON tracking.mainline_badges (version_group_id, slug)
WHERE
    game_id IS NULL;

CREATE UNIQUE INDEX mainline_badges_game_slug_unique ON tracking.mainline_badges (version_group_id, game_id, slug)
WHERE
    game_id IS NOT NULL;

CREATE UNIQUE INDEX mainline_badges_version_group_sort_order_unique ON tracking.mainline_badges (version_group_id, sort_order)
WHERE
    game_id IS NULL;

CREATE UNIQUE INDEX mainline_badges_game_sort_order_unique ON tracking.mainline_badges (version_group_id, game_id, sort_order)
WHERE
    game_id IS NOT NULL;

CREATE UNIQUE INDEX mainline_badges_milestone_unique ON tracking.mainline_badges (milestone_id);

CREATE INDEX mainline_badges_version_group_game_idx ON tracking.mainline_badges (version_group_id, game_id);

CREATE INDEX mainline_badges_type_idx ON tracking.mainline_badges (type_id)
WHERE
    type_id IS NOT NULL;

COMMENT ON TABLE tracking.mainline_badges IS 'Curated badge definitions used by story mainline_milestones and completion display.';

COMMENT ON COLUMN tracking.mainline_badges.game_id IS 'Nullable for version-group-wide mainline_badges. When set, the game must be mapped to the same content scope.';

COMMENT ON COLUMN tracking.mainline_badges.milestone_id IS 'The milestone that hands the badge out, in the same version group. A milestone hands out one badge at most.';

COMMENT ON COLUMN tracking.mainline_badges.type_id IS 'Optional type association for badge display and filtering.';

COMMENT ON COLUMN tracking.mainline_badges.kind IS 'What the milestone hands out: a Gym badge, or the Z-Crystal of an Alola island trial or Grand Trial. Only badges count as a game''s badges.';

CREATE FUNCTION private.enforce_mainline_badge_milestone_game_scope ()
    RETURNS TRIGGER
    LANGUAGE plpgsql
    SET search_path = ''
    AS $$
DECLARE
    milestone_game_id integer;
BEGIN
    SELECT
        mainline_milestones.game_id
    INTO
        milestone_game_id
    FROM
        tracking.mainline_milestones
    WHERE
        mainline_milestones.id = NEW.milestone_id;
    IF milestone_game_id IS NOT NULL AND NEW.game_id IS NOT NULL AND milestone_game_id <> NEW.game_id THEN
        RAISE EXCEPTION 'Milestone % and badge % belong to different games', NEW.milestone_id, NEW.id
            USING ERRCODE = '23514';
    END IF;
    RETURN NEW;
END;
$$;

REVOKE ALL ON FUNCTION private.enforce_mainline_badge_milestone_game_scope () FROM PUBLIC;

REVOKE ALL ON FUNCTION private.enforce_mainline_badge_milestone_game_scope () FROM anon;

REVOKE ALL ON FUNCTION private.enforce_mainline_badge_milestone_game_scope () FROM authenticated;

GRANT EXECUTE ON FUNCTION private.enforce_mainline_badge_milestone_game_scope () TO service_role;

CREATE TRIGGER enforce_mainline_badge_milestone_game_scope
    BEFORE INSERT OR UPDATE OF milestone_id,
    game_id ON tracking.mainline_badges
    FOR EACH ROW
    EXECUTE FUNCTION private.enforce_mainline_badge_milestone_game_scope ();

COMMENT ON FUNCTION private.enforce_mainline_badge_milestone_game_scope () IS 'Prevents a game''s own badge from naming another game''s milestone.';

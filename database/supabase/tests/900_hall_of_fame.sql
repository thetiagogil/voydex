CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- The Hall of Fame is the League milestone's moment: completing it keeps the
-- team that entered the Hall of Fame as its snapshot. Nothing records a Hall
-- of Fame moment of its own, so no moment kind, origin or milestone type
-- stands for one.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (4);
SELECT
    is_empty ($$
        SELECT
            slug FROM gameplay.mainline_play_event_types
            WHERE
                slug = 'hall_of_fame' $$, 'no Hall of Fame moment kind');
SELECT
    is_empty ($$
        SELECT
            slug FROM gameplay.mainline_play_event_origins
            WHERE
                slug = 'hall_of_fame' $$, 'no Hall of Fame moment origin');
SELECT
    is_empty ($$
        SELECT
            slug FROM tracking.mainline_milestone_types
            WHERE
                slug = 'hall-of-fame' $$, 'no Hall of Fame milestone type');
-- Every Pokémon League milestone keeps the team that entered the Hall of Fame.
SELECT
    is_empty ($$
        SELECT
            mainline_milestones.id FROM tracking.mainline_milestones
            JOIN tracking.mainline_snapshot_policies ON mainline_snapshot_policies.id = mainline_milestones.snapshot_policy_id
            WHERE
                mainline_milestones.slug = 'pokemon-league'
                AND mainline_snapshot_policies.slug = 'none' $$, 'every Pokémon League milestone keeps its team');
SELECT
    *
FROM
    finish ();
ROLLBACK;

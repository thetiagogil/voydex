CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Reading a Play's milestones with who you battle there works out only the
-- battles of the milestone's version group. It once worked out every game's
-- battles again for each milestone, which made Home and Story slow, and
-- every save wait behind them, on a device with many Plays.
BEGIN;
SET LOCAL search_path = extensions, public;
-- The most battles any one step of the read takes from the battles table at
-- once, as the database itself counts them while it runs the read.
CREATE FUNCTION pg_temp.battles_read_at_once (p_play_id uuid)
    RETURNS numeric
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_plan jsonb;
    v_most numeric;
BEGIN
    EXECUTE format('EXPLAIN (ANALYZE, FORMAT JSON) SELECT milestone_id, opponent_refs FROM views.mainline_play_milestone_detail WHERE play_id = %L', p_play_id) INTO v_plan;
    WITH RECURSIVE nodes AS (
        SELECT
            v_plan -> 0 -> 'Plan' AS node
        UNION ALL
        SELECT
            child
        FROM
            nodes,
            jsonb_array_elements(nodes.node -> 'Plans') AS child
)
    SELECT
        MAX((node ->> 'Actual Rows')::numeric)
    INTO
        v_most
    FROM
        nodes
    WHERE
        node ->> 'Relation Name' = 'mainline_battles';
    RETURN v_most;
END;
$$;
CREATE FUNCTION pg_temp.most_battles_in_a_version_group ()
    RETURNS numeric
    LANGUAGE sql
    STABLE
    AS $$
    SELECT
        MAX(battle_count)
    FROM (
        SELECT
            COUNT(*) AS battle_count
        FROM
            tracking.mainline_battles
        GROUP BY
            version_group_id) AS version_group_battles;
$$;
SELECT
    plan (4);
SELECT
    cmp_ok (pg_temp.battles_read_at_once (MD5('voydex-test:play:journey:scarlet')::uuid), '<=', pg_temp.most_battles_in_a_version_group (), 'a Play with extra content reads one version group''s battles at a time');
SELECT
    cmp_ok (pg_temp.battles_read_at_once (MD5('voydex-test:play:every:23')::uuid), '<=', pg_temp.most_battles_in_a_version_group (), 'a Play among many reads one version group''s battles at a time');
SELECT
    cmp_ok (pg_temp.battles_read_at_once (MD5('voydex-test:play:long:longest')::uuid), '<=', pg_temp.most_battles_in_a_version_group (), 'a long Play reads one version group''s battles at a time');
SELECT
    is_empty ($$
        SELECT
            mainline_story_battles.battle_id FROM views.mainline_story_battles
            JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_story_battles.milestone_id
            WHERE
                mainline_milestones.version_group_id <> mainline_story_battles.version_group_id $$, 'a battle and the milestone it counts toward share one version group');
SELECT
    *
FROM
    finish ();
ROLLBACK;

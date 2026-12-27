-- ============================================================================
-- View: views.mainline_story_battles
-- Every Story battle with the milestone it is or leads to, and its place.
-- ============================================================================
CREATE VIEW views.mainline_story_battles WITH ( security_invoker = TRUE
) AS
WITH placed AS (
    SELECT
        mainline_battles.id AS battle_id,
        mainline_battles.version_group_id,
        mainline_battles.opponent_id,
        mainline_battles.milestone_id AS own_milestone_id,
        mainline_battles.sort_order AS own_sort_order,
        mainline_battles.player_side,
        mainline_battles.team_size_limit,
        mainline_battles.notes,
        mainline_roadmap_steps.id AS roadmap_step_id,
        mainline_roadmap_steps.sort_order AS step_sort_order,
        mainline_roadmap_steps.location_id AS step_location_id,
        mainline_roadmap_steps.game_id AS step_game_id,
        mainline_opponents.game_id AS opponent_game_id,
        toward.milestone_id AS toward_milestone_id
    FROM
        tracking.mainline_battles
        LEFT JOIN tracking.mainline_roadmap_steps ON mainline_roadmap_steps.battle_id = mainline_battles.id
        JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_battles.opponent_id
        -- A battle on the way leads to the next required milestone its game
        -- reaches, or past the last of them to the next milestone of any kind.
        LEFT JOIN LATERAL (
            SELECT
                next_steps.milestone_id
            FROM
                tracking.mainline_roadmap_steps AS next_steps
                JOIN tracking.mainline_milestones AS next_milestones ON next_milestones.id = next_steps.milestone_id
            WHERE
                mainline_roadmap_steps.id IS NOT NULL
                AND next_steps.version_group_id = mainline_roadmap_steps.version_group_id
                AND next_steps.sort_order > mainline_roadmap_steps.sort_order
                AND (next_milestones.game_id IS NULL
                    OR COALESCE(mainline_roadmap_steps.game_id, mainline_opponents.game_id) IS NULL
                    OR next_milestones.game_id = COALESCE(mainline_roadmap_steps.game_id, mainline_opponents.game_id))
            ORDER BY
                next_milestones.is_required_for_completion DESC,
                next_steps.sort_order
            LIMIT 1) AS toward ON TRUE
)
SELECT
    placed.battle_id,
    placed.version_group_id,
    placed.opponent_id,
    COALESCE(placed.own_milestone_id, placed.toward_milestone_id) AS milestone_id,
    (placed.own_milestone_id IS NOT NULL) AS is_milestone_battle,
    placed.roadmap_step_id,
    placed.step_location_id AS location_id,
    COALESCE(placed.step_game_id, own_milestones.game_id, placed.opponent_game_id) AS game_id,
    -- A milestone and its battles share one version group, so dividing by it
    -- changes no number, and lets a reader that names the version group read
    -- that group's battles only instead of every game's.
    ROW_NUMBER() OVER (PARTITION BY placed.version_group_id, COALESCE(placed.own_milestone_id, placed.toward_milestone_id) ORDER BY placed.own_milestone_id IS NOT NULL,
        placed.step_sort_order,
        placed.own_sort_order,
        placed.battle_id)::integer AS sort_order,
    placed.player_side,
    placed.team_size_limit,
    placed.notes
FROM
    placed
    LEFT JOIN tracking.mainline_milestones AS own_milestones ON own_milestones.id = placed.own_milestone_id;

COMMENT ON VIEW views.mainline_story_battles IS 'Every Story battle with the milestone it counts toward: its own when it is a milestone, else the next required milestone after its step on the route (past the last one, the next milestone of any kind). location_id is the place of a battle on the way (NULL at its milestone''s place); sort_order orders a milestone''s battles, the ones on the way first. Uses security_invoker.';

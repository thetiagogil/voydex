CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- A Story battle is its own row. A battle that is a milestone hangs on it,
-- every other battle sits on its own step of the route right after its
-- place, and leads to the next milestone from there. No battle is hidden, and
-- a person fought more than once is one opponent.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (16);
SELECT
    has_table ('tracking', 'mainline_battles', 'a Story battle is its own row');
SELECT
    is_empty ($$
        SELECT
            battle_id FROM views.mainline_story_battles
            WHERE
                milestone_id IS NULL $$, 'every battle shows on the Story, at a milestone or on the way to one');
SELECT
    is_empty ($$
        SELECT
            mainline_battles.id FROM tracking.mainline_battles
            WHERE (mainline_battles.milestone_id IS NULL
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM tracking.mainline_roadmap_steps
                    WHERE
                        mainline_roadmap_steps.battle_id = mainline_battles.id))
            OR (mainline_battles.milestone_id IS NOT NULL
                AND EXISTS (
                    SELECT
                        1
                    FROM tracking.mainline_roadmap_steps
                    WHERE
                        mainline_roadmap_steps.battle_id = mainline_battles.id)) $$, 'a battle on the way has a step of its own and a milestone''s battle has none');
SELECT
    is_empty ($$
        SELECT
            mainline_story_battles.battle_id FROM views.mainline_story_battles
            JOIN tracking.mainline_roadmap_steps AS battle_steps ON battle_steps.id = mainline_story_battles.roadmap_step_id
            JOIN tracking.mainline_roadmap_steps AS milestone_steps ON milestone_steps.milestone_id = mainline_story_battles.milestone_id
            WHERE
                battle_steps.sort_order >= milestone_steps.sort_order $$, 'a battle on the way comes before the milestone it leads to');
-- A battle on the way that both games fight leads to a milestone both games
-- reach, and one game's battle never leads to the other game's milestone.
SELECT
    is_empty ($$
        SELECT
            mainline_story_battles.battle_id FROM views.mainline_story_battles
            JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_story_battles.milestone_id
            WHERE
                NOT mainline_story_battles.is_milestone_battle
                AND mainline_milestones.game_id IS NOT NULL
                AND mainline_milestones.game_id IS DISTINCT FROM mainline_story_battles.game_id $$, 'a battle on the way is shown to every player who fights it');
SELECT
    is_empty ($$
        SELECT
            version_group_id, name FROM tracking.mainline_opponents GROUP BY version_group_id, COALESCE(game_id, 0), name, opponent_role
        HAVING
            COUNT(*) > 1 $$, 'a person fought more than once is one opponent, not a copy per battle');
-- Hop is fought on Route 2 and in Motostoke before the Grass Badge, as one opponent.
SELECT
    results_eq ($$
        SELECT
            mainline_opponents.slug, locations.name FROM views.mainline_story_battles
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_story_battles.opponent_id
            JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_story_battles.milestone_id
            JOIN reference.locations ON locations.id = mainline_story_battles.location_id
            WHERE
                mainline_milestones.version_group_id = 18
                AND mainline_milestones.slug = 'grass-badge'
                AND mainline_opponents.slug = 'hop' ORDER BY mainline_story_battles.sort_order $$, $$
            VALUES ('hop'::text, 'Route 2'::text), ('hop', 'Motostoke') $$, 'Hop''s two battles before the Grass Badge are one opponent at two places');
-- Ho-Oh and Lugia come after the Kimono Girls, and Tapu Koko after the Hall of Fame, each where it is fought.
SELECT
    results_eq ($$
        SELECT
            mainline_opponents.slug, locations.name, mainline_story_battles.game_id FROM views.mainline_story_battles
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_story_battles.opponent_id
            JOIN reference.locations ON locations.id = mainline_story_battles.location_id
            WHERE
                mainline_story_battles.battle_id IN (10024, 10025, 15042)
            ORDER BY mainline_story_battles.battle_id $$, $$
            VALUES ('ho-oh'::text, 'Bell Tower'::text, 15), ('lugia', 'Whirl Islands', 16), ('tapu-koko', 'Ruins of Conflict', NULL::integer) $$, 'Ho-Oh, Lugia and Tapu Koko sit on the places where they are fought');
SELECT
    throws_ok ($$ INSERT INTO tracking.mainline_battles (id, version_group_id, opponent_id, milestone_id)
            VALUES (1999, 1, 1001, 10003) $$, '23514', NULL, 'a milestone''s battle has its place in the milestone''s order');
SELECT
    throws_ok ($$ INSERT INTO tracking.mainline_battles (id, version_group_id, opponent_id, milestone_id, sort_order)
            VALUES (1999, 1, 1001, 10003, 1) $$, '23505', NULL, 'two battles of a milestone cannot share a place in its order');
-- Bea is Sword's only, so she cannot be a battle of Shield's Ghost Badge.
SELECT
    throws_ok ($$ INSERT INTO tracking.mainline_battles (id, version_group_id, opponent_id, milestone_id, sort_order)
            VALUES (18999, 18, 18004, 183206, 9) $$, '23514', NULL, 'a battle''s opponent and milestone belong to the same game');
SELECT
    throws_ok ($$ UPDATE
            tracking.mainline_roadmap_steps
        SET
            location_id = NULL
            WHERE
                battle_id = 1020 $$, '23514', NULL, 'a battle on the way sits at a place');
SELECT
    throws_ok ($$ INSERT INTO tracking.mainline_roadmap_steps (id, version_group_id, sort_order, location_id, battle_id)
            VALUES (1998, 1, 998, 38, 1020) $$, '23505', NULL, 'a battle sits on one step only');
-- A battle on a one-game step is fought by an opponent of that game, or of both.
SELECT
    is_empty ($$
        SELECT
            mainline_roadmap_steps.battle_id FROM tracking.mainline_roadmap_steps
            JOIN tracking.mainline_battles ON mainline_battles.id = mainline_roadmap_steps.battle_id
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_battles.opponent_id
            WHERE
                mainline_roadmap_steps.game_id IS NOT NULL
                AND mainline_opponents.game_id IS NOT NULL
                AND mainline_opponents.game_id <> mainline_roadmap_steps.game_id $$, 'a battle step and its opponent belong to the same game');
-- Hop's Sword battle sits on a Sword step, so its team cannot be Shield's.
SELECT
    throws_ok ($$ UPDATE
            tracking.mainline_opponent_team_members
        SET
            game_id = 32
            WHERE
                battle_id = 18011 $$, '23514', NULL, 'a battle on the way keeps the game of its step');
SELECT
    matches (pg_get_viewdef('views.mainline_play_milestone_detail'::regclass), '''battle_id'', mainline_story_battles\.battle_id', 'a Play''s Story battles carry their battle id');
SELECT
    *
FROM
    finish ();
ROLLBACK;

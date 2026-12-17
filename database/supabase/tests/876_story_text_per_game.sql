CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- A Play is one game, so its Story never names the other game of its pair
-- (#542): a milestone, a place step's note and a battle's note read the
-- Play's own game. A shared milestone or step whose words differ between the
-- two games carries each game's own words, for every game it is in.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (6);
CREATE TEMP TABLE pair_games ON COMMIT DROP AS
SELECT
    game_content_scopes.version_group_id, game_content_scopes.game_id, other_scopes.game_id AS other_game_id, REPLACE(other_games.name, 'Pokémon ', '') AS other_name
FROM
    reference.game_content_scopes
    JOIN reference.game_content_scopes AS other_scopes ON other_scopes.version_group_id = game_content_scopes.version_group_id
        AND other_scopes.game_id <> game_content_scopes.game_id
    JOIN reference.games AS other_games ON other_games.id = other_scopes.game_id;
-- "in Alpha Sapphire", "(Alpha Sapphire)", "Alpha Sapphire only": a place,
-- an item or a person that shares a game's name (Black City, the Silver
-- Wing, Blue) is not the game.
CREATE FUNCTION pg_temp.names_game (p_text text, p_game text)
    RETURNS boolean
    LANGUAGE sql
    IMMUTABLE
    AS $$
    SELECT
        p_text ~ ('(\m[Ii]n ' || p_game || '\M(?! [A-Z0-9])|\(' || p_game || '\)|\m' || p_game || ' only\M)');
$$;
SELECT
    is_empty ($$
        SELECT
            pair_games.game_id, mainline_milestones.id, pair_games.other_name FROM tracking.mainline_milestones
            JOIN pair_games ON pair_games.version_group_id = mainline_milestones.version_group_id
            LEFT JOIN tracking.mainline_milestone_game_texts AS game_texts ON game_texts.milestone_id = mainline_milestones.id
                AND game_texts.game_id = pair_games.game_id
            WHERE
                mainline_milestones.game_id IS NULL
                AND pg_temp.names_game (CONCAT_WS(' ', COALESCE(game_texts.name, mainline_milestones.name), CASE WHEN game_texts.milestone_id IS NULL THEN
                            mainline_milestones.description
                        ELSE
                            game_texts.description
                        END, CASE WHEN game_texts.milestone_id IS NULL THEN
                            mainline_milestones.history_title
                        ELSE
                            game_texts.history_title
                        END), pair_games.other_name) $$, 'a shared milestone never names the other game of the Play''s pair');
SELECT
    is_empty ($$
        SELECT
            pair_games.game_id, mainline_milestones.id, pair_games.other_name FROM tracking.mainline_milestones
            JOIN pair_games ON pair_games.game_id = mainline_milestones.game_id
                AND pair_games.version_group_id = mainline_milestones.version_group_id
            WHERE
                pg_temp.names_game (CONCAT_WS(' ', mainline_milestones.name, mainline_milestones.description, mainline_milestones.history_title), pair_games.other_name) $$, 'a one-game milestone never names the other game of its pair');
SELECT
    is_empty ($$
        SELECT
            pair_games.game_id, mainline_roadmap_steps.version_group_id, mainline_roadmap_steps.sort_order, pair_games.other_name FROM tracking.mainline_roadmap_steps
            JOIN pair_games ON pair_games.version_group_id = mainline_roadmap_steps.version_group_id
            LEFT JOIN tracking.mainline_roadmap_step_game_notes AS game_notes ON game_notes.version_group_id = mainline_roadmap_steps.version_group_id
                AND game_notes.sort_order = mainline_roadmap_steps.sort_order
                AND game_notes.game_id = pair_games.game_id
            WHERE (mainline_roadmap_steps.game_id IS NULL
                OR mainline_roadmap_steps.game_id = pair_games.game_id)
            AND pg_temp.names_game (COALESCE(game_notes.note, mainline_roadmap_steps.note), pair_games.other_name) $$, 'a place step''s note never names the other game of the Play''s pair');
SELECT
    is_empty ($$
        SELECT
            pair_games.game_id, mainline_battles.id, pair_games.other_name FROM tracking.mainline_battles
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_battles.opponent_id
            JOIN pair_games ON pair_games.version_group_id = mainline_battles.version_group_id
            WHERE (mainline_opponents.game_id IS NULL
                OR mainline_opponents.game_id = pair_games.game_id)
            AND pg_temp.names_game (mainline_battles.notes, pair_games.other_name) $$, 'a battle''s note never names the other game of the Play''s pair');
-- Own words for one game mean own words for every game, on a shared row.
SELECT
    is_empty ($$
        SELECT
            mainline_milestones.id FROM tracking.mainline_milestones
            JOIN tracking.mainline_milestone_game_texts ON mainline_milestone_game_texts.milestone_id = mainline_milestones.id GROUP BY mainline_milestones.id, mainline_milestones.version_group_id, mainline_milestones.game_id
        HAVING
            mainline_milestones.game_id IS NOT NULL
            OR COUNT(*) <> (
                SELECT
                    COUNT(*)
                FROM reference.game_content_scopes
                WHERE
                    game_content_scopes.version_group_id = mainline_milestones.version_group_id) $$, 'a shared milestone has its own words in every game of its version group, or in none');
SELECT
    is_empty ($$
        SELECT
            mainline_roadmap_steps.version_group_id, mainline_roadmap_steps.sort_order FROM tracking.mainline_roadmap_steps
            JOIN tracking.mainline_roadmap_step_game_notes ON mainline_roadmap_step_game_notes.version_group_id = mainline_roadmap_steps.version_group_id
                AND mainline_roadmap_step_game_notes.sort_order = mainline_roadmap_steps.sort_order GROUP BY mainline_roadmap_steps.version_group_id, mainline_roadmap_steps.sort_order, mainline_roadmap_steps.game_id, mainline_roadmap_steps.note
        HAVING
            mainline_roadmap_steps.game_id IS NOT NULL
            OR mainline_roadmap_steps.note IS NULL
            OR COUNT(*) <> (
                SELECT
                    COUNT(*)
                FROM reference.game_content_scopes
                WHERE
                    game_content_scopes.version_group_id = mainline_roadmap_steps.version_group_id) $$, 'a shared place step has its own note in every game of its version group, or in none');
SELECT
    *
FROM
    finish ();
ROLLBACK;

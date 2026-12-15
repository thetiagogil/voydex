CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- How a milestone is named, the same in every game: for its prize (a badge),
-- for who you face when it is one fight (a legendary Pokémon, a person), for
-- its place when it is a story beat, and "Choose" for a choice. A legendary
-- Pokémon is its own milestone at its own place, never a set under a quest's
-- name. History's hand-written titles only stand where no rule writes one.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (9);
-- A name says what the milestone is, not what to do there.
SELECT
    is_empty ($$
        SELECT
            id, name FROM tracking.mainline_milestones
            WHERE
                name ~ '^(Defeat|Battle|Beat|Capture|Catch|Meet|Unlock) '
                OR name ~ ' (Choice|Encounter|Quest|Battle|Visit)$' $$, 'no milestone is named for an action or a quest');
SELECT
    is_empty ($$
        SELECT
            version_group_id, name FROM tracking.mainline_milestones GROUP BY version_group_id, name, COALESCE(game_id, 0)
        HAVING
            COUNT(*) > 1 $$, 'a game has one milestone of each name');
-- A prize, a choice, a trial.
SELECT
    is_empty ($$
        SELECT
            mainline_milestones.id, mainline_milestones.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_milestone_types ON mainline_milestone_types.id = mainline_milestones.milestone_type_id
            WHERE
                mainline_milestone_types.slug = 'gym'
                AND mainline_milestones.name !~ ' Badge$' $$, 'a Gym milestone is named for its badge');
-- Emerald's choice between Latias and Latios is the roamer itself.
SELECT
    is_empty ($$
        SELECT
            mainline_milestones.id, mainline_milestones.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_milestone_types ON mainline_milestone_types.id = mainline_milestones.milestone_type_id
            WHERE
                mainline_milestone_types.slug = 'decision'
                AND mainline_milestones.name !~ '^Choose '
                AND mainline_milestones.name <> 'Roaming Latias or Latios' $$, 'a choice is named Choose and what you choose');
SELECT
    is_empty ($$
        SELECT
            mainline_milestones.id, mainline_milestones.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_milestone_types ON mainline_milestone_types.id = mainline_milestones.milestone_type_id
            WHERE (mainline_milestone_types.slug = 'trial'
                AND mainline_milestones.name !~ ' Trial$')
            OR (mainline_milestone_types.slug = 'grand-trial'
                AND mainline_milestones.name !~ '''s Grand Trial$')
            OR (mainline_milestone_types.slug = 'noble'
                AND mainline_milestones.name !~ '^(Lord|Lady) ') $$, 'a trial is its captain''s, a grand trial its kahuna''s, and a noble a Lord or a Lady');
-- One legendary Pokémon, one milestone, named after it. The sets below are
-- one feature of their game each (a park, a list of missions, a snack), and
-- the two roamers follow the starter you chose.
SELECT
    is_empty ($$
        SELECT
            mainline_milestones.id, mainline_milestones.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_milestone_types ON mainline_milestone_types.id = mainline_milestones.milestone_type_id
            WHERE
                mainline_milestone_types.slug = 'legendary'
                AND mainline_milestones.name NOT IN ('Ramanas Park', 'Ultra Beast Missions', 'Snacksworth''s Legendary Treats', 'Perrin''s Paradox Photos', 'Special Scans', 'Roaming Legendary Beast', 'Roaming Legendary Bird')
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM views.mainline_story_battles AS mainline_milestone_opponent_refs
                    JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_milestone_opponent_refs.opponent_id
                    WHERE
                        mainline_milestone_opponent_refs.milestone_id = mainline_milestones.id
                        AND mainline_opponents.sprite_slug IS NULL
                        AND POSITION(mainline_opponents.name IN mainline_milestones.name) > 0)
                -- Magearna is repaired and joins you: no battle.
                AND mainline_milestones.name <> 'Magearna' $$, 'a legendary Pokémon''s milestone is named after it');
SELECT
    is_empty ($$
        SELECT
            mainline_milestones.id, mainline_milestones.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_milestone_types ON mainline_milestone_types.id = mainline_milestones.milestone_type_id
            WHERE
                mainline_milestone_types.slug = 'legendary'
                AND mainline_milestones.name NOT IN ('Ramanas Park', 'Ultra Beast Missions', 'Snacksworth''s Legendary Treats', 'Perrin''s Paradox Photos', 'Special Scans', 'Roaming Legendary Beast', 'Roaming Legendary Bird')
                AND (
                    SELECT
                        COUNT(DISTINCT COALESCE(mainline_opponents.game_id, 0))
                    FROM views.mainline_story_battles AS mainline_milestone_opponent_refs
                    JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_milestone_opponent_refs.opponent_id
                    WHERE
                        mainline_milestone_opponent_refs.milestone_id = mainline_milestones.id
                        AND mainline_opponents.sprite_slug IS NULL) <> (
                        SELECT
                            COUNT(*)
                        FROM views.mainline_story_battles AS mainline_milestone_opponent_refs
                        JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_milestone_opponent_refs.opponent_id
                        WHERE
                            mainline_milestone_opponent_refs.milestone_id = mainline_milestones.id
                            AND mainline_opponents.sprite_slug IS NULL) $$, 'a legendary Pokémon''s milestone holds one Pokémon in each game');
-- What History says: written by hand only where no rule writes it.
SELECT
    is_empty ($$
        SELECT
            mainline_milestones.id, mainline_milestones.history_title FROM tracking.mainline_milestones
            JOIN tracking.mainline_milestone_types ON mainline_milestone_types.id = mainline_milestones.milestone_type_id
            WHERE
                mainline_milestones.history_title IS NOT NULL
                AND mainline_milestone_types.slug IN ('gym', 'trial', 'grand-trial', 'titan', 'team-star', 'noble', 'decision', 'promotion-match') $$, 'a kind with a rule for its History title has none written by hand');
SELECT
    is_empty ($$
        SELECT
            id, history_title FROM tracking.mainline_milestones
            WHERE
                history_title ~ ';'
                OR history_title !~ '^[A-Z]'
                OR history_title = name $$, 'a History title is one plain line, not the name again');
SELECT
    *
FROM
    finish ();
ROLLBACK;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Legends: Arceus moves have their own numbers, and each has a standard,
-- agile and strong style (#531). The standard style is the game's own move
-- row, so the battle estimate and the Codex read the same numbers.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (8);
CREATE TEMP VIEW pla_moves AS SELECT DISTINCT
    move_id
FROM
    reference.pokemon_learnsets
WHERE
    version_group_id = 22;
-- The game's own move numbers, where it changes its generation's row.
CREATE TEMP VIEW pla_move_attributes AS
SELECT
    moves.slug,
    CASE WHEN overrides.move_id IS NULL THEN
        generation_rows.power
    ELSE
        overrides.power
    END AS power,
    CASE WHEN overrides.move_id IS NULL THEN
        generation_rows.accuracy
    ELSE
        overrides.accuracy
    END AS accuracy,
    overrides.move_id IS NOT NULL AS overridden
FROM
    pla_moves
    JOIN reference.moves ON moves.id = pla_moves.move_id
    LEFT JOIN reference.move_version_group_attributes AS overrides ON overrides.move_id = pla_moves.move_id
        AND overrides.version_group_id = 22
    LEFT JOIN LATERAL (
        SELECT
            move_attributes.power,
            move_attributes.accuracy
        FROM
            reference.move_attributes
        WHERE
            move_attributes.move_id = pla_moves.move_id
            AND move_attributes.generation_start_id <= 8
        ORDER BY
            move_attributes.generation_start_id DESC
        LIMIT 1) AS generation_rows ON TRUE;
SELECT
    IS ((
            SELECT
                count(*)::integer
            FROM
                pla_moves
            WHERE
                NOT EXISTS (
                    SELECT
                    FROM
                        reference.move_style_attributes
                    WHERE
                        move_style_attributes.move_id = pla_moves.move_id
                        AND move_style_attributes.version_group_id = 22
                        AND move_style_attributes.style = 'standard')),
                0,
                'Every Legends: Arceus move has its standard style');
SELECT
    results_eq ($$
        SELECT
            moves.slug::text FROM pla_moves
            JOIN reference.moves ON moves.id = pla_moves.move_id
            WHERE (
                SELECT
                    count(*)
                FROM reference.move_style_attributes
                WHERE
                    move_style_attributes.move_id = pla_moves.move_id
                    AND move_style_attributes.version_group_id = 22) <> 3 ORDER BY moves.slug $$, $$
            VALUES ('mimic'::text), ('splash'), ('teleport') $$, 'Every Legends: Arceus move but the three it can never master has all three styles');
SELECT
    IS ((
            SELECT
                count(*)::integer
            FROM
                pla_move_attributes
                JOIN reference.moves ON moves.slug = pla_move_attributes.slug
                JOIN reference.move_style_attributes ON move_style_attributes.move_id = moves.id
                    AND move_style_attributes.version_group_id = 22
                    AND move_style_attributes.style = 'standard'
            WHERE
                move_style_attributes.power IS DISTINCT FROM pla_move_attributes.power
                OR move_style_attributes.accuracy IS DISTINCT FROM pla_move_attributes.accuracy),
            0,
            'Each standard style is the game''s own move row');
SELECT
    results_eq ($$
        SELECT
            power, accuracy, overridden FROM pla_move_attributes
            WHERE
                slug IN ('psychic', 'flamethrower', 'stone-edge')
            ORDER BY slug $$, $$
            VALUES (80, 100, TRUE), (80, 100, TRUE), (100, 80, FALSE) $$, 'Legends: Arceus has its own Flamethrower and Psychic, and keeps Stone Edge');
SELECT
    results_eq ($$
        SELECT
            style, power, accuracy, user_wait, target_wait, crit_stage FROM reference.move_style_attributes
            JOIN reference.moves ON moves.id = move_style_attributes.move_id
            WHERE
                version_group_id = 22
                AND moves.slug = 'stone-edge' ORDER BY style $$, $$
            VALUES ('agile'::text, 80, 80, 0, 3, 1), ('standard', 100, 80, 0, 0, 1), ('strong', 120, 90, 5, 0, 2) $$, 'Stone Edge: agile is weaker and delays the target, strong hits harder, lands more often and crits more');
SELECT
    results_eq ($$
        SELECT
            style, user_wait, effect_turns FROM reference.move_style_attributes
            JOIN reference.moves ON moves.id = move_style_attributes.move_id
            WHERE
                version_group_id = 22
                AND moves.slug = 'swords-dance' ORDER BY style $$, $$
            VALUES ('agile'::text, -4, 4), ('standard', -3, 5), ('strong', 5, 7) $$, 'Swords Dance: agile comes back sooner, strong lasts longer');
SELECT
    results_eq ($$
        SELECT
            moves.slug::text, style, damage_hp_percent, max_hp_percent FROM reference.move_style_attributes
            JOIN reference.moves ON moves.id = move_style_attributes.move_id
            WHERE
                version_group_id = 22
                AND moves.slug IN ('double-edge', 'recover')
                AND style = 'strong' ORDER BY moves.slug $$, $$
            VALUES ('double-edge'::text, 'strong'::text, -50, NULL::integer), ('recover', 'strong', NULL, 70) $$, 'Strong style raises recoil and healing');
SELECT
    IS ((
            SELECT
                count(*)::integer
            FROM
                reference.move_style_attributes
            WHERE
                version_group_id <> 22), 0, 'Only Legends: Arceus has move styles');
SELECT
    *
FROM
    finish ();
ROLLBACK;

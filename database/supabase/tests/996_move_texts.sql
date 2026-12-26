CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- What a move does, said for the game shown. A generation row says only what
-- the move does from that generation on, and the Legends games have their own
-- words for every move.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (6);
SELECT
    IS_EMPTY ($$
        SELECT
            moves.slug, move_attributes.generation_start_id FROM reference.move_attributes
            JOIN reference.moves ON moves.id = move_attributes.move_id
            WHERE
                move_attributes.effect_summary ~ '\mGen(eration)?s? [0-9IVX]' $$, 'No move text names a generation');
SELECT
    IS_EMPTY ($$
        SELECT
            moves.slug, move_version_group_effects.version_group_id FROM reference.move_version_group_effects
            JOIN reference.moves ON moves.id = move_version_group_effects.move_id
            WHERE
                move_version_group_effects.effect_summary ~ '\mGen(eration)?s? [0-9IVX]' $$, 'No text of one game names a generation');
SELECT
    IS_EMPTY ($$
        SELECT
            moves.slug, move_availability.version_group_id FROM reference.move_availability
            JOIN reference.moves ON moves.id = move_availability.move_id
            WHERE
                move_availability.version_group_id IN (22, 26)
                AND NOT EXISTS (
                    SELECT
                    FROM reference.move_version_group_effects
                    WHERE
                        move_version_group_effects.move_id = move_availability.move_id
                        AND move_version_group_effects.version_group_id = move_availability.version_group_id) $$, 'Every move of Legends: Arceus and Legends: Z-A has its own text');
SELECT
    IS_EMPTY ($$
        SELECT
            moves.slug, move_version_group_effects.version_group_id FROM reference.move_version_group_effects
            JOIN reference.moves ON moves.id = move_version_group_effects.move_id
            WHERE
                NOT EXISTS (
                    SELECT
                    FROM reference.move_availability
                    WHERE
                        move_availability.move_id = move_version_group_effects.move_id
                        AND move_availability.version_group_id = move_version_group_effects.version_group_id) $$, 'Only moves a game has get a text for it');
SELECT
    results_eq ($$
        SELECT
            move_attributes.generation_start_id, move_attributes.effect_summary FROM reference.move_attributes
            JOIN reference.moves ON moves.id = move_attributes.move_id
            WHERE
                moves.slug = 'fire-spin' ORDER BY move_attributes.generation_start_id LIMIT 2 $$, $$
        VALUES (1, 'Strikes for two to five turns in a row, and the target cannot act while it lasts.'), (2, 'Traps the target for two to five turns, dealing 1/16 of its max HP each turn.') $$, 'Fire Spin says what it does in Red and Blue, then what it does from Gold and Silver on');
SELECT
    results_eq ($$
        SELECT
            move_version_group_effects.version_group_id, move_version_group_effects.effect_summary FROM reference.move_version_group_effects
            JOIN reference.moves ON moves.id = move_version_group_effects.move_id
            WHERE
                moves.slug = 'fire-punch' ORDER BY move_version_group_effects.version_group_id $$, $$
            VALUES (22, 'May burn the target (30% chance).'), (26, 'May burn the target.') $$, 'Fire Punch has its own text in both Legends games');
SELECT
    *
FROM
    finish ();
ROLLBACK;

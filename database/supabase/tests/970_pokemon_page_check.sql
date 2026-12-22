CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Every Pokémon's moves, stats and evolutions, Diamond / Pearl to Legends: Z-A,
-- were read against a second source page by page (#575). What it found were
-- egg moves on the wrong stage and friendship evolutions that kept the old
-- threshold in the newer games. These hold the rules, so a row that came back
-- would fail here.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (7);
CREATE TEMP VIEW egg_moves AS
SELECT
    pokemon_learnsets.form_id,
    pokemon_forms.slug AS form,
    moves.slug AS move,
    version_groups.slug AS game,
    version_groups.generation_id AS generation
FROM
    reference.pokemon_learnsets
    JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_learnsets.form_id
    JOIN reference.moves ON moves.id = pokemon_learnsets.move_id
    JOIN reference.version_groups ON version_groups.id = pokemon_learnsets.version_group_id
    JOIN reference.learn_methods ON learn_methods.id = pokemon_learnsets.learn_method_id
WHERE
    learn_methods.slug = 'egg';
-- A form and the form it evolves from, in the games where both have rows.
CREATE TEMP VIEW stages AS SELECT DISTINCT
    edges.from_form_id,
    edges.to_form_id,
    earlier.slug AS earlier_form,
    evolved.slug AS evolved_form,
    version_groups.slug AS game
FROM
    reference.pokemon_evolution_edges AS edges
    JOIN reference.pokemon_forms AS earlier ON earlier.id = edges.from_form_id
    JOIN reference.pokemon_forms AS evolved ON evolved.id = edges.to_form_id
    JOIN reference.version_groups ON version_groups.slug IN ('swsh', 'bdsp', 'sv')
WHERE
    EXISTS (
        SELECT
            1
        FROM
            reference.pokemon_learnsets
        WHERE
            pokemon_learnsets.form_id = edges.from_form_id
            AND pokemon_learnsets.version_group_id = version_groups.id)
    AND EXISTS (
        SELECT
            1
        FROM
            reference.pokemon_learnsets
        WHERE
            pokemon_learnsets.form_id = edges.to_form_id
            AND pokemon_learnsets.version_group_id = version_groups.id);
-- Through Ultra Sun / Ultra Moon an egg move sits only on the Pokémon that hatches with it.
SELECT
    is_empty ($$ SELECT DISTINCT
            egg_moves.form, egg_moves.game FROM egg_moves
            WHERE
                egg_moves.generation <= 7
                AND egg_moves.form_id IN (
                    SELECT
                        to_form_id
                    FROM reference.pokemon_evolution_edges)
            AND egg_moves.form NOT IN ('chansey', 'chimecho', 'mantine', 'marill', 'mr-mime', 'roselia', 'snorlax', 'sudowoodo') $$, 'Through Ultra Sun / Ultra Moon only a Pokemon that hatches from an Egg lists egg moves');
SELECT
    is_empty ($$
        SELECT
            form, game FROM egg_moves
            WHERE
                game IN ('bw', 'b2w2', 'xy', 'oras')
                AND (form LIKE 'pikachu%'
                    OR form IN ('clefairy', 'jigglypuff', 'hitmonlee', 'jynx', 'electabuzz', 'magmar')) $$, 'Pikachu, Clefairy, Jigglypuff, Hitmonlee, Jynx, Electabuzz and Magmar leave their egg moves to their babies in Generations V and VI');
-- From Sword / Shield on an evolved Pokémon lists its earlier stage's egg moves, regional forms included.
SELECT
    is_empty ($$
        SELECT
            stages.evolved_form, stages.game, egg_moves.move FROM stages
            JOIN egg_moves ON egg_moves.form_id = stages.from_form_id
                AND egg_moves.game = stages.game
            WHERE
                NOT EXISTS (
                    SELECT
                        1
                    FROM egg_moves AS own
                    WHERE
                        own.form_id = stages.to_form_id
                        AND own.game = stages.game
                        AND own.move = egg_moves.move) $$, 'From Sword / Shield on an evolved Pokemon lists every egg move of the stage before it');
SELECT
    results_eq ($$
        SELECT
            form::text, game::text, count(*)::int FROM egg_moves
            WHERE (form, game) IN (('jigglypuff', 'sv'), ('alolan-raichu', 'sv'), ('alolan-exeggutor', 'sv'), ('galarian-weezing', 'sv'), ('hisuian-typhlosion', 'sv'), ('hisuian-lilligant', 'sv'), ('hisuian-sliggoo', 'sv'), ('hisuian-goodra', 'sv'), ('hisuian-avalugg', 'sv'), ('hisuian-decidueye', 'sv'), ('alolan-exeggutor', 'swsh'), ('alolan-marowak', 'swsh'), ('gourgeist-small', 'swsh'), ('gourgeist-large', 'swsh'), ('gourgeist-super', 'swsh'))
    GROUP BY form, game ORDER BY game, form $$, $$
    VALUES ('alolan-exeggutor', 'sv', 8), ('alolan-raichu', 'sv', 8), ('galarian-weezing', 'sv', 6), ('hisuian-avalugg', 'sv', 3), ('hisuian-decidueye', 'sv', 5), ('hisuian-goodra', 'sv', 2), ('hisuian-lilligant', 'sv', 4), ('hisuian-sliggoo', 'sv', 2), ('hisuian-typhlosion', 'sv', 6), ('jigglypuff', 'sv', 8), ('alolan-exeggutor', 'swsh', 8), ('alolan-marowak', 'swsh', 8), ('gourgeist-large', 'swsh', 3), ('gourgeist-small', 'swsh', 3), ('gourgeist-super', 'swsh', 3) $$, 'Jigglypuff, the regional evolutions and Gourgeist''s sizes have their egg moves');
-- The other way round, only a Pokémon that can hatch on its own keeps an egg move its baby lacks.
SELECT
    results_eq ($$
        SELECT
            stages.evolved_form::text, stages.game::text, egg_moves.move::text FROM stages
            JOIN egg_moves ON egg_moves.form_id = stages.to_form_id
                AND egg_moves.game = stages.game
            WHERE
                NOT EXISTS (
                    SELECT
                        1
                    FROM egg_moves AS earlier
                    WHERE
                        earlier.form_id = stages.from_form_id
                        AND earlier.game = stages.game
                        AND earlier.move = egg_moves.move)
            ORDER BY stages.game, stages.evolved_form, egg_moves.move $$, $$
            VALUES ('chimecho', 'bdsp', 'perish-song'), ('marill', 'bdsp', 'amnesia'), ('marill', 'bdsp', 'future-sight'), ('marill', 'bdsp', 'superpower'), ('roselia', 'bdsp', 'power-whip'), ('snorlax', 'bdsp', 'gastro-acid'), ('snorlax', 'bdsp', 'power-up-punch'), ('snorlax', 'swsh', 'gastro-acid') $$, 'Only Chimecho, Marill, Roselia and Snorlax keep an egg move their baby lacks, so Altaria has no Dragon Dance');
-- Friendship evolutions need 220 through Generation VII and 160 from Generation VIII on.
SELECT
    is_empty ($$
        SELECT
            old.from_form_id, old.to_form_id FROM reference.pokemon_evolution_edges AS old
            WHERE
                old.version_group_id IS NULL
                AND old.introduced_generation_id < 8
                AND old.condition_data ->> 'min_happiness' = '220'
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM reference.pokemon_evolution_edges AS newer
                    WHERE
                        newer.from_form_id = old.from_form_id
                        AND newer.to_form_id = old.to_form_id
                        AND newer.version_group_id IS NULL
                        AND newer.introduced_generation_id = 8
                        AND newer.condition_data ->> 'min_happiness' = '160'
                        AND newer.time_of_day IS NOT DISTINCT FROM old.time_of_day) $$, 'Every friendship evolution has its 160 row from Generation VIII on');
SELECT
    is_empty ($$
        SELECT
            id FROM reference.pokemon_evolution_edges
            WHERE (introduced_generation_id >= 8
                AND (condition_data ->> 'min_happiness' = '220'
                    OR requirements::text LIKE '%220+%'))
            OR (introduced_generation_id < 8
                AND (condition_data ->> 'min_happiness' = '160'
                    OR requirements::text LIKE '%160+%')) $$, 'No evolution row mixes the old and the new friendship threshold');
SELECT
    *
FROM
    finish ();
ROLLBACK;

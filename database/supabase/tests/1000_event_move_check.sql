CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Moves a Pokémon only has from an event, a gift, a raid, a linked game or a
-- form change were read from the games' own encounter tables (#575). None of
-- them were listed before. These hold the rules and one sample of each kind.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (12);
CREATE TEMP VIEW learn AS
SELECT
    pokemon_learnsets.form_id,
    pokemon_learnsets.move_id,
    pokemon_learnsets.version_group_id,
    pokemon_forms.slug::text AS form,
    moves.slug::text AS move,
    version_groups.slug::text AS game,
    learn_methods.slug::text AS method,
    pokemon_learnsets.condition_summary AS condition
FROM
    reference.pokemon_learnsets
    JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_learnsets.form_id
    JOIN reference.moves ON moves.id = pokemon_learnsets.move_id
    JOIN reference.version_groups ON version_groups.id = pokemon_learnsets.version_group_id
    JOIN reference.learn_methods ON learn_methods.id = pokemon_learnsets.learn_method_id;
-- Rules.
SELECT
    results_eq ($$
        SELECT
            version_group_id, count(*)::int FROM learn
            WHERE
                method = 'event' GROUP BY version_group_id ORDER BY version_group_id $$, $$
            VALUES (1, 2), (2, 2), (3, 121), (4, 120), (5, 177), (6, 167), (7, 163), (8, 65), (9, 57), (10, 54), (11, 296), (12, 150), (13, 103), (14, 73), (15, 79), (16, 43), (17, 1), (18, 8), (21, 3), (23, 11) $$, 'Every game lists its event moves');
SELECT
    is_empty ($$
        SELECT
            game, form, MOVE FROM learn
            WHERE
                method = 'event'
                AND condition IS NULL $$, 'Every event move says where it comes from');
SELECT
    is_empty ($$
        SELECT
            event_move.game, event_move.form, event_move.move FROM learn event_move
            JOIN learn other_way ON other_way.form_id = event_move.form_id
                AND other_way.move_id = event_move.move_id
                AND other_way.version_group_id = event_move.version_group_id
                AND other_way.method <> 'event'
            WHERE
                event_move.method = 'event' $$, 'An event move is one the Pokémon has no other way to learn in that game');
SELECT
    is_empty ($$
        SELECT
            learn.game, learn.form FROM learn
            JOIN reference.pokemon_form_rules ON pokemon_form_rules.form_id = learn.form_id
            WHERE
                learn.method = 'event'
                AND pokemon_form_rules.is_cosmetic $$, 'A form that only looks different keeps its event moves on the default form');
-- Moves a form brings with it.
SELECT
    is_empty ($$
        SELECT
            own_rows.form_id, own_rows.version_group_id FROM ( SELECT DISTINCT
                    form_id, form, version_group_id
                FROM learn) own_rows
        JOIN (
            VALUES ('rotom-heat', 'overheat'), ('rotom-wash', 'hydro-pump'), ('rotom-frost', 'blizzard'), ('rotom-fan', 'air-slash'), ('rotom-mow', 'leaf-storm'), ('necrozma-dusk-mane', 'sunsteel-strike'), ('necrozma-dawn-wings', 'moongeist-beam')) AS wanted (form, MOVE) ON wanted.form = own_rows.form
            JOIN reference.version_groups ON version_groups.id = own_rows.version_group_id
                AND version_groups.parent_version_group_id IS NULL
            WHERE
                NOT EXISTS (
                    SELECT
                        1
                    FROM learn
                    WHERE
                        learn.form_id = own_rows.form_id
                        AND learn.version_group_id = own_rows.version_group_id
                        AND learn.move = wanted.move) $$, 'Rotom and Necrozma have the move their form brings in every game');
SELECT
    results_eq ($$
        SELECT
            game, count(DISTINCT form)::int FROM learn
            WHERE
                form IN ('rotom-heat', 'rotom-wash', 'rotom-frost', 'rotom-fan', 'rotom-mow')
                AND game = 'bdsp' GROUP BY game $$, $$
            VALUES ('bdsp'::text, 5) $$, 'Rotom''s five appliance forms have their own lists in Brilliant Diamond / Shining Pearl');
SELECT
    results_eq ($$
        SELECT
            game, form, count(*)::int FROM learn
            WHERE
                form IN ('zygarde', 'zygarde-10-percent')
                AND game IN ('sm', 'usum')
                AND method = 'tutor'
                AND condition = 'Taught with the Zygarde Cube.' GROUP BY game, form ORDER BY game, form $$, $$
            VALUES ('sm'::text, 'zygarde'::text, 5), ('sm', 'zygarde-10-percent', 5), ('usum', 'zygarde', 5), ('usum', 'zygarde-10-percent', 5) $$, 'The Zygarde Cube teaches its five moves');
-- One of each kind.
SELECT
    results_eq ($$
        SELECT
            game, method FROM learn
            WHERE
                form = 'dratini'
                AND MOVE = 'extreme-speed'
                AND game IN ('gs', 'crystal') $$, $$
            VALUES ('crystal'::text, 'special'::text) $$, 'The Dragon''s Den Dratini knows Extreme Speed in Crystal only');
SELECT
    results_eq ($$
        SELECT
            game, condition FROM learn
            WHERE
                form = 'pikachu'
                AND MOVE = 'surf'
                AND game IN ('rb', 'yellow')
            ORDER BY version_group_id $$, $$
            VALUES ('rb'::text, 'From Pokémon Stadium.'::text), ('yellow', 'From Pokémon Stadium.') $$, 'Pikachu can bring Surf home from Pokémon Stadium');
SELECT
    results_eq ($$
        SELECT
            game, count(*)::int FROM learn
            WHERE
                form = 'shedinja'
                AND method = 'evolution' GROUP BY game, version_group_id ORDER BY version_group_id $$, $$
            VALUES ('rs'::text, 6), ('frlg', 6), ('emerald', 5), ('dp', 6), ('platinum', 5), ('hgss', 5) $$, 'Shedinja can keep a Ninjask move in Generations 3 and 4 only');
SELECT
    results_eq ($$
        SELECT
            form, MOVE FROM learn
            WHERE
                game = 'usum'
                AND condition = 'From an Island Scan.'
                AND form IN ('greninja', 'delphox', 'chesnaught')
            ORDER BY form $$, $$
            VALUES ('chesnaught'::text, 'spikes'::text), ('delphox', 'wish'), ('greninja', 'bestow') $$, 'Island Scan Pokémon carry their special move');
SELECT
    results_eq ($$
        SELECT
            form, MOVE FROM learn
            WHERE
                game = 'sv-tm'
                AND method = 'special' ORDER BY form $$, $$
            VALUES ('leavanny'::text, 'sticky-web'::text), ('probopass', 'harden') $$, 'The Teal Mask raids carry their special move');
SELECT
    *
FROM
    finish ();
ROLLBACK;

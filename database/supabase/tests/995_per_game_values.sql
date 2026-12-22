CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Values one game changes against the rest of its generation (#574): base
-- stats, a Primal form's training values, the Galarian evolutions, and the
-- regional and Low Key forms Mega Dimension hands out.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (8);
SELECT
    results_eq ($$
        SELECT
            pokemon_forms.slug::text, version_groups.slug::text, own.base_hp, own.base_attack, own.base_defense, own.base_special_attack, own.base_special_defense, own.base_speed FROM reference.pokemon_version_group_attributes AS own
            JOIN reference.pokemon_forms ON pokemon_forms.id = own.form_id
            JOIN reference.version_groups ON version_groups.id = own.version_group_id ORDER BY pokemon_forms.id $$, $$
        VALUES ('meditite', 'za', 30, 56, 55, 40, 55, 60), ('medicham', 'za', 60, 84, 75, 60, 75, 80) $$, 'Meditite and Medicham have a higher Attack in Legends: Z-A only');
SELECT
    results_eq ($$ SELECT DISTINCT ON (pokemon_forms.id)
            pokemon_forms.slug::text, pokemon_attributes.base_attack FROM reference.pokemon_attributes
            JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_attributes.form_id
            WHERE
                pokemon_forms.slug IN ('meditite', 'medicham')
                AND pokemon_attributes.generation_start_id <= 9 ORDER BY pokemon_forms.id, pokemon_attributes.generation_start_id DESC $$, $$
            VALUES ('meditite', 40), ('medicham', 60) $$, 'Scarlet / Violet, in the same generation, keeps their old Attack');
SELECT
    is_empty ($$
        SELECT
            own.form_id, own.version_group_id FROM reference.pokemon_version_group_attributes AS own
            JOIN reference.version_groups ON version_groups.id = own.version_group_id
            WHERE
                version_groups.parent_version_group_id IS NOT NULL
                OR NOT EXISTS (
                    SELECT
                        1
                    FROM reference.pokemon_availability
                    WHERE
                        pokemon_availability.form_id = own.form_id
                        AND pokemon_availability.version_group_id = own.version_group_id) $$, 'a game''s own stats sit on its base game, for a Pokémon it hands out');
SELECT
    is_empty ($$
        SELECT
            own.form_id, own.version_group_id FROM reference.pokemon_version_group_attributes AS own
            JOIN reference.version_groups ON version_groups.id = own.version_group_id
            JOIN LATERAL (
                SELECT
                    *
                FROM reference.pokemon_attributes
                WHERE
                    pokemon_attributes.form_id = own.form_id
                    AND pokemon_attributes.generation_start_id <= version_groups.generation_id ORDER BY pokemon_attributes.generation_start_id DESC LIMIT 1) AS generation_row ON TRUE
        WHERE (own.base_hp, own.base_attack, own.base_defense, own.base_special_attack, own.base_special_defense, own.base_speed) = (generation_row.base_hp, generation_row.base_attack, generation_row.base_defense, generation_row.base_special_attack, generation_row.base_special_defense, generation_row.base_speed) $$, 'a game has its own stats only where they differ from its generation');
SELECT
    results_eq ($$
        SELECT
            pokemon_forms.slug::text, version_groups.slug::text, training.catch_rate, training.base_experience FROM reference.pokemon_training_attributes AS training
            JOIN reference.pokemon_forms ON pokemon_forms.id = training.form_id
            JOIN reference.version_groups ON version_groups.id = training.version_group_start_id
            WHERE
                pokemon_forms.slug IN ('primal-kyogre', 'primal-groudon')
            ORDER BY pokemon_forms.id, version_groups.id $$, $$
            VALUES ('primal-kyogre', 'oras', 3, 347), ('primal-kyogre', 'za', 45, 385), ('primal-groudon', 'oras', 3, 347), ('primal-groudon', 'za', 45, 385) $$, 'the Primals are easier to catch and give more experience in Legends: Z-A');
SELECT
    results_eq ($$
        SELECT
            from_form.slug::text, to_form.slug::text FROM reference.pokemon_evolution_edges
            JOIN reference.pokemon_forms AS from_form ON from_form.id = pokemon_evolution_edges.from_form_id
            JOIN reference.pokemon_forms AS to_form ON to_form.id = pokemon_evolution_edges.to_form_id
            JOIN reference.version_groups ON version_groups.id = pokemon_evolution_edges.version_group_id
            WHERE
                version_groups.slug = 'swsh'
                AND from_form.slug IN ('koffing', 'mime-jr')
            ORDER BY from_form.id $$, $$
            VALUES ('koffing', 'galarian-weezing'), ('mime-jr', 'galarian-mr-mime') $$, 'Koffing and Mime Jr. have only their Galarian evolution in Sword / Shield''s own rows, which the app reads over the general one');
SELECT
    results_eq ($$
        SELECT
            pokemon_forms.slug::text, availability_methods.slug::text FROM reference.pokemon_availability
            JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_availability.form_id
            JOIN reference.version_groups ON version_groups.id = pokemon_availability.version_group_id
            JOIN reference.availability_methods ON availability_methods.id = pokemon_availability.availability_method_id
            WHERE
                version_groups.slug = 'za-md'
                AND pokemon_forms.slug IN ('galarian-mr-mime', 'toxtricity-low-key')
            ORDER BY pokemon_forms.id $$, $$
            VALUES ('galarian-mr-mime', 'native_encounter'), ('toxtricity-low-key', 'native_encounter') $$, 'Galarian Mr. Mime and Low Key Toxtricity are met in Mega Dimension');
SELECT
    is_empty ($$
        SELECT
            pokemon_forms.slug FROM reference.pokemon_encounters
            JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_encounters.form_id
            JOIN reference.version_groups ON version_groups.id = pokemon_encounters.version_group_id
            WHERE
                version_groups.slug = 'za-md'
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM reference.pokemon_availability
                    WHERE
                        pokemon_availability.form_id = pokemon_encounters.form_id
                        AND pokemon_availability.version_group_id IN (version_groups.id, version_groups.parent_version_group_id)) $$, 'every form met in Mega Dimension is available there or in Legends: Z-A, Squawkabilly''s four plumages included');
SELECT
    *
FROM
    finish ();
ROLLBACK;

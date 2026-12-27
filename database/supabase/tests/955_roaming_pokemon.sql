CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Every roaming Pokémon has the region it roams as its place, with its level
-- and what sets it free (#580). X / Y's bird can only be caught once it
-- settles, so it is met at Sea Spirit's Den instead.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (5);
CREATE TEMP VIEW roaming AS
SELECT
    version_groups.slug AS vg,
    games.slug AS game,
    locations.name AS place,
    pokemon_forms.slug AS form,
    pokemon_encounters.form_id,
    pokemon_encounters.version_group_id,
    pokemon_encounters.game_id,
    pokemon_encounters.location_id,
    pokemon_encounters.level_min,
    pokemon_encounters.level_max,
    pokemon_encounters.condition
FROM
    reference.pokemon_encounters
    JOIN reference.version_groups ON version_groups.id = pokemon_encounters.version_group_id
    LEFT JOIN reference.games ON games.id = pokemon_encounters.game_id
    JOIN reference.locations ON locations.id = pokemon_encounters.location_id
    JOIN reference.encounter_ways ON encounter_ways.id = pokemon_encounters.encounter_way_id
    JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_encounters.form_id
WHERE
    encounter_ways.slug = 'roaming';
SELECT
    results_eq ($$
        SELECT
            vg::text, COALESCE(game, 'all')::text, place::text, form::text, level_min FROM roaming ORDER BY version_group_id, form_id $$, $$
        VALUES ('gs', 'all', 'Johto', 'raikou', 40), ('gs', 'all', 'Johto', 'entei', 40), ('gs', 'all', 'Johto', 'suicune', 40), ('crystal', 'all', 'Johto', 'raikou', 40), ('crystal', 'all', 'Johto', 'entei', 40), ('rs', 'sapphire', 'Hoenn', 'latias', 40), ('rs', 'ruby', 'Hoenn', 'latios', 40), ('frlg', 'all', 'Kanto', 'raikou', 50), ('frlg', 'all', 'Kanto', 'entei', 50), ('frlg', 'all', 'Kanto', 'suicune', 50), ('emerald', 'all', 'Hoenn', 'latias', 40), ('emerald', 'all', 'Hoenn', 'latios', 40), ('dp', 'all', 'Sinnoh', 'mesprit', 50), ('dp', 'all', 'Sinnoh', 'cresselia', 50), ('platinum', 'all', 'Sinnoh', 'articuno', 60), ('platinum', 'all', 'Sinnoh', 'zapdos', 60), ('platinum', 'all', 'Sinnoh', 'moltres', 60), ('platinum', 'all', 'Sinnoh', 'mesprit', 50), ('platinum', 'all', 'Sinnoh', 'cresselia', 50), ('hgss', 'all', 'Johto', 'raikou', 40), ('hgss', 'all', 'Johto', 'entei', 40), ('hgss', 'heartgold', 'Kanto', 'latias', 35), ('hgss', 'soulsilver', 'Kanto', 'latios', 35), ('bw', 'black', 'Unova', 'tornadus', 40), ('bw', 'white', 'Unova', 'thundurus', 40), ('swsh-ct', 'all', 'Crown Tundra', 'galarian-articuno', 70), ('swsh-ct', 'all', 'Wild Area', 'galarian-zapdos', 70), ('swsh-ct', 'all', 'Isle of Armor', 'galarian-moltres', 70), ('bdsp', 'all', 'Sinnoh', 'mesprit', 50), ('bdsp', 'all', 'Sinnoh', 'cresselia', 50) $$, 'every roaming Pokémon has its game, its region and its level');
SELECT
    is_empty ($$
        SELECT
            vg, form FROM roaming
            WHERE
                condition IS NULL
                OR level_min <> level_max $$, 'each says what sets it free and has one set level');
-- The way a Pokémon is available and the place it is met agree both ways.
SELECT
    results_eq ($$
        SELECT
            version_groups.slug::text, pokemon_forms.slug::text FROM reference.pokemon_availability
            JOIN reference.availability_methods ON availability_methods.id = pokemon_availability.availability_method_id
            JOIN reference.version_groups ON version_groups.id = pokemon_availability.version_group_id
            JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_availability.form_id
            WHERE
                availability_methods.slug = 'roaming_encounter'
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM roaming
                    WHERE
                        roaming.form_id = pokemon_availability.form_id
                        AND roaming.version_group_id = pokemon_availability.version_group_id
                        AND roaming.game_id IS NOT DISTINCT FROM pokemon_availability.game_id)
            ORDER BY pokemon_forms.id $$, $$
            VALUES ('xy', 'articuno'), ('xy', 'zapdos'), ('xy', 'moltres') $$, 'only X / Y''s bird is available by roaming with no region of its own');
SELECT
    is_empty ($$
        SELECT
            vg, form FROM roaming
            WHERE
                NOT EXISTS (
                    SELECT
                        1
                    FROM reference.pokemon_availability
                    JOIN reference.availability_methods ON availability_methods.id = pokemon_availability.availability_method_id
                    WHERE
                        availability_methods.slug = 'roaming_encounter'
                        AND pokemon_availability.form_id = roaming.form_id
                        AND pokemon_availability.version_group_id = roaming.version_group_id) $$, 'every roaming row is of a Pokémon the game lists as roaming');
SELECT
    is_empty ($$
        SELECT
            roaming.vg, roaming.place FROM roaming
            JOIN reference.pokemon_encounters ON pokemon_encounters.location_id = roaming.location_id
            JOIN reference.encounter_ways ON encounter_ways.id = pokemon_encounters.encounter_way_id
            WHERE
                encounter_ways.slug <> 'roaming' $$, 'a whole region is the place of roaming Pokémon alone');
SELECT
    *
FROM
    finish ();
ROLLBACK;

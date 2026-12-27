CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- When each game first lets you meet or catch a wild Pokémon (#514): every
-- way that needs a tool, a badge or a later moment has its roadmap step, in
-- every game that uses it, and each narrower row covers a real encounter.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (10);
-- An expansion's ways count from its base game's rows.
CREATE TEMP TABLE used_ways ON COMMIT DROP AS SELECT DISTINCT
    COALESCE(version_groups.parent_version_group_id, version_groups.id) AS version_group_id, encounter_ways.id AS encounter_way_id, encounter_ways.slug
FROM
    reference.pokemon_encounters
    JOIN reference.version_groups ON version_groups.id = pokemon_encounters.version_group_id
    JOIN reference.encounter_ways ON encounter_ways.id = pokemon_encounters.encounter_way_id;
SELECT
    is_empty ($$
        SELECT
            used_ways.version_group_id, used_ways.slug FROM used_ways
        LEFT JOIN tracking.mainline_encounter_unlocks AS unlocks ON unlocks.version_group_id = used_ways.version_group_id
            AND unlocks.encounter_way_id = used_ways.encounter_way_id
            AND unlocks.location_id IS NULL
            AND unlocks.minimum_level = 1
        WHERE
            unlocks.sort_order IS NULL
            AND used_ways.slug IN ('surfing', 'fishing-rod', 'diving', 'headbutt', 'rock-smash', 'honey-tree', 'poke-radar', 'swarm', 'radio', 'trophy-garden', 'raid', 'distortion', 'old-rod', 'good-rod', 'super-rod') $$, 'every way that waits for something has its step in every game that uses it');
SELECT
    is_empty ($$
        SELECT
            unlocks.version_group_id, unlocks.encounter_way_id FROM tracking.mainline_encounter_unlocks AS unlocks
        LEFT JOIN used_ways ON used_ways.version_group_id = unlocks.version_group_id
            AND used_ways.encounter_way_id = unlocks.encounter_way_id
        WHERE
            unlocks.encounter_way_id IS NOT NULL
            AND used_ways.slug IS NULL
            -- What only an expansion has can wait for a step of its own.
            AND NOT EXISTS (
                SELECT
                    1
                FROM reference.pokemon_encounters
                WHERE
                    pokemon_encounters.version_group_id = unlocks.version_group_id
                    AND pokemon_encounters.encounter_way_id = unlocks.encounter_way_id) $$, 'no game opens a way it never uses');
SELECT
    is_empty ($$
        SELECT
            unlocks.version_group_id, unlocks.encounter_way_id FROM tracking.mainline_encounter_unlocks AS unlocks
            JOIN tracking.mainline_roadmap_steps AS steps ON steps.version_group_id = unlocks.version_group_id
                AND steps.sort_order = unlocks.sort_order
            WHERE
                steps.game_id IS NOT NULL $$, 'a way opens at a step both games of a pair have');
SELECT
    results_eq ($$
        SELECT
            version_groups.slug, mainline_milestones.name FROM tracking.mainline_encounter_unlocks AS unlocks
            JOIN reference.encounter_ways ON encounter_ways.id = unlocks.encounter_way_id
            JOIN reference.version_groups ON version_groups.id = unlocks.version_group_id
            JOIN tracking.mainline_roadmap_steps AS steps ON steps.version_group_id = unlocks.version_group_id
                AND steps.sort_order = unlocks.sort_order
            JOIN tracking.mainline_milestones ON mainline_milestones.id = steps.milestone_id
            WHERE
                encounter_ways.slug = 'surfing'
                AND unlocks.minimum_level = 1 ORDER BY version_groups.id $$, $$
            VALUES ('rb', 'Safari Zone'), ('yellow', 'Safari Zone'), ('gs', 'Fog Badge'), ('crystal', 'Fog Badge'), ('rs', 'Balance Badge'), ('frlg', 'Safari Zone'), ('emerald', 'Balance Badge'), ('dp', 'Relic Badge'), ('platinum', 'Celestic Town'), ('hgss', 'Fog Badge'), ('xy', 'Rumble Badge'), ('oras', 'Balance Badge'), ('sm', 'Lana''s Trial'), ('usum', 'Lana''s Trial'), ('bdsp', 'Relic Badge'), ('sv', 'Open Sky Titan') $$, 'where a milestone lets you Surf, it is the one that gives the last thing it needs');
SELECT
    results_eq ($$
        SELECT
            version_groups.slug, locations.name FROM tracking.mainline_encounter_unlocks AS unlocks
            JOIN reference.encounter_ways ON encounter_ways.id = unlocks.encounter_way_id
            JOIN reference.version_groups ON version_groups.id = unlocks.version_group_id
            JOIN tracking.mainline_roadmap_steps AS steps ON steps.version_group_id = unlocks.version_group_id
                AND steps.sort_order = unlocks.sort_order
            JOIN reference.locations ON locations.id = steps.location_id
            WHERE
                encounter_ways.slug = 'super-rod' ORDER BY version_groups.id $$, $$
            VALUES ('rb', 'Route 12'), ('yellow', 'Route 12'), ('gs', 'Route 12'), ('crystal', 'Route 12'), ('rs', 'Mossdeep City'), ('frlg', 'Route 12'), ('emerald', 'Mossdeep City'), ('platinum', 'Fight Area'), ('hgss', 'Route 12'), ('xy', 'Route 16'), ('oras', 'Mossdeep City') $$, 'the Super Rod opens where someone hands it over');
SELECT
    is_empty ($$
        SELECT
            unlocks.version_group_id, unlocks.location_id, unlocks.species_id, unlocks.minimum_level FROM tracking.mainline_encounter_unlocks AS unlocks
            WHERE (unlocks.location_id IS NOT NULL
                OR unlocks.minimum_level > 1)
            AND NOT EXISTS (
                SELECT
                    1
                FROM reference.pokemon_encounters
                JOIN reference.version_groups ON version_groups.id = pokemon_encounters.version_group_id
                WHERE
                    COALESCE(version_groups.parent_version_group_id, version_groups.id) = unlocks.version_group_id
                AND (unlocks.encounter_way_id IS NULL
                    OR unlocks.encounter_way_id = pokemon_encounters.encounter_way_id)
                AND (unlocks.location_id IS NULL
                    OR unlocks.location_id = pokemon_encounters.location_id)
                AND (unlocks.species_id IS NULL
                    OR unlocks.species_id = pokemon_encounters.species_id)
                AND COALESCE(pokemon_encounters.level_min, 1) >= unlocks.minimum_level) $$, 'every place, species and level a row names has a Pokémon to meet');
SELECT
    results_eq ($$
        SELECT
            unlocks.minimum_level, unlocks.sort_order FROM tracking.mainline_encounter_unlocks AS unlocks
            JOIN reference.encounter_ways ON encounter_ways.id = unlocks.encounter_way_id
            JOIN reference.version_groups ON version_groups.id = unlocks.version_group_id
            WHERE
                encounter_ways.slug = 'raid'
                AND version_groups.slug = 'swsh'
                AND unlocks.location_id IS NULL ORDER BY unlocks.minimum_level $$, $$
            VALUES (1, 7), (25, 27), (35, 37), (45, 64), (55, 71) $$, 'raid stars open with one, three, six and eight badges');
SELECT
    is_empty ($$
        SELECT
            pokemon_encounters.level_min FROM reference.pokemon_encounters
            JOIN reference.encounter_ways ON encounter_ways.id = pokemon_encounters.encounter_way_id
            WHERE
                encounter_ways.slug = 'raid'
                AND pokemon_encounters.level_min NOT IN (15, 25, 35, 45, 55) $$, 'a raid''s lowest level is always one of the five that tell its stars');
-- A roaming Pokémon has a whole region as its place, so its step is the only
-- thing that says when you can have it (#580).
SELECT
    is_empty ($$
        SELECT
            pokemon_encounters.version_group_id, pokemon_encounters.species_id FROM reference.pokemon_encounters
            JOIN reference.encounter_ways ON encounter_ways.id = pokemon_encounters.encounter_way_id
            WHERE
                encounter_ways.slug = 'roaming'
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM tracking.mainline_encounter_unlocks AS unlocks
                    WHERE
                        unlocks.version_group_id = pokemon_encounters.version_group_id
                        AND unlocks.encounter_way_id = pokemon_encounters.encounter_way_id
                        AND unlocks.species_id = pokemon_encounters.species_id) $$, 'every roaming Pokémon has the step that sets it free');
SELECT
    results_eq ($$
        SELECT
            version_groups.slug::text, pokemon_species.slug::text, COALESCE(mainline_milestones.slug, locations.slug)::text FROM tracking.mainline_encounter_unlocks AS unlocks
            JOIN reference.encounter_ways ON encounter_ways.id = unlocks.encounter_way_id
            JOIN reference.version_groups ON version_groups.id = unlocks.version_group_id
            JOIN reference.pokemon_species ON pokemon_species.id = unlocks.species_id
            JOIN tracking.mainline_roadmap_steps AS steps ON steps.version_group_id = unlocks.version_group_id
                AND steps.sort_order = unlocks.sort_order
        LEFT JOIN tracking.mainline_milestones ON mainline_milestones.id = steps.milestone_id
        LEFT JOIN reference.locations ON locations.id = steps.location_id
        WHERE
            encounter_ways.slug = 'roaming' ORDER BY version_groups.id, pokemon_species.id $$, $$
        VALUES ('gs', 'raikou', 'burned-tower'), ('gs', 'entei', 'burned-tower'), ('gs', 'suicune', 'burned-tower'), ('crystal', 'raikou', 'burned-tower'), ('crystal', 'entei', 'burned-tower'), ('rs', 'latias', 'pokemon-league'), ('rs', 'latios', 'pokemon-league'), ('frlg', 'raikou', 'rocket-warehouse'), ('frlg', 'entei', 'rocket-warehouse'), ('frlg', 'suicune', 'rocket-warehouse'), ('emerald', 'latias', 'pokemon-league'), ('emerald', 'latios', 'pokemon-league'), ('dp', 'mesprit', 'spear-pillar'), ('dp', 'cresselia', 'sinnoh-sandgem-town'), ('platinum', 'articuno', 'sinnoh-sandgem-town'), ('platinum', 'zapdos', 'sinnoh-sandgem-town'), ('platinum', 'moltres', 'sinnoh-sandgem-town'), ('platinum', 'mesprit', 'sinnoh-sandgem-town'), ('platinum', 'cresselia', 'sinnoh-sandgem-town'), ('hgss', 'raikou', 'burned-tower'), ('hgss', 'entei', 'burned-tower'), ('hgss', 'latias', 'kanto-saffron-city'), ('hgss', 'latios', 'kanto-saffron-city'), ('bw', 'tornadus', 'legend-badge'), ('bw', 'thundurus', 'legend-badge'), ('swsh-ct', 'articuno', 'galar-ballimere-lake'), ('swsh-ct', 'zapdos', 'galar-ballimere-lake'), ('swsh-ct', 'moltres', 'galar-ballimere-lake'), ('bdsp', 'mesprit', 'spear-pillar'), ('bdsp', 'cresselia', 'sinnoh-sandgem-town') $$, 'each is set free by its own moment of the story');
SELECT
    *
FROM
    finish ();
ROLLBACK;

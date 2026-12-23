CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- When each game first lets you use a way of meeting Pokémon (#514): every
-- way that needs a tool, a badge or a later moment has its roadmap step, in
-- every game that uses it.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (5);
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
        LEFT JOIN tracking.mainline_encounter_way_unlocks AS unlocks ON unlocks.version_group_id = used_ways.version_group_id
            AND unlocks.encounter_way_id = used_ways.encounter_way_id
        WHERE
            unlocks.sort_order IS NULL
            AND used_ways.slug IN ('surfing', 'fishing-rod', 'diving', 'headbutt', 'rock-smash', 'honey-tree', 'poke-radar', 'swarm', 'radio', 'trophy-garden', 'raid', 'distortion', 'old-rod', 'good-rod', 'super-rod') $$, 'every way that waits for something has its step in every game that uses it');
SELECT
    is_empty ($$
        SELECT
            unlocks.version_group_id, unlocks.encounter_way_id FROM tracking.mainline_encounter_way_unlocks AS unlocks
        LEFT JOIN used_ways ON used_ways.version_group_id = unlocks.version_group_id
            AND used_ways.encounter_way_id = unlocks.encounter_way_id
        WHERE
            used_ways.slug IS NULL $$, 'no game opens a way it never uses');
SELECT
    is_empty ($$
        SELECT
            unlocks.version_group_id, unlocks.encounter_way_id FROM tracking.mainline_encounter_way_unlocks AS unlocks
            JOIN tracking.mainline_roadmap_steps AS steps ON steps.version_group_id = unlocks.version_group_id
                AND steps.sort_order = unlocks.sort_order
            WHERE
                steps.game_id IS NOT NULL $$, 'a way opens at a step both games of a pair have');
SELECT
    results_eq ($$
        SELECT
            version_groups.slug, mainline_milestones.name FROM tracking.mainline_encounter_way_unlocks AS unlocks
            JOIN reference.encounter_ways ON encounter_ways.id = unlocks.encounter_way_id
            JOIN reference.version_groups ON version_groups.id = unlocks.version_group_id
            JOIN tracking.mainline_roadmap_steps AS steps ON steps.version_group_id = unlocks.version_group_id
                AND steps.sort_order = unlocks.sort_order
            JOIN tracking.mainline_milestones ON mainline_milestones.id = steps.milestone_id
            WHERE
                encounter_ways.slug = 'surfing' ORDER BY version_groups.id $$, $$
            VALUES ('rb', 'Safari Zone'), ('yellow', 'Safari Zone'), ('gs', 'Fog Badge'), ('crystal', 'Fog Badge'), ('rs', 'Balance Badge'), ('frlg', 'Safari Zone'), ('emerald', 'Balance Badge'), ('dp', 'Relic Badge'), ('platinum', 'Celestic Town'), ('hgss', 'Fog Badge'), ('xy', 'Rumble Badge'), ('oras', 'Balance Badge'), ('sm', 'Lana''s Trial'), ('usum', 'Lana''s Trial'), ('bdsp', 'Relic Badge'), ('sv', 'Open Sky Titan') $$, 'where a milestone lets you Surf, it is the one that gives the last thing it needs');
SELECT
    results_eq ($$
        SELECT
            version_groups.slug, locations.name FROM tracking.mainline_encounter_way_unlocks AS unlocks
            JOIN reference.encounter_ways ON encounter_ways.id = unlocks.encounter_way_id
            JOIN reference.version_groups ON version_groups.id = unlocks.version_group_id
            JOIN tracking.mainline_roadmap_steps AS steps ON steps.version_group_id = unlocks.version_group_id
                AND steps.sort_order = unlocks.sort_order
            JOIN reference.locations ON locations.id = steps.location_id
            WHERE
                encounter_ways.slug = 'super-rod' ORDER BY version_groups.id $$, $$
            VALUES ('rb', 'Route 12'), ('yellow', 'Route 12'), ('gs', 'Route 12'), ('crystal', 'Route 12'), ('rs', 'Mossdeep City'), ('frlg', 'Route 12'), ('emerald', 'Mossdeep City'), ('platinum', 'Fight Area'), ('hgss', 'Route 12'), ('xy', 'Route 16'), ('oras', 'Mossdeep City') $$, 'the Super Rod opens where someone hands it over');
SELECT
    *
FROM
    finish ();
ROLLBACK;

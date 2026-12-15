CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- The Crown Tundra's Story in the pattern: each beat at its place, on the
-- roadmap once, with the steed's battle in Freezington naming its place.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (4);
SELECT
    results_eq ($$
        SELECT
            mainline_milestones.slug, locations.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN reference.locations ON locations.id = mainline_milestones.location_id
            WHERE
                mainline_milestones.version_group_id = 20
                AND mainline_categories.slug = 'dlc-story' ORDER BY mainline_milestones.sort_order, mainline_milestones.id $$, $$
            VALUES ('peony'::text, 'Slippery Slope'::text), ('arrive-crown-tundra', 'Freezington'), ('choose-steed', 'Freezington'), ('calyrex', 'Crown Shrine'), ('regirock', 'Rock Peak Ruins'), ('regice', 'Iceberg Ruins'), ('registeel', 'Iron Ruins'), ('choose-regieleki-or-regidrago', 'Split-Decision Ruins'), ('roaming-galarian-articuno', 'Dyna Tree Hill'), ('roaming-galarian-zapdos', 'Dyna Tree Hill'), ('roaming-galarian-moltres', 'Dyna Tree Hill'), ('finish-expeditions', 'Freezington') $$, 'The Crown Tundra''s Main Story follows its walkthrough, each beat at its place, and in order');
SELECT
    results_eq ($$
        SELECT
            mainline_categories.slug, mainline_milestones.slug, locations.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN reference.locations ON locations.id = mainline_milestones.location_id
            WHERE
                mainline_milestones.version_group_id = 20
                AND mainline_categories.slug <> 'dlc-story' ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order, mainline_milestones.id $$, $$
            VALUES ('side-content'::text, 'cobalion'::text, 'Frigid Sea'::text), ('side-content', 'terrakion', 'Lakeside Cave'), ('side-content', 'virizion', 'Giant''s Bed'), ('side-content', 'keldeo', 'Ballimere Lake') $$, 'The Crown Tundra''s optional beats sit in their chapters, each at its place');
SELECT
    results_eq ($$
        SELECT
            mainline_milestones.slug, mainline_opponents.slug, locations.name FROM views.mainline_story_battles AS mainline_milestone_opponent_refs
            JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_milestone_opponent_refs.milestone_id
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_milestone_opponent_refs.opponent_id
            JOIN reference.locations ON locations.id = mainline_milestone_opponent_refs.location_id
            WHERE
                mainline_milestones.version_group_id = 20 ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order, mainline_milestones.id, mainline_milestone_opponent_refs.sort_order $$, $$
            VALUES ('calyrex'::text, 'glastrier'::text, 'Freezington'::text), ('calyrex', 'spectrier', 'Freezington') $$, 'The Crown Tundra''s battles fought away from their beat name their places');
SELECT
    results_eq ($$
        SELECT
            COUNT(*) FILTER (WHERE battle_id IS NULL)::integer, COUNT(location_id) FILTER (WHERE battle_id IS NULL)::integer, COUNT(milestone_id)::integer, COUNT(battle_id)::integer FROM tracking.mainline_roadmap_steps
            WHERE
                version_group_id = 20 $$, $$
            VALUES (39, 23, 16, 2) $$, 'The Crown Tundra''s roadmap has 39 steps: 23 places and its 16 milestones, and 2 battles on the way on steps of their own');
SELECT
    *
FROM
    finish ();
ROLLBACK;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Let's Go's Story in the pattern: Main Story follows the walkthrough through
-- Kanto with the beats the game forces between badges, Trace's and Jessie and
-- James's battles on the way name their places, and the Pokémon League is one
-- milestone.
BEGIN;

-- Each opponent team row with its battle's milestone and opponent.
CREATE TEMP VIEW story_team_members AS
SELECT
    mainline_opponent_team_members.*,
    mainline_story_battles.milestone_id,
    mainline_story_battles.opponent_id
FROM
    tracking.mainline_opponent_team_members
    JOIN views.mainline_story_battles USING (battle_id);
GRANT SELECT ON story_team_members TO anon, authenticated;

SET LOCAL search_path = extensions, public;
SELECT
    plan (5);
SELECT
    results_eq ($$
        SELECT
            mainline_milestones.slug, locations.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN reference.locations ON locations.id = mainline_milestones.location_id
            WHERE
                mainline_milestones.version_group_id = 17
                AND mainline_categories.slug = 'main-story' ORDER BY mainline_milestones.sort_order $$, $$
            VALUES ('receive-partner-pokemon'::text, 'Professor Oak''s Laboratory'::text), ('receive-pokedex', 'Professor Oak''s Laboratory'), ('boulder-badge', 'Pewter Gym'), ('cascade-badge', 'Cerulean Gym'), ('bills-sea-cottage', 'Route 25'), ('ss-anne', 'S.S. Anne'), ('thunder-badge', 'Vermilion Gym'), ('rainbow-badge', 'Celadon Gym'), ('rocket-hideout', 'Rocket Hideout'), ('pokemon-tower', 'Pokémon Tower'), ('silph-co', 'Silph Co.'), ('marsh-badge', 'Saffron Gym'), ('snorlax', 'Route 16'), ('soul-badge', 'Fuchsia Gym'), ('pokemon-mansion', 'Pokémon Mansion'), ('volcano-badge', 'Cinnabar Gym'), ('earth-badge', 'Viridian Gym'), ('pokemon-league', 'Indigo Plateau') $$, 'Let''s Go''s Main Story follows its walkthrough, each beat at its place, and ends at the Pokémon League');
SELECT
    results_eq ($$
        SELECT
            mainline_categories.slug, mainline_milestones.slug, locations.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN reference.locations ON locations.id = mainline_milestones.location_id
            WHERE
                mainline_milestones.version_group_id = 17
                AND mainline_categories.slug <> 'main-story' ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order $$, $$
            VALUES ('post-game'::text, 'blue'::text, 'Viridian Gym'::text), ('post-game', 'green', 'Cerulean Cave'), ('post-game', 'red', 'Indigo Plateau'), ('side-content', 'zapdos', 'Power Plant'), ('side-content', 'articuno', 'Seafoam Islands'), ('side-content', 'moltres', 'Victory Road'), ('side-content', 'mewtwo', 'Cerulean Cave') $$, 'Let''s Go''s optional beats sit in their chapters, each at its place');
SELECT
    results_eq ($$
        SELECT
            mainline_milestone_opponent_refs.sort_order, mainline_opponents.slug, mainline_milestone_opponent_refs.location_id, (
                SELECT
                    COUNT(*)::integer FROM story_team_members AS mainline_opponent_team_members
                WHERE
                    mainline_opponent_team_members.battle_id = mainline_milestone_opponent_refs.battle_id)
                FROM views.mainline_story_battles AS mainline_milestone_opponent_refs
                JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_milestone_opponent_refs.milestone_id
                JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_milestone_opponent_refs.opponent_id
                WHERE
                    mainline_milestones.version_group_id = 17
                    AND mainline_milestones.slug = 'pokemon-league' ORDER BY mainline_milestone_opponent_refs.sort_order $$, $$
                VALUES (1, 'trace'::text, 52, 8), (2, 'lorelei', NULL, 5), (3, 'bruno', NULL, 5), (4, 'agatha', NULL, 5), (5, 'lance', NULL, 5), (6, 'trace-champion', NULL, 12) $$, 'Let''s Go''s closing milestone holds its battles in order, each with its team');
SELECT
    results_eq ($$
        SELECT
            mainline_milestones.slug, mainline_opponents.slug, locations.name FROM views.mainline_story_battles AS mainline_milestone_opponent_refs
            JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_milestone_opponent_refs.milestone_id
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_milestone_opponent_refs.opponent_id
            JOIN reference.locations ON locations.id = mainline_milestone_opponent_refs.location_id
            WHERE
                mainline_milestones.version_group_id = 17 ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order, mainline_milestone_opponent_refs.sort_order $$, $$
            VALUES ('boulder-badge'::text, 'trace'::text, 'Route 22'::text), ('cascade-badge', 'jessie-james', 'Mt. Moon'), ('cascade-badge', 'trace', 'Cerulean City'), ('rainbow-badge', 'trace', 'Pokémon Tower'), ('soul-badge', 'jessie-james', 'Route 17'), ('pokemon-league', 'trace', 'Route 22') $$, 'Let''s Go''s battles fought away from their beat name their places');
SELECT
    results_eq ($$
        SELECT
            COUNT(*) FILTER (WHERE battle_id IS NULL)::integer, COUNT(location_id) FILTER (WHERE battle_id IS NULL)::integer, COUNT(milestone_id)::integer, COUNT(battle_id)::integer FROM tracking.mainline_roadmap_steps
            WHERE
                version_group_id = 17 $$, $$
            VALUES (88, 63, 25, 6) $$, 'Let''s Go''s roadmap has 88 steps: 63 places and its 25 milestones, and 6 battles on the way on steps of their own');
SELECT
    *
FROM
    finish ();
ROLLBACK;

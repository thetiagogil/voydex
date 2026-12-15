CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- HeartGold / SoulSilver's Story in the pattern: Gold / Silver's route with
-- the remake's own beats (Proton in the Slowpoke Well, the Burned Tower, the
-- Kimono Girls' ritual), one Pokémon League milestone, and Kanto and Red as
-- the Post Game that counts.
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
                mainline_milestones.version_group_id = 10
                AND mainline_categories.slug = 'main-story' ORDER BY mainline_milestones.sort_order $$, $$
            VALUES ('choose-johto-starter'::text, 'Professor Elm''s Laboratory'::text), ('receive-pokedex', 'Mr. Pokémon''s House'), ('zephyr-badge', 'Violet Gym'), ('slowpoke-well', 'Slowpoke Well'), ('hive-badge', 'Azalea Gym'), ('ilex-forest', 'Ilex Forest'), ('plain-badge', 'Goldenrod Gym'), ('burned-tower', 'Burned Tower'), ('fog-badge', 'Ecruteak Gym'), ('storm-badge', 'Cianwood Gym'), ('olivine-lighthouse', 'Olivine Lighthouse'), ('mineral-badge', 'Olivine Gym'), ('lake-of-rage', 'Lake of Rage'), ('team-rocket-hq', 'Team Rocket HQ'), ('glacier-badge', 'Mahogany Gym'), ('radio-tower', 'Goldenrod Radio Tower'), ('rising-badge', 'Blackthorn Gym'), ('kimono-girls', 'Ecruteak Dance Theater'), ('pokemon-league', 'Indigo Plateau') $$, 'HeartGold / SoulSilver''s Main Story follows its walkthrough, each beat at its place, and ends at the Pokémon League');
SELECT
    results_eq ($$
        SELECT
            mainline_categories.slug, mainline_milestones.slug, locations.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN reference.locations ON locations.id = mainline_milestones.location_id
            WHERE
                mainline_milestones.version_group_id = 10
                AND mainline_categories.slug <> 'main-story' ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order, mainline_milestones.id $$, $$
            VALUES ('post-game'::text, 'thunder-badge'::text, 'Vermilion Gym'::text), ('post-game', 'marsh-badge', 'Saffron Gym'), ('post-game', 'power-plant', 'Power Plant'), ('post-game', 'cascade-badge', 'Cerulean Gym'), ('post-game', 'rainbow-badge', 'Celadon Gym'), ('post-game', 'soul-badge', 'Fuchsia Gym'), ('post-game', 'boulder-badge', 'Pewter Gym'), ('post-game', 'volcano-badge', 'Cinnabar Gym'), ('post-game', 'earth-badge', 'Viridian Gym'), ('post-game', 'red', 'Mt. Silver Cave'), ('post-game', 'choose-kanto-starter', 'Professor Oak''s Laboratory'), ('post-game', 'choose-hoenn-starter', 'Silph Co.'), ('side-content', 'roaming-raikou', 'Burned Tower'), ('side-content', 'roaming-entei', 'Burned Tower'), ('side-content', 'roaming-latias-or-latios', 'Vermilion City'), ('side-content', 'suicune', 'Route 25'), ('side-content', 'zapdos', 'Power Plant'), ('side-content', 'articuno', 'Seafoam Islands'), ('side-content', 'moltres', 'Mt. Silver Cave'), ('side-content', 'mewtwo', 'Cerulean Cave'), ('side-content', 'lugia', 'Whirl Islands'), ('side-content', 'ho-oh', 'Bell Tower'), ('side-content', 'kyogre-or-groudon', 'Embedded Tower'), ('side-content', 'rayquaza', 'Embedded Tower'), ('side-content', 'dragons-den', 'Dragon''s Den') $$, 'HeartGold / SoulSilver''s optional beats sit in their chapters, each at its place');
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
                    mainline_milestones.version_group_id = 10
                    AND mainline_milestones.slug = 'pokemon-league' ORDER BY mainline_milestone_opponent_refs.sort_order $$, $$
                VALUES (1, 'ho-oh'::text, 81, 1), (2, 'lugia', 139, 1), (3, 'silver', 75, 18), (4, 'will', NULL, 5), (5, 'koga', NULL, 5), (6, 'bruno', NULL, 5), (7, 'karen', NULL, 5), (8, 'lance', NULL, 6) $$, 'HeartGold / SoulSilver''s Pokémon League holds its battles in order, each with its team, Ho-Oh and Lugia on the way to it');
SELECT
    results_eq ($$
        SELECT
            mainline_milestones.slug, mainline_opponents.slug, locations.name FROM views.mainline_story_battles AS mainline_milestone_opponent_refs
            JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_milestone_opponent_refs.milestone_id
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_milestone_opponent_refs.opponent_id
            JOIN reference.locations ON locations.id = mainline_milestone_opponent_refs.location_id
            WHERE
                mainline_milestones.version_group_id = 10 ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order, mainline_milestone_opponent_refs.sort_order $$, $$
            VALUES ('zephyr-badge'::text, 'silver'::text, 'Cherrygrove City'::text), ('ilex-forest', 'silver', 'Azalea Town'), ('olivine-lighthouse', 'eusine', 'Cianwood City'), ('radio-tower', 'petrel', 'Goldenrod Radio Tower'), ('radio-tower', 'silver', 'Goldenrod Underground'), ('pokemon-league', 'ho-oh', 'Bell Tower'), ('pokemon-league', 'lugia', 'Whirl Islands'), ('pokemon-league', 'silver', 'Victory Road'), ('volcano-badge', 'silver', 'Mt. Moon') $$, 'HeartGold / SoulSilver''s battles fought away from their beat name their places');
SELECT
    results_eq ($$
        SELECT
            COUNT(*) FILTER (WHERE battle_id IS NULL)::integer, COUNT(location_id) FILTER (WHERE battle_id IS NULL)::integer, COUNT(milestone_id)::integer, COUNT(battle_id)::integer FROM tracking.mainline_roadmap_steps
            WHERE
                version_group_id = 10 $$, $$
            VALUES (166, 122, 44, 9) $$, 'HeartGold / SoulSilver''s roadmap has 166 steps: 122 places and its 44 milestones, and 9 battles on the way on steps of their own');
SELECT
    *
FROM
    finish ();
ROLLBACK;

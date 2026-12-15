CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Brilliant Diamond / Shining Pearl's Story in the pattern: Diamond / Pearl's
-- beats, places and battles, with Ramanas Park added to Post Game.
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
                mainline_milestones.version_group_id = 21
                AND mainline_categories.slug = 'main-story' ORDER BY mainline_milestones.sort_order, mainline_milestones.id $$, $$
            VALUES ('choose-starter'::text, 'Lake Verity'::text), ('receive-pokedex', 'Professor Rowan''s Laboratory'), ('coal-badge', 'Oreburgh Gym'), ('valley-windworks', 'Valley Windworks'), ('forest-badge', 'Eterna Gym'), ('galactic-eterna-building', 'Team Galactic Eterna Building'), ('cobble-badge', 'Veilstone Gym'), ('fen-badge', 'Pastoria Gym'), ('celestic-town', 'Celestic Town'), ('relic-badge', 'Hearthome Gym'), ('mine-badge', 'Canalave Gym'), ('lake-valor', 'Lake Valor'), ('lake-verity', 'Lake Verity'), ('icicle-badge', 'Snowpoint Gym'), ('galactic-hq', 'Team Galactic HQ'), ('spear-pillar', 'Spear Pillar'), ('beacon-badge', 'Sunyshore Gym'), ('pokemon-league', 'Pokémon League') $$, 'Brilliant Diamond / Shining Pearl''s Main Story follows its walkthrough, each beat at its place, and ends at the Pokémon League');
SELECT
    results_eq ($$
        SELECT
            mainline_categories.slug, mainline_milestones.slug, locations.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN reference.locations ON locations.id = mainline_milestones.location_id
            WHERE
                mainline_milestones.version_group_id = 21
                AND mainline_categories.slug <> 'main-story' ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order, mainline_milestones.id $$, $$
            VALUES ('post-game'::text, 'fight-area'::text, 'Fight Area'::text), ('post-game', 'heatran', 'Stark Mountain'), ('post-game', 'ramanas-park', 'Ramanas Park'), ('side-content', 'uxie', 'Lake Acuity'), ('side-content', 'azelf', 'Lake Valor'), ('side-content', 'roaming-mesprit', 'Lake Verity'), ('side-content', 'giratina', 'Turnback Cave'), ('side-content', 'roaming-cresselia', 'Fullmoon Island'), ('side-content', 'regigigas', 'Snowpoint Temple'), ('side-content', 'grand-underground', 'Eterna City') $$, 'Brilliant Diamond / Shining Pearl''s optional beats sit in their chapters, each at its place');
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
                    mainline_milestones.version_group_id = 21
                    AND mainline_milestones.slug = 'pokemon-league' ORDER BY mainline_milestone_opponent_refs.sort_order $$, $$
                VALUES (1, 'barry'::text, NULL::integer, 18), (2, 'aaron', NULL, 5), (3, 'bertha', NULL, 5), (4, 'flint', NULL, 5), (5, 'lucian', NULL, 5), (6, 'cynthia', NULL, 6) $$, 'Brilliant Diamond / Shining Pearl''s closing milestone holds its battles in order, each with its team');
SELECT
    results_eq ($$
        SELECT
            mainline_milestones.slug, mainline_opponents.slug, locations.name FROM views.mainline_story_battles AS mainline_milestone_opponent_refs
            JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_milestone_opponent_refs.milestone_id
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_milestone_opponent_refs.opponent_id
            JOIN reference.locations ON locations.id = mainline_milestone_opponent_refs.location_id
            WHERE
                mainline_milestones.version_group_id = 21 ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order, mainline_milestones.id, mainline_milestone_opponent_refs.sort_order $$, $$
            VALUES ('coal-badge'::text, 'barry'::text, 'Route 203'::text), ('cobble-badge', 'barry', 'Hearthome City'), ('celestic-town', 'barry', 'Pastoria City'), ('mine-badge', 'barry', 'Canalave City') $$, 'Brilliant Diamond / Shining Pearl''s battles fought away from their beat name their places');
SELECT
    results_eq ($$
        SELECT
            COUNT(*) FILTER (WHERE battle_id IS NULL)::integer, COUNT(location_id) FILTER (WHERE battle_id IS NULL)::integer, COUNT(milestone_id)::integer, COUNT(battle_id)::integer FROM tracking.mainline_roadmap_steps
            WHERE
                version_group_id = 21 $$, $$
            VALUES (126, 98, 28, 4) $$, 'Brilliant Diamond / Shining Pearl''s roadmap has 126 steps: 98 places and its 28 milestones, and 4 battles on the way on steps of their own');
SELECT
    *
FROM
    finish ();
ROLLBACK;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Sun / Moon's Story in the pattern: the island challenge is the Main Story,
-- each trial and grand trial at its place with the battles on the way, the
-- forced beats between them are milestones, and the Pokémon League is one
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
                mainline_milestones.version_group_id = 15
                AND mainline_categories.slug = 'main-story' ORDER BY mainline_milestones.sort_order $$, $$
            VALUES ('choose-starter'::text, 'Iki Town'::text), ('receive-pokedex', 'Iki Town'), ('iki-town-festival', 'Iki Town'), ('ilima-trial', 'Verdant Cavern'), ('hala-grand-trial', 'Iki Town'), ('lana-trial', 'Brooklet Hill'), ('kiawe-trial', 'Wela Volcano Park'), ('mallow-trial', 'Lush Jungle'), ('olivia-grand-trial', 'Ruins of Life'), ('nihilego', 'Aether Paradise'), ('sophocles-trial', 'Hokulani Observatory'), ('acerola-trial', 'Thrifty Megamart (Abandoned Site)'), ('po-town', 'Po Town'), ('nanu-grand-trial', 'Malie City'), ('aether-paradise', 'Aether Paradise'), ('hapu-grand-trial', 'Vast Poni Canyon'), ('vast-poni-canyon-trial', 'Vast Poni Canyon'), ('ultra-space', 'Ultra Space'), ('pokemon-league', 'Pokémon League') $$, 'Sun / Moon''s Main Story follows its walkthrough, each beat at its place, and ends at the Pokémon League');
SELECT
    results_eq ($$
        SELECT
            mainline_categories.slug, mainline_milestones.slug, locations.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN reference.locations ON locations.id = mainline_milestones.location_id
            WHERE
                mainline_milestones.version_group_id = 15
                AND mainline_categories.slug <> 'main-story' ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order $$, $$
            VALUES ('post-game'::text, 'ultra-beast-missions'::text, 'Route 8'::text), ('side-content', 'tapu-lele', 'Ruins of Life'), ('side-content', 'tapu-bulu', 'Ruins of Abundance'), ('side-content', 'tapu-fini', 'Ruins of Hope'), ('side-content', 'necrozma', 'Ten Carat Hill') $$, 'Sun / Moon''s optional beats sit in their chapters, each at its place');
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
                    mainline_milestones.version_group_id = 15
                    AND mainline_milestones.slug = 'pokemon-league' ORDER BY mainline_milestone_opponent_refs.sort_order $$, $$
                VALUES (1, 'gladion'::text, 531, 12), (2, 'hau', 531, 12), (3, 'hala-e4', NULL, 5), (4, 'olivia-e4', NULL, 5), (5, 'acerola-e4', NULL, 5), (6, 'kahili', NULL, 5), (7, 'kukui', NULL, 18) $$, 'Sun / Moon''s closing milestone holds its battles in order, each with its team');
SELECT
    results_eq ($$
        SELECT
            mainline_milestones.slug, mainline_opponents.slug, locations.name FROM views.mainline_story_battles AS mainline_milestone_opponent_refs
            JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_milestone_opponent_refs.milestone_id
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_milestone_opponent_refs.opponent_id
            JOIN reference.locations ON locations.id = mainline_milestone_opponent_refs.location_id
            WHERE
                mainline_milestones.version_group_id = 15 ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order, mainline_milestone_opponent_refs.sort_order $$, $$
            VALUES ('ilima-trial'::text, 'ilima'::text, 'Hau''oli City'::text), ('hala-grand-trial', 'hau', 'Route 3'), ('lana-trial', 'hau', 'Paniola Town'), ('lana-trial', 'gladion', 'Route 5'), ('kiawe-trial', 'battle-royal', 'Royal Avenue'), ('olivia-grand-trial', 'plumeria', 'Akala Outskirts'), ('sophocles-trial', 'hau', 'Malie City'), ('sophocles-trial', 'guzma', 'Malie Garden'), ('sophocles-trial', 'molayne', 'Mount Hokulani'), ('po-town', 'plumeria', 'Route 15'), ('nanu-grand-trial', 'gladion', 'Aether House'), ('pokemon-league', 'gladion', 'Mount Lanakila'), ('pokemon-league', 'hau', 'Mount Lanakila'), ('ultra-beast-missions', 'tapu-koko', 'Ruins of Conflict') $$, 'Sun / Moon''s battles fought away from their beat name their places');
SELECT
    results_eq ($$
        SELECT
            COUNT(*) FILTER (WHERE battle_id IS NULL)::integer, COUNT(location_id) FILTER (WHERE battle_id IS NULL)::integer, COUNT(milestone_id)::integer, COUNT(battle_id)::integer FROM tracking.mainline_roadmap_steps
            WHERE
                version_group_id = 15 $$, $$
            VALUES (95, 71, 24, 14) $$, 'Sun / Moon''s roadmap has 95 steps: 71 places and its 24 milestones, and 14 battles on the way on steps of their own');
SELECT
    *
FROM
    finish ();
ROLLBACK;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Ultra Sun / Ultra Moon's Story in the pattern: Sun / Moon's route with
-- these games' own beats (the Ultra Recon Squad, Ultra Necrozma, Mina's
-- trial), the island challenge as the Main Story, and one Pokémon League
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
                mainline_milestones.version_group_id = 16
                AND mainline_categories.slug = 'main-story' ORDER BY mainline_milestones.sort_order $$, $$
            VALUES ('choose-starter'::text, 'Route 1'::text), ('receive-pokedex', 'Route 1'), ('iki-town-festival', 'Iki Town'), ('ilima-trial', 'Verdant Cavern'), ('hala-grand-trial', 'Iki Town'), ('lana-trial', 'Brooklet Hill'), ('kiawe-trial', 'Wela Volcano Park'), ('mallow-trial', 'Lush Jungle'), ('olivia-grand-trial', 'Ruins of Life'), ('nihilego', 'Aether Paradise'), ('sophocles-trial', 'Hokulani Observatory'), ('acerola-trial', 'Thrifty Megamart (Abandoned Site)'), ('po-town', 'Po Town'), ('nanu-grand-trial', 'Malie City'), ('aether-paradise', 'Aether Paradise'), ('vast-poni-canyon-trial', 'Vast Poni Canyon'), ('ultra-necrozma', 'Megalo Tower'), ('mina-trial', 'Seafolk Village'), ('hapu-grand-trial', 'Exeggutor Island'), ('pokemon-league', 'Pokémon League') $$, 'Ultra Sun / Ultra Moon''s Main Story follows its walkthrough, each beat at its place, and ends at the Pokémon League');
SELECT
    results_eq ($$
        SELECT
            mainline_categories.slug, mainline_milestones.slug, locations.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN reference.locations ON locations.id = mainline_milestones.location_id
            WHERE
                mainline_milestones.version_group_id = 16
                AND mainline_categories.slug <> 'main-story' ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order $$, $$
            VALUES ('post-game'::text, 'team-rainbow-rocket'::text, 'Aether Paradise'::text), ('side-content', 'solgaleo-or-lunala', 'Mahalo Trail'), ('side-content', 'necrozma', 'Mount Lanakila'), ('side-content', 'tapu-koko', 'Ruins of Conflict'), ('side-content', 'tapu-lele', 'Ruins of Life'), ('side-content', 'tapu-bulu', 'Ruins of Abundance'), ('side-content', 'tapu-fini', 'Ruins of Hope'), ('side-content', 'zygarde', 'Resolution Cave'), ('side-content', 'blacephalon-or-stakataka', 'Poni Grove'), ('side-content', 'ilima-bonus-trial', 'Verdant Cavern') $$, 'Ultra Sun / Ultra Moon''s optional beats sit in their chapters, each at its place');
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
                    mainline_milestones.version_group_id = 16
                    AND mainline_milestones.slug = 'pokemon-league' ORDER BY mainline_milestone_opponent_refs.sort_order $$, $$
                VALUES (1, 'gladion'::text, 531, 12), (2, 'molayne', NULL, 5), (3, 'olivia-e4', NULL, 5), (4, 'acerola-e4', NULL, 5), (5, 'kahili', NULL, 5), (6, 'hau', NULL, 18) $$, 'Ultra Sun / Ultra Moon''s closing milestone holds its battles in order, each with its team');
SELECT
    results_eq ($$
        SELECT
            mainline_milestones.slug, mainline_opponents.slug, locations.name FROM views.mainline_story_battles AS mainline_milestone_opponent_refs
            JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_milestone_opponent_refs.milestone_id
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_milestone_opponent_refs.opponent_id
            JOIN reference.locations ON locations.id = mainline_milestone_opponent_refs.location_id
            WHERE
                mainline_milestones.version_group_id = 16 ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order, mainline_milestone_opponent_refs.sort_order $$, $$
            VALUES ('ilima-trial'::text, 'ilima'::text, 'Hau''oli City'::text), ('hala-grand-trial', 'hau-rival', 'Route 3'), ('hala-grand-trial', 'dulse', 'Seaward Cave'), ('hala-grand-trial', 'soliera', 'Seaward Cave'), ('lana-trial', 'hau-rival', 'Paniola Town'), ('lana-trial', 'dulse', 'Paniola Ranch'), ('lana-trial', 'soliera', 'Paniola Ranch'), ('lana-trial', 'gladion', 'Route 5'), ('kiawe-trial', 'battle-royal', 'Royal Avenue'), ('olivia-grand-trial', 'plumeria', 'Akala Outskirts'), ('sophocles-trial', 'hau-rival', 'Malie City'), ('sophocles-trial', 'guzma', 'Malie Garden'), ('po-town', 'plumeria', 'Route 15'), ('nanu-grand-trial', 'gladion', 'Aether House'), ('pokemon-league', 'gladion', 'Mount Lanakila') $$, 'Ultra Sun / Ultra Moon''s battles fought away from their beat name their places');
SELECT
    results_eq ($$
        SELECT
            COUNT(*) FILTER (WHERE battle_id IS NULL)::integer, COUNT(location_id) FILTER (WHERE battle_id IS NULL)::integer, COUNT(milestone_id)::integer, COUNT(battle_id)::integer FROM tracking.mainline_roadmap_steps
            WHERE
                version_group_id = 16 $$, $$
            VALUES (100, 70, 30, 15) $$, 'Ultra Sun / Ultra Moon''s roadmap has 100 steps: 70 places and its 30 milestones, and 15 battles on the way on steps of their own');
SELECT
    *
FROM
    finish ();
ROLLBACK;

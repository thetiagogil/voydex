CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Scope guards: what a Play, a Plan and the Story data refuse when a row
-- belongs to another game, another content scope or another trainer. Each
-- guard is a trigger the device runs too; these are the refusals no other
-- test reaches.
--
-- Sword (game 31, version group 18) has The Isle of Armor (19) and The
-- Crown Tundra (20). Its Fighting Badge (milestone 183106, badge 18004) is
-- Sword's own; Shield's Ghost Badge (183206, badge 18005) is Shield's.
-- Bulbasaur and Alolan Diglett's collectible entry come with The Isle of
-- Armor only. Red (game 1, version group 1) is the other game.
BEGIN;
SET LOCAL search_path = extensions, public;
INSERT INTO auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data, created_at, updated_at)
    VALUES ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000f1', 'authenticated', 'authenticated', 'scope-owner@example.test', '', NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW()), ('00000000-0000-0000-0000-000000000000', '00000000-0000-0000-0000-0000000000f2', 'authenticated', 'authenticated', 'scope-stranger@example.test', '', NOW(), '{"provider":"email","providers":["email"]}', '{}', NOW(), NOW());
INSERT INTO gameplay.mainline_plays (id, user_id, game_id, version_group_id, status_id, name)
VALUES
    ('89000000-0000-0000-0000-0000000000e1', '00000000-0000-0000-0000-0000000000f1', 31, 18, 2, 'Sword run'),
    ('89000000-0000-0000-0000-0000000000e2', '00000000-0000-0000-0000-0000000000f1', 1, 1, 2, 'Red run');
INSERT INTO planning.mainline_team_plans (id, user_id, game_id, version_group_id, name)
    VALUES ('89000000-0000-0000-0000-0000000000a1', '00000000-0000-0000-0000-0000000000f1', 31, 18, 'Sword plan');
INSERT INTO gameplay.mainline_challenge_rules (id, user_id, rule_type_id, slug, name)
VALUES
    ('89000000-0000-0000-0000-0000000000c1', '00000000-0000-0000-0000-0000000000f1', 5, 'mine', 'Mine'),
    ('89000000-0000-0000-0000-0000000000c2', '00000000-0000-0000-0000-0000000000f2', 5, 'theirs', 'Theirs');
SELECT
    plan (32);
-- A Play's optional content: only its game's own expansions.
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_optional_content_scopes (play_id, game_id, version_group_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 31, 18) $$, '23514', 'Base version group 18 for game 31 is implied by the play and cannot be inserted as optional content', 'a Play cannot add its own base game as optional content');
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_optional_content_scopes (play_id, game_id, version_group_id)
            VALUES ('89000000-0000-0000-0000-0000000000e2', 1, 19) $$, '23503', 'Version group 19 is not a content scope for game 1', 'a Red Play cannot add The Isle of Armor');
-- A Plan's optional content, the same.
SELECT
    throws_ok ($$ INSERT INTO planning.mainline_team_plan_optional_content_scopes (team_plan_id, game_id, version_group_id)
            VALUES ('89000000-0000-0000-0000-0000000000a1', 31, 18) $$, '23514', 'Base version group 18 for game 31 is implied by the plan and cannot be inserted as optional content', 'a Plan cannot add its own base game as optional content');
SELECT
    throws_ok ($$ INSERT INTO planning.mainline_team_plan_optional_content_scopes (team_plan_id, game_id, version_group_id)
            VALUES ('89000000-0000-0000-0000-0000000000a1', 31, 15) $$, '23503', 'Version group 15 is not a content scope for game 31', 'a Sword Plan cannot add Sun and Moon');
SELECT
    lives_ok ($$ INSERT INTO planning.mainline_team_plan_optional_content_scopes (team_plan_id, game_id, version_group_id)
            VALUES ('89000000-0000-0000-0000-0000000000a1', 31, 20) $$, 'a Sword Plan can add The Crown Tundra');
-- Story progress: only the Play's own game, and its version's own milestones.
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_milestone_progress (play_id, milestone_id)
            VALUES ('89000000-0000-0000-0000-0000000000e2', 183106) $$, '23514', 'Milestone 183106 is not available for play 89000000-0000-0000-0000-0000000000e2', 'a Red Play cannot complete a Sword milestone');
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_milestone_progress (play_id, milestone_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 183206) $$, '23514', 'Milestone 183206 is not available for play 89000000-0000-0000-0000-0000000000e1', 'a Sword Play cannot earn Shield''s Ghost Badge');
SELECT
    lives_ok ($$ INSERT INTO gameplay.mainline_play_milestone_progress (play_id, milestone_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 183106) $$, 'a Sword Play earns its own Fighting Badge');
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_milestone_progress (play_id, milestone_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 190001) $$, '23514', 'Milestone 190001 is not available for play 89000000-0000-0000-0000-0000000000e1', 'an Isle of Armor milestone needs the expansion on the Play');
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_milestone_decisions (play_id, milestone_id, decision_option_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 10001, 1) $$, '23514', 'Milestone 10001 is not available for play 89000000-0000-0000-0000-0000000000e1', 'a Sword Play cannot record Red''s starter choice');
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_events (play_id, event_type_id, event_origin_id, title, timeline_order, milestone_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 1, 1, 'Chose a starter', 1, 10001) $$, '23514', 'Milestone 10001 is not available for play 89000000-0000-0000-0000-0000000000e1', 'a History moment cannot point at another game''s milestone');
-- Collectibles and the Pokédex: what the Play's games and expansions hold.
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_collectible_entry_progress (play_id, collectible_entry_id)
            VALUES ('89000000-0000-0000-0000-0000000000e2', 19001001) $$, '23514', 'Collectible entry 19001001 is not available for play 89000000-0000-0000-0000-0000000000e2', 'a Red Play cannot find an Alolan Diglett');
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_collectible_entry_progress (play_id, collectible_entry_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 19001001) $$, '23514', 'Collectible entry 19001001 is not available for play 89000000-0000-0000-0000-0000000000e1', 'an Isle of Armor collectible needs the expansion on the Play');
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_pokedex_species_progress (play_id, species_id)
            VALUES ('89000000-0000-0000-0000-0000000000e2', 152) $$, '23514', 'Species 152 is not in an enabled Pokedex scope for play 89000000-0000-0000-0000-0000000000e2', 'Chikorita is not in a Red Play''s Pokédex');
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_pokedex_species_progress (play_id, species_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 1) $$, '23514', 'Species 1 is not in an enabled Pokedex scope for play 89000000-0000-0000-0000-0000000000e1', 'Bulbasaur needs The Isle of Armor on a Sword Play');
-- Passed places: a place step of the Play's own roadmap, never a milestone or a battle.
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_roadmap_step_progress (play_id, roadmap_step_id)
            VALUES ('89000000-0000-0000-0000-0000000000e2', 18001) $$, '23514', 'Roadmap step 18001 is not available for play 89000000-0000-0000-0000-0000000000e2', 'a Red Play cannot pass a place on Sword''s route');
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_roadmap_step_progress (play_id, roadmap_step_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 19001) $$, '23514', 'Roadmap step 19001 is not available for play 89000000-0000-0000-0000-0000000000e1', 'a place on The Isle of Armor''s route needs the expansion on the Play');
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_roadmap_step_progress (play_id, roadmap_step_id)
            VALUES ('89000000-0000-0000-0000-0000000000e2', 1002) $$, '23514', 'Roadmap step 1002 is not a place', 'a milestone step is recorded, not passed');
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_roadmap_step_progress (play_id, roadmap_step_id)
            VALUES ('89000000-0000-0000-0000-0000000000e2', 1011) $$, '23514', 'Roadmap step 1011 is not a place', 'a battle on the way is not a place to pass');
SELECT
    lives_ok ($$ INSERT INTO gameplay.mainline_play_roadmap_step_progress (play_id, roadmap_step_id)
        VALUES
            ('89000000-0000-0000-0000-0000000000e2', 1001),
            ('89000000-0000-0000-0000-0000000000e2', 1006) $$, 'a Red Play passes Pallet Town, once for each visit');
-- With The Isle of Armor on the Play, its milestones, collectibles, Pokédex and places open.
SELECT
    lives_ok ($$ INSERT INTO gameplay.mainline_play_optional_content_scopes (play_id, game_id, version_group_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 31, 19) $$, 'a Sword Play adds The Isle of Armor');
SELECT
    lives_ok ($$ INSERT INTO gameplay.mainline_play_milestone_progress (play_id, milestone_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 190001) $$, 'then it completes an Isle of Armor milestone');
SELECT
    lives_ok ($$ INSERT INTO gameplay.mainline_play_collectible_entry_progress (play_id, collectible_entry_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 19001001) $$, 'then it finds an Alolan Diglett');
SELECT
    lives_ok ($$ INSERT INTO gameplay.mainline_play_pokedex_species_progress (play_id, species_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 1) $$, 'then it sees Bulbasaur');
SELECT
    lives_ok ($$ INSERT INTO gameplay.mainline_play_roadmap_step_progress (play_id, roadmap_step_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', 19001) $$, 'then it passes the first place on the Isle of Armor');
-- Challenge rules: a Play keeps only its owner's rules.
SELECT
    throws_ok ($$ INSERT INTO gameplay.mainline_play_challenge_rules (play_id, challenge_rule_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', '89000000-0000-0000-0000-0000000000c2') $$, '23514', 'Challenge rule 89000000-0000-0000-0000-0000000000c2 does not belong to the owner of play 89000000-0000-0000-0000-0000000000e1', 'a Play cannot keep another trainer''s rule');
SELECT
    lives_ok ($$ INSERT INTO gameplay.mainline_play_challenge_rules (play_id, challenge_rule_id)
            VALUES ('89000000-0000-0000-0000-0000000000e1', '89000000-0000-0000-0000-0000000000c1') $$, 'a Play keeps its owner''s own rule');
-- The Story data: one version's milestones and badges never mix with the other's.
SELECT
    throws_ok ($$ INSERT INTO tracking.mainline_milestone_prerequisites (milestone_id, prerequisite_milestone_id, version_group_id, prerequisite_kind_id, sort_order)
            VALUES (183206, 183106, 18, 1, 9) $$, 'P0001', 'Cannot link game-specific mainline_milestones from different games: milestone 183206 game 32, prerequisite 183106 game 31', 'Shield''s Ghost Badge cannot wait for Sword''s Fighting Badge');
SELECT
    throws_ok ($$ UPDATE
            tracking.mainline_badges
        SET
            milestone_id = 183106
            WHERE
                id = 18005 $$, '23514', 'Milestone 183106 and badge 18005 belong to different games', 'Sword''s gym cannot award Shield''s Ghost Badge');
-- A game's content scopes: its base is its own version group, an expansion a child of it.
SELECT
    throws_ok ($$ INSERT INTO reference.game_content_scopes (game_id, version_group_id, is_base_scope, sort_order)
            VALUES (31, 1, TRUE, 9) $$, '23514', 'Base content scope for game_id 31 must use version_group_id 18, got 1', 'Sword''s base cannot be Red and Blue');
SELECT
    throws_ok ($$ UPDATE
            reference.game_content_scopes
        SET
            is_base_scope = FALSE
            WHERE
                game_id = 31
                AND version_group_id = 18 $$, '23514', 'Base version_group_id 18 for game_id 31 must be marked as the base scope', 'Sword''s own version group stays its base');
SELECT
    throws_ok ($$ INSERT INTO reference.game_content_scopes (game_id, version_group_id, is_base_scope, sort_order)
            VALUES (31, 15, FALSE, 9) $$, '23514', 'Optional content scope version_group_id 15 for game_id 31 must be a child of base version_group_id 18', 'Sun and Moon is no expansion of Sword');
SELECT
    *
FROM
    finish ();
ROLLBACK;

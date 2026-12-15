CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Legends: Arceus's Story in the pattern: each beat at its place and on the
-- roadmap once, the nobles at their arenas, and the battles on the way to
-- them named where they are fought.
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
                mainline_milestones.version_group_id = 22
                AND mainline_categories.slug = 'main-story' ORDER BY mainline_milestones.sort_order, mainline_milestones.id $$, $$
            VALUES ('choose-starter'::text, 'Jubilife Village'::text), ('receive-pokedex', 'Jubilife Village'), ('lord-kleavor', 'Grandtree Arena'), ('lady-lilligant', 'Brava Arena'), ('lord-arcanine', 'Molten Arena'), ('lord-electrode', 'Moonview Arena'), ('lord-avalugg', 'Icepeak Arena'), ('choose-clan-leader', 'Ancient Retreat'), ('commander-kamado', 'Temple of Sinnoh'), ('origin-dialga-or-origin-palkia', 'Temple of Sinnoh') $$, 'Legends: Arceus''s Main Story follows its walkthrough, each beat at its place, and in order');
SELECT
    results_eq ($$
        SELECT
            mainline_categories.slug, mainline_milestones.slug, locations.name FROM tracking.mainline_milestones
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN reference.locations ON locations.id = mainline_milestones.location_id
            WHERE
                mainline_milestones.version_group_id = 22
                AND mainline_categories.slug <> 'main-story' ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order, mainline_milestones.id $$, $$
            VALUES ('post-game'::text, 'uxie'::text, 'Lake Acuity'::text), ('post-game', 'mesprit', 'Lake Verity'), ('post-game', 'azelf', 'Lake Valor'), ('post-game', 'heatran', 'Firespit Island'), ('post-game', 'cresselia', 'Moonview Arena'), ('post-game', 'regigigas', 'Snowpoint Temple'), ('post-game', 'volo', 'Temple of Sinnoh'), ('post-game', 'arceus', 'Temple of Sinnoh'), ('side-content', 'manaphy', 'Seaside Hollow'), ('side-content', 'giratina', 'Turnback Cave'), ('side-content', 'tornadus', 'Bonechill Wastes'), ('side-content', 'thundurus', 'Sand''s Reach'), ('side-content', 'landorus', 'Ramanas Island'), ('side-content', 'enamorus', 'Scarlet Bog') $$, 'Legends: Arceus''s optional beats sit in their chapters, each at its place');
SELECT
    results_eq ($$
        SELECT
            mainline_milestones.slug, mainline_opponents.slug, locations.name FROM views.mainline_story_battles AS mainline_milestone_opponent_refs
            JOIN tracking.mainline_milestones ON mainline_milestones.id = mainline_milestone_opponent_refs.milestone_id
            JOIN tracking.mainline_categories ON mainline_categories.id = mainline_milestones.category_id
            JOIN tracking.mainline_opponents ON mainline_opponents.id = mainline_milestone_opponent_refs.opponent_id
            JOIN reference.locations ON locations.id = mainline_milestone_opponent_refs.location_id
            WHERE
                mainline_milestones.version_group_id = 22 ORDER BY mainline_categories.sort_order, mainline_milestones.sort_order, mainline_milestones.id, mainline_milestone_opponent_refs.sort_order $$, $$
            VALUES ('lord-kleavor'::text, 'akari-rei'::text, 'Jubilife Village'::text), ('lord-kleavor', 'mai', 'Deertrack Path'), ('lady-lilligant', 'akari-rei', 'Jubilife Village'), ('lady-lilligant', 'coin', 'Golden Lowlands'), ('lady-lilligant', 'volo', 'Solaceon Ruins'), ('lord-electrode', 'adaman', 'Jubilife Village'), ('lord-electrode', 'ingo', 'Clamberclaw Cliffs'), ('lord-avalugg', 'akari-rei', 'Jubilife Village'), ('lord-avalugg', 'gaeric', 'Avalugg''s Legacy'), ('lord-avalugg', 'sabi', 'Snowpoint Temple'), ('commander-kamado', 'beni', 'Stone Portal') $$, 'Legends: Arceus''s battles fought away from their beat name their places');
SELECT
    results_eq ($$
        SELECT
            COUNT(*) FILTER (WHERE battle_id IS NULL)::integer, COUNT(location_id) FILTER (WHERE battle_id IS NULL)::integer, COUNT(milestone_id)::integer, COUNT(battle_id)::integer FROM tracking.mainline_roadmap_steps
            WHERE
                version_group_id = 22 $$, $$
            VALUES (117, 93, 24, 11) $$, 'Legends: Arceus''s roadmap has 117 steps: 93 places and its 24 milestones, and 11 battles on the way on steps of their own');
SELECT
    *
FROM
    finish ();
ROLLBACK;

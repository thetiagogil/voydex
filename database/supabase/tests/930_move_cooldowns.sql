CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Legends: Z-A moves have a cooldown instead of PP, a wind-up and an
-- execution, and their own power where the game changed it (#532). Bosses
-- (rogue Megas) use their own versions of moves and are many times stronger
-- than their plain selves. The battle estimate plays the game's battles as a
-- race of cooldowns.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (11);
SELECT
    IS ((
            SELECT
                count(*)::integer
            FROM
                reference.move_availability
            WHERE
                move_availability.version_group_id = 26
                AND NOT EXISTS (
                    SELECT
                    FROM
                        reference.move_real_time_attributes
                    WHERE
                        move_real_time_attributes.move_id = move_availability.move_id
                        AND move_real_time_attributes.version_group_id = 26)),
                0,
                'Every Legends: Z-A move has its cooldown');
SELECT
    IS ((
            SELECT
                count(*)::integer
            FROM
                reference.move_real_time_attributes
            WHERE
                version_group_id <> 26
                OR NOT EXISTS (
                    SELECT
                    FROM
                        reference.move_availability
                    WHERE
                        move_availability.move_id = move_real_time_attributes.move_id
                        AND move_availability.version_group_id = 26)),
                0,
                'Only moves you can use in Legends: Z-A have cooldowns');
SELECT
    results_eq ($$
        SELECT
            moves.slug::text, cooldown_seconds, wind_up_frames, execution_frames, hits FROM reference.move_real_time_attributes
            JOIN reference.moves ON moves.id = move_real_time_attributes.move_id
            WHERE
                version_group_id = 26
                AND moves.slug IN ('fire-punch', 'quick-attack', 'no-retreat', 'bullet-seed')
            ORDER BY moves.slug $$, $$
            VALUES ('bullet-seed'::text, 6, 20, 20, 5), ('fire-punch', 7, 10, 20, 1), ('no-retreat', 60, 50, 20, 1), ('quick-attack', 3, 0, 20, 1) $$, 'Sample cooldowns, wind-ups and hits from the game');
SELECT
    results_eq ($$
        SELECT
            moves.slug::text, effect_seconds FROM reference.move_real_time_attributes
            JOIN reference.moves ON moves.id = move_real_time_attributes.move_id
            WHERE
                version_group_id = 26
                AND moves.slug IN ('swords-dance', 'electroweb', 'tackle')
            ORDER BY moves.slug $$, $$
            VALUES ('electroweb'::text, 5.1), ('swords-dance', 20.0), ('tackle', NULL::numeric) $$, 'Timed effects last their seconds');
SELECT
    results_eq ($$
        SELECT
            moves.slug::text, power, damage_class FROM reference.move_version_group_attributes
            JOIN reference.moves ON moves.id = move_version_group_attributes.move_id
            WHERE
                version_group_id = 26
                AND moves.slug IN ('fissure', 'dark-void', 'comet-punch')
            ORDER BY moves.slug $$, $$
            VALUES ('comet-punch'::text, 30, 'physical'::text), ('dark-void', 60, 'special'), ('fissure', 250, 'physical') $$, 'Legends: Z-A has its own Fissure, Dark Void and Comet Punch');
SELECT
    IS ((
            SELECT
                types.slug::text
            FROM
                reference.move_version_group_attributes
                JOIN reference.moves ON moves.id = move_version_group_attributes.move_id
                JOIN reference.types ON types.id = move_version_group_attributes.type_id
            WHERE
                version_group_id = 26
                AND moves.slug = 'growth'),
            'grass',
            'Growth is a Grass move in Legends: Z-A');
SELECT
    IS ((
            SELECT
                count(*)::integer
            FROM
                reference.move_version_group_attributes
            WHERE
                version_group_id = 26
                AND NOT EXISTS (
                    SELECT
                    FROM
                        reference.move_availability
                    WHERE
                        move_availability.move_id = move_version_group_attributes.move_id
                        AND move_availability.version_group_id = 26)),
                0,
                'Legends: Z-A only changes moves you can use in it');
SELECT
    results_eq ($$
        SELECT
            moves.slug::text, power, cooldown_seconds, wind_up_frames, execution_frames, hits FROM reference.move_boss_attributes
            JOIN reference.moves ON moves.id = move_boss_attributes.move_id
            WHERE
                version_group_id = 26
                AND moves.slug IN ('outrage', 'water-pulse', 'air-slash')
            ORDER BY moves.slug $$, $$
            VALUES ('air-slash'::text, 25, 7, 30, 10, 1), ('outrage', 17, NULL::integer, 30, 30, 1), ('water-pulse', 7, NULL::integer, 30, 40, 6) $$, 'Sample boss versions of moves from the game');
SELECT
    IS ((
            SELECT
                count(*)::integer
            FROM
                tracking.mainline_opponent_boss_strengths
                JOIN tracking.mainline_opponent_team_members AS members ON members.id = mainline_opponent_boss_strengths.team_member_id
            WHERE
                members.version_group_id IN (26, 27)),
            41,
            'Every rogue Mega battle in Legends: Z-A and Mega Dimension, and the final Zygarde, has its boss strength');
SELECT
    IS ((
            SELECT
                count(*)::integer
            FROM
                tracking.mainline_opponent_boss_strengths
                JOIN tracking.mainline_opponent_team_members AS members ON members.id = mainline_opponent_boss_strengths.team_member_id
            WHERE
                members.ally_opponent_id IS NOT NULL
                OR EXISTS (
                    SELECT
                    FROM
                        tracking.mainline_opponent_team_members AS others
                    WHERE
                        others.battle_id = members.battle_id
                        AND others.ally_opponent_id IS NULL
                        AND others.id <> members.id)),
                0,
                'A boss is the only Pokémon its side has in its battle');
SELECT
    results_eq ($$
        SELECT
            members.battle_id, hp_multiplier, special_attack_multiplier, cuts_non_plus_damage, cuts_super_effective_damage FROM tracking.mainline_opponent_boss_strengths
            JOIN tracking.mainline_opponent_team_members AS members ON members.id = mainline_opponent_boss_strengths.team_member_id
            WHERE
                members.battle_id IN (26009, 26020, 26049, 26066)
            ORDER BY members.battle_id $$, $$
            VALUES (26009, 22.0, 1.0, TRUE, TRUE), (26020, 13.0, 1.3, TRUE, TRUE), (26049, 12.0, 1.0, FALSE, FALSE), (26066, 34.0, 2.0, FALSE, TRUE) $$, 'Rogue Mega Absol has 22 times its HP, Hawlucha more Sp. Atk, the endgame Megas no damage cut and Zygarde its phases added up');
SELECT
    *
FROM
    finish ();
ROLLBACK;

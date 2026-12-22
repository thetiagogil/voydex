CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- The local test accounts (database/seeds/90_development): each one holds
-- what it is there to test, and no seeded row went missing because a
-- Pokémon, form, move or item wasn't in the game.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (61);
-- Accounts
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                auth.users
            WHERE
                id IN (
                    SELECT
                        md5('voydex-test:account:' || account_key)::uuid
                    FROM (
                        VALUES ('new'),
                            ('journey'),
                            ('every'),
                            ('plans'),
                            ('specialist'),
                            ('trainer'),
                            ('long')) AS accounts (account_key))),
                7::bigint,
                'the seven test accounts exist');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                public.profiles
            WHERE
                id = md5('voydex-test:account:new')::uuid
                AND display_name IS NULL
                AND default_trainer_name IS NULL
                AND welcome_completed_at IS NULL),
            1::bigint,
            'New trainer has an empty profile');
SELECT
    IS ((
            SELECT
                (
                    SELECT
                        COUNT(*)
                    FROM
                        gameplay.mainline_plays
                    WHERE
                        user_id = md5('voydex-test:account:new')::uuid) + (
                        SELECT
                            COUNT(*)
                        FROM
                            planning.mainline_team_plans
                        WHERE
                            user_id = md5('voydex-test:account:new')::uuid) + (
                            SELECT
                                COUNT(*)
                            FROM
                                public.tags
                            WHERE
                                user_id = md5('voydex-test:account:new')::uuid)),
                        0::bigint,
                        'New trainer has no Plays, Plans or tags');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                public.profiles
            WHERE
                id <> md5('voydex-test:account:new')::uuid
                AND display_name IS NOT NULL
                AND icon_form_id IS NOT NULL
                AND welcome_completed_at IS NOT NULL),
            6::bigint,
            'every other account has a named trainer who has seen Welcome');
-- Every Pokémon is in its game, with four moves it learns there.
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_play_pokemon),
            219::bigint,
            'every seeded Pokémon was found in its game');
-- How much is recorded: most Pokémon have four moves, some fewer or none,
-- and a team snapshot keeps what its Pokémon has.
SELECT
    IS ((
            SELECT
                string_agg(move_count || ':' || pokemon_count, ',' ORDER BY move_count)
            FROM (
                SELECT
                    move_count,
                    COUNT(*) AS pokemon_count
                FROM (
                    SELECT
                        (
                            SELECT
                                COUNT(*)
                            FROM
                                gameplay.mainline_play_pokemon_moves
                            WHERE
                                play_pokemon_id = play_pokemon.id) AS move_count
                        FROM
                            gameplay.mainline_play_pokemon AS play_pokemon) AS per_pokemon
                    GROUP BY
                        move_count) AS per_count),
                '0:6,1:2,2:4,3:2,4:205',
                'Pokémon have four moves, fewer or none');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_play_event_team_snapshots AS snapshots
            WHERE (
                SELECT
                    COUNT(*)
                FROM
                    gameplay.mainline_play_event_team_snapshot_moves
                WHERE
                    snapshot_id = snapshots.id) <> (
                    SELECT
                        COUNT(*)
                    FROM
                        gameplay.mainline_play_pokemon_moves
                    WHERE
                        play_pokemon_id = snapshots.play_pokemon_id)),
                0::bigint,
                'every Pokémon in a team snapshot keeps the moves it has');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_play_pokemon AS play_pokemon
            WHERE
                play_id IN (md5('voydex-test:play:journey:scarlet')::uuid, md5('voydex-test:play:long:longest')::uuid, md5('voydex-test:play:every:23')::uuid)
                AND (level IS NULL
                    OR gender = 'unknown'
                    OR nature_id IS NULL
                    OR ability_id IS NULL
                    OR held_item_id IS NULL
                    OR ball_item_id IS NULL
                    OR met_location_label IS NULL
                    OR met_level IS NULL
                    OR met_level > level
                    OR (
                        SELECT
                            COUNT(*)
                        FROM
                            gameplay.mainline_play_pokemon_moves
                        WHERE
                            play_pokemon_id = play_pokemon.id) <> 4)),
                0::bigint,
                'three Plays record everything on every Pokémon');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_play_pokemon
            WHERE
                play_id IN (md5('voydex-test:play:journey:scarlet')::uuid, md5('voydex-test:play:every:23')::uuid)
                AND tera_type_id IS NULL),
            0::bigint,
            'the two fully recorded Scarlet and Violet Plays have a Tera Type on every Pokémon');
SELECT
    IS ((
            SELECT
                ARRAY[COUNT(*) FILTER (WHERE level IS NULL), COUNT(*) FILTER (WHERE nature_id IS NULL
                    AND ability_id IS NULL
                    AND ball_item_id IS NULL
                    AND gender = 'unknown'), COUNT(*) FILTER (WHERE met_location_label IS NULL)]
            FROM
                gameplay.mainline_play_pokemon
            WHERE
                play_id = md5('voydex-test:play:trainer:firered')::uuid),
            ARRAY[1, 5, 5]::bigint[],
            'Pokémon Trainer''s FireRed Play has Pokémon with no level and no details');
SELECT
    IS ((
            SELECT
                string_agg(account_key || ':' || play_count, ',' ORDER BY account_key)
            FROM (
                SELECT
                    split_part(users.email, '@', 1) AS account_key,
                    COUNT(*) AS play_count
                FROM
                    gameplay.mainline_plays
                    JOIN auth.users ON users.id = mainline_plays.user_id
                WHERE
                    users.email LIKE '%@voydex.test'
                    AND mainline_plays.playtime_minutes IS NULL
                    AND EXISTS (
                        SELECT
                        FROM
                            gameplay.mainline_play_pokemon
                        WHERE
                            play_id = mainline_plays.id)
                    GROUP BY
                        users.email) AS per_account),
                'every:2,specialist:1,trainer:2',
                'some Plays with a team have no time played');
SELECT
    IS ((
            SELECT
                ARRAY[COUNT(*) FILTER (WHERE started_on IS NULL), COUNT(*) FILTER (WHERE trainer_name IS NULL)]
            FROM
                gameplay.mainline_plays
            WHERE
                user_id = md5('voydex-test:account:trainer')::uuid),
            ARRAY[1, 2]::bigint[],
            'Pokémon Trainer has a Play with no start date and none with a trainer name');
SELECT
    IS ((
            SELECT
                string_agg(account_key || ':' || favourite_count, ',' ORDER BY account_key)
            FROM (
                SELECT
                    split_part(users.email, '@', 1) AS account_key,
                    COUNT(*) AS favourite_count
                FROM
                    gameplay.user_favourite_pokemon
                    JOIN auth.users ON users.id = user_favourite_pokemon.user_id
                WHERE
                    users.email LIKE '%@voydex.test'
                GROUP BY
                    users.email) AS per_account),
            'every:5,journey:3,long:151,plans:6,specialist:8,trainer:1',
            'every account with Plays has favourite Pokémon');
SELECT
    IS ((
            SELECT
                string_agg(account_key || ':' || game_count, ',' ORDER BY account_key)
            FROM (
                SELECT
                    split_part(users.email, '@', 1) AS account_key,
                    COUNT(*) AS game_count
                FROM
                    gameplay.user_game_library_entries
                    JOIN auth.users ON users.id = user_game_library_entries.user_id
                WHERE
                    users.email LIKE '%@voydex.test'
                GROUP BY
                    users.email) AS per_account),
            'every:38,journey:5,long:38,plans:5,specialist:4',
            'five accounts keep a Games library, Pokémon Trainer none');
-- One journey
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_plays
            WHERE
                user_id = md5('voydex-test:account:journey')::uuid),
            1::bigint,
            'One journey has one Play');
SELECT
    IS ((
            SELECT
                string_agg(roster_state_id::text || ':' || count::text, ',' ORDER BY roster_state_id)
            FROM (
                SELECT
                    roster_state_id,
                    COUNT(*)
                FROM
                    gameplay.mainline_play_pokemon
                WHERE
                    play_id = md5('voydex-test:play:journey:scarlet')::uuid
                GROUP BY
                    roster_state_id) AS states),
            '1:6,2:2,3:1,4:1',
            'One journey has a team of six, two in reserve, one retired and one replaced');
SELECT
    ok ((
            SELECT
                completion.milestone_completion_percent BETWEEN 30 AND 70
            FROM
                views.mainline_play_completion_summary AS completion
            WHERE
                completion.play_id = md5('voydex-test:play:journey:scarlet')::uuid),
            'One journey is halfway through the story');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                planning.mainline_play_plan_links
            WHERE
                play_id = md5('voydex-test:play:journey:scarlet')::uuid),
            1::bigint,
            'One journey follows a Plan');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_play_challenge_rules
            WHERE
                play_id = md5('voydex-test:play:journey:scarlet')::uuid),
            4::bigint,
            'One journey keeps four rules, one of them its own');
-- Every game
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM (
                SELECT
                    version_group_id
                FROM
                    gameplay.mainline_plays
                WHERE
                    user_id = md5('voydex-test:account:every')::uuid
                GROUP BY
                    version_group_id
                HAVING
                    COUNT(*) = 2) AS pairs),
            22::bigint,
            'Every game has two Plays for each of the 22 version groups');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_plays
            WHERE
                id = md5('voydex-test:play:every:blank:' || version_group_id)::uuid
                AND (EXISTS (
                        SELECT
                            1
                        FROM
                            gameplay.mainline_play_settings
                        WHERE
                            play_id = mainline_plays.id)
                        OR EXISTS (
                            SELECT
                                1
                            FROM
                                gameplay.mainline_play_pokemon
                            WHERE
                                play_id = mainline_plays.id)
                            OR EXISTS (
                                SELECT
                                    1
                                FROM
                                    gameplay.mainline_play_events
                                WHERE
                                    play_id = mainline_plays.id))),
                        0::bigint,
                        'Every game''s blank Plays hold nothing');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_plays
            WHERE
                id = md5('voydex-test:play:every:' || version_group_id)::uuid
                AND (
                    SELECT
                        COUNT(*)
                    FROM
                        gameplay.mainline_play_pokemon
                    WHERE
                        play_id = mainline_plays.id
                        AND roster_state_id = 1) = 6
                    AND EXISTS (
                        SELECT
                            1
                        FROM
                            gameplay.mainline_play_milestone_progress
                        WHERE
                            play_id = mainline_plays.id)
                        AND EXISTS (
                            SELECT
                                1
                            FROM
                                gameplay.mainline_play_pokedex_species_progress
                            WHERE
                                play_id = mainline_plays.id)),
                        22::bigint,
                        'every filled-in Play of Every game has a team of six, Story and Pokédex progress');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_play_optional_content_scopes),
            5::bigint,
            'Every game takes all five add-ons');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                views.mainline_play_completion_summary AS completion
                JOIN gameplay.mainline_plays ON mainline_plays.id = completion.play_id
            WHERE
                mainline_plays.user_id = md5('voydex-test:account:every')::uuid
                AND completion.overall_completion_percent = 100),
            1::bigint,
            'Every game has one Play at 100%');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                views.mainline_play_completion_summary AS completion
                JOIN gameplay.mainline_plays ON mainline_plays.id = completion.play_id
            WHERE
                mainline_plays.name LIKE '% - Story done'
                AND completion.milestone_completion_percent = 100
                AND completion.overall_completion_percent BETWEEN 60 AND 80),
            4::bigint,
            'Story-done Plays are not falsely at 100%');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                views.mainline_play_completion_summary AS completion
                JOIN gameplay.mainline_plays ON mainline_plays.id = completion.play_id
            WHERE
                mainline_plays.name LIKE '% - Postgame'
                AND completion.overall_completion_percent BETWEEN 85 AND 99.99),
            4::bigint,
            'Postgame Plays stay short of 100%');
SELECT
    IS ((
            SELECT
                COUNT(DISTINCT library_status_id)
            FROM
                gameplay.user_game_library_entries
            WHERE
                user_id = md5('voydex-test:account:every')::uuid),
            5::bigint,
            'Every game''s Games library uses every status');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.user_game_library_entries
            WHERE
                user_id = md5('voydex-test:account:every')::uuid),
            (
                SELECT
                    COUNT(*)
                FROM
                    reference.games),
                'Every game has every game in its library');
-- Plans
SELECT
    IS ((
            SELECT
                string_agg(status_id::text || ':' || count::text, ',' ORDER BY status_id)
            FROM (
                SELECT
                    status_id,
                    COUNT(*)
                FROM
                    planning.mainline_team_plans
                WHERE
                    user_id = md5('voydex-test:account:plans')::uuid
                GROUP BY
                    status_id) AS statuses),
            '1:2,2:2,3:2',
            'Plans has two Draft, two Active and two Archived Plans');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                planning.mainline_team_plans
            WHERE
                user_id = md5('voydex-test:account:plans')::uuid
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM
                        planning.mainline_play_plan_links
                    WHERE
                        team_plan_id = mainline_team_plans.id)),
                4::bigint,
                'four Plans are followed by no Play');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                planning.mainline_play_plan_links
            WHERE
                play_id = md5('voydex-test:play:plans:red')::uuid),
            0::bigint,
            'the Red Play follows no Plan');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                planning.mainline_team_plan_members
            WHERE
                team_plan_id IN (md5('voydex-test:plan:plans:sword-main')::uuid, md5('voydex-test:plan:plans:platinum-league')::uuid)),
            12::bigint,
            'the two followed Plans hold six targets each');
-- How each target stands in its Play, as the app reads it.
SELECT
    ok (EXISTS (
            SELECT
                1
            FROM
                planning.mainline_team_plan_members AS planned
                JOIN gameplay.mainline_play_pokemon AS played ON played.play_id = md5('voydex-test:play:plans:sword')::uuid
                    AND played.species_id = planned.target_species_id
                    AND played.form_id = planned.target_form_id
                    AND played.nature_id = planned.nature_id
                    AND played.held_item_id = planned.held_item_id
            WHERE
                planned.id = md5('voydex-test:plan-member:plans:sword-main:1')::uuid
                AND NOT EXISTS (
                    SELECT
                        move_id
                    FROM
                        planning.mainline_team_plan_member_moves
                    WHERE
                        team_plan_member_id = planned.id
                    EXCEPT
                    SELECT
                        move_id
                    FROM
                        gameplay.mainline_play_pokemon_moves
                    WHERE
                        play_pokemon_id = played.id)),
                'a target is done with the same build');
SELECT
    ok (EXISTS (
            SELECT
                1
            FROM
                planning.mainline_team_plan_members AS planned
                JOIN gameplay.mainline_play_pokemon AS played ON played.play_id = md5('voydex-test:play:plans:sword')::uuid
                    AND played.species_id = planned.target_species_id
                    AND played.nature_id <> planned.nature_id
                    AND played.held_item_id <> planned.held_item_id
            WHERE
                planned.id = md5('voydex-test:plan-member:plans:sword-main:2')::uuid
                AND EXISTS (
                    SELECT
                        move_id
                    FROM
                        planning.mainline_team_plan_member_moves
                    WHERE
                        team_plan_member_id = planned.id
                    EXCEPT
                    SELECT
                        move_id
                    FROM
                        gameplay.mainline_play_pokemon_moves
                    WHERE
                        play_pokemon_id = played.id)),
                'a target is done with another build');
SELECT
    IS ((
            SELECT
                string_agg(planned.slot::text || ':' || played_species.slug, ',' ORDER BY planned.slot)
            FROM
                planning.mainline_team_plan_members AS planned
                JOIN reference.pokemon_species AS planned_species ON planned_species.id = planned.target_species_id
                JOIN gameplay.mainline_play_pokemon AS played ON played.play_id = md5('voydex-test:play:plans:sword')::uuid
                JOIN reference.pokemon_species AS played_species ON played_species.id = played.species_id
                    AND played_species.evolution_family_id = planned_species.evolution_family_id
                    AND played_species.id <> planned_species.id
            WHERE
                planned.team_plan_id = md5('voydex-test:plan:plans:sword-main')::uuid),
            '3:chewtle,4:grimmsnarl',
            'a target is not evolved yet, another evolved past it');
SELECT
    ok (EXISTS (
            SELECT
                1
            FROM
                planning.mainline_team_plan_members AS planned
                JOIN gameplay.mainline_play_pokemon AS played ON played.play_id = md5('voydex-test:play:plans:sword')::uuid
                    AND played.species_id = planned.target_species_id
                    AND played.form_id <> planned.target_form_id
            WHERE
                planned.id = md5('voydex-test:plan-member:plans:sword-main:5')::uuid),
            'a target is in the Play in another form');
SELECT
    IS ((
            SELECT
                string_agg(planned.slot::text, ',' ORDER BY planned.slot)
            FROM
                planning.mainline_team_plan_members AS planned
                JOIN reference.pokemon_species AS planned_species ON planned_species.id = planned.target_species_id
            WHERE
                planned.team_plan_id IN (md5('voydex-test:plan:plans:sword-main')::uuid, md5('voydex-test:plan:plans:platinum-league')::uuid)
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM
                        gameplay.mainline_play_pokemon AS played
                        JOIN reference.pokemon_species AS played_species ON played_species.id = played.species_id
                        JOIN planning.mainline_play_plan_links AS links ON links.play_id = played.play_id
                    WHERE
                        links.team_plan_id = planned.team_plan_id
                        AND played_species.evolution_family_id = planned_species.evolution_family_id)),
                '6,6',
                'one target in each followed Plan was never caught');
SELECT
    IS ((
            SELECT
                string_agg(planned.slot::text || ':' || played.roster_state_id::text, ',' ORDER BY planned.slot)
            FROM
                planning.mainline_team_plan_members AS planned
                JOIN gameplay.mainline_play_pokemon AS played ON played.play_id = md5('voydex-test:play:plans:platinum')::uuid
                    AND played.species_id = planned.target_species_id
            WHERE
                planned.team_plan_id = md5('voydex-test:plan:plans:platinum-league')::uuid
                AND played.roster_state_id IN (3, 4)),
            '4:3,5:4',
            'a target was retired, another replaced');
SELECT
    ok (EXISTS (
            SELECT
                1
            FROM
                planning.mainline_team_plan_members AS planned
                JOIN reference.pokemon_species AS planned_species ON planned_species.id = planned.target_species_id
                JOIN gameplay.mainline_play_pokemon AS played ON played.play_id = md5('voydex-test:play:plans:platinum')::uuid
                JOIN reference.pokemon_species AS played_species ON played_species.id = played.species_id
                    AND played_species.evolution_family_id = planned_species.evolution_family_id
                    AND played_species.id <> planned_species.id
            WHERE
                planned.id = md5('voydex-test:plan-member:plans:platinum-league:2')::uuid),
            'a target''s family is in the Play on another branch');
-- Water Specialist and Pokémon Trainer
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_play_pokemon
                JOIN gameplay.mainline_plays ON mainline_plays.id = mainline_play_pokemon.play_id
            WHERE
                mainline_plays.user_id = md5('voydex-test:account:specialist')::uuid),
            18::bigint,
            'Water Specialist has three teams of six');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_play_pokemon
                JOIN gameplay.mainline_plays ON mainline_plays.id = mainline_play_pokemon.play_id
            WHERE
                mainline_plays.user_id = md5('voydex-test:account:trainer')::uuid),
            12::bigint,
            'Pokémon Trainer has two teams of six');
-- Long and full
SELECT
    IS ((
            SELECT
                COUNT(DISTINCT status_id)
            FROM
                gameplay.mainline_plays
            WHERE
                user_id = md5('voydex-test:account:long')::uuid),
            5::bigint,
            'Long and full has a Play in every status');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_plays
            WHERE
                user_id = md5('voydex-test:account:long')::uuid
                AND archived_at IS NOT NULL),
            5::bigint,
            'Long and full has five archived Plays');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                views.mainline_play_completion_summary AS completion
                JOIN gameplay.mainline_plays ON mainline_plays.id = completion.play_id
            WHERE
                mainline_plays.user_id = md5('voydex-test:account:long')::uuid
                AND completion.overall_completion_percent = 100),
            2::bigint,
            'Long and full has two Plays at 100%');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_play_pokemon
            WHERE
                play_id = md5('voydex-test:play:long:longest')::uuid
                AND CHAR_LENGTH(nickname) = 12),
            12::bigint,
            'Long and full has a roster of twelve with 12-letter nicknames');
SELECT
    IS ((
            SELECT
                ARRAY[CHAR_LENGTH(display_name), CHAR_LENGTH(default_trainer_name)]
            FROM
                public.profiles
            WHERE
                id = md5('voydex-test:account:long')::uuid),
            ARRAY[24, 12],
            'Long and full''s names are as long as the app takes');
SELECT
    IS ((
            SELECT
                ARRAY[(
                    SELECT
                        MAX(CHAR_LENGTH(name))
                    FROM
                        gameplay.mainline_plays
                    WHERE
                        user_id = md5('voydex-test:account:long')::uuid), (
                        SELECT
                            MAX(CHAR_LENGTH(name))
                        FROM
                            planning.mainline_team_plans
                        WHERE
                            user_id = md5('voydex-test:account:long')::uuid), (
                            SELECT
                                MAX(CHAR_LENGTH(name))
                            FROM
                                public.tags
                            WHERE
                                user_id = md5('voydex-test:account:long')::uuid)]),
                        ARRAY[200, 200, 40],
                        'Long and full''s Play, Plan and tag names are as long as the app takes');
SELECT
    IS ((
            SELECT
                ARRAY[MAX(CHAR_LENGTH(name)), MAX(CHAR_LENGTH(description))]
            FROM (
                SELECT
                    name,
                    description
                FROM
                    gameplay.mainline_challenge_rules
                WHERE
                    user_id = md5('voydex-test:account:long')::uuid
                UNION ALL
                SELECT
                    name,
                    description
                FROM
                    gameplay.mainline_challenge_rule_sets
                WHERE
                    user_id = md5('voydex-test:account:long')::uuid) AS library),
            ARRAY[80, 300],
            'Long and full''s rule and preset names and descriptions are as long as the app takes');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.user_favourite_pokemon
            WHERE
                user_id = md5('voydex-test:account:long')::uuid),
            151::bigint,
            'Long and full has a long list of favourites');
-- Tags, rules and presets
SELECT
    IS ((
            SELECT
                string_agg(account_key || ':' || count::text, ',' ORDER BY account_key)
            FROM (
                SELECT
                    accounts.account_key,
                    COUNT(*)
                FROM
                    public.tags
                    JOIN (
                        VALUES ('journey'),
                            ('every'),
                            ('long')) AS accounts (account_key) ON public.tags.user_id = md5('voydex-test:account:' || accounts.account_key)::uuid
                    GROUP BY
                        accounts.account_key) AS counts),
                'every:7,journey:3,long:12',
                'One journey, Every game and Long and full have their own tags');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                public.tags
            WHERE
                user_id IN (md5('voydex-test:account:journey')::uuid, md5('voydex-test:account:every')::uuid, md5('voydex-test:account:long')::uuid)
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM
                        gameplay.mainline_play_tags
                    WHERE
                        tag_id = tags.id)
                    AND NOT EXISTS (
                        SELECT
                            1
                        FROM
                            gameplay.mainline_play_pokemon_tags
                        WHERE
                            tag_id = tags.id)),
                    0::bigint,
                    'every tag is on a Play or a Pokémon');
SELECT
    IS ((
            SELECT
                COUNT(DISTINCT user_id)
            FROM
                gameplay.mainline_play_pokemon_tags),
            3::bigint,
            'One journey, Every game and Long and full each tag a Pokémon');
SELECT
    IS ((
            SELECT
                string_agg(account_key || ':' || rules::text || ':' || presets::text, ',' ORDER BY account_key)
            FROM (
                SELECT
                    accounts.account_key,
                    (
                        SELECT
                            COUNT(*)
                        FROM
                            gameplay.mainline_challenge_rules
                        WHERE
                            user_id = md5('voydex-test:account:' || accounts.account_key)::uuid) AS rules,
                        (
                            SELECT
                                COUNT(*)
                            FROM
                                gameplay.mainline_challenge_rule_sets
                            WHERE
                                user_id = md5('voydex-test:account:' || accounts.account_key)::uuid) AS presets
                        FROM (
                            VALUES ('journey'),
                                ('long')) AS accounts (account_key)) AS counts),
                    'journey:1:1,long:3:3',
                    'One journey has a rule and a preset of its own, Long and full three of each');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_challenge_rule_sets AS presets
            WHERE
                user_id IS NOT NULL
                AND (
                    SELECT
                        COUNT(*)
                    FROM
                        gameplay.mainline_challenge_rule_set_rules
                    WHERE
                        rule_set_id = presets.id) < 2), 0::bigint, 'every preset of a test account holds two rules or more');
SELECT
    IS ((
            SELECT
                COUNT(DISTINCT play_rules.play_id)
            FROM
                gameplay.mainline_play_challenge_rules AS play_rules
                JOIN gameplay.mainline_challenge_rules AS rules ON rules.id = play_rules.challenge_rule_id
            WHERE
                rules.user_id IS NOT NULL), 2::bigint, 'two Plays keep a rule of their account''s own');
-- History and the app's read models
SELECT
    IS ((
            SELECT
                COUNT(DISTINCT event_type_id)
            FROM
                gameplay.mainline_play_events),
            8::bigint,
            'every kind of History moment is there');
SELECT
    IS ((
            SELECT
                COUNT(DISTINCT event_origin_id)
            FROM
                gameplay.mainline_play_events),
            4::bigint,
            'every History origin is there');
SELECT
    ok ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_play_milestone_decisions) > 0,
            'milestone choices are made');
SELECT
    ok ((
            SELECT
                COUNT(*)
            FROM
                gameplay.mainline_play_collectible_entry_progress) > 0,
            'collectibles are collected');
SELECT
    set_config('request.jwt.claim.sub', md5('voydex-test:account:plans')::uuid::text, TRUE);
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                views.mainline_play_summary
            WHERE
                user_id = auth.uid ()),
            3::bigint,
            'the Plans account reads a summary for each of its Plays');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                views.mainline_team_plan_summary
            WHERE
                user_id = auth.uid ()),
            6::bigint,
            'the Plans account reads each of its Plans');
SELECT
    *
FROM
    finish ();
ROLLBACK;

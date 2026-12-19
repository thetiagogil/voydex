CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- The game data was compared with each game's own data (#533). One or two
-- checks for each block of fixes, so a row that came back would fail here.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (32);
CREATE TEMP VIEW learn AS
SELECT
    pokemon_forms.slug AS form,
    moves.slug AS move,
    version_groups.slug AS game,
    learn_methods.slug AS method,
    pokemon_learnsets.level_learned_at AS level
FROM
    reference.pokemon_learnsets
    JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_learnsets.form_id
    JOIN reference.moves ON moves.id = pokemon_learnsets.move_id
    JOIN reference.version_groups ON version_groups.id = pokemon_learnsets.version_group_id
    JOIN reference.learn_methods ON learn_methods.id = pokemon_learnsets.learn_method_id;
CREATE TEMP VIEW form_details AS
SELECT
    pokemon_forms.slug AS form,
    pokemon_attributes.generation_start_id AS generation,
    pokemon_attributes.primary_egg_group_id,
    pokemon_attributes.secondary_egg_group_id,
    pokemon_attributes.base_attack,
    pokemon_attributes.base_speed
FROM
    reference.pokemon_attributes
    JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_attributes.form_id;
-- Move numbers by generation.
SELECT
    results_eq ($$
        SELECT
            moves.slug::text, move_attributes.generation_start_id, move_attributes.pp FROM reference.move_attributes
            JOIN reference.moves ON moves.id = move_attributes.move_id
            WHERE
                moves.slug IN ('recover', 'soft-boiled')
            ORDER BY moves.slug, move_attributes.generation_start_id $$, $$
            VALUES ('recover', 1, 20), ('recover', 4, 10), ('recover', 9, 5), ('soft-boiled', 1, 10), ('soft-boiled', 9, 5) $$, 'Healing moves keep 10 PP until Scarlet / Violet cut them to 5');
SELECT
    results_eq ($$
        SELECT
            moves.slug::text, move_attributes.generation_start_id, move_attributes.priority FROM reference.move_attributes
            JOIN reference.moves ON moves.id = move_attributes.move_id
            WHERE
                moves.slug = 'teleport' ORDER BY move_attributes.generation_start_id $$, $$
            VALUES ('teleport', 1, 0), ('teleport', 8, -6) $$, 'Teleport moves last only from Sword / Shield on');
-- Pokemon details.
SELECT
    is_empty ($$
        SELECT
            form FROM form_details
            WHERE
                form IN ('pikachu-partner', 'pikachu-original-cap', 'pikachu-world-cap', 'pikachu-cosplay', 'pikachu-libre', 'eevee-partner', 'greninja-battle-bond', 'ash-greninja', 'floette-eternal-flower')
                AND (primary_egg_group_id <> 15
                    OR secondary_egg_group_id IS NOT NULL) $$, 'Pokemon that cannot breed are in no egg group');
SELECT
    results_eq ($$
        SELECT
            form::text, generation, base_attack FROM form_details
            WHERE
                form IN ('mega-mawile', 'mega-medicham')
            ORDER BY form, generation $$, $$
            VALUES ('mega-mawile', 6, 105), ('mega-mawile', 9, 147), ('mega-medicham', 6, 100), ('mega-medicham', 9, 140) $$, 'Mega Mawile and Mega Medicham hit harder in Legends: Z-A, which has no abilities');
SELECT
    is_empty ($$
        SELECT
            form FROM form_details
            WHERE
                form LIKE 'minior-%'
                AND (base_attack <> 100
                    OR base_speed <> 120) $$, 'Every Minior core has the core''s stats');
SELECT
    IS ((
            SELECT
                count(*)::integer
            FROM
                reference.pokemon_evolution_edges
                JOIN reference.pokemon_forms AS from_form ON from_form.id = pokemon_evolution_edges.from_form_id
                JOIN reference.pokemon_forms AS to_form ON to_form.id = pokemon_evolution_edges.to_form_id
                JOIN reference.version_groups ON version_groups.id = pokemon_evolution_edges.version_group_id
            WHERE
                from_form.slug = 'alolan-rattata'
                AND to_form.slug = 'alolan-raticate'
                AND version_groups.slug = 'lgpe'),
            1,
            'Alolan Rattata evolves at any time of day in Let''s Go');
-- Emerald.
SELECT
    results_eq ($$
        SELECT
            form::text, MOVE::text, level FROM learn
            WHERE
                game = 'emerald'
                AND method = 'level_up'
                AND (form, MOVE) IN (('charizard', 'smokescreen'), ('persian', 'slash'), ('gengar', 'destiny-bond'), ('meowth', 'slash'))
        ORDER BY form, level $$, $$
        VALUES ('charizard', 'smokescreen', 1), ('charizard', 'smokescreen', 13), ('gengar', 'destiny-bond', 48), ('meowth', 'slash', 46), ('persian', 'slash', 53) $$, 'Emerald has its own levels, not FireRed / LeafGreen''s');
SELECT
    results_eq ($$
        SELECT
            form::text, MOVE::text, game::text FROM learn
            WHERE
                method = 'tutor'
                AND game IN ('frlg', 'emerald')
                AND (form, MOVE) IN (('doduo', 'endure'), ('phanpy', 'sleep-talk'), ('delibird', 'sky-attack'))
        ORDER BY form $$, $$
        VALUES ('doduo', 'endure', 'emerald'), ('phanpy', 'sleep-talk', 'emerald') $$, 'Emerald''s tutor moves sit in Emerald only');
-- Diamond / Pearl / Platinum.
SELECT
    is_empty ($$
        SELECT
            form, game FROM learn
            WHERE
                MOVE = 'defog'
                AND game IN ('dp', 'platinum')
                AND form IN ('squirtle', 'gyarados', 'tyranitar', 'relicanth', 'shellder', 'lanturn') $$, 'Pokemon that cannot fly or blow do not learn Defog');
-- Sun / Moon.
SELECT
    is_empty ($$
        SELECT
            form, MOVE FROM learn
            WHERE
                game = 'sm'
                AND method = 'egg'
            EXCEPT
            SELECT
                form, MOVE FROM learn
                WHERE
                    game = 'usum'
                    AND method = 'egg' $$, 'Every Sun / Moon egg move is one in Ultra Sun / Ultra Moon too');
SELECT
    results_eq ($$
        SELECT
            form::text, MOVE::text, game::text FROM learn
            WHERE
                method = 'egg'
                AND game IN ('sm', 'usum')
                AND (form, MOVE) IN (('sandshrew', 'hone-claws'), ('spinarak', 'lunge'), ('chimecho', 'perish-song'), ('blitzle', 'feint'), ('spritzee', 'nasty-plot'))
        ORDER BY form $$, $$
        VALUES ('blitzle', 'feint', 'usum'), ('chimecho', 'perish-song', 'usum'), ('sandshrew', 'hone-claws', 'usum'), ('spinarak', 'lunge', 'usum'), ('spritzee', 'nasty-plot', 'usum') $$, 'Egg moves new in Ultra Sun / Ultra Moon are not in Sun / Moon');
-- Brilliant Diamond / Shining Pearl.
SELECT
    results_eq ($$
        SELECT
            MOVE::text, count(*)::integer FROM learn
            WHERE
                game = 'bdsp'
                AND method = 'tutor' GROUP BY MOVE ORDER BY MOVE $$, $$
            VALUES ('blast-burn', 4), ('draco-meteor', 20), ('frenzy-plant', 4), ('hydro-cannon', 4) $$, 'Brilliant Diamond / Shining Pearl have their four tutor moves');
-- Single rows in other games.
SELECT
    results_eq ($$
        SELECT
            form::text, MOVE::text, game::text, method::text FROM learn
            WHERE (form, MOVE, game) IN (('pidgey', 'steel-wing', 'crystal'), ('tympole', 'sleep-talk', 'bw'), ('wormadam-sandy', 'rollout', 'hgss'), ('magby', 'focus-punch', 'sv'), ('shinx', 'night-slash', 'sv'), ('mimikyu', 'surf', 'sm'), ('mimikyu', 'surf', 'usum'), ('meowth', 'dream-eater', 'lgpe'), ('kricketune', 'taunt', 'dp'))
    ORDER BY form $$, $$
    VALUES ('magby', 'focus-punch', 'sv', 'egg'), ('pidgey', 'steel-wing', 'crystal', 'tm'), ('shinx', 'night-slash', 'sv', 'egg'), ('tympole', 'sleep-talk', 'bw', 'egg'), ('wormadam-sandy', 'rollout', 'hgss', 'tutor') $$, 'Single learnset rows follow their game');
SELECT
    results_eq ($$
        SELECT
            MOVE::text FROM learn
            WHERE
                form = 'spritzee'
                AND game = 'swsh'
                AND level = 9 $$, $$
            VALUES ('draining-kiss') $$, 'Spritzee learns Draining Kiss at 9 in Sword / Shield');
SELECT
    results_eq ($$
        SELECT
            method::text, count(*)::integer FROM learn
            WHERE
                form = 'porygon2'
                AND game = 'pla' GROUP BY method ORDER BY method $$, $$
            VALUES ('level_up', 8), ('tutor', 14) $$, 'Porygon2 has its Legends: Arceus moves');
-- Legends: Z-A.
SELECT
    results_eq ($$
        SELECT
            game::text, count(*)::integer FROM learn
            WHERE
                method = 'reminder'
                AND game IN ('za', 'za-md')
            GROUP BY game ORDER BY game $$, $$
            VALUES ('za', 111), ('za-md', 27) $$, 'Legends: Z-A has its Move Reminder moves');
SELECT
    is_empty ($$
        SELECT
            reminder.form, reminder.move FROM learn AS reminder
            JOIN learn AS other ON other.form = reminder.form
                AND other.move = reminder.move
                AND other.game IN ('za', 'za-md')
                AND other.method IN ('level_up', 'evolution')
            WHERE
                reminder.method = 'reminder'
                AND reminder.game IN ('za', 'za-md') $$, 'A Move Reminder move is one the Pokemon gets no other way by level');
SELECT
    results_eq ($$
        SELECT
            form::text, MOVE::text, level FROM learn
            WHERE
                game IN ('za', 'za-md')
                AND method = 'level_up'
                AND (form, MOVE) IN (('aron', 'metal-claw'), ('swablu', 'disarming-voice'), ('ekans', 'poison-sting'), ('kangaskhan', 'growl'), ('machop', 'focus-energy'), ('tyrunt', 'roar'), ('pichu', 'thunder-wave'), ('audino', 'disarming-voice'))
        ORDER BY form $$, $$
        VALUES ('aron', 'metal-claw', 4), ('audino', 'disarming-voice', 4), ('ekans', 'poison-sting', 4), ('kangaskhan', 'growl', 4), ('machop', 'focus-energy', 4), ('pichu', 'thunder-wave', 4), ('swablu', 'disarming-voice', 4), ('tyrunt', 'roar', 4) $$, 'Second moves come at level 4 in Legends: Z-A');
SELECT
    results_eq ($$
        SELECT
            form::text, game::text, method::text, level FROM learn
            WHERE
                MOVE = 'light-of-ruin' ORDER BY form $$, $$
            VALUES ('floette-eternal-flower', 'za', 'level_up', 50) $$, 'Only Eternal Flower Floette learns Light of Ruin');
SELECT
    results_eq ($$
        SELECT
            form::text, MOVE::text, level FROM learn
            WHERE
                game IN ('za', 'za-md')
                AND method = 'level_up'
                AND form IN ('meowstic', 'meowstic-female', 'foongus', 'amoonguss')
                AND MOVE IN ('shadow-ball', 'wish', 'growth', 'growl')
            ORDER BY form $$, $$
            VALUES ('amoonguss', 'growth', 1), ('foongus', 'growth', 1), ('meowstic', 'wish', 50), ('meowstic-female', 'shadow-ball', 40) $$, 'Male and female Meowstic have their own lists, and Foongus learns Growth');
SELECT
    is_empty ($$
        SELECT
            form, MOVE FROM learn
            WHERE
                game IN ('za', 'za-md')
                AND ((form = 'mr-mime'
                    AND MOVE IN ('ice-shard', 'freeze-dry', 'ice-beam', 'blizzard'))
                OR (form = 'toxtricity'
                    AND MOVE = 'parabolic-charge')
                OR (form = 'floette'
                    AND MOVE = 'hyper-beam')) $$, 'No Pokemon keeps another form''s moves in Legends: Z-A');
SELECT
    results_eq ($$
        SELECT
            form::text, MOVE::text, level FROM learn
            WHERE
                game = 'za-md'
                AND method = 'level_up'
                AND form IN ('mr-mime', 'galarian-mr-mime', 'toxtricity', 'toxtricity-low-key')
                AND MOVE IN ('ice-shard', 'zap-cannon', 'parabolic-charge')
            ORDER BY form $$, $$
            VALUES ('galarian-mr-mime', 'ice-shard', 1), ('toxtricity', 'zap-cannon', 50), ('toxtricity-low-key', 'parabolic-charge', 50) $$, 'Galarian Mr. Mime and Low Key Toxtricity have their own lists in Legends: Z-A');
-- Second pass: what still differed from the games' own data.
SELECT
    results_eq ($$ SELECT DISTINCT
            game::text FROM learn
            WHERE
                method = 'tutor'
                AND MOVE = 'headbutt' ORDER BY game $$, $$
            VALUES ('hgss') $$, 'Headbutt is a tutor move in HeartGold / SoulSilver only');
SELECT
    results_eq ($$
        SELECT
            form::text, game::text FROM learn
            WHERE
                method = 'tutor'
                AND ((form LIKE 'wormadam%'
                    AND MOVE = 'rollout')
                OR (form LIKE 'meowstic%'
                    AND MOVE = 'helping-hand'))
        ORDER BY form, game $$, $$
        VALUES ('meowstic', 'oras'), ('meowstic', 'usum'), ('meowstic-female', 'usum'), ('wormadam-sandy', 'hgss'), ('wormadam-sandy', 'platinum') $$, 'Sandy Wormadam learns Rollout from the Platinum tutor, and female Meowstic gets Helping Hand only in Ultra Sun / Ultra Moon');
SELECT
    results_eq ($$
        SELECT
            form::text, MOVE::text FROM learn
            WHERE
                game = 'b2w2'
                AND method = 'tutor'
                AND ((form LIKE 'deoxys%'
                    AND MOVE IN ('fire-punch', 'ice-punch', 'thunder-punch', 'icy-wind', 'knock-off'))
                OR (form LIKE 'giratina%'
                    AND MOVE = 'pain-split')
                OR (form LIKE 'shaymin%'
                    AND MOVE IN ('endeavor', 'earth-power')))
        ORDER BY form, MOVE $$, $$
        VALUES ('deoxys', 'fire-punch'), ('deoxys', 'ice-punch'), ('deoxys', 'icy-wind'), ('deoxys', 'knock-off'), ('deoxys', 'thunder-punch'), ('deoxys-defense', 'knock-off'), ('deoxys-speed', 'fire-punch'), ('deoxys-speed', 'ice-punch'), ('deoxys-speed', 'knock-off'), ('deoxys-speed', 'thunder-punch'), ('giratina', 'pain-split'), ('shaymin', 'earth-power'), ('shaymin', 'endeavor') $$, 'A form has only its own tutor moves in Black 2 / White 2');
SELECT
    results_eq ($$
        SELECT
            form::text, game::text FROM learn
            WHERE
                method = 'egg'
                AND MOVE = 'power-up-punch'
                AND form IN ('munchlax', 'snorlax')
            ORDER BY form, game $$, $$
            VALUES ('snorlax', 'bdsp'), ('snorlax', 'usum') $$, 'Power-Up Punch is Snorlax''s egg move, not Munchlax''s');
SELECT
    is_empty ($$
        SELECT
            form, MOVE FROM learn
            WHERE
                method = 'egg'
                AND game = 'platinum'
                AND (form, MOVE) IN (('marill', 'encore'), ('marill', 'fake-tears'), ('marill', 'sing'), ('marill', 'slam'), ('marill', 'tickle'), ('chansey', 'last-resort'), ('chimecho', 'recover'), ('mantine', 'signal-beam'), ('mr-mime', 'charm'), ('mr-mime', 'healing-wish'), ('roselia', 'extrasensory'), ('snorlax', 'zen-headbutt')) $$, 'Through Ultra Sun / Ultra Moon an incense baby''s egg moves sit on the baby, not on its parent');
SELECT
    results_eq ($$
        SELECT
            game::text, count(*)::int FROM learn
            WHERE
                method = 'egg'
                AND form = 'marill'
                AND game IN ('rs', 'platinum', 'usum')
            GROUP BY game ORDER BY game $$, $$
            VALUES ('platinum', 11), ('rs', 8), ('usum', 13) $$, 'Marill keeps its own egg moves');
SELECT
    results_eq ($$
        SELECT
            form::text, MOVE::text, method::text, level FROM learn
            WHERE
                game = 'bdsp'
                AND form LIKE 'wormadam-%'
                AND MOVE IN ('rock-blast', 'fissure', 'razor-leaf', 'metal-burst', 'iron-head', 'earthquake', 'flash-cannon', 'bullet-seed')
            ORDER BY form, MOVE, method $$, $$
            VALUES ('wormadam-sandy', 'earthquake', 'tm', NULL), ('wormadam-sandy', 'fissure', 'level_up', 47), ('wormadam-sandy', 'rock-blast', 'level_up', 26), ('wormadam-trash', 'flash-cannon', 'tm', NULL), ('wormadam-trash', 'iron-head', 'level_up', 47), ('wormadam-trash', 'metal-burst', 'level_up', 26), ('wormadam-trash', 'metal-burst', 'starting_move', NULL) $$, 'Sandy and Trash Wormadam have their own lists in Brilliant Diamond / Shining Pearl');
SELECT
    is_empty ($$
        SELECT
            pokemon_forms.slug FROM reference.pokemon_training_attributes
            JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_training_attributes.form_id
            WHERE
                pokemon_forms.species_id = 774
                AND pokemon_forms.slug <> 'minior'
                AND (catch_rate <> 255
                    OR base_experience <> 175
                    OR ev_attack <> 1
                    OR ev_defense <> 0) $$, 'Every Minior core has the core''s catch rate, experience and EVs');
SELECT
    is_empty ($$
        SELECT
            earlier.form, earlier.move, earlier.game FROM learn AS earlier
            JOIN reference.pokemon_forms AS from_form ON from_form.slug = earlier.form
            JOIN reference.pokemon_evolution_edges ON pokemon_evolution_edges.from_form_id = from_form.id
            JOIN reference.pokemon_forms AS to_form ON to_form.id = pokemon_evolution_edges.to_form_id
            WHERE
                earlier.method = 'egg'
                AND earlier.game IN ('swsh', 'bdsp', 'sv')
                AND EXISTS (
                    SELECT
                    FROM learn
                    WHERE
                        learn.form = to_form.slug
                        AND learn.game = earlier.game
                        AND learn.method = 'egg')
                AND NOT EXISTS (
                    SELECT
                    FROM learn
                    WHERE
                        learn.form = to_form.slug
                        AND learn.game = earlier.game
                        AND learn.method = 'egg'
                        AND learn.move = earlier.move) $$, 'From Sword / Shield on an evolved Pokemon lists its earlier stage''s egg moves');
SELECT
    results_eq ($$
        SELECT
            pokemon_forms.slug::text, pokemon_training_attributes.base_experience FROM reference.pokemon_training_attributes
            JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_training_attributes.form_id
            JOIN reference.version_groups ON version_groups.id = pokemon_training_attributes.version_group_start_id
            WHERE
                version_groups.slug = 'za'
                AND pokemon_forms.slug IN ('mega-mawile', 'mega-medicham')
            ORDER BY pokemon_forms.slug $$, $$
            VALUES ('mega-mawile', 183), ('mega-medicham', 193) $$, 'Mega Mawile and Mega Medicham give their own experience in Legends: Z-A');
SELECT
    *
FROM
    finish ();
ROLLBACK;

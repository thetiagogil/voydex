CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Where Pokémon are found in Red / Blue to Sword / Shield was compared
-- with each game's own data (#575). One check for each block of fixes, so a
-- row that came back would fail here.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (59);
CREATE TEMP VIEW enc AS
SELECT
    version_groups.slug AS vg,
    games.slug AS game,
    locations.slug AS place,
    encounter_ways.slug AS way,
    pokemon_forms.slug AS form,
    pokemon_encounters.level_min,
    pokemon_encounters.level_max,
    pokemon_encounters.condition
FROM
    reference.pokemon_encounters
    JOIN reference.version_groups ON version_groups.id = pokemon_encounters.version_group_id
    LEFT JOIN reference.games ON games.id = pokemon_encounters.game_id
    JOIN reference.locations ON locations.id = pokemon_encounters.location_id
    JOIN reference.encounter_ways ON encounter_ways.id = pokemon_encounters.encounter_way_id
    JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_encounters.form_id;
-- Gold / Silver / Crystal fishing and trees.
SELECT
    is_empty ($$
        SELECT
            vg, way FROM enc
            WHERE
                vg IN ('gs', 'crystal')
                AND place = 'johto-route-45'
                AND way LIKE '%rod'
                AND level_max <> 10 $$, 'Every rod on Gold / Silver / Crystal Route 45 gives Lv 10');
SELECT
    results_eq ($$
        SELECT
            place::text, way::text, form::text, level_min, level_max FROM enc
            WHERE
                vg = 'gs'
                AND place IN ('kanto-cerulean-city', 'kanto-route-4')
                AND way LIKE '%rod' ORDER BY place, way, form $$, $$
            VALUES ('kanto-cerulean-city', 'good-rod', 'goldeen', 20, 20), ('kanto-cerulean-city', 'good-rod', 'magikarp', 20, 20), ('kanto-cerulean-city', 'old-rod', 'goldeen', 10, 10), ('kanto-cerulean-city', 'old-rod', 'magikarp', 10, 10), ('kanto-cerulean-city', 'super-rod', 'goldeen', 40, 40), ('kanto-cerulean-city', 'super-rod', 'magikarp', 40, 40), ('kanto-cerulean-city', 'super-rod', 'seaking', 40, 40), ('kanto-route-4', 'good-rod', 'goldeen', 20, 20), ('kanto-route-4', 'good-rod', 'magikarp', 20, 20), ('kanto-route-4', 'old-rod', 'goldeen', 10, 10), ('kanto-route-4', 'old-rod', 'magikarp', 10, 10), ('kanto-route-4', 'super-rod', 'goldeen', 40, 40), ('kanto-route-4', 'super-rod', 'magikarp', 40, 40), ('kanto-route-4', 'super-rod', 'seaking', 40, 40) $$, 'Gold / Silver Cerulean City and Route 4 fish from a lake, not the sea');
SELECT
    results_eq ($$
        SELECT
            place::text, way::text, form::text, level_min, level_max FROM enc
            WHERE (vg = 'crystal'
                AND place = 'kanto-cerulean-city'
                AND way = 'surfing')
            OR (vg = 'crystal'
                AND place = 'kanto-route-24'
                AND form = 'venonat')
            OR (vg = 'crystal'
                AND place = 'kanto-tohjo-falls'
                AND form = 'golbat')
        ORDER BY place, form $$, $$
        VALUES ('kanto-cerulean-city', 'surfing', 'goldeen', 5, 14), ('kanto-cerulean-city', 'surfing', 'seaking', 10, 14), ('kanto-route-24', 'tall-grass', 'venonat', 10, 10), ('kanto-tohjo-falls', 'cave', 'golbat', 24, 24) $$, 'Crystal Cerulean City surfing, Route 24 Venonat and Tohjo Falls Golbat take the game levels');
SELECT
    is_empty ($$
        SELECT
            vg FROM enc
            WHERE
                place = 'johto-national-park'
                AND way LIKE '%rod' $$, 'National Park has no fishing');
SELECT
    is_empty ($$
        SELECT
            vg, place, form FROM enc
            WHERE
                vg IN ('gs', 'crystal')
                AND place IN ('johto-route-45', 'johto-route-46')
                AND way = 'headbutt'
                AND (level_min, level_max) <> (10, 10) $$, 'Headbutt trees on Routes 45 and 46 give Lv 10');
SELECT
    IS (count(*)::int,
        17,
        'Bug-Catching Contest Pokémon say so')
FROM
    enc
WHERE
    vg IN ('gs', 'crystal')
    AND place = 'johto-national-park'
    AND condition = 'During the Bug-Catching Contest';
-- Set encounters.
SELECT
    results_eq ($$
        SELECT
            vg::text, place::text, form::text, level_min FROM enc
            WHERE
                way = 'special'
                AND vg IN ('rb', 'yellow', 'gs', 'crystal')
                AND form IN ('moltres', 'voltorb', 'gyarados', 'geodude', 'koffing')
            ORDER BY vg, place, form $$, $$
            VALUES ('crystal', 'johto-lake-of-rage', 'gyarados', 30), ('crystal', 'johto-team-rocket-hq', 'geodude', 21), ('crystal', 'johto-team-rocket-hq', 'koffing', 21), ('crystal', 'johto-team-rocket-hq', 'voltorb', 23), ('gs', 'johto-lake-of-rage', 'gyarados', 30), ('gs', 'johto-team-rocket-hq', 'geodude', 21), ('gs', 'johto-team-rocket-hq', 'koffing', 21), ('gs', 'johto-team-rocket-hq', 'voltorb', 23), ('rb', 'kanto-power-plant', 'voltorb', 40), ('rb', 'kanto-victory-road', 'moltres', 50), ('yellow', 'kanto-power-plant', 'voltorb', 40), ('yellow', 'kanto-victory-road', 'moltres', 50) $$, 'Red / Blue to Crystal list the Pokémon you meet once on the map');
SELECT
    results_eq ($$
        SELECT
            vg::text, place::text, form::text, level_min FROM enc
            WHERE
                way = 'special'
                AND vg IN ('rs', 'emerald', 'frlg')
                AND form IN ('regirock', 'regice', 'registeel', 'kecleon', 'voltorb', 'groudon', 'kyogre', 'sudowoodo', 'hypno')
                AND coalesce(game, '')
                NOT IN ('ruby', 'sapphire')
            ORDER BY vg, place, form $$, $$
            VALUES ('emerald', 'hoenn-ancient-tomb', 'registeel', 40), ('emerald', 'hoenn-battle-frontier-generation-iii', 'sudowoodo', 40), ('emerald', 'hoenn-desert-ruins', 'regirock', 40), ('emerald', 'hoenn-island-cave', 'regice', 40), ('emerald', 'hoenn-marine-cave', 'kyogre', 70), ('emerald', 'hoenn-new-mauville', 'voltorb', 25), ('emerald', 'hoenn-route-119', 'kecleon', 30), ('emerald', 'hoenn-route-120', 'kecleon', 30), ('emerald', 'hoenn-terra-cave', 'groudon', 70), ('frlg', 'kanto-berry-forest', 'hypno', 30), ('rs', 'hoenn-ancient-tomb', 'registeel', 40), ('rs', 'hoenn-desert-ruins', 'regirock', 40), ('rs', 'hoenn-island-cave', 'regice', 40), ('rs', 'hoenn-new-mauville', 'voltorb', 25), ('rs', 'hoenn-route-119', 'kecleon', 30), ('rs', 'hoenn-route-120', 'kecleon', 30) $$, 'Ruby / Sapphire, FireRed / LeafGreen and Emerald list the Pokémon you meet once on the map');
SELECT
    results_eq ($$
        SELECT
            vg::text, coalesce(game, '')::text, form::text FROM enc
            WHERE
                form = 'electrode'
                AND vg IN ('rs', 'emerald')
                AND place IN ('hoenn-team-magma-hideout', 'hoenn-magma-hideout-jagged-pass')
            ORDER BY vg $$, $$
            VALUES ('rs', 'ruby', 'electrode') $$, 'The Magma Hideout Electrode is in Ruby only');
SELECT
    results_eq ($$
        SELECT
            vg::text, coalesce(game, '')::text, place::text, form::text, level_min FROM enc
            WHERE
                vg IN ('dp', 'platinum')
                AND way = 'special'
                AND form IN ('giratina', 'dialga', 'palkia')
            ORDER BY vg, form, game $$, $$
            VALUES ('dp', 'diamond', 'sinnoh-spear-pillar', 'dialga', 47), ('dp', '', 'sinnoh-turnback-cave', 'giratina', 70), ('dp', 'pearl', 'sinnoh-spear-pillar', 'palkia', 47), ('platinum', '', 'sinnoh-spear-pillar', 'dialga', 70), ('platinum', '', 'sinnoh-turnback-cave', 'giratina', 47), ('platinum', '', 'sinnoh-spear-pillar', 'palkia', 70) $$, 'Diamond / Pearl and Platinum list their set legendaries');
SELECT
    results_eq ($$
        SELECT
            vg::text, coalesce(game, '')::text, place::text, form::text, level_min FROM enc
            WHERE
                vg = 'hgss'
                AND way = 'special'
                AND form IN ('gyarados', 'electrode', 'voltorb', 'geodude', 'koffing', 'rayquaza', 'kyogre', 'groudon')
            ORDER BY place, form $$, $$
            VALUES ('hgss', 'soulsilver', 'johto-embedded-tower', 'groudon', 50), ('hgss', 'heartgold', 'johto-embedded-tower', 'kyogre', 50), ('hgss', '', 'johto-embedded-tower', 'rayquaza', 50), ('hgss', '', 'johto-lake-of-rage', 'gyarados', 30), ('hgss', '', 'johto-team-rocket-hq', 'electrode', 23), ('hgss', '', 'johto-team-rocket-hq', 'geodude', 21), ('hgss', '', 'johto-team-rocket-hq', 'koffing', 21), ('hgss', '', 'johto-team-rocket-hq', 'voltorb', 23) $$, 'HeartGold / SoulSilver list the Pokémon you meet once on the map');
SELECT
    results_eq ($$
        SELECT
            vg::text, coalesce(game, '')::text, place::text, form::text, level_min, condition::text FROM enc
            WHERE
                vg IN ('bw', 'b2w2')
                AND way = 'special'
                AND form IN ('terrakion', 'musharna', 'darmanitan', 'foongus', 'amoonguss', 'jellicent', 'victini', 'haxorus')
                AND coalesce(condition, '')
                NOT LIKE 'After a Memory Link%' ORDER BY vg, place, form, game $$, $$
            VALUES ('b2w2', '', 'unova-nature-preserve', 'haxorus', 60, 'Always Shiny'), ('b2w2', '', 'unova-route-11', 'amoonguss', 43, NULL), ('b2w2', '', 'unova-route-22', 'amoonguss', 47, NULL), ('b2w2', '', 'unova-route-22', 'terrakion', 45, NULL), ('b2w2', '', 'unova-route-23', 'amoonguss', 56, NULL), ('b2w2', '', 'unova-route-6', 'foongus', 29, NULL), ('b2w2', 'black-2', 'unova-undella-bay', 'jellicent', 40, 'On Mondays'), ('b2w2', 'white-2', 'unova-undella-bay', 'jellicent', 40, 'On Thursdays'), ('bw', '', 'unova-desert-resort', 'darmanitan', 35, NULL), ('bw', '', 'unova-dreamyard', 'musharna', 50, 'On Fridays'), ('bw', '', 'unova-liberty-garden', 'victini', 15, 'Event only'), ('bw', '', 'unova-route-10', 'amoonguss', 40, NULL), ('bw', '', 'unova-route-10', 'foongus', 30, NULL), ('bw', '', 'unova-route-6', 'foongus', 20, NULL), ('bw', '', 'unova-victory-road-black-and-white', 'terrakion', 42, NULL) $$, 'Black / White and Black 2 / White 2 list the Pokémon you meet once on the map');
-- Event only.
SELECT
    results_eq ($$
        SELECT
            vg::text, coalesce(game, '')::text, place::text, form::text FROM enc
            WHERE
                condition LIKE 'Event only%' ORDER BY vg, place, form, game $$, $$
            VALUES ('bdsp', '', 'sinnoh-flower-paradise', 'shaymin'), ('bdsp', '', 'sinnoh-newmoon-island', 'darkrai'), ('bw', '', 'unova-liberty-garden', 'victini'), ('crystal', '', 'johto-ilex-forest', 'celebi'), ('emerald', '', 'hoenn-faraway-island', 'mew'), ('emerald', '', 'hoenn-southern-island', 'latias'), ('emerald', '', 'hoenn-southern-island', 'latios'), ('emerald', '', 'kanto-birth-island', 'deoxys-speed'), ('emerald', '', 'kanto-navel-rock', 'ho-oh'), ('emerald', '', 'kanto-navel-rock', 'lugia'), ('frlg', 'firered', 'kanto-birth-island', 'deoxys-attack'), ('frlg', 'leafgreen', 'kanto-birth-island', 'deoxys-defense'), ('frlg', '', 'kanto-navel-rock', 'ho-oh'), ('frlg', '', 'kanto-navel-rock', 'lugia'), ('hgss', '', 'johto-ilex-forest', 'pichu-spiky-eared'), ('hgss', '', 'johto-sinjoh-ruins', 'dialga'), ('hgss', '', 'johto-sinjoh-ruins', 'giratina'), ('hgss', '', 'johto-sinjoh-ruins', 'palkia'), ('hgss', 'soulsilver', 'kanto-pewter-city', 'latias'), ('hgss', 'heartgold', 'kanto-pewter-city', 'latios'), ('platinum', '', 'sinnoh-flower-paradise', 'shaymin'), ('platinum', '', 'sinnoh-iceberg-ruins', 'regice'), ('platinum', '', 'sinnoh-iron-ruins', 'registeel'), ('platinum', '', 'sinnoh-newmoon-island', 'darkrai'), ('platinum', '', 'sinnoh-rock-peak-ruins', 'regirock'), ('rs', 'ruby', 'hoenn-southern-island', 'latias'), ('rs', 'sapphire', 'hoenn-southern-island', 'latios') $$, 'Pokémon you only get from an event item say Event only');
-- Ruby / Sapphire / Emerald copies.
SELECT
    is_empty ($$
        SELECT
            vg FROM enc
            WHERE (vg IN ('rs', 'emerald')
                AND place = 'hoenn-underwater')
            OR (place = 'hoenn-route-130'
                AND form = 'wynaut') $$, 'The dive Pokémon and Wynaut have one row each');
-- Diamond / Pearl / Platinum.
SELECT
    results_eq ($$
        SELECT
            vg::text, place::text, way::text, form::text, level_min, level_max FROM enc
            WHERE (vg = 'dp'
                AND place = 'sinnoh-route-207'
                AND form = 'stantler')
            OR (vg = 'platinum'
                AND ((place = 'sinnoh-route-205'
                    AND form = 'whiscash'
                    AND way = 'super-rod')
                OR (place = 'sinnoh-valor-lakefront'
                    AND form IN ('nidorina', 'nidorino')
                    AND way = 'poke-radar')
                OR (place = 'sinnoh-eterna-forest'
                    AND form IN ('kricketot', 'budew'))
                OR (place = 'sinnoh-route-201'
                    AND form = 'bidoof')))
    ORDER BY vg, place, form $$, $$
    VALUES ('dp', 'sinnoh-route-207', 'poke-radar', 'stantler', 6, 7), ('platinum', 'sinnoh-eterna-forest', 'tall-grass', 'budew', 10, 12), ('platinum', 'sinnoh-eterna-forest', 'tall-grass', 'kricketot', 10, 12), ('platinum', 'sinnoh-route-201', 'tall-grass', 'bidoof', 2, 3), ('platinum', 'sinnoh-route-205', 'super-rod', 'whiscash', 30, 55), ('platinum', 'sinnoh-valor-lakefront', 'poke-radar', 'nidorina', 27, 28), ('platinum', 'sinnoh-valor-lakefront', 'poke-radar', 'nidorino', 27, 28) $$, 'Diamond / Pearl and Platinum take the game levels');
SELECT
    is_empty ($$
        SELECT
            vg FROM enc
            WHERE
                vg = 'platinum'
                AND place = 'sinnoh-turnback-cave'
                AND way = 'dual-slot'
                AND form = 'dusclops' $$, 'Platinum Turnback Cave has no GBA-slot Dusclops');
SELECT
    results_eq ($$
        SELECT
            vg::text, count(*)::int FROM enc
            WHERE
                place = 'sinnoh-floaroma-meadow'
                AND way = 'honey-tree'
                AND (level_min, level_max) = (5, 15)
            GROUP BY vg ORDER BY vg $$, $$
            VALUES ('bdsp', 9), ('dp', 9), ('platinum', 7) $$, 'Floaroma Meadow has its honey trees');
SELECT
    is_empty ($$
        SELECT
            vg, place, form FROM enc
            WHERE
                way = 'dual-slot'
                AND coalesce(condition, '')
                NOT LIKE '%GBA slot' $$, 'Every GBA-slot row names the game in the slot');
-- HeartGold / SoulSilver.
SELECT
    results_eq ($$
        SELECT
            place::text, way::text, coalesce(game, '')::text, form::text, level_min, level_max, coalesce(condition, '')::text FROM enc
            WHERE
                vg = 'hgss'
                AND ((place = 'johto-route-29'
                    AND form IN ('plusle', 'minun', 'sentret'))
                OR (place = 'johto-route-42'
                    AND form = 'linoone')
                OR (place = 'johto-route-41'
                    AND form = 'tentacool'
                    AND way = 'surfing')
                OR (place = 'kanto-route-26'
                    AND form = 'doduo')
                OR (place = 'kanto-mt-moon'
                    AND form = 'geodude')
                OR (place = 'kanto-route-25'
                    AND form = 'venonat')
                OR (place = 'kanto-cerulean-cave'
                    AND form = 'poliwhirl'))
        ORDER BY place, form, way, game $$, $$
        VALUES ('johto-route-29', 'radio', '', 'minun', 3, 3, ''), ('johto-route-29', 'radio', '', 'plusle', 2, 3, ''), ('johto-route-29', 'tall-grass', 'heartgold', 'sentret', 2, 3, 'Morning and day'), ('johto-route-29', 'tall-grass', 'soulsilver', 'sentret', 2, 4, 'Morning and day'), ('johto-route-41', 'surfing', 'heartgold', 'tentacool', 15, 25, ''), ('johto-route-41', 'surfing', 'soulsilver', 'tentacool', 10, 25, ''), ('johto-route-42', 'radio', 'heartgold', 'linoone', 14, 14, ''), ('johto-route-42', 'radio', 'soulsilver', 'linoone', 15, 15, ''), ('kanto-cerulean-cave', 'super-rod', '', 'poliwhirl', 40, 40, 'Morning and day'), ('kanto-mt-moon', 'cave', 'heartgold', 'geodude', 8, 8, ''), ('kanto-mt-moon', 'cave', 'soulsilver', 'geodude', 8, 10, ''), ('kanto-route-25', 'tall-grass', '', 'venonat', 8, 8, 'Morning and night'), ('kanto-route-26', 'tall-grass', 'heartgold', 'doduo', 28, 30, 'Morning and day'), ('kanto-route-26', 'tall-grass', 'soulsilver', 'doduo', 28, 30, '') $$, 'HeartGold / SoulSilver take each version''s own levels and times');
SELECT
    results_eq ($$
        SELECT
            place::text, way::text, form::text, level_min, level_max FROM enc
            WHERE
                vg = 'hgss'
                AND ((place = 'johto-national-park'
                    AND form IN ('silcoon', 'cascoon'))
                OR (place = 'johto-azalea-town'
                    AND form = 'heracross'
                    AND way = 'headbutt')
                OR (place = 'johto-route-35'
                    AND way = 'headbutt'
                    AND form IN ('exeggcute', 'hoothoot', 'pineco')))
        ORDER BY place, form $$, $$
        VALUES ('johto-azalea-town', 'headbutt', 'heracross', 3, 5), ('johto-national-park', 'tall-grass', 'cascoon', 24, 36), ('johto-national-park', 'tall-grass', 'silcoon', 24, 36), ('johto-route-35', 'headbutt', 'exeggcute', 10, 14), ('johto-route-35', 'headbutt', 'hoothoot', 10, 14), ('johto-route-35', 'headbutt', 'pineco', 10, 11) $$, 'HeartGold / SoulSilver contest and Headbutt levels match the game');
SELECT
    results_eq ($$
        SELECT
            place::text, way::text, form::text, level_min, level_max FROM enc
            WHERE
                vg = 'hgss'
                AND ((place = 'johto-mt-silver-cave'
                    AND way = 'super-rod'
                    AND form IN ('goldeen', 'magikarp'))
                OR (place = 'kanto-viridian-forest'
                    AND way = 'headbutt'
                    AND form = 'noctowl'))
        ORDER BY place, form $$, $$
        VALUES ('johto-mt-silver-cave', 'super-rod', 'goldeen', 40, 40), ('johto-mt-silver-cave', 'super-rod', 'magikarp', 40, 40), ('kanto-viridian-forest', 'headbutt', 'noctowl', 5, 7) $$, 'Mt. Silver Cave fishing and Viridian Forest Noctowl are listed');
SELECT
    IS (count(*)::int,
        94,
        'Safari Zone Pokémon that need placed objects say so')
FROM
    enc
WHERE
    vg = 'hgss'
    AND place = 'johto-safari-zone'
    AND condition ILIKE '%after you place objects in the area';
-- Black / White and Black 2 / White 2.
SELECT
    results_eq ($$
        SELECT
            vg::text, coalesce(game, '')::text, place::text, way::text, form::text, level_min, level_max FROM enc
            WHERE (vg = 'bw'
                AND ((place = 'unova-abundant-shrine'
                    AND form = 'ninetales')
                OR (place = 'unova-dragonspiral-tower'
                    AND form = 'druddigon')
                OR (place = 'unova-relic-castle'
                    AND form IN ('sandslash', 'onix'))
                OR (place = 'unova-route-15'
                    AND form IN ('gligar', 'pupitar'))))
        OR (vg = 'b2w2'
            AND ((place = 'unova-floccesy-ranch'
                AND form = 'riolu')
            OR (place = 'unova-route-20'
                AND form IN ('patrat', 'purrloin'))
            OR (place = 'unova-route-3'
                AND form = 'stoutland')
            OR (place = 'unova-underground-ruins'
                AND form = 'boldore')
            OR (place = 'unova-strange-house'
                AND form = 'duosion')))
ORDER BY vg, place, form, way $$, $$
VALUES ('b2w2', '', 'unova-floccesy-ranch', 'tall-grass', 'riolu', 5, 7), ('b2w2', '', 'unova-route-20', 'tall-grass', 'patrat', 3, 10), ('b2w2', '', 'unova-route-20', 'tall-grass', 'purrloin', 3, 11), ('b2w2', '', 'unova-route-3', 'shaking', 'stoutland', 58, 58), ('b2w2', 'white-2', 'unova-strange-house', 'cave', 'duosion', 33, 34), ('b2w2', '', 'unova-underground-ruins', 'cave', 'boldore', 54, 56), ('bw', '', 'unova-abundant-shrine', 'shaking', 'ninetales', 50, 50), ('bw', '', 'unova-dragonspiral-tower', 'cave', 'druddigon', 30, 37), ('bw', '', 'unova-dragonspiral-tower', 'tall-grass', 'druddigon', 30, 37), ('bw', '', 'unova-relic-castle', 'cave', 'onix', 48, 49), ('bw', '', 'unova-relic-castle', 'cave', 'sandslash', 47, 49), ('bw', '', 'unova-route-15', 'tall-grass', 'gligar', 47, 57), ('bw', '', 'unova-route-15', 'tall-grass', 'pupitar', 48, 59) $$, 'Black / White and Black 2 / White 2 take the game levels');
SELECT
    results_eq ($$
        SELECT
            coalesce(game, '')::text, place::text, way::text, form::text FROM enc
            WHERE
                vg = 'b2w2'
                AND ((form = 'azumarill'
                    AND place = 'unova-abundant-shrine'
                    AND way = 'shaking')
                OR (form = 'palpitoad'
                    AND place = 'unova-moor-of-icirrus'
                    AND way = 'surfing')) $$, $$
        VALUES ('white-2', 'unova-abundant-shrine', 'shaking', 'azumarill') $$, 'Abundant Shrine shaking Azumarill is White 2 only and Moor of Icirrus has no surfing Palpitoad');
SELECT
    results_eq ($$
        SELECT
            vg::text, way::text, count(*)::int FROM enc
            WHERE
                vg IN ('bw', 'b2w2')
                AND condition ILIKE '%in rippling water' GROUP BY vg, way ORDER BY vg, way $$, $$
            VALUES ('b2w2', 'super-rod', 111), ('b2w2', 'surfing', 110), ('bw', 'super-rod', 71), ('bw', 'surfing', 59) $$, 'Pokémon only in rippling water are Surfing or Super Rod rows that say so');
SELECT
    results_eq ($$
        SELECT
            vg::text, count(*)::int FROM enc
            WHERE
                vg IN ('bw', 'b2w2')
                AND way = 'swarm' GROUP BY vg ORDER BY vg $$, $$
            VALUES ('b2w2', 23), ('bw', 21) $$, 'Unova swarms are Swarm rows');
SELECT
    is_empty ($$
        SELECT
            vg, place, form FROM enc
            WHERE
                place LIKE '%hidden-grotto%'
                AND level_min IS NOT NULL $$, 'Hidden Grottoes keep only their levelless rows');
SELECT
    results_eq ($$
        SELECT
            way::text, count(*)::int FROM enc
            WHERE
                place = 'unova-nature-preserve' GROUP BY way ORDER BY way $$, $$
            VALUES ('shaking', 3), ('special', 1), ('super-rod', 6), ('surfing', 6), ('tall-grass', 7) $$, 'Nature Preserve has its wild Pokémon');
SELECT
    IS (count(*)::int,
        14,
        'N''s Pokémon need a Memory Link')
FROM
    enc
WHERE
    vg = 'b2w2'
    AND way = 'special'
    AND condition = 'After a Memory Link with a Black or White save';
-- X / Y.
SELECT
    IS (count(*)::int,
        1,
        'Lost Hotel has one Rotom, on Tuesdays, and no form copies')
FROM
    enc
WHERE
    vg = 'xy'
    AND place = 'kalos-lost-hotel'
    AND form LIKE 'rotom%'
    AND condition = 'On Tuesdays';
SELECT
    results_eq ($$
        SELECT
            form::text, level_min, condition FROM enc
            WHERE
                vg = 'xy'
                AND place = 'kalos-sea-spirits-den' ORDER BY form $$, $$
            VALUES ('articuno', 70, 'If you chose Chespin, once it stops roaming Kalos'), ('moltres', 70, 'If you chose Froakie, once it stops roaming Kalos'), ('zapdos', 70, 'If you chose Fennekin, once it stops roaming Kalos') $$, 'The legendary bird settles in Sea Spirit''s Den by your starter');
SELECT
    results_eq ($$
        SELECT
            place::text, form::text, game::text, level_min FROM enc
            WHERE
                vg = 'xy'
                AND form IN ('mewtwo', 'xerneas', 'yveltal')
            ORDER BY form $$, $$
            VALUES ('kalos-unknown-dungeon', 'mewtwo', NULL, 70), ('kalos-team-flare-secret-hq', 'xerneas', 'x', 50), ('kalos-team-flare-secret-hq', 'yveltal', 'y', 50) $$, 'X / Y''s set legendary Pokémon are listed');
-- Omega Ruby / Alpha Sapphire.
SELECT
    is_empty ($$
        SELECT
            form FROM enc
            WHERE
                vg = 'oras'
                AND place = 'hoenn-underwater' $$, 'Omega Ruby / Alpha Sapphire keep dive Pokémon on their routes, not on an Underwater copy');
SELECT
    IS (count(*)::int,
        125,
        'Omega Ruby / Alpha Sapphire Pokémon found only as hidden Pokémon say so')
FROM
    enc
WHERE
    vg = 'oras'
    AND condition = 'Hidden Pokémon, after you catch or beat Groudon or Kyogre';
SELECT
    results_eq ($$
        SELECT
            place::text, way::text, form::text, level_min, level_max FROM enc
            WHERE
                vg = 'oras'
                AND place IN ('hoenn-route-118', 'hoenn-route-121')
                AND form IN ('electrike', 'kecleon', 'wingull', 'shuppet')
                AND way IN ('tall-grass', 'horde')
            ORDER BY place, way, form $$, $$
            VALUES ('hoenn-route-118', 'horde', 'electrike', 12, 12), ('hoenn-route-118', 'horde', 'kecleon', 12, 12), ('hoenn-route-118', 'horde', 'wingull', 12, 12), ('hoenn-route-118', 'tall-grass', 'electrike', 21, 24), ('hoenn-route-118', 'tall-grass', 'kecleon', 24, 24), ('hoenn-route-118', 'tall-grass', 'wingull', 22, 24), ('hoenn-route-121', 'horde', 'kecleon', 15, 15), ('hoenn-route-121', 'horde', 'shuppet', 15, 15), ('hoenn-route-121', 'horde', 'wingull', 15, 15), ('hoenn-route-121', 'tall-grass', 'kecleon', 30, 30), ('hoenn-route-121', 'tall-grass', 'shuppet', 27, 29) $$, 'Routes 118 and 121 keep hordes apart from tall grass');
SELECT
    IS (count(*)::int,
        21,
        'Omega Ruby / Alpha Sapphire''s set legendary Pokémon are at their places')
FROM
    enc
WHERE
    vg = 'oras'
    AND way = 'special'
    AND place IN ('hoenn-desert-ruins', 'hoenn-island-cave', 'hoenn-ancient-tomb', 'hoenn-trackless-forest', 'hoenn-nameless-cavern', 'hoenn-crescent-isle', 'hoenn-pathless-plain', 'hoenn-gnarled-den', 'hoenn-fabled-cave', 'hoenn-mossdeep-city', 'hoenn-new-mauville', 'hoenn-team-magma-hideout', 'hoenn-team-aqua-hideout');
-- Sun / Moon and Ultra Sun / Ultra Moon.
SELECT
    results_eq ($$
        SELECT
            vg::text, count(*)::int FROM enc
            WHERE
                condition LIKE 'Island Scan on %day%' GROUP BY vg ORDER BY vg $$, $$
            VALUES ('sm', 28), ('usum', 28) $$, 'Each Island Scan Pokémon names its day');
SELECT
    IS (count(*)::int,
        8,
        'Every Tapu waits at its ruins at Lv 60')
FROM
    enc
WHERE
    form LIKE 'tapu-%'
    AND way = 'special'
    AND level_min = 60
    AND place LIKE 'alola-ruins-of-%';
SELECT
    results_eq ($$
        SELECT
            place::text, form::text, game::text, level_min FROM enc
            WHERE
                vg = 'sm'
                AND form IN ('solgaleo', 'lunala', 'nihilego', 'buzzwole', 'pheromosa', 'xurkitree', 'celesteela', 'kartana', 'guzzlord', 'necrozma')
            ORDER BY form, place $$, $$
            VALUES ('alola-melemele-meadow', 'buzzwole', 'sun', 65), ('alola-haina-desert', 'celesteela', 'moon', 65), ('alola-malie-garden', 'celesteela', 'moon', 65), ('alola-resolution-cave', 'guzzlord', NULL, 70), ('alola-malie-garden', 'kartana', 'sun', 60), ('alola-route-17', 'kartana', 'sun', 60), ('alola-altar-of-the-moone', 'lunala', 'moon', 55), ('alola-ten-carat-hill', 'necrozma', NULL, 75), ('alola-digletts-tunnel', 'nihilego', NULL, 55), ('alola-wela-volcano-park', 'nihilego', NULL, 55), ('alola-verdant-cavern', 'pheromosa', 'moon', 60), ('alola-altar-of-the-sunne', 'solgaleo', 'sun', 55), ('alola-lush-jungle', 'xurkitree', NULL, 65), ('alola-memorial-hill', 'xurkitree', NULL, 65) $$, 'Sun / Moon''s legendary Pokémon and Ultra Beasts are at their places');
SELECT
    results_eq ($$
        SELECT
            place::text, count(*)::int FROM enc
            WHERE
                vg = 'usum'
                AND place LIKE 'alola-ultra-%'
                AND level_min = 60 GROUP BY place ORDER BY place $$, $$
            VALUES ('alola-ultra-crater', 1), ('alola-ultra-deep-sea', 1), ('alola-ultra-desert', 1), ('alola-ultra-forest', 1), ('alola-ultra-jungle', 1), ('alola-ultra-plant', 1), ('alola-ultra-ruin', 1), ('alola-ultra-space-wilds', 57) $$, 'Ultra Warp Ride lists every world and its Pokémon');
SELECT
    IS (count(*)::int,
        5,
        'Ultra Space Wilds names the legendary Pokémon that need two others in your party')
FROM
    enc
WHERE
    vg = 'usum'
    AND place = 'alola-ultra-space-wilds'
    AND condition LIKE '%in your party';
SELECT
    results_eq ($$
        SELECT
            place::text, form::text, level_min FROM enc
            WHERE
                vg = 'usum'
                AND way = 'gift'
                AND form IN ('poipole', 'pikachu')
            ORDER BY form $$, $$
            VALUES ('alola-heahea-city', 'pikachu', 40), ('alola-megalo-tower', 'poipole', 40) $$, 'Ultra Sun / Ultra Moon list Poipole and the surfing Pikachu');
-- Let's Go.
SELECT
    results_eq ($$
        SELECT
            way::text, count(*)::int, min(level_min), max(level_max)
            FROM enc
            WHERE
                vg = 'lgpe'
                AND place = 'kanto-route-20'
                AND way IN ('sky', 'surfing')
            GROUP BY way ORDER BY way $$, $$
            VALUES ('sky', 8, 3, 56), ('surfing', 5, 37, 44) $$, 'Let''s Go Route 20 has every flying Pokémon of the sea routes and its surf levels');
-- Brilliant Diamond / Shining Pearl.
SELECT
    results_eq ($$
        SELECT
            place::text, form::text, way::text, level_min, level_max FROM enc
            WHERE
                vg = 'bdsp'
                AND ((place = 'sinnoh-route-205'
                    AND form = 'pachirisu')
                OR (place = 'sinnoh-route-212'
                    AND form = 'seaking'
                    AND way = 'super-rod'))
        ORDER BY place $$, $$
        VALUES ('sinnoh-route-205'::text, 'pachirisu'::text, 'tall-grass'::text, 9, 11), ('sinnoh-route-212', 'seaking', 'super-rod', 20, 50) $$, 'Brilliant Diamond / Shining Pearl route levels follow the game');
SELECT
    results_eq ($$
        SELECT
            condition::text, count(*)::int, min(level_min)
            FROM enc
            WHERE
                vg = 'bdsp'
                AND way = 'cave'
                AND condition LIKE 'After you %' GROUP BY condition ORDER BY condition $$, $$
            VALUES ('After you can use Defog'::text, 38, 25), ('After you can use Strength', 47, 25), ('After you can use Waterfall', 15, 50), ('After you get the Icicle Badge', 37, 42), ('After you get the National Pokédex', 519, 58) $$, 'Grand Underground Pokémon say when they start to appear, and never show below that step''s level');
SELECT
    results_eq ($$
        SELECT
            level_min, level_max, condition::text FROM enc
            WHERE
                vg = 'bdsp'
                AND place = 'sinnoh-spacious-cave'
                AND form = 'rhydon' ORDER BY 1 $$, $$
            VALUES (58, 63, 'After you get the National Pokédex'::text) $$, 'Spacious Cave lists Rhydon like the other caves');
SELECT
    results_eq ($$
        SELECT
            count(*)::int, count(DISTINCT place)::int, min(level_min), max(level_max)
            FROM enc
            WHERE
                vg = 'bdsp'
                AND way = 'honey-tree' ORDER BY 1 $$, $$
            VALUES (162, 18, 5, 15) $$, 'Brilliant Diamond / Shining Pearl list every honey tree');
SELECT
    results_eq ($$
        SELECT
            count(*)::int, count(DISTINCT form)::int, min(level_min), max(level_max)
            FROM enc
            WHERE
                vg = 'bdsp'
                AND place = 'sinnoh-ramanas-park'
                AND way = 'special' ORDER BY 1 $$, $$
            VALUES (21, 17, 70, 70) $$, 'Ramanas Park lists every Pokémon of legend its slates call');
SELECT
    results_eq ($$
        SELECT
            place::text, form::text, coalesce(game, 'both')::text, level_min FROM enc
            WHERE
                vg = 'bdsp'
                AND way = 'special'
                AND place <> 'sinnoh-ramanas-park' ORDER BY form, game $$, $$
            VALUES ('sinnoh-hall-of-origin'::text, 'arceus'::text, 'both'::text, 80), ('sinnoh-lake-valor', 'azelf', 'both', 50), ('sinnoh-newmoon-island', 'darkrai', 'both', 50), ('sinnoh-spear-pillar', 'dialga', 'brilliant-diamond', 47), ('sinnoh-valley-windworks', 'drifloon', 'both', 22), ('sinnoh-turnback-cave', 'giratina', 'both', 70), ('sinnoh-stark-mountain', 'heatran', 'both', 70), ('sinnoh-spear-pillar', 'palkia', 'shining-pearl', 47), ('sinnoh-snowpoint-temple', 'regigigas', 'both', 70), ('sinnoh-old-chateau', 'rotom', 'both', 15), ('sinnoh-flower-paradise', 'shaymin', 'both', 30), ('sinnoh-route-209', 'spiritomb', 'both', 25), ('sinnoh-lake-acuity', 'uxie', 'both', 50) $$, 'Brilliant Diamond / Shining Pearl list their set encounters');
SELECT
    results_eq ($$
        SELECT
            vg::text, form::text, condition::text FROM enc
            WHERE
                vg IN ('dp', 'platinum', 'bdsp')
                AND way = 'special'
                AND form IN ('drifloon', 'regigigas')
            ORDER BY vg, form $$, $$
            VALUES ('bdsp'::text, 'drifloon'::text, 'On Fridays'::text), ('bdsp', 'regigigas', 'With Regirock, Regice and Registeel in your party'), ('dp', 'drifloon', 'On Fridays'), ('dp', 'regigigas', 'With Regirock, Regice and Registeel in your party'), ('platinum', 'drifloon', 'On Fridays'), ('platinum', 'regigigas', 'With Regirock, Regice and Registeel in your party') $$, 'Drifloon comes on Fridays and Regigigas needs the three Regis in Sinnoh');
-- Sword / Shield.
SELECT
    results_eq ($$
        SELECT
            place::text, form::text, level_min, level_max FROM enc
            WHERE (vg = 'swsh'
                AND way = 'tall-grass'
                AND ((place = 'galar-route-7'
                    AND form = 'liepard')
                OR (place = 'galar-route-9'
                    AND form = 'toxapex')))
        OR (vg = 'swsh-ct'
            AND way = 'overworld'
            AND place = 'galar-slippery-slope'
            AND form = 'trevenant')
    ORDER BY place $$, $$
    VALUES ('galar-route-7'::text, 'liepard'::text, 36, 41), ('galar-route-9', 'toxapex', 39, 43), ('galar-slippery-slope', 'trevenant', 63, 63) $$, 'Sword / Shield route levels follow the game');
SELECT
    is_empty ($$
        SELECT
            vg, place, form, game FROM enc
            WHERE
                vg LIKE 'swsh%'
                AND way NOT IN ('gift', 'trade', 'curry')
                AND ((form IN ('meowstic-female', 'indeedee-female')
                    AND game IS DISTINCT FROM 'shield')
                OR (form IN ('meowstic', 'indeedee')
                    AND game IS DISTINCT FROM 'sword')) $$, 'Meowstic and Indeedee are male in Sword and female in Shield');
SELECT
    is_empty ($$
        SELECT
            place, form FROM enc
            WHERE
                vg = 'swsh-ct'
                AND place IN ('galar-giants-bed', 'galar-roaring-sea-caves')
                AND way = 'tall-grass'
                AND form IN ('magikarp', 'barboach', 'feebas', 'basculin', 'omanyte', 'kabuto') $$, 'Water Pokémon in Giant''s Bed and the Roaring-Sea Caves are met on the water');
SELECT
    is_empty ($$
        SELECT
            place, form FROM enc
            WHERE (vg = 'swsh'
                AND ((place = 'galar-slumbering-weald'
                    AND form LIKE 'zacian%')
                OR (place = 'galar-slumbering-weald'
                    AND form LIKE 'zamazenta%')
                OR (place = 'galar-giants-mirror'
                    AND way = 'surfing')))
        OR (vg = 'swsh-ct'
            AND place = 'galar-freezington'
            AND form IN ('glastrier', 'spectrier', 'calyrex')) $$, 'battles that are not catches and tables no spot uses are left out');
SELECT
    results_eq ($$
        SELECT
            place::text, count(*)::int FROM enc
            WHERE
                vg = 'swsh-ioa'
                AND way = 'overworld'
                AND place IN ('galar-challenge-beach', 'galar-forest-of-focus', 'galar-loop-lagoon', 'galar-training-lowlands', 'galar-courageous-cavern')
            GROUP BY place ORDER BY place $$, $$
            VALUES ('galar-challenge-beach'::text, 34), ('galar-courageous-cavern', 8), ('galar-forest-of-focus', 30), ('galar-loop-lagoon', 18), ('galar-training-lowlands', 38) $$, 'the Isle of Armor lists its wandering Pokémon');
SELECT
    is_empty ($$
        SELECT
            vg, place, form, level_min, level_max FROM enc
            WHERE
                vg LIKE 'swsh%'
                AND way = 'raid'
                AND NOT (level_min IN (15, 25, 35, 45, 55)
                    AND level_max IN (20, 30, 40, 50, 60)
                    AND level_max > level_min) $$, 'Max Raid levels follow the den''s stars, from Lv 15 to 20 for one star to Lv 55 to 60 for five');
SELECT
    results_eq ($$
        SELECT
            vg::text, count(*)::int FROM enc
            WHERE
                vg LIKE 'swsh%'
                AND way = 'raid' GROUP BY vg ORDER BY vg $$, $$
            VALUES ('swsh'::text, 1657), ('swsh-ct', 918), ('swsh-ioa', 1073) $$, 'every den Pokémon of the game''s den tables is listed');
SELECT
    results_eq ($$
        SELECT
            vg::text, count(*)::int FROM enc
            WHERE
                vg LIKE 'swsh%'
                AND (condition LIKE 'Only in %'
                    OR condition LIKE 'Not in %')
            GROUP BY vg ORDER BY vg $$, $$
            VALUES ('swsh'::text, 711), ('swsh-ct', 208), ('swsh-ioa', 123) $$, 'Sword / Shield wild Pokémon that need some weather say which');
SELECT
    results_eq ($$ SELECT DISTINCT
            condition::text FROM enc
            WHERE
                vg = 'swsh'
                AND place = 'galar-rolling-fields'
                AND way = 'tall-grass'
                AND form = 'delibird' ORDER BY 1 $$, $$
            VALUES ('Only in snowstorms, once you reach Hammerlocke'::text) $$, 'a Wild Area Pokémon of a late weather says when that weather starts');
SELECT
    *
FROM
    finish ();
ROLLBACK;

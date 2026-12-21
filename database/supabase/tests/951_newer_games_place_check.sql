CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Where Pokémon are found in Legends: Arceus, Scarlet / Violet with its
-- expansions and Legends: Z-A with Mega Dimension was compared with each
-- game's own data (#575). One check for each block of fixes, so a row that
-- came back would fail here.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (24);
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
SELECT
    results_eq ($$
        SELECT
            place::text, form::text, level_min, level_max, condition::text FROM enc
            WHERE
                vg = 'pla'
                AND way = 'special'
                AND form IN ('dialga', 'palkia', 'uxie', 'mesprit', 'azelf', 'heatran', 'cresselia', 'regigigas', 'giratina-origin', 'manaphy', 'tornadus', 'thundurus', 'landorus', 'enamorus', 'darkrai', 'shaymin')
            ORDER BY place COLLATE "C", form COLLATE "C", level_min, level_max, condition COLLATE "C" $$, $$
            VALUES ('hisui-bonechill-wastes', 'tornadus', 70, 70, 'In the request Incarnate Forces, in a snowstorm, after you beat Volo'), ('hisui-clamberclaw-cliffs', 'darkrai', 70, 70, 'In the request The Darksome Nightmare, at night, with a Brilliant Diamond or Shining Pearl save'), ('hisui-firespit-island', 'heatran', 70, 70, 'In Lava Dome Sanctum, in the mission The Plate of Firespit Island'), ('hisui-floaro-gardens', 'shaymin', 70, 70, 'In the request A Token of Gratitude, with a Sword or Shield save'), ('hisui-moonview-arena', 'cresselia', 70, 70, 'In the mission The Plate of Moonview Arena'), ('hisui-ramanas-island', 'landorus', 70, 70, 'In the request Incarnate Forces, after you beat Volo'), ('hisui-sands-reach', 'thundurus', 70, 70, 'In the request Incarnate Forces, in a thunderstorm, after you beat Volo'), ('hisui-scarlet-bog', 'enamorus', 70, 70, 'Once you catch Tornadus, Thundurus and Landorus'), ('hisui-seaside-hollow', 'manaphy', 50, 50, 'With Buizel, Mantyke and Overqwil in your party, after you beat Volo'), ('hisui-temple-of-sinnoh', 'dialga', 65, 65, 'At the end of the story, before the credits'), ('hisui-temple-of-sinnoh', 'palkia', 65, 65, 'At the end of the story, before the credits'), ('sinnoh-lake-acuity', 'uxie', 70, 70, 'In Acuity Cavern, in the mission The Plate of the Lakes'), ('sinnoh-lake-valor', 'azelf', 70, 70, 'In Valor Cavern, in the mission The Plate of the Lakes'), ('sinnoh-lake-verity', 'mesprit', 70, 70, 'In Verity Cavern, in the mission The Plate of the Lakes'), ('sinnoh-snowpoint-temple', 'regigigas', 70, 70, 'In the mission The Plate of Snowpoint Temple'), ('sinnoh-turnback-cave', 'giratina-origin', 70, 70, 'In the request On the Trail of Giratina, after you beat Volo') $$, 'Legends: Arceus legendaries and mythicals are set encounters at their place and level');
SELECT
    results_eq ($$
        SELECT
            place::text, form::text, level_min, level_max FROM enc
            WHERE
                vg = 'pla'
                AND way = 'special'
                AND form IN ('hisuian-zoroark', 'hisuian-goodra', 'overqwil', 'vespiquen', 'carnivine', 'hisuian-qwilfish', 'gliscor', 'lopunny', 'snorlax')
            ORDER BY place COLLATE "C", form COLLATE "C", level_min, level_max $$, $$
            VALUES ('hisui-ancient-quarry', 'hisuian-goodra', 70, 70), ('hisui-celestica-ruins', 'gliscor', 52, 52), ('hisui-cottonsedge-prairie', 'vespiquen', 61, 61), ('hisui-grueling-grove', 'vespiquen', 60, 60), ('hisui-lonely-spring', 'carnivine', 52, 52), ('hisui-ramanas-island', 'lopunny', 40, 40), ('hisui-seagrass-haven', 'hisuian-qwilfish', 55, 55), ('hisui-windswept-run', 'snorlax', 45, 45), ('sinnoh-lake-acuity', 'hisuian-zoroark', 58, 58), ('sinnoh-lake-valor', 'carnivine', 43, 43), ('sinnoh-lake-valor', 'overqwil', 58, 58), ('sinnoh-lake-verity', 'hisuian-goodra', 58, 58) $$, 'Legends: Arceus fixed alphas sit where the game puts them');
SELECT
    is_empty ($$
        SELECT
            vg, place, form FROM enc
            WHERE
                vg = 'pla'
                AND way <> 'gift'
                AND ((place = 'hisui-galaxy-hall'
                    AND form IN ('cyndaquil', 'oshawott', 'rowlet'))
                OR (place = 'hisui-whiteout-valley'
                    AND form = 'alolan-vulpix')) $$, 'Legends: Arceus gifts have no wild copy');
SELECT
    results_eq ($$
        SELECT
            form::text, level_min, level_max FROM enc
            WHERE
                vg = 'pla'
                AND place = 'hisui-tidewater-dam'
                AND form LIKE 'unown%' ORDER BY form COLLATE "C", level_min, level_max $$, $$
            VALUES ('unown-s', 25, 25) $$, 'Tidewater Dam has Unown S');
SELECT
    is_empty ($$
        SELECT
            vg, place, form FROM enc
            WHERE
                vg = 'pla'
                AND form = 'silcoon'
                AND way = 'special' $$, 'Legends: Arceus has no fixed Silcoon');
SELECT
    results_eq ($$
        SELECT
            way::text, form::text, level_min, level_max FROM enc
            WHERE
                vg = 'pla'
                AND place = 'hisui-arenas-approach' ORDER BY way COLLATE "C", form COLLATE "C", level_min, level_max $$, $$
            VALUES ('distortion', 'dewott', 60, 63), ('distortion', 'eevee', 45, 58), ('distortion', 'electabuzz', 45, 58), ('distortion', 'electivire', 50, 63), ('distortion', 'espeon', 50, 63), ('distortion', 'glaceon', 50, 63), ('distortion', 'hisuian-samurott', 65, 68), ('distortion', 'oshawott', 55, 58), ('distortion', 'pikachu', 45, 58), ('distortion', 'raichu', 50, 63), ('distortion', 'rapidash', 50, 63), ('distortion', 'scizor', 60, 63), ('distortion', 'scyther', 45, 58), ('distortion', 'sealeo', 45, 58), ('distortion', 'tangrowth', 50, 63), ('distortion', 'walrein', 50, 63), ('overworld', 'abomasnow', 49, 52), ('overworld', 'aipom', 47, 50), ('overworld', 'ambipom', 47, 50), ('overworld', 'bergmite', 33, 36), ('overworld', 'buneary', 47, 50), ('overworld', 'burmy-trash', 16, 19), ('overworld', 'dusclops', 47, 50), ('overworld', 'duskull', 33, 36), ('overworld', 'electabuzz', 47, 50), ('overworld', 'elekid', 26, 29), ('overworld', 'glalie', 47, 50), ('overworld', 'glameow', 34, 37), ('overworld', 'gligar', 47, 50), ('overworld', 'lickitung', 47, 50), ('overworld', 'lopunny', 47, 50), ('overworld', 'lucario', 47, 50), ('overworld', 'machoke', 47, 50), ('overworld', 'machop', 24, 27), ('overworld', 'munchlax', 47, 50), ('overworld', 'piloswine', 47, 50), ('overworld', 'purugly', 49, 52), ('overworld', 'riolu', 47, 50), ('overworld', 'snorlax', 47, 50), ('overworld', 'snorunt', 38, 41), ('overworld', 'snover', 36, 39), ('overworld', 'swinub', 29, 32), ('overworld', 'wormadam-trash', 47, 50), ('special', 'machamp', 70, 70), ('special', 'piloswine', 65, 65), ('swarm', 'bergmite', 34, 36), ('swarm', 'machoke', 50, 52), ('swarm', 'machop', 25, 27), ('swarm', 'munchlax', 56, 58) $$, 'Arena''s Approach has its own Pokémon');
SELECT
    results_eq ($$
        SELECT
            form::text, level_min, level_max FROM enc
            WHERE
                vg = 'pla'
                AND place = 'hisui-firespit-island'
                AND way = 'swarm' ORDER BY form COLLATE "C", level_min, level_max $$, $$
            VALUES ('basculin-white-striped', 36, 38), ('magby', 35, 37), ('magmar', 38, 40) $$, 'Firespit Island outbreaks take the game levels');
SELECT
    IS ((
            SELECT
                count(*)::int
            FROM
                enc
            WHERE
                vg = 'pla'), 1567, 'Legends: Arceus has one row per Pokémon, sub-area and way');
SELECT
    is_empty ($$
        SELECT
            vg, place, form FROM enc
            WHERE
                place = 'paldea-colonnade-hollow' $$, 'Colonnade Hollow Pokémon are listed in West Province (Area Two)');
SELECT
    is_empty ($$
        SELECT
            vg, place, form FROM enc
            WHERE (vg = 'sv'
                AND place = 'paldea-east-province-area-three'
                AND form = 'umbreon')
            OR (vg = 'sv-tm'
                AND place = 'paldea-crystal-pool'
                AND form = 'bronzong') $$, 'Scarlet / Violet keeps no Pokémon that only wander in from the next area');
SELECT
    IS ((
            SELECT
                count(*)::int
            FROM
                enc
            WHERE
                vg = 'sv'), 2207, 'sv has every Pokémon the game places');
SELECT
    IS ((
            SELECT
                count(*)::int
            FROM
                enc
            WHERE
                vg = 'sv-tm'), 1008, 'sv-tm has every Pokémon the game places');
SELECT
    IS ((
            SELECT
                count(*)::int
            FROM
                enc
            WHERE
                vg = 'sv-id'), 581, 'sv-id has every Pokémon the game places');
SELECT
    IS ((
            SELECT
                count(*)::int
            FROM
                enc
            WHERE
                vg = 'sv-tm'
                AND condition LIKE '%after The Way Home%'),
            955,
            'Kitakami rows say their levels after The Way Home');
SELECT
    results_eq ($$
        SELECT
            way::text, level_min, level_max, condition::text FROM enc
            WHERE
                vg = 'sv-tm'
                AND place = 'paldea-kitakami-wilds'
                AND form = 'pikachu' ORDER BY way COLLATE "C", level_min, level_max, condition COLLATE "C" $$, $$
            VALUES ('overworld', 30, 39, 'Lv. 63 to 72 after The Way Home') $$, 'a Kitakami row gives the first-visit level');
SELECT
    results_eq ($$
        SELECT
            vg::text, place::text, form::text, game::text, level_min, level_max, condition::text FROM enc
            WHERE
                vg IN ('sv', 'sv-tm', 'sv-id')
                AND way = 'special'
                AND form IN ('wo-chien', 'chien-pao', 'ting-lu', 'chi-yu', 'koraidon', 'miraidon', 'ogerpon', 'okidogi', 'munkidori', 'fezandipiti', 'ursaluna-bloodmoon', 'terapagos', 'meloetta', 'pecharunt', 'gouging-fire', 'raging-bolt', 'iron-boulder', 'iron-crown')
            ORDER BY vg COLLATE "C", place COLLATE "C", form COLLATE "C", game COLLATE "C", level_min, level_max, condition COLLATE "C" $$, $$
            VALUES ('sv', 'paldea-area-zero', 'koraidon', 'scarlet', 72, 72, 'After The Way Home, at the bottom of Area Zero'), ('sv', 'paldea-area-zero', 'miraidon', 'violet', 72, 72, 'After The Way Home, at the bottom of Area Zero'), ('sv', 'paldea-north-province-area-two', 'chi-yu', NULL, 60, 60, 'Pull out the eight blue stakes to open the Firescourge Shrine'), ('sv', 'paldea-socarrat-trail', 'ting-lu', NULL, 60, 60, 'Pull out the eight green stakes to open the Groundblight Shrine'), ('sv', 'paldea-south-province-area-one', 'wo-chien', NULL, 60, 60, 'Pull out the eight purple stakes to open the Grasswither Shrine'), ('sv', 'paldea-west-province-area-one', 'chien-pao', NULL, 60, 60, 'Pull out the eight yellow stakes to open the Icerend Shrine'), ('sv-id', 'paldea-area-zero', 'gouging-fire', 'scarlet', 75, 75, 'With Perrin''s photos, after 200 Blueberry Pokédex entries'), ('sv-id', 'paldea-area-zero', 'iron-boulder', 'violet', 75, 75, 'With Perrin''s photos, after 200 Blueberry Pokédex entries'), ('sv-id', 'paldea-area-zero', 'iron-crown', 'violet', 75, 75, 'With Perrin''s photos, after 200 Blueberry Pokédex entries'), ('sv-id', 'paldea-area-zero', 'raging-bolt', 'scarlet', 75, 75, 'With Perrin''s photos, after 200 Blueberry Pokédex entries'), ('sv-id', 'paldea-area-zero-underdepths', 'terapagos', NULL, 85, 85, 'At the end of the story'), ('sv-id', 'paldea-coastal-biome', 'meloetta', NULL, 70, 70, 'Spin in the leaf cyclone east of the Coastal Outdoor Classroom, then use the sepia camera filter'), ('sv-id', 'paldea-loyalty-plaza', 'pecharunt', NULL, 88, 88, 'In the Mochi Mayhem epilogue'), ('sv-tm', 'paldea-dreaded-den', 'ogerpon', NULL, 20, 20, 'At the end of the story. Lv. 70 after The Way Home'), ('sv-tm', 'paldea-oni-mountain', 'fezandipiti', NULL, 70, 70, 'After you catch Ogerpon'), ('sv-tm', 'paldea-paradise-barrens', 'okidogi', NULL, 70, 70, 'After you catch Ogerpon'), ('sv-tm', 'paldea-timeless-woods', 'ursaluna-bloodmoon', NULL, 70, 70, 'On a foggy night, once your Kitakami Pokédex has 150 entries'), ('sv-tm', 'paldea-wistful-fields', 'munkidori', NULL, 70, 70, 'After you catch Ogerpon') $$, 'Scarlet / Violet legendaries are set encounters at their place');
SELECT
    results_eq ($$
        SELECT
            place::text, form::text, level_min FROM enc
            WHERE
                vg = 'sv-id'
                AND condition = 'With Snacksworth''s treat for it' ORDER BY place COLLATE "C", form COLLATE "C", level_min $$, $$
            VALUES ('paldea-alfornada-cavern', 'groudon', 70), ('paldea-asado-desert', 'moltres', 70), ('paldea-casseroya-lake', 'kyogre', 70), ('paldea-casseroya-lake', 'lunala', 70), ('paldea-casseroya-lake', 'suicune', 70), ('paldea-dalizapa-passage', 'kyurem', 70), ('paldea-east-province-area-one', 'reshiram', 70), ('paldea-east-province-area-three', 'entei', 70), ('paldea-glaseado-mountain', 'articuno', 70), ('paldea-glaseado-mountain', 'glastrier', 70), ('paldea-glaseado-mountain', 'spectrier', 70), ('paldea-great-crater-of-paldea', 'rayquaza', 70), ('paldea-north-paldean-sea', 'lugia', 70), ('paldea-north-province-area-two', 'cobalion', 70), ('paldea-north-province-area-two', 'kubfu', 30), ('paldea-north-province-area-two', 'latios', 70), ('paldea-pokemon-league', 'solgaleo', 70), ('paldea-socarrat-trail', 'necrozma', 70), ('paldea-south-province-area-five', 'zekrom', 70), ('paldea-south-province-area-four', 'ho-oh', 70), ('paldea-south-province-area-four', 'latias', 70), ('paldea-south-province-area-one', 'zapdos', 70), ('paldea-tagtree-thicket', 'virizion', 70), ('paldea-west-province-area-one', 'raikou', 70), ('paldea-west-province-area-one', 'terrakion', 70) $$, 'Snacksworth''s legendaries wait at their Paldea places');
SELECT
    is_empty ($$
        SELECT
            vg, place, form FROM enc
            WHERE
                vg = 'za'
                AND way = 'overworld'
                AND place IN ('kalos-pokemon-research-lab', 'kalos-hotel-z', 'kalos-lumiose-museum', 'kalos-quasartico-inc-building') $$, 'Legends: Z-A gifts have no wild copy');
SELECT
    results_eq ($$
        SELECT
            form::text, level_min, level_max, condition::text FROM enc
            WHERE
                vg = 'za'
                AND way = 'fossil' ORDER BY form COLLATE "C", level_min, level_max, condition COLLATE "C" $$, $$
            VALUES ('aerodactyl', 20, 20, 'Bring the Old Amber. Lv. 35 if it comes out an alpha'), ('amaura', 20, 20, 'Bring the Sail Fossil. Lv. 35 if it comes out an alpha'), ('tyrunt', 20, 20, 'Bring the Jaw Fossil. Lv. 35 if it comes out an alpha') $$, 'Legends: Z-A fossils revive at Lv 20, an alpha at Lv 35');
SELECT
    results_eq ($$
        SELECT
            place::text, way::text, form::text, level_min, level_max FROM enc
            WHERE
                vg = 'za'
                AND place IN ('kalos-wild-zone-10', 'kalos-wild-zone-11', 'kalos-wild-zone-12', 'kalos-wild-zone-14', 'kalos-wild-zone-15', 'kalos-wild-zone-17', 'kalos-wild-zone-18', 'kalos-wild-zone-20')
                AND form IN ('vanillite', 'aron', 'drilbur', 'talonflame', 'sharpedo', 'avalugg', 'trevenant', 'magikarp', 'gastly', 'gengar', 'fletchling')
            ORDER BY place COLLATE "C", way COLLATE "C", form COLLATE "C", level_min, level_max $$, $$
            VALUES ('kalos-wild-zone-10', 'special', 'sharpedo', 41, 43), ('kalos-wild-zone-11', 'overworld', 'magikarp', 11, 14), ('kalos-wild-zone-12', 'overworld', 'vanillite', 35, 36), ('kalos-wild-zone-12', 'special', 'avalugg', 54, 56), ('kalos-wild-zone-14', 'overworld', 'aron', 28, 30), ('kalos-wild-zone-14', 'overworld', 'drilbur', 28, 30), ('kalos-wild-zone-15', 'overworld', 'trevenant', 40, 41), ('kalos-wild-zone-18', 'overworld', 'gastly', 40, 40), ('kalos-wild-zone-18', 'overworld', 'gengar', 42, 42), ('kalos-wild-zone-20', 'overworld', 'fletchling', 6, 9), ('kalos-wild-zone-20', 'special', 'gengar', 63, 64), ('kalos-wild-zone-20', 'special', 'talonflame', 63, 64) $$, 'Legends: Z-A Wild Zones hold the game Pokémon and levels');
SELECT
    results_eq ($$
        SELECT
            place::text, form::text, level_min, level_max FROM enc
            WHERE
                vg = 'za'
                AND way = 'special'
                AND condition IS NULL
                AND place LIKE 'kalos-wild-zone-%' ORDER BY place COLLATE "C", form COLLATE "C", level_min, level_max $$, $$
            VALUES ('kalos-wild-zone-1', 'pidgey', 15, 26), ('kalos-wild-zone-10', 'arbok', 42, 52), ('kalos-wild-zone-10', 'sharpedo', 41, 43), ('kalos-wild-zone-10', 'watchog', 41, 43), ('kalos-wild-zone-11', 'clawitzer', 42, 44), ('kalos-wild-zone-11', 'slowbro', 42, 44), ('kalos-wild-zone-12', 'abomasnow', 43, 45), ('kalos-wild-zone-12', 'avalugg', 54, 56), ('kalos-wild-zone-14', 'excadrill', 48, 49), ('kalos-wild-zone-15', 'gourgeist', 52, 53), ('kalos-wild-zone-16', 'ampharos', 52, 53), ('kalos-wild-zone-17', 'mawile', 56, 57), ('kalos-wild-zone-17', 'pyroar', 54, 57), ('kalos-wild-zone-18', 'lopunny', 55, 56), ('kalos-wild-zone-18', 'salamence', 61, 62), ('kalos-wild-zone-19', 'furfrou', 58, 61), ('kalos-wild-zone-20', 'absol', 64, 65), ('kalos-wild-zone-20', 'aegislash', 64, 65), ('kalos-wild-zone-20', 'aggron', 63, 65), ('kalos-wild-zone-20', 'alakazam', 64, 65), ('kalos-wild-zone-20', 'altaria', 64, 65), ('kalos-wild-zone-20', 'ariados', 63, 64), ('kalos-wild-zone-20', 'barbaracle', 64, 65), ('kalos-wild-zone-20', 'carbink', 63, 64), ('kalos-wild-zone-20', 'chandelure', 64, 65), ('kalos-wild-zone-20', 'clefable', 63, 64), ('kalos-wild-zone-20', 'dedenne', 63, 64), ('kalos-wild-zone-20', 'delibird', 63, 64), ('kalos-wild-zone-20', 'diggersby', 63, 64), ('kalos-wild-zone-20', 'dragalge', 62, 65), ('kalos-wild-zone-20', 'dragonite', 64, 65), ('kalos-wild-zone-20', 'drampa', 64, 65), ('kalos-wild-zone-20', 'eelektross', 64, 65), ('kalos-wild-zone-20', 'falinks', 64, 65), ('kalos-wild-zone-20', 'flareon', 63, 64), ('kalos-wild-zone-20', 'florges', 64, 65), ('kalos-wild-zone-20', 'froslass', 63, 64), ('kalos-wild-zone-20', 'furfrou', 63, 64), ('kalos-wild-zone-20', 'gallade', 64, 65), ('kalos-wild-zone-20', 'garbodor', 62, 65), ('kalos-wild-zone-20', 'garchomp', 64, 65), ('kalos-wild-zone-20', 'gardevoir', 62, 65), ('kalos-wild-zone-20', 'gengar', 63, 64), ('kalos-wild-zone-20', 'glaceon', 63, 64), ('kalos-wild-zone-20', 'gogoat', 63, 64), ('kalos-wild-zone-20', 'goodra', 64, 65), ('kalos-wild-zone-20', 'gourgeist', 63, 64), ('kalos-wild-zone-20', 'gyarados', 64, 65), ('kalos-wild-zone-20', 'hawlucha', 63, 64), ('kalos-wild-zone-20', 'heliolisk', 64, 65), ('kalos-wild-zone-20', 'heracross', 63, 64), ('kalos-wild-zone-20', 'hippowdon', 63, 64), ('kalos-wild-zone-20', 'jolteon', 63, 64), ('kalos-wild-zone-20', 'kangaskhan', 64, 65), ('kalos-wild-zone-20', 'klefki', 63, 64), ('kalos-wild-zone-20', 'krookodile', 63, 64), ('kalos-wild-zone-20', 'leafeon', 63, 64), ('kalos-wild-zone-20', 'lucario', 63, 65), ('kalos-wild-zone-20', 'machamp', 64, 65), ('kalos-wild-zone-20', 'malamar', 63, 65), ('kalos-wild-zone-20', 'medicham', 63, 64), ('kalos-wild-zone-20', 'metagross', 63, 64), ('kalos-wild-zone-20', 'noivern', 63, 64), ('kalos-wild-zone-20', 'pangoro', 64, 65), ('kalos-wild-zone-20', 'pinsir', 63, 64), ('kalos-wild-zone-20', 'raichu', 63, 64), ('kalos-wild-zone-20', 'roserade', 62, 64), ('kalos-wild-zone-20', 'sableye', 63, 64), ('kalos-wild-zone-20', 'scolipede', 63, 64), ('kalos-wild-zone-20', 'scrafty', 63, 65), ('kalos-wild-zone-20', 'simipour', 63, 64), ('kalos-wild-zone-20', 'simisage', 63, 64), ('kalos-wild-zone-20', 'simisear', 63, 64), ('kalos-wild-zone-20', 'skarmory', 63, 64), ('kalos-wild-zone-20', 'starmie', 63, 64), ('kalos-wild-zone-20', 'stunfisk', 63, 64), ('kalos-wild-zone-20', 'sylveon', 63, 64), ('kalos-wild-zone-20', 'talonflame', 63, 64), ('kalos-wild-zone-20', 'tyranitar', 64, 65), ('kalos-wild-zone-20', 'vanilluxe', 63, 64), ('kalos-wild-zone-20', 'vaporeon', 63, 64), ('kalos-wild-zone-20', 'victreebel', 63, 64), ('kalos-wild-zone-20', 'vivillon', 63, 64), ('kalos-wild-zone-3', 'fletchling', 30, 31), ('kalos-wild-zone-3', 'litleo', 18, 24), ('kalos-wild-zone-3', 'steelix', 70, 70), ('kalos-wild-zone-4', 'spinarak', 19, 21), ('kalos-wild-zone-5', 'bellsprout', 23, 25), ('kalos-wild-zone-5', 'gallade', 70, 70), ('kalos-wild-zone-5', 'whirlipede', 27, 28), ('kalos-wild-zone-6', 'binacle', 31, 34), ('kalos-wild-zone-6', 'houndoom', 32, 33), ('kalos-wild-zone-6', 'pikachu', 40, 42), ('kalos-wild-zone-7', 'fletchinder', 32, 33), ('kalos-wild-zone-8', 'camerupt', 39, 40), ('kalos-wild-zone-8', 'krokorok', 37, 41), ('kalos-wild-zone-9', 'manectric', 40, 41), ('kalos-wild-zone-9', 'meowstic-female', 41, 42), ('kalos-wild-zone-9', 'pangoro', 70, 70) $$, 'Legends: Z-A fixed alphas take the game levels');
SELECT
    IS ((
            SELECT
                count(*)::int
            FROM
                enc
            WHERE
                vg = 'za'
                AND way = 'overworld'
                AND place NOT LIKE 'kalos-wild-zone-%'),
            200,
            'Lumiose streets list their Pokémon');
SELECT
    results_eq ($$
        SELECT
            vg::text, place::text, form::text, level_min, condition::text FROM enc
            WHERE
                vg IN ('za', 'za-md')
                AND way = 'special'
                AND condition IS NOT NULL ORDER BY vg COLLATE "C", place COLLATE "C", form COLLATE "C", level_min, condition COLLATE "C" $$, $$
            VALUES ('za', 'kalos-jaune-sector-6', 'krokorok', 50, 'In a side mission'), ('za', 'kalos-jaune-sector-6', 'sandile', 38, 'In a side mission'), ('za', 'kalos-lumiose-city', 'bunnelby', 10, 'In Rouge Sector 8, in a side mission'), ('za', 'kalos-lumiose-city', 'carbink', 66, 'In Magenta Sector 8, in a side mission. Two of them'), ('za', 'kalos-lumiose-city', 'diancie', 70, 'In Magenta Sector 8, in a side mission'), ('za', 'kalos-lumiose-city', 'diggersby', 28, 'On Vernal Avenue, in a side mission'), ('za', 'kalos-lumiose-city', 'emolga', 53, 'In Jaune Sector 7, in a side mission'), ('za', 'kalos-lumiose-city', 'garbodor', 50, 'In Vert Sector 8, in a side mission'), ('za', 'kalos-lumiose-city', 'gastly', 40, 'In the Old Building'), ('za', 'kalos-lumiose-city', 'gengar', 42, 'In the Old Building'), ('za', 'kalos-lumiose-city', 'klefki', 40, 'In the Sewers'), ('za', 'kalos-lumiose-city', 'nacli', 40, 'In Vert Sector 8, in a side mission'), ('za', 'kalos-lumiose-city', 'watchog', 50, 'On Autumnal Avenue, in a side mission'), ('za', 'kalos-lysandre-labs', 'mewtwo', 70, 'In a side mission'), ('za', 'kalos-magenta-sector-3', 'weedle', 45, 'In a side mission'), ('za', 'kalos-magenta-sector-6', 'mawile', 52, 'In a side mission'), ('za', 'kalos-rouge-sector-2', 'yveltal', 75, 'After the credits'), ('za', 'kalos-wild-zone-11', 'xerneas', 75, 'After the credits'), ('za', 'kalos-wild-zone-13', 'trevenant', 47, 'Night'), ('za', 'kalos-wild-zone-13', 'weepinbell', 46, 'Day'), ('za', 'kalos-wild-zone-15', 'banette', 52, 'Night'), ('za', 'kalos-wild-zone-15', 'beedrill', 51, 'Day'), ('za', 'kalos-wild-zone-19', 'clefairy', 58, 'Night'), ('za', 'kalos-wild-zone-2', 'magikarp', 17, 'Day'), ('za', 'kalos-wild-zone-2', 'staryu', 17, 'Night'), ('za', 'kalos-wild-zone-20', 'zygarde-10-percent', 84, 'After the credits'), ('za', 'kalos-wild-zone-4', 'sableye', 10, 'In a side mission'), ('za', 'kalos-wild-zone-8', 'sandygast', 40, 'In a side mission'), ('za-md', 'kalos-hyperspace-disaster-arena', 'absol', 75, 'After you beat it as a rogue Mega'), ('za-md', 'kalos-hyperspace-hunting-grounds', 'staraptor', 75, 'After you beat it as a rogue Mega'), ('za-md', 'kalos-hyperspace-infernal-arena', 'heatran', 80, 'After you beat it as a rogue Mega'), ('za-md', 'kalos-hyperspace-lumiose', 'cobalion', 60, 'In a side mission'), ('za-md', 'kalos-hyperspace-lumiose', 'genesect', 60, 'In a side mission'), ('za-md', 'kalos-hyperspace-lumiose', 'groudon', 80, 'In Hyperspace Desolate Land, after you beat its Primal form'), ('za-md', 'kalos-hyperspace-lumiose', 'keldeo', 60, 'In a side mission'), ('za-md', 'kalos-hyperspace-lumiose', 'kyogre', 80, 'In Hyperspace Primordial Sea, after you beat its Primal form'), ('za-md', 'kalos-hyperspace-lumiose', 'latias', 60, 'In a side mission'), ('za-md', 'kalos-hyperspace-lumiose', 'latios', 60, 'In a side mission'), ('za-md', 'kalos-hyperspace-lumiose', 'meloetta', 60, 'In a side mission'), ('za-md', 'kalos-hyperspace-lumiose', 'terrakion', 60, 'In a side mission'), ('za-md', 'kalos-hyperspace-lumiose', 'virizion', 60, 'In a side mission'), ('za-md', 'kalos-hyperspace-lumiose', 'zeraora', 85, 'After you beat it as a rogue Mega'), ('za-md', 'kalos-hyperspace-newmoon-nightmare', 'darkrai', 85, 'After you beat it as a rogue Mega'), ('za-md', 'kalos-hyperspace-second-sight-arena', 'meowstic', 75, 'After you beat it as a rogue Mega'), ('za-md', 'kalos-hyperspace-sky-pillar', 'rayquaza', 85, 'After you beat it as a rogue Mega'), ('za-md', 'kalos-hyperspace-sushi-paradise', 'tatsugiri', 75, 'After you beat it as a rogue Mega'), ('za-md', 'kalos-lumiose-city', 'meltan', 70, 'On Autumnal Avenue, in a side mission'), ('za-md', 'kalos-pokemon-research-lab', 'volcanion', 80, 'In a side mission'), ('za-md', 'kalos-rouge-sector-1', 'marshadow', 80, 'In a side mission') $$, 'Legends: Z-A set encounters sit at their place');
SELECT
    results_eq ($$
        SELECT
            pokemon_forms.slug::text, trade_for.slug::text, pokemon_encounters.nickname FROM reference.pokemon_encounters
            JOIN reference.pokemon_forms ON pokemon_forms.id = pokemon_encounters.form_id
            JOIN reference.pokemon_forms trade_for ON trade_for.id = pokemon_encounters.trade_for_form_id
            JOIN reference.locations ON locations.id = pokemon_encounters.location_id
            WHERE
                locations.slug = 'kalos-bleu-sector-6' ORDER BY 1 $$, $$
            VALUES ('porygon2'::text, 'porygon'::text, 'Alias'::text) $$, 'the Bleu Sector 6 trade gives Porygon2 Alias for a Porygon');
SELECT
    *
FROM
    finish ();
ROLLBACK;

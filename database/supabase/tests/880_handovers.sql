CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Pokémon handed over (#322): who gives each, what a trade asks for, its
-- nickname, held item and price, on the ways they belong to, in every game.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (25);
SELECT
    is_empty ($$
        SELECT
            e.id FROM reference.pokemon_encounters e
            JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
            WHERE
                w.slug NOT IN ('starter', 'gift', 'trade', 'fossil', 'egg', 'prize', 'bought')
                AND (e.giver IS NOT NULL
                    OR e.nickname IS NOT NULL
                    OR e.held_item_id IS NOT NULL) $$, 'only a Pokémon handed over has a giver, a nickname or a held item');
SELECT
    is_empty ($$
        SELECT
            e.id FROM reference.pokemon_encounters e
            JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
            WHERE
                w.slug <> 'trade'
                AND e.trade_for_form_id IS NOT NULL $$, 'only a trade asks for a Pokémon');
SELECT
    is_empty ($$
        SELECT
            e.id FROM reference.pokemon_encounters e
            JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
            WHERE (w.slug IN ('prize', 'bought')) <> (e.price IS NOT NULL) $$, 'a prize or a Pokémon you buy has a price, and nothing else does');
SELECT
    is_empty ($$
        SELECT
            e.id FROM reference.pokemon_encounters e
            JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
            WHERE
                w.slug = 'trade'
                AND e.trade_for_form_id IS NULL
                AND e.condition IS NULL $$, 'every trade says what it asks for, or that it takes any Pokémon');
SELECT
    is_empty ($$
        SELECT
            e.id FROM reference.pokemon_encounters e
            JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
            WHERE
                w.slug IN ('starter', 'gift', 'trade', 'fossil', 'egg', 'prize', 'bought')
                AND e.giver IS NULL
                AND e.condition IS NULL $$, 'every hand-over says who gives it or how it is found');
-- Game Corner prizes and the Magikarp salesman are no longer gifts.
SELECT
    is_empty ($$
        SELECT
            vg.slug, l.name FROM reference.pokemon_encounters e
            JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
            JOIN reference.version_groups vg ON vg.id = e.version_group_id
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                vg.slug IN ('rb', 'yellow', 'gs', 'crystal', 'frlg', 'hgss', 'bw', 'b2w2', 'lgpe')
                AND w.slug = 'gift'
                AND (l.name = 'Celadon City'
                    OR (l.name = 'Goldenrod City'
                        AND e.form_id <> 13300)
                    OR (e.form_id = 12900)) $$, 'Game Corner prizes and the Magikarp salesmen are not gifts');
SELECT
    results_eq ($$
        SELECT
            l.name, e.price, e.giver FROM reference.pokemon_encounters e
            JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                e.version_group_id = 1
                AND e.form_id = 12900
                AND w.slug = 'bought' ORDER BY 1 $$, $$
            VALUES ('Route 4', '500 Poké Dollars', 'The Magikarp salesman in the Pokémon Center') $$, 'Red / Blue''s Magikarp is bought for 500 at the Pokémon Center on Route 4, not Route 3');
SELECT
    results_eq ($$
        SELECT
            g.slug, e.level_min, e.price FROM reference.pokemon_encounters e
            JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
            JOIN reference.games g ON g.id = e.game_id
            WHERE
                e.version_group_id = 1
                AND e.form_id = 13700
                AND w.slug = 'prize' ORDER BY g.slug $$, $$
            VALUES ('blue', 18, '6500 coins'), ('red', 26, '9999 coins') $$, 'Porygon is a Game Corner prize: Lv 26 for 9999 coins in Red, Lv 18 for 6500 in Blue');
SELECT
    results_eq ($$
        SELECT
            f.slug, e.nickname, e.giver FROM reference.pokemon_encounters e
            JOIN reference.pokemon_forms f ON f.id = e.trade_for_form_id
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                e.version_group_id = 1
                AND e.form_id = 12200
                AND l.name = 'Route 2' ORDER BY 1 $$, $$
            VALUES ('abra', 'MARCEL', 'A boy in the trade house') $$, 'Red / Blue''s Route 2 trade gives Mr. Mime, MARCEL, for an Abra');
SELECT
    results_eq ($$
        SELECT
            g.slug, f.slug FROM reference.pokemon_encounters e
            JOIN reference.pokemon_forms f ON f.id = e.trade_for_form_id
            JOIN reference.games g ON g.id = e.game_id
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                e.version_group_id = 6
                AND e.form_id = 10800
                AND l.name = 'Route 18' ORDER BY g.slug $$, $$
            VALUES ('firered', 'golduck'), ('leafgreen', 'slowbro') $$, 'FireRed''s Lickitung trade asks for a Golduck, LeafGreen''s for a Slowbro');
SELECT
    results_eq ($$
        SELECT
            e.nickname, i.slug, e.giver FROM reference.pokemon_encounters e
            JOIN reference.items i ON i.id = e.held_item_id
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                e.version_group_id = 4
                AND e.form_id = 8200
                AND l.name = 'Power Plant' ORDER BY 1 $$, $$
            VALUES ('MAGGIE'::text, 'metal-coat'::text, 'Forest'::text) $$, 'Crystal''s Power Plant trade gives Magneton holding a Metal Coat');
SELECT
    results_eq ($$
        SELECT
            e.giver, e.condition FROM reference.pokemon_encounters e
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                e.version_group_id = 2
                AND e.form_id = 700 ORDER BY 1 $$, $$
            VALUES ('Officer Jenny'::text, 'After you get the Thunder Badge'::text) $$, 'Yellow''s Squirtle comes from Officer Jenny after the Thunder Badge');
SELECT
    results_eq ($$
        SELECT
            l.name FROM reference.pokemon_encounters e
            JOIN reference.locations l ON l.id = e.location_id
            JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
            WHERE
                e.version_group_id = 2
                AND e.form_id = 13300 ORDER BY 1 $$, $$
            VALUES ('Celadon Condominiums') $$, 'Yellow''s Eevee waits only in the Celadon Condominiums');
SELECT
    is_empty ($$
        SELECT
            e.id FROM reference.pokemon_encounters e
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                l.name = 'Pokémon Communication Center' $$, 'Crystal''s Odd Egg comes from the Day-Care Man, not the Japan-only Communication Center');
SELECT
    results_eq ($$
        SELECT
            l.name FROM reference.pokemon_encounters e
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                e.version_group_id IN (3, 4)
                AND e.form_id = 2100
                AND e.nickname = 'KENYA' ORDER BY e.version_group_id $$, $$
            VALUES ('Route 35'), ('Route 35') $$, 'Kenya is handed over only at the Route 35 gate');
SELECT
    results_eq ($$
        SELECT
            l.name, e.condition FROM reference.pokemon_encounters e
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                e.version_group_id = 7
                AND e.form_id IN (15200, 15500, 15800)
            ORDER BY e.form_id $$, $$
            VALUES ('Professor Birch''s Laboratory'::text, 'After you complete the Hoenn Pokédex, pick one'::text), ('Professor Birch''s Laboratory', 'After you complete the Hoenn Pokédex, pick one'), ('Professor Birch''s Laboratory', 'After you complete the Hoenn Pokédex, pick one') $$, 'Emerald''s Johto partners come from Birch''s lab once the Hoenn Pokédex is complete');
SELECT
    results_eq ($$
        SELECT
            g.slug, e.price FROM reference.pokemon_encounters e
            JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
            JOIN reference.locations l ON l.id = e.location_id
            LEFT JOIN reference.games g ON g.id = e.game_id
            WHERE
                e.version_group_id = 10
                AND l.name = 'Goldenrod City'
                AND w.slug = 'prize'
                AND e.form_id = 14700 ORDER BY 1 $$, $$
            VALUES (NULL::text, '2100 coins'::text) $$, 'HeartGold and SoulSilver''s Goldenrod Game Corner has Dratini for 2100 coins');
SELECT
    results_eq ($$
        SELECT
            COUNT(*)::integer, COUNT(DISTINCT e.location_id)::integer FROM reference.pokemon_encounters e
            JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
            WHERE
                e.version_group_id = 19
                AND w.slug = 'trade'
                AND e.giver = 'Regina' ORDER BY 1 $$, $$
            VALUES (165, 15) $$, 'Regina offers her eleven trades at all fifteen of her Isle of Armor spots');
SELECT
    results_eq ($$
        SELECT
            f.slug, e.condition FROM reference.pokemon_encounters e
            JOIN reference.pokemon_forms f ON f.id = e.form_id
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                e.version_group_id = 19
                AND l.name = 'Fields of Honor'
                AND e.form_id IN (72200, 72500, 72800)
                AND e.game_id IS NULL ORDER BY e.form_id $$, $$
            VALUES ('rowlet'::text, 'For 100 Alolan Diglett, if your partner is Grookey'::text), ('litten', 'For 100 Alolan Diglett, if your partner is Scorbunny'), ('popplio', 'For 100 Alolan Diglett, if your partner is Sobble') $$, 'the Diglett-hunting Hiker''s Alola partner follows your own, in Sword and Shield alike');
SELECT
    results_eq ($$
        SELECT
            e.giver, e.condition FROM reference.pokemon_encounters e
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                e.version_group_id = 10
                AND e.form_id = 20800
                AND e.giver IS NOT NULL ORDER BY 1 $$, $$
            VALUES ('Jasmine'::text, 'Early afternoons after a rematch. Takes any Pokémon of yours'::text) $$, 'Jasmine''s Steelix trade takes any Pokémon');
SELECT
    is_empty ($$
        SELECT
            e.id FROM reference.pokemon_encounters e
            JOIN reference.locations l ON l.id = e.location_id
            WHERE
                e.version_group_id = 13
                AND l.name IN ('South Boulevard', 'Glittering Cave')
                AND e.encounter_way_id IN (27, 28, 29, 30) $$, 'X and Y''s Kanto partners, Ralts and fossils are handed over once, at the lab, the café and Ambrette');
-- A set you pick one from is a Story choice (#548), so its Pokémon belong to
-- the choice's milestone and never show as plain gifts at a place.
SELECT
    is_empty ($$
        SELECT
            vg.slug, l.name, f.name FROM reference.pokemon_encounters e
            JOIN reference.version_groups vg ON vg.id = e.version_group_id
            JOIN reference.locations l ON l.id = e.location_id
            JOIN reference.pokemon_forms f ON f.id = e.form_id
            WHERE
                e.condition ILIKE '%pick one%'
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM tracking.mainline_milestone_decision_options o
                    JOIN tracking.mainline_milestones m ON m.id = o.milestone_id
                    WHERE
                        m.version_group_id = e.version_group_id
                        AND o.pokemon_form_id = e.form_id) $$, 'every Pokémon you pick one of is a Story choice');
-- Omega Ruby and Alpha Sapphire: Birch's later sets are three Post Game
-- choices on Route 101, in the order the game opens them.
SELECT
    results_eq ($$
        SELECT
            m.slug, c.slug, l.name FROM tracking.mainline_milestones m
            JOIN tracking.mainline_categories c ON c.id = m.category_id
            JOIN reference.locations l ON l.id = m.location_id
            WHERE
                m.id IN (140058, 140059, 140060)
            ORDER BY m.sort_order $$, $$
            VALUES ('choose-johto-starter'::text, 'post-game'::text, 'Route 101'::text), ('choose-unova-starter', 'post-game', 'Route 101'), ('choose-sinnoh-starter', 'post-game', 'Route 101') $$, 'Birch''s later starters are Post Game choices in the order they open');
-- A milestone lists only what its own beat hands over: each hand-over ref
-- is a gift or trade at the milestone's own place in its game.
SELECT
    is_empty ($$
        SELECT
            r.milestone_id, r.form_id FROM tracking.mainline_milestone_pokemon_refs r
            JOIN tracking.mainline_milestones m ON m.id = r.milestone_id
            WHERE
                r.relation_kind = 'handover'
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM reference.pokemon_encounters e
                    JOIN reference.encounter_ways w ON w.id = e.encounter_way_id
                    WHERE
                        e.version_group_id = m.version_group_id
                        AND e.location_id = m.location_id
                        AND e.form_id = r.form_id
                        AND w.slug IN ('gift', 'egg', 'fossil', 'trade')) $$, 'a milestone''s hand-over is a gift or trade at its own place');
SELECT
    results_eq ($$
        SELECT
            count(*)::integer FROM tracking.mainline_milestone_pokemon_refs r
            JOIN tracking.mainline_milestones m ON m.id = r.milestone_id
            WHERE
                m.id = 140001 $$, $$
            VALUES (0) $$, 'Choose Starter in Omega Ruby and Alpha Sapphire hands over none of Route 101''s later gifts');
SELECT
    *
FROM
    finish ();
ROLLBACK;

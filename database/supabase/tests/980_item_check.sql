CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Items and the games that have them were read against each game's own item
-- list, the items its wild Pokémon hold, and two references (#575). What it
-- found were held items missing from games where only a wild Pokémon carries
-- them, one item listed in a game that lacks it, and four Legends: Arceus
-- evolutions that still asked for a held item. These hold the rules, so a row
-- that went missing or came back would fail here.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (12);
CREATE TEMP VIEW game_items AS
SELECT
    items.slug AS item,
    version_groups.slug AS game,
    games.slug AS version,
    availability_methods.slug AS method,
    item_availability.notes
FROM
    reference.item_availability
    JOIN reference.items ON items.id = item_availability.item_id
    JOIN reference.version_groups ON version_groups.id = item_availability.version_group_id
    LEFT JOIN reference.games ON games.id = item_availability.game_id
    LEFT JOIN reference.availability_methods ON availability_methods.id = item_availability.availability_method_id;
-- An item only a wild Pokémon carries is still an item the player can own.
SELECT
    is_empty ($$
        SELECT
            held.item, listed.game FROM (
                VALUES ('black-belt', ARRAY['oras']), ('dragon-fang', ARRAY['frlg', 'dp', 'oras']), ('hard-stone', ARRAY['frlg']), ('magnet', ARRAY['frlg', 'sm']), ('mystic-water', ARRAY['oras']), ('poison-barb', ARRAY['rs', 'frlg', 'emerald', 'oras']), ('sharp-beak', ARRAY['rs', 'frlg', 'emerald', 'dp', 'platinum']), ('silver-powder', ARRAY['gs', 'crystal', 'frlg', 'hgss', 'b2w2', 'oras']), ('soft-sand', ARRAY['frlg']), ('spell-tag', ARRAY['frlg', 'oras']), ('twisted-spoon', ARRAY['rs', 'frlg', 'emerald', 'dp', 'platinum', 'oras']), ('leek', ARRAY['gs', 'crystal', 'dp', 'platinum', 'hgss', 'b2w2', 'xy', 'swsh', 'bdsp']), ('light-ball', ARRAY['rs', 'emerald', 'dp', 'platinum', 'hgss', 'xy', 'swsh', 'bdsp']), ('lucky-punch', ARRAY['dp', 'platinum', 'xy']), ('metal-powder', ARRAY['frlg', 'emerald', 'dp', 'platinum', 'hgss', 'b2w2', 'xy', 'oras', 'sm', 'usum', 'swsh', 'bdsp']), ('quick-powder', ARRAY['dp', 'platinum', 'hgss', 'bw', 'b2w2', 'xy', 'oras', 'sm', 'usum', 'swsh', 'bdsp']), ('thick-club', ARRAY['gs', 'crystal', 'frlg', 'dp', 'platinum', 'hgss', 'xy', 'sm', 'usum', 'bdsp']), ('absorb-bulb', ARRAY['sm', 'usum']), ('black-sludge', ARRAY['dp', 'platinum', 'bw', 'oras', 'sm', 'usum', 'bdsp']), ('cell-battery', ARRAY['sm']), ('focus-band', ARRAY['frlg']), ('grip-claw', ARRAY['bw', 'xy', 'oras', 'sm']), ('lagging-tail', ARRAY['bw', 'b2w2', 'xy', 'oras', 'sm', 'usum']), ('light-clay', ARRAY['bw', 'b2w2', 'xy', 'oras', 'sm']), ('luminous-moss', ARRAY['sm']), ('mental-herb', ARRAY['bw', 'b2w2']), ('metronome', ARRAY['bw']), ('psychic-seed', ARRAY['sm']), ('shed-shell', ARRAY['bw', 'b2w2', 'xy', 'oras', 'usum']), ('snowball', ARRAY['sm', 'usum']), ('sticky-barb', ARRAY['dp', 'platinum', 'bw', 'xy', 'oras']), ('lucky-egg', ARRAY['gs', 'crystal', 'frlg', 'dp', 'platinum', 'oras']), ('sacred-ash', ARRAY['gs', 'crystal', 'hgss', 'oras', 'usum'])) AS held (item, games), unnest(held.games) AS listed (game)
                WHERE
                    NOT EXISTS (
                        SELECT
                            1
                        FROM game_items
                        WHERE
                            game_items.item = held.item
                            AND game_items.game = listed.game) $$, 'An item a wild Pokemon holds in a game is listed for that game');
-- Shops, gifts and places the first pass had missed.
SELECT
    is_empty ($$
        SELECT
            found.item, listed.game FROM (
                VALUES ('razor-fang', ARRAY['pla']), ('gimmighoul-coin', ARRAY['za']), ('nanab-berry', ARRAY['b2w2']), ('wepear-berry', ARRAY['b2w2']), ('pinap-berry', ARRAY['b2w2']), ('cornn-berry', ARRAY['b2w2']), ('magost-berry', ARRAY['b2w2']), ('rabuta-berry', ARRAY['b2w2']), ('nomel-berry', ARRAY['b2w2']), ('spelon-berry', ARRAY['b2w2']), ('pamtre-berry', ARRAY['b2w2']), ('watmel-berry', ARRAY['b2w2']), ('durin-berry', ARRAY['b2w2']), ('belue-berry', ARRAY['b2w2']), ('light-ball', ARRAY['sv']), ('sacred-ash', ARRAY['frlg', 'b2w2', 'sm']), ('leek', ARRAY['swsh-ioa', 'swsh-ct'])) AS found (item, games), unnest(found.games) AS listed (game)
                WHERE
                    NOT EXISTS (
                        SELECT
                            1
                        FROM game_items
                        WHERE
                            game_items.item = found.item
                            AND game_items.game = listed.game) $$, 'An item a shop or a place gives in a game is listed for that game');
-- The Pokéwalker came with HeartGold / SoulSilver, so what it gives counts, and the row says where it comes from.
SELECT
    is_empty ($$
        SELECT
            walked.item FROM (
                VALUES ('nanab-berry'), ('magost-berry'), ('rabuta-berry'), ('spelon-berry'), ('pamtre-berry'), ('watmel-berry'), ('belue-berry'), ('liechi-berry'), ('ganlon-berry'), ('salac-berry'), ('petaya-berry'), ('apicot-berry'), ('damp-rock'), ('heat-rock'), ('icy-rock'), ('smooth-rock')) AS walked (item)
                WHERE
                    NOT EXISTS (
                        SELECT
                            1
                        FROM game_items
                        WHERE
                            game_items.item = walked.item
                            AND game_items.game = 'hgss'
                            AND game_items.notes LIKE '%Pokéwalker%') $$, 'An item only the Pokewalker gives is listed for HeartGold / SoulSilver and says so');
-- A gift, trade or wild Pokémon we seed with a held item hands that item over.
SELECT
    is_empty ($$ SELECT DISTINCT
            items.slug, version_groups.slug FROM reference.pokemon_encounters
            JOIN reference.items ON items.id = pokemon_encounters.held_item_id
            JOIN reference.version_groups ON version_groups.id = pokemon_encounters.version_group_id
            WHERE
                NOT EXISTS (
                    SELECT
                        1
                    FROM reference.item_availability
                    WHERE
                        item_availability.item_id = pokemon_encounters.held_item_id
                        AND item_availability.version_group_id IN (version_groups.id, version_groups.parent_version_group_id)) $$, 'An item a seeded Pokemon holds is listed for its game');
-- When every Pokémon holding the item is in one version, the row names that version.
SELECT
    is_empty ($$
        SELECT
            one.item, one.game FROM (
                VALUES ('dragon-fang', 'dp', 'pearl'), ('poison-barb', 'frlg', 'firered'), ('soft-sand', 'frlg', 'leafgreen'), ('grip-claw', 'sm', 'moon'), ('sacred-ash', 'oras', 'omega-ruby'), ('leek', 'swsh', 'sword')) AS one (item, game, version)
                WHERE
                    NOT EXISTS (
                        SELECT
                            1
                        FROM game_items
                        WHERE
                            game_items.item = one.item
                            AND game_items.game = one.game
                            AND game_items.version = one.version) $$, 'An item only one version''s wild Pokemon hold is listed for that version alone');
-- Brilliant Diamond / Shining Pearl have no Ice Stone: Glaceon evolves on Route 217 there.
SELECT
    is_empty ($$ SELECT item FROM game_items WHERE item = 'ice-stone' AND game = 'bdsp' $$, 'Ice Stone is not in Brilliant Diamond / Shining Pearl');
-- An item that only arrives by trade says so, as the older rows of this kind do.
SELECT
    IS ((
            SELECT
                method
            FROM
                game_items
            WHERE
                item = 'prism-scale'
                AND game = 'oras'),
            'external_trade',
            'Prism Scale in Omega Ruby / Alpha Sapphire is marked as trade only');
-- No game lists an item from a later generation.
SELECT
    is_empty ($$
        SELECT
            items.slug, version_groups.slug FROM reference.item_availability
            JOIN reference.items ON items.id = item_availability.item_id
            JOIN reference.version_groups ON version_groups.id = item_availability.version_group_id
            WHERE
                version_groups.generation_id < items.introduced_generation_id $$, 'No game lists an item introduced in a later generation');
SELECT
    results_eq ($$ SELECT slug, introduced_generation_id FROM reference.items WHERE slug IN ('rose-incense', 'pure-incense') ORDER BY slug $$, $$ VALUES ('pure-incense', 4), ('rose-incense', 4) $$, 'Rose Incense and Pure Incense start in Generation IV');
-- The games write Poké Ball with the accent.
SELECT
    is_empty ($$
        SELECT
            name FROM reference.items
            WHERE
                name LIKE '%Poke %'
            UNION ALL
            SELECT
                name FROM reference.item_categories
                WHERE
                    name LIKE '%Poke %' $$, 'Item and category names write Poke Ball with its accent');
-- Legends: Arceus has no held items, so an evolution that needs one elsewhere uses the item there.
SELECT
    is_empty ($$
        SELECT
            evolved.slug FROM reference.pokemon_evolution_edges AS edges
            JOIN reference.version_groups ON version_groups.slug = 'pla'
            JOIN reference.pokemon_forms AS evolved ON evolved.id = edges.to_form_id
            WHERE
                edges.version_group_id IS NULL
                AND edges.held_item_id IS NOT NULL
                AND EXISTS (
                    SELECT
                        1
                    FROM reference.pokemon_learnsets
                    WHERE
                        pokemon_learnsets.form_id = edges.from_form_id
                        AND pokemon_learnsets.version_group_id = version_groups.id)
                AND EXISTS (
                    SELECT
                        1
                    FROM reference.pokemon_learnsets
                    WHERE
                        pokemon_learnsets.form_id = edges.to_form_id
                        AND pokemon_learnsets.version_group_id = version_groups.id)
                AND NOT EXISTS (
                    SELECT
                        1
                    FROM reference.pokemon_evolution_edges AS scoped
                WHERE
                    scoped.version_group_id = version_groups.id
                    AND scoped.from_form_id = edges.from_form_id
                    AND scoped.to_form_id = edges.to_form_id
                    AND scoped.held_item_id IS NULL
                    AND scoped.item_id IS NOT NULL) $$, 'No Legends: Arceus evolution asks for a held item');
-- A held item that worked differently in an older game we list it for says so:
-- type boosters gave 10% in Generations II and III, the Power items 4 EVs through Generation VI.
SELECT
    is_empty ($$
        SELECT
            slug FROM reference.items
            WHERE
                slug IN ('black-belt', 'black-glasses', 'charcoal', 'dragon-fang', 'hard-stone', 'magnet', 'metal-coat', 'miracle-seed', 'mystic-water', 'never-melt-ice', 'poison-barb', 'sharp-beak', 'silk-scarf', 'silver-powder', 'soft-sand', 'spell-tag', 'twisted-spoon', 'sea-incense', 'lax-incense', 'figy-berry', 'wiki-berry', 'mago-berry', 'aguav-berry', 'iapapa-berry', 'light-ball', 'metal-powder', 'grip-claw', 'mental-herb', 'binding-band', 'power-weight', 'power-bracer', 'power-belt', 'power-lens', 'power-band', 'power-anklet')
                AND effect_summary NOT LIKE '%In Gen %' $$, 'A held item that worked differently in an older game says so');
SELECT
    *
FROM
    finish ();
ROLLBACK;

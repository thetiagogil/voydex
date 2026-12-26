CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- What a held item does, said for the game shown. The item's own row says what
-- it does in the newest games that have it, and an older game where it worked
-- differently has its own text.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (5);
SELECT
    IS_EMPTY ($$
        SELECT
            slug FROM reference.items
            WHERE
                effect_summary ~ '\mGen(eration)?s? [0-9IVX]' $$, 'No item text names a generation');
SELECT
    IS_EMPTY ($$
        SELECT
            items.slug, item_version_group_effects.version_group_id FROM reference.item_version_group_effects
            JOIN reference.items ON items.id = item_version_group_effects.item_id
            WHERE
                item_version_group_effects.effect_summary ~ '\mGen(eration)?s? [0-9IVX]'
                OR item_version_group_effects.effect_summary = items.effect_summary $$, 'No text of one game names a generation or repeats the item''s own');
SELECT
    IS_EMPTY ($$
        SELECT
            items.slug, item_version_group_effects.version_group_id FROM reference.item_version_group_effects
            JOIN reference.items ON items.id = item_version_group_effects.item_id
            WHERE
                NOT EXISTS (
                    SELECT
                    FROM reference.item_availability
                    WHERE
                        item_availability.item_id = item_version_group_effects.item_id
                        AND item_availability.version_group_id = item_version_group_effects.version_group_id) $$, 'Only items a game has get a text for it');
SELECT
    results_eq ($$
        SELECT
            items.slug::text, count(*)::integer FROM reference.item_version_group_effects
            JOIN reference.items ON items.id = item_version_group_effects.item_id
            WHERE
                items.slug IN ('charcoal', 'power-weight', 'sitrus-berry')
            GROUP BY items.slug ORDER BY items.slug $$, $$
            VALUES ('charcoal', 4), ('power-weight', 7), ('sitrus-berry', 3) $$, 'Type boosters differ through Emerald, Power items through Omega Ruby and Alpha Sapphire, Sitrus Berry in Ruby to Emerald');
SELECT
    results_eq ($$
        SELECT
            item_version_group_effects.version_group_id, item_version_group_effects.effect_summary FROM reference.item_version_group_effects
            JOIN reference.items ON items.id = item_version_group_effects.item_id
            WHERE
                items.slug = 'dragon-fang' ORDER BY item_version_group_effects.version_group_id LIMIT 3 $$, $$
        VALUES (3, 'Does nothing for the Pokémon holding it.'), (4, 'Does nothing for the Pokémon holding it.'), (5, 'Raises the power of Dragon-type moves by 10%.') $$, 'Dragon Fang does nothing in Gold, Silver and Crystal and gives 10% in Ruby and Sapphire');
SELECT
    *
FROM
    finish ();
ROLLBACK;

CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

-- Every Pokédex text was read against the games' own text files, or two
-- references where a game has none (#575). What it found were the remakes of
-- Diamond and Pearl holding the old games' words, forms showing another
-- form's text, and words cut in two where the game breaks a line. These hold
-- the rules, so a text that slipped back would fail here.
BEGIN;
SET LOCAL search_path = extensions, public;
SELECT
    plan (10);
CREATE TEMP VIEW dex_texts AS
SELECT
    games.id AS game_id,
    games.slug AS game,
    texts.species_id,
    pokemon_forms.slug AS form,
    texts.entry_text
FROM
    reference.pokemon_pokedex_texts texts
    JOIN reference.games ON games.id = texts.game_id
    JOIN reference.pokemon_forms ON pokemon_forms.id = texts.form_id;
-- How a text is written.
SELECT
    is_empty ($$
        SELECT
            game, form FROM dex_texts
            WHERE
                entry_text ~ '[[:alnum:]]- [[:alpha:]]'
                AND entry_text !~ '[[:alnum:]]- (and|or|to) ' $$, 'No word is cut after its hyphen, where the game breaks the line');
SELECT
    is_empty ($$
        SELECT
            game, form FROM dex_texts
            WHERE
                entry_text ~ '\m(con tin|an cient|parti cles|tem per|with stand|pre pares|po tent|sto rms|arou nd|blaz ing|communi |po sitive|be comes|it self)' $$, 'No word is split in two');
SELECT
    is_empty ($$
        SELECT
            game, form FROM dex_texts
            WHERE
                game_id >= 7
                AND entry_text ~ '[''"]' $$, 'From Ruby and Sapphire on, quotes and apostrophes are curly, as the games print them');
SELECT
    is_empty ($$
        SELECT
            game, form FROM dex_texts
            WHERE
                entry_text ~ '(^|[ (—])”'
                OR entry_text ~ '“( |$)'
                OR length(replace(entry_text, '“', '')) <> length(replace(entry_text, '”', '')) $$, 'Every quote opens and closes the right way round');
-- The remakes wrote many of the old texts again.
SELECT
    IS ((
            SELECT
                COUNT(*)::integer
            FROM
                dex_texts remake
                JOIN dex_texts original ON original.form = remake.form
                    AND original.game_id = remake.game_id - 21
            WHERE
                remake.game IN ('brilliant-diamond', 'shining-pearl')
                AND regexp_replace(lower(remake.entry_text), '[^a-z0-9]', '', 'g') <> regexp_replace(lower(original.entry_text), '[^a-z0-9]', '', 'g')),
            378,
            'Brilliant Diamond and Shining Pearl word 189 species each their own way');
SELECT
    is_empty ($$
        SELECT
            game, form FROM dex_texts
            WHERE
                game IN ('brilliant-diamond', 'shining-pearl')
                AND entry_text ~ 'POKéMON|PARASECT|GENGAR|BURMY' $$, 'The remakes do not write names in capitals');
-- A form with words of its own shows them, not its default form's.
SELECT
    is_empty ($$
        SELECT
            own.form, own.game FROM (
                VALUES ('mega-venusaur', ARRAY['lets-go-pikachu', 'lets-go-eevee']), ('mega-charizard-x', ARRAY['lets-go-pikachu', 'lets-go-eevee']), ('mega-mewtwo-y', ARRAY['lets-go-pikachu', 'lets-go-eevee']), ('mega-gyarados', ARRAY['lets-go-pikachu', 'lets-go-eevee', 'sun', 'moon', 'ultra-sun', 'ultra-moon']), ('mega-alakazam', ARRAY['sun', 'moon', 'ultra-sun', 'ultra-moon', 'lets-go-pikachu', 'lets-go-eevee']), ('mega-absol', ARRAY['sun', 'moon', 'ultra-sun', 'ultra-moon']), ('mega-mawile', ARRAY['ultra-sun', 'ultra-moon']), ('mega-lopunny', ARRAY['ultra-sun', 'ultra-moon']), ('castform-sunny', ARRAY['sun', 'moon', 'ultra-sun', 'ultra-moon']), ('castform-rainy', ARRAY['sun', 'moon', 'ultra-sun', 'ultra-moon']), ('castform-snowy', ARRAY['sun', 'moon', 'ultra-sun', 'ultra-moon']), ('wishiwashi-school', ARRAY['sun', 'moon', 'ultra-sun', 'ultra-moon', 'sword', 'shield']), ('magearna-original-color', ARRAY['sun', 'moon', 'ultra-sun', 'ultra-moon']), ('cherrim-sunshine', ARRAY['sword', 'shield', 'legends-arceus']), ('aegislash-blade', ARRAY['sword', 'shield']), ('zacian-crowned', ARRAY['sword', 'shield']), ('zamazenta-crowned', ARRAY['sword', 'shield']), ('eternamax-eternatus', ARRAY['sword', 'shield']), ('palafin-hero', ARRAY['scarlet', 'violet']), ('terapagos-terastal', ARRAY['scarlet', 'violet']), ('terapagos-stellar', ARRAY['scarlet', 'violet'])) AS listed (form, games), LATERAL (
                    SELECT
                        listed.form, unnest(listed.games) AS game) own
                WHERE
                    NOT EXISTS (
                        SELECT
                            1
                        FROM dex_texts t
                        WHERE
                            t.form = own.form
                            AND t.game = own.game) $$, 'Megas, Castform''s weathers, Wishiwashi''s school and the other forms have their own entries');
SELECT
    is_empty ($$
        SELECT
            f.slug, g.slug FROM reference.pokemon_forms f
        CROSS JOIN reference.games g
        WHERE
            f.slug LIKE 'gigantamax-%'
            AND g.slug IN ('sword', 'shield')
            AND NOT EXISTS (
                SELECT
                    1
                FROM reference.pokemon_pokedex_texts t
                WHERE
                    t.form_id = f.id
                    AND t.game_id = g.id) $$, 'Every Gigantamax form has its own Sword and Shield entries');
SELECT
    is_empty ($$
        SELECT
            a.form FROM dex_texts a
            JOIN dex_texts b ON b.species_id = a.species_id
                AND b.game = a.game
                AND b.form <> a.form
                AND b.entry_text = a.entry_text
            WHERE
                a.game = 'legends-arceus' $$, 'No two forms in Legends: Arceus share a text');
-- Single texts that were wrong or cut short.
SELECT
    results_eq ($$
        SELECT
            game, form FROM dex_texts
            WHERE (game, form) IN (('pearl', 'kadabra'), ('legends-arceus', 'chansey'), ('legends-arceus', 'sneasel'), ('sword', 'morpeko-hangry'), ('scarlet', 'cottonee'), ('scarlet', 'kommo-o'), ('violet', 'sandshrew'), ('violet', 'morpeko-hangry'))
        AND entry_text ~ 'strong alpha waves|doctors’ doubles|shares roots with the Sneasel of Hisui|a Dark-type energy|The Electric-type energy|airy—altogether|then—quick as a flash—swings|rolling into a ball' ORDER BY game_id, form $$, $$
    VALUES ('pearl', 'kadabra'), ('sword', 'morpeko-hangry'), ('legends-arceus', 'chansey'), ('legends-arceus', 'sneasel'), ('scarlet', 'cottonee'), ('scarlet', 'kommo-o'), ('violet', 'morpeko-hangry'), ('violet', 'sandshrew') $$, 'Kadabra, Johto Sneasel, hungry Morpeko and the other single fixes say what their games say');
SELECT
    *
FROM
    finish ();
ROLLBACK;

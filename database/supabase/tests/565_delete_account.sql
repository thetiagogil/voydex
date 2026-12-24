CREATE EXTENSION IF NOT EXISTS pgtap WITH SCHEMA extensions;

BEGIN;
SET LOCAL search_path = extensions, public;
-- The journey test account holds a bit of everything (a Play with all its
-- records, a Plan, favourites, tags, rules), so deleting it shows that all
-- of it goes. Every other test account stands for everyone else.
CREATE FUNCTION pg_temp.journey_id ()
    RETURNS uuid
    LANGUAGE sql
    IMMUTABLE
    AS $$
    SELECT
        MD5('voydex-test:account:journey')::uuid;
$$;
-- How many rows of tables with a user_id belong to the journey account
-- (own) or to anyone else, over every table of the app's.
CREATE FUNCTION pg_temp.owned_rows (p_own boolean)
    RETURNS bigint
    LANGUAGE plpgsql
    AS $$
DECLARE
    v_table record;
    v_rows bigint;
    v_total bigint := 0;
BEGIN
    FOR v_table IN
    SELECT
        columns.table_schema,
        columns.table_name
    FROM
        information_schema.columns
        JOIN information_schema.tables USING (table_schema, table_name)
    WHERE
        columns.table_schema IN ('public', 'gameplay', 'planning')
        AND columns.column_name = 'user_id'
        AND tables.table_type = 'BASE TABLE' LOOP
            EXECUTE format('SELECT count(*) FROM %I.%I WHERE user_id IS NOT NULL AND (user_id = $1) = $2', v_table.table_schema, v_table.table_name)
        INTO
            v_rows
            USING pg_temp.journey_id (), p_own;
            v_total := v_total + v_rows;
        END LOOP;
            RETURN v_total;
END;
$$;
CREATE TEMPORARY TABLE before_deletion AS
SELECT
    pg_temp.owned_rows (TRUE) AS own_rows,
    pg_temp.owned_rows (FALSE) AS other_rows,
    (
        SELECT
            COUNT(*)
        FROM
            auth.users) AS accounts;
INSERT INTO storage.objects (bucket_id, name, owner_id)
VALUES
    ('backups', pg_temp.journey_id () || '/still-here.json.gz', pg_temp.journey_id ()::text),
    ('backups', '00000000-0000-0000-0000-0000000005b2/other.json.gz', '00000000-0000-0000-0000-0000000005b2');
SELECT
    plan (17);
SELECT
    is_empty ($$
        SELECT
            conrelid::regclass FROM pg_constraint
            WHERE
                contype = 'f'
                AND confrelid = 'auth.users'::regclass
                AND connamespace::regnamespace::text NOT IN ('auth', 'storage')
                AND confdeltype <> 'c' $$, 'every table that names an account loses its rows with the account');
SELECT
    cmp_ok ((
        SELECT
            own_rows
        FROM before_deletion), '>', 20::bigint, 'the account owns rows to delete');
-- Signed-out visitors can't run it, and it takes no account to delete.
SET LOCAL ROLE anon;
SELECT
    throws_ok ($$
        SELECT
            public.delete_account () $$, '42501', NULL, 'signed-out visitors cannot delete an account');
RESET ROLE;
SELECT
    has_function ('public', 'delete_account', ARRAY[]::text[], 'the function takes no account, only the caller''s');
SET LOCAL ROLE authenticated;
SELECT
    throws_ok ($$
        SELECT
            public.delete_account () $$, '42501', 'Log in to delete your account', 'a call that names nobody deletes nobody');
SELECT
    set_config('request.jwt.claim.sub', MD5('voydex-test:account:journey')::uuid::text, TRUE);
SELECT
    IS (public.was_account_deleted (MD5('voydex-test:account:journey')::uuid),
        FALSE,
        'an account that is still here was not deleted');
-- Its backup files go first, through the Storage API.
SELECT
    IS (public.delete_account (),
        FALSE,
        'an account with backup files left is not deleted yet');
RESET ROLE;
SELECT
    IS (pg_temp.owned_rows (TRUE),
        (
            SELECT
                own_rows
            FROM
                before_deletion),
            'and it still owns everything');
SELECT
    IS (public.was_account_deleted (pg_temp.journey_id ()),
        FALSE,
        'nor does it count as deleted before it is');
SELECT
    set_config('storage.allow_delete_query', 'true', TRUE);
DELETE FROM storage.objects
WHERE bucket_id = 'backups'
    AND name LIKE pg_temp.journey_id () || '/%';
SET LOCAL ROLE authenticated;
SELECT
    IS (public.delete_account (),
        TRUE,
        'an account with no files left is deleted');
SELECT
    IS (public.delete_account (),
        TRUE,
        'asking again, when the answer got lost, says it is gone');
RESET ROLE;
SELECT
    IS (pg_temp.owned_rows (TRUE) + (
            SELECT
                COUNT(*)
            FROM
                auth.users
            WHERE
                id = pg_temp.journey_id ()) + (
                SELECT
                    COUNT(*)
                FROM
                    public.profiles
                WHERE
                    id = pg_temp.journey_id ()),
                0::bigint,
                'its login and every row it owned are gone');
SELECT
    results_eq ($$
        SELECT
            pg_temp.owned_rows (FALSE), (
                SELECT
                    COUNT(*)
                FROM auth.users) $$, $$
            SELECT
                other_rows, accounts - 1 FROM before_deletion $$, 'every other account keeps all of its rows');
SELECT
    IS ((
            SELECT
                COUNT(*)
            FROM
                storage.objects
            WHERE
                name = '00000000-0000-0000-0000-0000000005b2/other.json.gz'), 1::bigint, 'and its files');
-- Its other devices are signed out by then, and find out.
SET LOCAL ROLE anon;
SELECT
    IS (public.was_account_deleted (MD5('voydex-test:account:journey')::uuid),
        TRUE,
        'a signed-out device can ask whether the account was deleted');
SELECT
    IS (public.was_account_deleted ('00000000-0000-0000-0000-0000000005b3'),
        FALSE,
        'an account that is only missing never counts as deleted');
SELECT
    throws_ok ($$
        SELECT
            user_id FROM private.deleted_accounts $$, '42501', NULL, 'nobody can list the deleted accounts');
RESET ROLE;
SELECT
    *
FROM
    finish ();
ROLLBACK;

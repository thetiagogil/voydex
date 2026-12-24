-- ============================================================================
-- Function: public.was_account_deleted(p_user_id)
-- Whether that account was deleted with public.delete_account(). A device
-- that still holds an account's data asks once its login is gone. It has to
-- answer signed out, since a deleted account can't log in, and it only says
-- yes or no about an id nobody can guess.
-- ============================================================================
CREATE FUNCTION public.was_account_deleted (p_user_id uuid)
    RETURNS boolean
    LANGUAGE sql
    STABLE
    SECURITY DEFINER
    SET search_path = ''
    AS $$
    SELECT
        EXISTS (
            SELECT
                1
            FROM
                private.deleted_accounts
            WHERE
                user_id = p_user_id);
$$;

REVOKE ALL ON FUNCTION public.was_account_deleted (uuid) FROM PUBLIC;

GRANT EXECUTE ON FUNCTION public.was_account_deleted (uuid) TO anon, authenticated;

COMMENT ON FUNCTION public.was_account_deleted (uuid) IS 'Whether this account was deleted with public.delete_account; false for an account that exists, never existed or is only missing. Runs as SECURITY DEFINER, since no client role reads private.deleted_accounts, and answers signed out, since a deleted account cannot log in.';

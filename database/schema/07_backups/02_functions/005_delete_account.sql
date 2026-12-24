-- ============================================================================
-- Function: public.delete_account()
-- Deletes the signed-in account, and only that one: its login goes, and
-- every row it owns goes with it (foreign keys to auth.users cascade). Only
-- its random id is kept (private.deleted_accounts), so its other devices
-- can find out and clear themselves. Its backup files must go first, through
-- the Storage API (only that removes the stored file itself), so while any
-- is left this deletes nothing and says so: the app clears the folder and
-- asks again. The locks are the ones uploads and add_user_backup take, so
-- none slips in between the look and the delete.
-- ============================================================================
CREATE FUNCTION public.delete_account ()
    RETURNS boolean
    LANGUAGE plpgsql
    SECURITY DEFINER
    SET search_path = ''
    AS $$
DECLARE
    v_user_id uuid := auth.uid ();
BEGIN
    IF v_user_id IS NULL THEN
        RAISE EXCEPTION 'Log in to delete your account'
            USING ERRCODE = '42501';
    END IF;
    PERFORM
        pg_advisory_xact_lock(hashtextextended('backup_files:' || v_user_id::text, 0));
    PERFORM
        pg_advisory_xact_lock(hashtextextended('user_backups:' || v_user_id::text, 0));
    IF EXISTS (
        SELECT
            1
        FROM
            storage.objects
        WHERE
            bucket_id = 'backups'
            AND (storage.foldername (name))[1] = v_user_id::text) THEN
    RETURN FALSE;
END IF;
INSERT INTO private.deleted_accounts (user_id)
    VALUES (v_user_id)
ON CONFLICT (user_id)
    DO NOTHING;
    DELETE FROM auth.users
    WHERE id = v_user_id;
    RETURN TRUE;
END;
$$;

REVOKE ALL ON FUNCTION public.delete_account () FROM PUBLIC;

REVOKE ALL ON FUNCTION public.delete_account () FROM anon;

GRANT EXECUTE ON FUNCTION public.delete_account () TO authenticated;

COMMENT ON FUNCTION public.delete_account () IS 'Deletes the signed-in account and everything it owns, and returns true (also when it is already gone); returns false, deleting nothing, while its folder in the backups bucket still holds a file. Notes the id in private.deleted_accounts for its other devices. Runs as SECURITY DEFINER, since no client role may delete from auth.users, and takes no argument, so it can only act on the caller.';

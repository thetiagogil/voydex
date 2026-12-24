-- ============================================================================
-- Table: private.deleted_accounts
-- The random id of every account deleted with public.delete_account(), and
-- nothing else about it. A device still holding a deleted account's data
-- asks about that id (public.was_account_deleted) and clears itself. An
-- account that is only missing (a restored or new database) is never taken
-- for a deleted one. Hosted Supabase only: the device never has it.
-- ============================================================================
CREATE TABLE private.deleted_accounts (
    user_id uuid PRIMARY KEY,
    deleted_at timestamptz NOT NULL DEFAULT NOW()
);

ALTER TABLE private.deleted_accounts ENABLE ROW LEVEL SECURITY;

REVOKE ALL ON TABLE private.deleted_accounts FROM PUBLIC, anon, authenticated;

COMMENT ON TABLE private.deleted_accounts IS 'The ids of accounts deleted with public.delete_account, so another device that still holds one''s data can clear itself (public.was_account_deleted). No foreign key: the account is gone.';

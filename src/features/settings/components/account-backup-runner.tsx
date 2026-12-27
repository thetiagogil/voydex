"use client";

import { useEffect } from "react";
import { toast } from "sonner";

import { AccountNewerDialog } from "@/features/settings/components/account-newer-dialog";
import { useAuthSession } from "@/platform/local-db/account-session";
import {
  bringOwnDataBackIfLeft,
  leaveDeletedAccount,
  startAccountBackups,
  useAccountBackupStatus,
} from "@/platform/local-db/account-runner";

/*
 * Keeps this device backing up to your account while you're signed in on
 * this browser, and asks, wherever you are, when another device saved a
 * newer backup and this one changed things too. Signed out, it only puts
 * back what the device kept of its own while an account was logged in.
 * When the login ended by itself or a backup fails, it looks whether the
 * account was deleted from another device: then its data leaves this one.
 */
export const AccountBackupRunner = ({
  onAccountDeleted,
}: {
  onAccountDeleted: () => Promise<void>;
}) => {
  const session = useAuthSession();
  const userId = session?.userId ?? null;
  const failed = useAccountBackupStatus().status === "failed";

  useEffect(() => (userId ? startAccountBackups(userId) : undefined), [userId]);

  useEffect(() => {
    /* Still reading the session, or logged in with backups going up. */
    if (session === undefined || (session && !failed)) return;

    let checking = false;
    const check = async () => {
      if (checking) return;

      checking = true;

      try {
        if (await leaveDeletedAccount()) {
          toast("This account was deleted, so its Plays left this device");
          await onAccountDeleted();
        } else if (session === null) {
          /* Logged out for sure: what the device kept of its own is back in place. */
          await bringOwnDataBackIfLeft();
        }
      } catch {
        /* The device couldn't clear it now: it looks again next time. */
      } finally {
        checking = false;
      }
    };
    const onOnline = () => void check();

    void check();
    window.addEventListener("online", onOnline);

    return () => window.removeEventListener("online", onOnline);
  }, [failed, onAccountDeleted, session]);

  return userId ? <AccountNewerDialog /> : null;
};

"use client";

import type { ReactNode } from "react";

import {
  logOutWithoutBackup,
  useEndOnLogIn,
} from "@/features/app-shell/client/sign-out";
import { AccountGate } from "@/features/settings/components/account-gate";
import { useAuthSession } from "@/platform/local-db/account-session";

import { prepareMainlineTabs } from "./prepare-mainline-tabs";
import { useEndAfterDelete } from "./use-end-after-delete";

/*
 * The app's account step (the wait after logging in), with what only the
 * route can hand it: Mainline's pages to read ahead, the way to Log in when
 * you log out from a step that couldn't open the account, and the way to the
 * front page when the account turns out to be deleted.
 */
export const AppAccountGate = ({ children }: { children: ReactNode }) => {
  const endOnLogIn = useEndOnLogIn();
  const endAfterDelete = useEndAfterDelete();
  const userId = useAuthSession()?.userId ?? null;

  return (
    <AccountGate
      prepare={prepareMainlineTabs}
      onAccountDeleted={endAfterDelete}
      onLogOut={async () => {
        if (userId) await logOutWithoutBackup(userId);

        endOnLogIn();
      }}
    >
      {children}
    </AccountGate>
  );
};

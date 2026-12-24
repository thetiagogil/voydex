"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useSyncExternalStore } from "react";

import { rememberHasPlays, rememberSignedIn } from "@/config/front-door";
import { appRoutes } from "@/config/routes";
import { readHasPlays } from "@/features/app-shell/client/has-plays-reader";
import { useAuthSession } from "@/platform/local-db/account-session";
import {
  logOutAnyway,
  logOutClean,
  type LogOutResult,
} from "@/platform/local-db/account-runner";
import { localUserId } from "@/platform/local-db/device-schema";
import { getLocalQueryClient } from "@/platform/local-db/open-local-db";
import {
  type BrowserSupabaseClient,
  getBrowserSupabaseClient,
} from "@/platform/supabase/browser-client";

/*
 * Signs this browser out of the account. Signing out everywhere needs the
 * network; without it Supabase keeps the session, so this browser is signed
 * out on its own instead and never stays signed in after Log out.
 */
export const signOutOfAccount = async (
  auth: Pick<BrowserSupabaseClient["auth"], "signOut">,
) => {
  const { error } = await auth.signOut();

  if (error) await auth.signOut({ scope: "local" });
};

/*
 * Log out asks first, wherever it is tapped (the account menu, Settings,
 * You): the one dialog that answers (`LogOutDialog`, in the app's frame)
 * opens when asked here.
 */
let asked = false;
const listeners = new Set<() => void>();

const setAsked = (next: boolean) => {
  asked = next;

  for (const listener of listeners) listener();
};

/* Opens the Log out question. */
export const askLogOut = () => setAsked(true);

/* Closes it: answered, or left alone. */
export const closeLogOut = () => setAsked(false);

/* Whether Log out is being asked, for the dialog. */
export const useLogOutAsked = () =>
  useSyncExternalStore(
    (listener) => {
      listeners.add(listener);

      return () => {
        listeners.delete(listener);
      };
    },
    () => asked,
    () => false,
  );

/* A Log out button's action: it asks, and the dialog does the rest. */
export const useAskLogOut = () => async () => askLogOut();

/*
 * Where every way out of the app ends: this browser noted as logged out
 * and the Log in page open, to log in, continue without an account or go
 * Back home to the front page.
 *
 * Log in's page is fetched ahead as soon as a way out is on hand, as a link
 * on screen is (the V in the bar, the tabs): a way out is a button, which
 * Next.js never fetches ahead. Fetched only on the tap, a release that went
 * live while the app was open would make that tap load the whole page. Like
 * a link's, the copy is kept for an hour (`staleTimes`), so a release after
 * that still loads the page once.
 */
export const useEndOnLogIn = () => {
  const router = useRouter();

  useEffect(() => {
    router.prefetch(appRoutes.login);
  }, [router]);

  return useCallback(() => {
    rememberSignedIn(false);
    router.push(appRoutes.login);
  }, [router]);
};

/*
 * Where deleting your account or your data ends: the front page, which speaks as to a
 * device that is logged out and holds only what is its own.
 */
export const useEndOnFrontPage = () => {
  const router = useRouter();

  useEffect(() => {
    router.prefetch(appRoutes.home);
  }, [router]);

  return useCallback(async () => {
    const hasPlays = await getLocalQueryClient()
      .then((client) => readHasPlays(client, localUserId))
      .catch(() => null);

    rememberSignedIn(false);
    rememberHasPlays(hasPlays ?? false);
    router.push(appRoutes.home);
  }, [router]);
};

/*
 * The one way out in the account menu and on You, the same row in the same
 * place for both: Log out once you're logged in (it asks first, then backs
 * up), Leave the app on a device used without an account (nothing to back
 * up or remove, so it goes at once). Both end on Log in.
 */
export const getWayOut = (signedIn: boolean) =>
  signedIn
    ? ({
        description: "Your Plays are backed up first",
        title: "Log out",
      } as const)
    : ({
        description: "Your Plays stay on this device",
        title: "Leave the app",
      } as const);

/* What the way out does: asks to log out, or leaves for Log in at once. */
export const getWayOutAction =
  (signedIn: boolean, ask: () => void, endOnLogIn: () => void) => async () => {
    if (signedIn) ask();
    else endOnLogIn();
  };

/*
 * The way out with its action, by this browser's session (what Log out
 * itself needs), not by the account's email.
 */
export const useWayOut = () => {
  const signedIn = Boolean(useAuthSession());
  const endOnLogIn = useEndOnLogIn();

  return {
    ...getWayOut(signedIn),
    action: getWayOutAction(signedIn, askLogOut, endOnLogIn),
  };
};

const signOutHere = () => signOutOfAccount(getBrowserSupabaseClient().auth);

/*
 * Log out, clean: the account gets one last backup, the account's data
 * leaves the device and this browser signs out (`logOutClean`).
 */
export const logOutAndClear = (userId: string): Promise<LogOutResult> =>
  logOutClean(userId, signOutHere);

/* "Log out anyway", when the last backup couldn't go up: its changes are lost. */
export const logOutWithoutBackup = (userId: string) =>
  logOutAnyway(userId, signOutHere);

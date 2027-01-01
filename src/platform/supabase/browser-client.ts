"use client";

import { createClient, type Session } from "@supabase/supabase-js";

import { getSupabasePublicConfig } from "@/platform/env/supabase-public-config";
import type { Database } from "@/shared/types/database.types";

/* Where the browser keeps the login. */
const getSessionKey = (url: string) =>
  `sb-${new URL(url).hostname.split(".")[0]}-auth-token`;

/*
 * Supabase in the browser: signing in and the account's backups. There is
 * no server of our own, so the session lives in this browser's storage and
 * the client refreshes it. Email links come back to the callback page,
 * which finishes them itself (`detectSessionInUrl` is off), so a `?code=`
 * on any other page is left alone. One client per page.
 */
let client: ReturnType<typeof createClient<Database>> | null = null;

export const getBrowserSupabaseClient = () => {
  if (!client) {
    const { key, url } = getSupabasePublicConfig();

    client = createClient<Database>(url, key, {
      auth: {
        autoRefreshToken: true,
        detectSessionInUrl: false,
        flowType: "pkce",
        persistSession: true,
        /* The name Supabase gives it by default, so nobody is logged out. */
        storageKey: getSessionKey(url),
      },
    });
  }

  return client;
};

/*
 * The login as this browser keeps it, read at once and without the network,
 * even when it is due to be renewed. Supabase takes it out of here on Log
 * out, and when the server refuses to renew it.
 */
export const readStoredSession = (): Session | null => {
  try {
    const stored = JSON.parse(
      window.localStorage.getItem(
        getSessionKey(getSupabasePublicConfig().url),
      ) ?? "null",
    ) as Partial<Session> | null;

    return stored?.refresh_token && stored.user ? (stored as Session) : null;
  } catch {
    return null;
  }
};

export type BrowserSupabaseClient = ReturnType<typeof getBrowserSupabaseClient>;

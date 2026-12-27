"use client";

import { useSyncExternalStore } from "react";

/*
 * What you last opened from search, newest first, kept on this device (a
 * small setting, not your data): the empty search shows these.
 */
const STORE_KEY = "voydex-search-recent";
const KEPT = 6;

const none: readonly string[] = [];
const listeners = new Set<() => void>();
let read: { keys: readonly string[]; stored: string | null } = {
  keys: none,
  stored: null,
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

/* The keys as stored; anything else in the store reads as none. */
export const parseSearchRecent = (stored: string | null): readonly string[] => {
  if (!stored) return none;

  try {
    const keys: unknown = JSON.parse(stored);

    return Array.isArray(keys)
      ? keys.filter((key): key is string => typeof key === "string")
      : none;
  } catch {
    return none;
  }
};

/* The list with `key` opened: first, once, and only the last few kept. */
export const withSearchRecent = (keys: readonly string[], key: string) =>
  [key, ...keys.filter((kept) => kept !== key)].slice(0, KEPT);

const readStore = () => {
  let stored: string | null = null;

  try {
    stored = window.localStorage.getItem(STORE_KEY);
  } catch {
    /* A blocked store only means nothing is remembered. */
  }

  /* The same list while the store is unchanged, so a render reads it once. */
  if (stored !== read.stored)
    read = { keys: parseSearchRecent(stored), stored };

  return read.keys;
};

export const addSearchRecent = (key: string) => {
  try {
    window.localStorage.setItem(
      STORE_KEY,
      JSON.stringify(withSearchRecent(readStore(), key)),
    );
  } catch {
    /* A full or blocked store only means it isn't remembered. */
  }

  for (const listener of listeners) listener();
};

export const useSearchRecent = () =>
  useSyncExternalStore(subscribe, readStore, () => none);

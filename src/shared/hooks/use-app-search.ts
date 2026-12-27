"use client";

import { useSyncExternalStore } from "react";

/*
 * Whether the app's search is open: the one panel that finds everything.
 * The bars' Search buttons and its quick key open it from any page, and the
 * app frame draws it once, so they share this instead of each holding it.
 */
let isOpen = false;

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

export const setAppSearchOpen = (open: boolean) => {
  if (open === isOpen) return;

  isOpen = open;

  for (const listener of listeners) listener();
};

export const useAppSearchOpen = () =>
  useSyncExternalStore(
    subscribe,
    () => isOpen,
    () => false,
  );

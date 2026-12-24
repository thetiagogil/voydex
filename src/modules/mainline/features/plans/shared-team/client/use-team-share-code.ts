"use client";

import { useSyncExternalStore } from "react";

const subscribe = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);

  return () => window.removeEventListener("hashchange", onChange);
};

/*
 * The team code after the address's "#": "" when there is none, and null
 * until the browser has the page (a built page doesn't know its address).
 */
export const useTeamShareCode = (): string | null =>
  useSyncExternalStore(
    subscribe,
    () => window.location.hash.slice(1),
    () => null,
  );

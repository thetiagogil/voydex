"use client";

import { useCallback, useSyncExternalStore } from "react";

const listeners = new Set<() => void>();

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

/* What the device remembers under `key`, or the first choice when it has none of them. */
export const readStoredChoice = <TChoice extends string>(
  key: string,
  choices: readonly [TChoice, ...TChoice[]],
): TChoice => {
  try {
    const stored = window.localStorage.getItem(key);

    return choices.find((choice) => choice === stored) ?? choices[0];
  } catch {
    return choices[0];
  }
};

/*
 * A choice about how a page looks, kept on this device: every part of the
 * page that reads it changes together, and it is there on the next visit.
 * The first of `choices` is the one it starts on.
 */
export const useStoredChoice = <TChoice extends string>(
  key: string,
  choices: readonly [TChoice, ...TChoice[]],
) => {
  const choice = useSyncExternalStore(
    subscribe,
    () => readStoredChoice(key, choices),
    () => choices[0],
  );

  const choose = useCallback(
    (next: TChoice) => {
      try {
        window.localStorage.setItem(key, next);
      } catch {
        /* A full or blocked store only means it starts on the first again. */
      }

      for (const listener of listeners) listener();
    },
    [key],
  );

  return [choice, choose] as const;
};

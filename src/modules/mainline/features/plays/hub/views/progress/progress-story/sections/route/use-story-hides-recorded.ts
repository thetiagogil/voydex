import { useCallback, useSyncExternalStore } from "react";

const storageKey = "voydex-story-hides-recorded";
const listeners = new Set<() => void>();

const read = (): boolean => {
  try {
    return window.localStorage.getItem(storageKey) === "true";
  } catch {
    return false;
  }
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

/*
 * Story's one Hide recorded switch (#556): whether every chapter hides the
 * milestones you've recorded, kept on this device for every Play.
 */
export const useStoryHidesRecorded = () => {
  const hides = useSyncExternalStore(subscribe, read, () => false);

  const setHides = useCallback((next: boolean) => {
    try {
      window.localStorage.setItem(storageKey, String(next));
    } catch {
      /* A full or blocked store only means it shows them again next time. */
    }

    for (const listener of listeners) listener();
  }, []);

  return [hides, setHides] as const;
};

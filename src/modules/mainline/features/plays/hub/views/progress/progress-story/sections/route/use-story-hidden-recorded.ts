import { useCallback, useMemo, useSyncExternalStore } from "react";

const storageKey = "voydex-story-hide-recorded";
const listeners = new Set<() => void>();

/* The chapters whose recorded milestones are hidden, by their sign's key. */
const read = (): string => {
  try {
    return window.localStorage.getItem(storageKey) ?? "[]";
  } catch {
    return "[]";
  }
};

const parse = (stored: string): ReadonlySet<string> => {
  try {
    const keys: unknown = JSON.parse(stored);

    return new Set(
      Array.isArray(keys)
        ? keys.filter((key): key is string => typeof key === "string")
        : [],
    );
  } catch {
    return new Set();
  }
};

const subscribe = (listener: () => void) => {
  listeners.add(listener);

  return () => {
    listeners.delete(listener);
  };
};

/*
 * Story's Hide recorded switches (#547): which chapters hide the milestones
 * you've recorded, kept on this device for every Play, as a chapter is the
 * same in each Play of its game.
 */
export const useStoryHiddenRecorded = () => {
  const stored = useSyncExternalStore(subscribe, read, () => "[]");
  const hidden = useMemo(() => parse(stored), [stored]);

  const set = useCallback((chapterKey: string, hides: boolean) => {
    const next = new Set(parse(read()));

    if (hides) {
      next.add(chapterKey);
    } else {
      next.delete(chapterKey);
    }

    try {
      window.localStorage.setItem(storageKey, JSON.stringify([...next]));
    } catch {
      /* A full or blocked store only means it shows them again next time. */
    }

    for (const listener of listeners) listener();
  }, []);

  return { has: (chapterKey: string) => hidden.has(chapterKey), set };
};

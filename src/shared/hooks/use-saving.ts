"use client";

import { useCallback, useState } from "react";

/*
 * Whether a save is running, for a button that can be pressed again soon
 * after. A transition's own pending won't do there: it also waits for the
 * page to be read and drawn again, so the next press would be ignored.
 */
export const useSaving = () => {
  const [isSaving, setIsSaving] = useState(false);
  const startSaving = useCallback(async (save: () => Promise<void>) => {
    setIsSaving(true);

    try {
      await save();
    } finally {
      setIsSaving(false);
    }
  }, []);

  return [isSaving, startSaving] as const;
};

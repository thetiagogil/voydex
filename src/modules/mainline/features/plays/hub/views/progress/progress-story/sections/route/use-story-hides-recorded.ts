import { useCallback } from "react";

import { useStoredChoice } from "@/shared/hooks/use-stored-choice";

const choices = ["false", "true"] as const;

/*
 * Story's one Hide recorded switch (#556): whether every chapter hides the
 * milestones you've recorded, kept on this device for every Play.
 */
export const useStoryHidesRecorded = () => {
  const [choice, choose] = useStoredChoice(
    "voydex-story-hides-recorded",
    choices,
  );
  const setHides = useCallback(
    (next: boolean) => choose(next ? "true" : "false"),
    [choose],
  );

  return [choice === "true", setHides] as const;
};

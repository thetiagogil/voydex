"use client";

import { toast } from "sonner";

import { useSaving } from "@/shared/hooks/use-saving";

import {
  formatStoryPassedPlaces,
  type StoryPassedPlace,
} from "../data/story-passed-places";
import { setStoryPlacesPassed } from "./story-place-action";

/*
 * A place's tick on the Story route (#725). One tap passes the place and
 * the places before it, and the toast says so with Undo, which takes back
 * exactly those. A tap on a ticked place takes that one tick off. The page
 * shows a change only once it is saved (`onChange`), and one save runs at a
 * time: a tap while saving does nothing.
 */
export const useStoryPlaceTicks = (
  playId: string,
  onChange: (stepIds: number[], passed: boolean) => void,
) => {
  const [isSaving, startSaving] = useSaving();

  const save = (
    places: readonly StoryPassedPlace[],
    passed: boolean,
    withUndo: boolean,
  ) =>
    startSaving(async () => {
      const stepIds = places.map((place) => place.stepId);
      const result = await setStoryPlacesPassed({ passed, playId, stepIds });

      if (result.status === "error") {
        toast.error(result.message);
        return;
      }

      onChange(stepIds, passed);

      const names = formatStoryPassedPlaces(places);

      if (passed) {
        toast.success(
          `${names} passed`,
          withUndo
            ? {
                action: {
                  label: "Undo",
                  onClick: () => void save(places, false, false),
                },
              }
            : undefined,
        );
      } else {
        toast.success(
          `${names} ${places.length > 1 ? "are" : "is"} no longer passed`,
        );
      }
    });

  return {
    isSaving,
    /* Passes these places, the tapped one last, or takes their ticks off. */
    setPassed: (places: readonly StoryPassedPlace[], passed: boolean) => {
      if (!isSaving && places.length) {
        void save(places, passed, passed);
      }
    },
  };
};

import { useStoredChoice } from "@/shared/hooks/use-stored-choice";

export type StoryView = "list" | "map";

/* The view a device with nothing stored starts on comes first. */
const mapFirst = ["map", "list"] as const;
const listFirst = ["list", "map"] as const;

/*
 * Story as a list or on its region's map (#109): the one you picked last,
 * kept on this device for every Play. Until you pick one, a story whose map
 * is drawn for its own generation opens on it (`opensOnMap`, #698) and the
 * rest open on the list. A game with no map shows the list.
 */
export const useStoryView = (opensOnMap: boolean) =>
  useStoredChoice<StoryView>(
    "voydex-story-view",
    opensOnMap ? mapFirst : listFirst,
  );

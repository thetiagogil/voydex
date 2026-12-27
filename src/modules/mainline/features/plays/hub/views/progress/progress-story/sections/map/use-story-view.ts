import { useStoredChoice } from "@/shared/hooks/use-stored-choice";

const views = ["list", "map"] as const;

export type StoryView = (typeof views)[number];

/*
 * Story as a list or on its region's map (#109): the one you picked last,
 * kept on this device for every Play. A game with no map shows the list.
 */
export const useStoryView = () => useStoredChoice("voydex-story-view", views);

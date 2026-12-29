import type { StoryMilestone, StoryScope } from "../types";
import type { StoryRouteBlock, StoryRouteEntry } from "./story-route-model";

type StoryRouteSignEntry = Extract<StoryRouteEntry, { kind: "sign" }>;

/* One chapter of a route: its sign, then its stops and places in order. */
export type StoryRouteChapter = {
  entries: Exclude<StoryRouteEntry, { kind: "sign" }>[];
  key: string;
  sign: StoryRouteSignEntry;
};

/*
 * The chapter you're in (#199): the one holding your next objective, by its
 * sign's key; null once the Story has no next objective.
 */
export const getCurrentChapterKey = (scope: StoryScope): string | null => {
  const nextId = scope.nextMilestone?.id;
  const current = scope.sections.find(
    (section) =>
      section.chapterKind !== "side-content" &&
      section.milestones.some((milestone) => milestone.id === nextId),
  );

  return current ? `sign-${current.id}` : null;
};

/*
 * A route cut into its chapters at each sign, each its own card. A chapter
 * the route comes back to (a roadmap that leaves it and returns, or game
 * data out of step with the roadmap) is another card, keyed by its turn
 * ("sign-4-2"), so every card's key stays unique.
 */
export const splitStoryRouteChapters = (
  entries: StoryRouteEntry[],
): StoryRouteChapter[] => {
  const chapters: StoryRouteChapter[] = [];
  const turns = new Map<string, number>();

  for (const entry of entries) {
    if (entry.kind === "sign") {
      const turn = (turns.get(entry.key) ?? 0) + 1;

      turns.set(entry.key, turn);
      chapters.push({
        entries: [],
        key: turn === 1 ? entry.key : `${entry.key}-${turn}`,
        sign: entry,
      });
      continue;
    }

    chapters.at(-1)?.entries.push(entry);
  }

  return chapters;
};

/*
 * The chapter card a milestone's stop is drawn in, by its key: a side
 * content stop sits in the chapter the route passes it in. Null when no
 * card shows it.
 */
export const findStopChapterKey = (
  blocks: StoryRouteBlock[],
  milestoneId: number | null,
): string | null => {
  if (milestoneId === null) {
    return null;
  }

  const routes = blocks.flatMap((block) =>
    block.kind === "route" ? [block.entries] : block.routes,
  );

  for (const entries of routes) {
    const chapter = splitStoryRouteChapters(entries).find((candidate) =>
      candidate.entries.some(
        (entry) => entry.kind === "stop" && entry.milestone.id === milestoneId,
      ),
    );

    if (chapter) {
      return chapter.key;
    }
  }

  return null;
};

/*
 * The chapter cards that come after the one a milestone's stop is drawn in
 * (your next objective's), by key: the rest of its route, then every later
 * block. Chapters played in any order beside it are not after it. None when
 * no card shows the milestone.
 */
export const findLaterChapterKeys = (
  blocks: StoryRouteBlock[],
  milestoneId: number | null,
): Set<string> => {
  const later = new Set<string>();
  let isPast = false;

  for (const block of blocks) {
    const routes = block.kind === "route" ? [block.entries] : block.routes;
    let isInBlock = false;

    for (const entries of routes) {
      let isInRoute = false;

      for (const chapter of splitStoryRouteChapters(entries)) {
        if (isPast || isInRoute) {
          later.add(chapter.key);
        } else if (
          milestoneId !== null &&
          chapter.entries.some(
            (entry) =>
              entry.kind === "stop" && entry.milestone.id === milestoneId,
          )
        ) {
          isInRoute = true;
          isInBlock = true;
        }
      }
    }

    isPast ||= isInBlock;
  }

  return later;
};

/* A chapter's milestone and whether the Story needs it. */
export type StoryChapterStop = {
  milestone: StoryMilestone;
  optional: boolean;
};

/*
 * How far through a chapter you are: its required milestones, or every one
 * where none is required (side content), and its optional ones apart.
 */
export const countStoryChapter = (stops: StoryChapterStop[]) => {
  const required = stops.filter((stop) => !stop.optional);
  const counted = required.length ? required : stops;
  const optional = required.length ? stops.filter((stop) => stop.optional) : [];
  const recorded = (list: StoryChapterStop[]) =>
    list.filter((stop) => stop.milestone.isCompleted).length;

  return {
    done: recorded(counted),
    optionalDone: recorded(optional),
    optionalTotal: optional.length,
    total: counted.length,
  };
};

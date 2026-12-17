import { describe, expect, it } from "vitest";

import type { StoryMilestone, StoryScope, StorySection } from "../types";
import {
  countStoryChapter,
  findStopChapterKey,
  getCurrentChapterKey,
  splitStoryRouteChapters,
} from "./story-route-chapters";
import type { StoryRouteBlock, StoryRouteEntry } from "./story-route-model";

const milestone = (id: number) => ({ id }) as StoryMilestone;

const section = (
  id: number,
  milestoneIds: number[],
  overrides: Partial<StorySection> = {},
) =>
  ({
    chapterKind: "main-story",
    id,
    milestones: milestoneIds.map(milestone),
    playsInAnyOrder: false,
    ...overrides,
  }) as StorySection;

const scope = (sections: StorySection[], nextId: number | null) =>
  ({
    nextMilestone: nextId === null ? null : milestone(nextId),
    sections,
  }) as StoryScope;

describe("getCurrentChapterKey", () => {
  it("is the chapter holding the next objective", () => {
    expect(
      getCurrentChapterKey(
        scope([section(1, [11]), section(2, [21]), section(3, [31])], 21),
      ),
    ).toBe("sign-2");
  });

  it("is none once there's no next objective, and never side content", () => {
    expect(getCurrentChapterKey(scope([section(1, [11])], null))).toBeNull();
    expect(
      getCurrentChapterKey(
        scope([section(9, [91], { chapterKind: "side-content" })], 91),
      ),
    ).toBeNull();
  });
});

describe("splitStoryRouteChapters", () => {
  const sign = (sectionId: number): StoryRouteEntry => ({
    key: `sign-${sectionId}`,
    kind: "sign",
    name: `Chapter ${sectionId}`,
    optional: false,
    reached: true,
    sectionId,
  });
  const stop = (id: number): StoryRouteEntry => ({
    key: `stop-${id}`,
    kind: "stop",
    milestone: milestone(id),
    optional: false,
  });

  it("cuts a route into its chapters at each sign", () => {
    expect(
      splitStoryRouteChapters([
        sign(1),
        stop(11),
        stop(12),
        sign(2),
        stop(21),
        sign(3),
      ]).map((chapter) => [
        chapter.key,
        chapter.entries.map((entry) => entry.key),
      ]),
    ).toEqual([
      ["sign-1", ["stop-11", "stop-12"]],
      ["sign-2", ["stop-21"]],
      ["sign-3", []],
    ]);
  });

  it("keeps each chapter's key unique when a chapter comes back later", () => {
    const chapters = splitStoryRouteChapters([
      sign(1),
      stop(11),
      sign(2),
      stop(21),
      sign(1),
      stop(12),
      sign(1),
    ]);

    expect(chapters.map((chapter) => chapter.key)).toEqual([
      "sign-1",
      "sign-2",
      "sign-1-2",
      "sign-1-3",
    ]);
    /* The chapter is still the same one: only its card's key changes. */
    expect(chapters.map((chapter) => chapter.sign.key)).toEqual([
      "sign-1",
      "sign-2",
      "sign-1",
      "sign-1",
    ]);
  });

  it("finds the chapter card that draws a milestone's stop", () => {
    const blocks: StoryRouteBlock[] = [
      {
        entries: [sign(1), stop(11), sign(2), stop(21)],
        key: "a",
        kind: "route",
      },
      { key: "b", kind: "anyOrder", routes: [[sign(3), stop(31)]] },
    ];

    expect(findStopChapterKey(blocks, 21)).toBe("sign-2");
    expect(findStopChapterKey(blocks, 31)).toBe("sign-3");
    expect(findStopChapterKey(blocks, 99)).toBeNull();
    expect(findStopChapterKey(blocks, null)).toBeNull();
  });
});

describe("countStoryChapter", () => {
  const stop = (isCompleted: boolean, optional: boolean) => ({
    milestone: { isCompleted } as StoryMilestone,
    optional,
  });

  it("counts the required milestones, the optional ones apart", () => {
    expect(
      countStoryChapter([
        stop(true, false),
        stop(false, false),
        stop(true, true),
        stop(false, true),
        stop(false, true),
      ]),
    ).toEqual({ done: 1, optionalDone: 1, optionalTotal: 3, total: 2 });
  });

  /* Post Game in Omega Ruby once said "1 of 1" beside 21 milestones. */
  it("counts every milestone where none is required", () => {
    expect(
      countStoryChapter([
        stop(true, true),
        stop(true, true),
        stop(false, true),
      ]),
    ).toEqual({ done: 2, optionalDone: 0, optionalTotal: 0, total: 3 });
  });
});

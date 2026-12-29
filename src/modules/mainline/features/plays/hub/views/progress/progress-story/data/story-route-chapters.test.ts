import { describe, expect, it } from "vitest";

import type { StoryMilestone, StoryScope, StorySection } from "../types";
import {
  countStoryChapter,
  findLaterChapterKeys,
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

describe("findLaterChapterKeys", () => {
  const sign = (id: number) =>
    ({ key: `sign-${id}`, kind: "sign" }) as StoryRouteEntry;
  const stop = (id: number) =>
    ({
      key: `stop-${id}`,
      kind: "stop",
      milestone: milestone(id),
    }) as StoryRouteEntry;
  const blocks: StoryRouteBlock[] = [
    {
      entries: [sign(1), stop(11), sign(2), stop(21), sign(3), stop(31)],
      key: "a",
      kind: "route",
    },
    {
      key: "b",
      kind: "anyOrder",
      routes: [
        [sign(4), stop(41), sign(5), stop(51)],
        [sign(6), stop(61)],
      ],
    },
    { entries: [sign(7), stop(71)], key: "c", kind: "route" },
  ];

  it("is every chapter after the one holding the milestone", () => {
    expect([...findLaterChapterKeys(blocks, 21)]).toEqual([
      "sign-3",
      "sign-4",
      "sign-5",
      "sign-6",
      "sign-7",
    ]);
  });

  it("leaves the chapters played in any order beside it", () => {
    expect([...findLaterChapterKeys(blocks, 41)]).toEqual(["sign-5", "sign-7"]);
  });

  it("is none with no next objective, or one no card shows", () => {
    expect(findLaterChapterKeys(blocks, null).size).toBe(0);
    expect(findLaterChapterKeys(blocks, 99).size).toBe(0);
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

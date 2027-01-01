import { describe, expect, it } from "vitest";

import type { StoryMilestone, StoryScope, StorySection } from "../types";
import {
  applyStoryPassedOverrides,
  formatStoryPassedPlaces,
  getStoryPlacesToPass,
  keepPendingPassedOverrides,
} from "./story-passed-places";
import { buildStoryRoute } from "./story-route-model";

const milestone = (id: number, isCompleted = false): StoryMilestone =>
  ({
    id,
    isCompleted,
    name: `Milestone ${id}`,
    opensAfter: null,
    place: null,
    prerequisites: [],
    sequence: id,
  }) as unknown as StoryMilestone;

const place = (id: number, passed = false) => ({
  battleId: null,
  id: 100 + id,
  milestoneId: null,
  note: null,
  passed,
  place: { id, name: `Place ${id}` },
});

const at = (milestoneId: number) => ({
  battleId: null,
  id: 200 + milestoneId,
  milestoneId,
  note: null,
  passed: false,
  place: null,
});

const battle = (placeId: number, battleId: number) => ({
  battleId,
  id: 300 + battleId,
  milestoneId: null,
  note: null,
  passed: false,
  place: { id: placeId, name: `Place ${placeId}` },
});

const route = (milestones: StoryMilestone[], steps: StoryScope["steps"]) =>
  buildStoryRoute({
    sections: [
      {
        chapterKind: "main-story",
        id: 1,
        milestones,
        name: "Main Story",
      } as unknown as StorySection,
    ],
    steps,
  } as unknown as StoryScope);

describe("getStoryPlacesToPass", () => {
  it("passes the place and the places before it, never a milestone", () => {
    const blocks = route(
      [milestone(11), milestone(12)],
      [place(1), place(2), at(11), place(3), place(4), at(12)],
    );

    expect(getStoryPlacesToPass(blocks, "place-103")).toEqual([
      { name: "Place 1", stepId: 101 },
      { name: "Place 2", stepId: 102 },
      { name: "Place 3", stepId: 103 },
    ]);
  });

  it("leaves out what is walked already, ticked or before a recorded milestone", () => {
    const blocks = route(
      [milestone(11, true), milestone(12)],
      [place(1), at(11), place(2, true), place(3), place(4), at(12)],
    );

    expect(getStoryPlacesToPass(blocks, "place-104")).toEqual([
      { name: "Place 3", stepId: 103 },
      { name: "Place 4", stepId: 104 },
    ]);
  });

  it("passes nothing for a place passed already, or one not on the route", () => {
    const blocks = route([milestone(11)], [place(1, true), place(2), at(11)]);

    expect(getStoryPlacesToPass(blocks, "place-101")).toEqual([]);
    expect(getStoryPlacesToPass(blocks, "place-999")).toEqual([]);
    expect(getStoryPlacesToPass(blocks, "stop-11")).toEqual([]);
  });

  it("skips a battle's own stop, which has no tick", () => {
    const blocks = route(
      [milestone(11)],
      [place(1), battle(2, 8), place(3), at(11)],
    );

    expect(getStoryPlacesToPass(blocks, "place-308")).toEqual([]);
    expect(
      getStoryPlacesToPass(blocks, "place-103").map(({ stepId }) => stepId),
    ).toEqual([101, 103]);
  });
});

describe("formatStoryPassedPlaces", () => {
  const places = [1, 2, 3].map((id) => ({
    name: `Place ${id}`,
    stepId: 100 + id,
  }));

  it("names the last place and counts the ones before it", () => {
    expect(formatStoryPassedPlaces(places)).toBe("Place 3 and the 2 before it");
    expect(formatStoryPassedPlaces(places.slice(0, 2))).toBe(
      "Place 2 and the one before it",
    );
    expect(formatStoryPassedPlaces(places.slice(0, 1))).toBe("Place 1");
  });
});

describe("passed overrides", () => {
  it("shows a saved tick before the page reads it, and takes one off", () => {
    expect(
      applyStoryPassedOverrides(
        [101, 102],
        new Map([
          [102, false],
          [103, true],
        ]),
      ),
    ).toEqual([101, 103]);
  });

  it("keeps only the overrides fresh data doesn't show yet", () => {
    expect([
      ...keepPendingPassedOverrides(
        [101, 103],
        new Map([
          [101, true],
          [102, true],
          [103, false],
          [104, false],
        ]),
      ),
    ]).toEqual([
      [102, true],
      [103, false],
    ]);
  });
});

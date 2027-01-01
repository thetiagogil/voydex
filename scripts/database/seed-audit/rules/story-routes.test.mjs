import { describe, expect, it } from "vitest";

import { findSkippedPlaces, findUnsaidMoves } from "./story-routes.mjs";

/* A row of five towns, 1 to 5, each next to the one before. */
const links = new Map([
  [1, new Set([2])],
  [2, new Set([1, 3])],
  [3, new Set([2, 4])],
  [4, new Set([3, 5])],
  [5, new Set([4])],
]);
const placeNames = new Map([
  [1, "Alder Town"],
  [2, "Birch Road"],
  [3, "Cedar City"],
  [4, "Dune Village"],
  [5, "Elm Harbour"],
]);
const step = (sort_order, location_id, note) => ({
  location_id,
  milestone_id: null,
  note,
  sort_order,
});

const walk = (steps) =>
  findUnsaidMoves({ links, milestonesById: new Map(), placeNames, steps });

describe("findUnsaidMoves", () => {
  it("lets a route walk to the next town", () => {
    expect(
      walk([step(1, 1, "A."), step(2, 2, "B."), step(3, 3, "C.")]),
    ).toEqual([]);
  });

  it("flags a jump the map has no road for", () => {
    expect(walk([step(1, 1, "A."), step(2, 4, "D.")])).toEqual([
      { from: "Alder Town", sortOrder: 2, to: "Dune Village" },
    ]);
  });

  it("accepts the jump when the note says how you get there", () => {
    expect(walk([step(1, 1, "A."), step(2, 4, "Fly to the town.")])).toEqual(
      [],
    );
  });

  it("accepts the jump when the side trip before it ends with the way back", () => {
    expect(
      walk([
        step(1, 1, "A side trip. Then back to the coast."),
        step(2, 4, "D."),
      ]),
    ).toEqual([]);
  });

  it("flags a long way back through towns already walked", () => {
    const steps = [1, 2, 3, 4, 5].map((id) => step(id, id, "On."));
    expect(walk([...steps, step(6, 1, "Walk back home.")])).toEqual([]);
    expect(walk([...steps, step(6, 1, "Quiet.")])).toEqual([
      { from: "Elm Harbour", sortOrder: 6, to: "Alder Town" },
    ]);
  });
});

/* The same row of towns, with a tower (6) whose one door is in Cedar City. */
const linksWithTower = new Map([
  ...links,
  [3, new Set([2, 4, 6])],
  [6, new Set([3])],
]);

const walkEveryPlace = (steps, milestonesById = new Map()) =>
  findSkippedPlaces({
    links: linksWithTower,
    milestonesById,
    placeNames: new Map([...placeNames, [6, "Tower"]]),
    steps,
  });

describe("findSkippedPlaces", () => {
  it("lets a route walk from each place to the one next door", () => {
    expect(
      walkEveryPlace([step(1, 1, "A."), step(2, 2, "B."), step(3, 3, "C.")]),
    ).toEqual([]);
  });

  it("flags a move that skips a place, also on the way back", () => {
    expect(
      walkEveryPlace([
        step(1, 1, "A."),
        step(2, 2, "B."),
        step(3, 3, "C."),
        step(4, 1, "Back home through the road."),
      ]),
    ).toEqual([{ from: "Cedar City", sortOrder: 4, to: "Alder Town" }]);
  });

  it("goes on from the place a one-door place opens onto", () => {
    expect(
      walkEveryPlace([step(1, 3, "C."), step(2, 6, "Up."), step(3, 4, "D.")]),
    ).toEqual([]);
  });

  it("gets into a one-door place only from the place it opens onto", () => {
    expect(walkEveryPlace([step(1, 2, "B."), step(2, 6, "Up.")])).toEqual([
      { from: "Birch Road", sortOrder: 2, to: "Tower" },
    ]);
  });

  it("starts from a milestone's own place once it is reached", () => {
    const milestonesById = new Map([
      [9, { is_required_for_completion: true, location_id: 5 }],
    ]);
    const milestone = {
      location_id: null,
      milestone_id: 9,
      note: null,
      sort_order: 2,
    };

    expect(
      walkEveryPlace([step(1, 4, "D."), milestone], milestonesById),
    ).toEqual([]);
    expect(
      walkEveryPlace([step(1, 3, "C."), milestone], milestonesById),
    ).toEqual([{ from: "Cedar City", sortOrder: 2, to: "Elm Harbour" }]);
  });

  it("accepts a jump only when the note says you are carried", () => {
    expect(
      walkEveryPlace([step(1, 1, "A."), step(2, 5, "Fly to the harbour.")]),
    ).toEqual([]);
  });
});

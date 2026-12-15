import { describe, expect, it } from "vitest";

import { getOverviewOpenSlots } from "./team-open-slots";

const slots = (...filled: number[]) =>
  [1, 2, 3, 4, 5, 6].map((position) => ({
    member: filled.includes(position) ? { position } : null,
    position,
  }));

const read = (filled: number[], partnerPending: boolean) =>
  Object.fromEntries(getOverviewOpenSlots(slots(...filled), partnerPending));

describe("getOverviewOpenSlots", () => {
  it("adds a Pokémon from the first open slot only", () => {
    expect(read([1], false)).toEqual({
      2: "add",
      3: "plain",
      4: "plain",
      5: "plain",
      6: "plain",
    });
    expect(read([1, 2, 4], false)).toEqual({
      3: "add",
      5: "plain",
      6: "plain",
    });
  });

  it("keeps the first slot for a partner still to choose", () => {
    expect(read([], true)).toEqual({
      1: "partner",
      2: "add",
      3: "plain",
      4: "plain",
      5: "plain",
      6: "plain",
    });
  });

  it("waits for no partner once a Pokémon stands in the first slot", () => {
    expect(read([1], true)).toEqual({
      2: "add",
      3: "plain",
      4: "plain",
      5: "plain",
      6: "plain",
    });
  });

  it("has nothing to open on a full team", () => {
    expect(read([1, 2, 3, 4, 5, 6], false)).toEqual({});
  });
});

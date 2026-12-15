import { describe, expect, it } from "vitest";

import type { StoryDuel } from "./story-battle-reading";
import { getDuelLevelWords, getRoleLine } from "./story-role-words";

const duel = (gap: number | null, takesHit = false) =>
  ({ gap, takesHit }) as StoryDuel;

describe("getRoleLine", () => {
  it("says the levels first, then the types", () => {
    expect(getRoleLine([duel(5), duel(5), duel(3), duel(1)])).toBe(
      "Above all four, no type against it",
    );
    expect(getRoleLine([duel(6), duel(6, true), duel(4), duel(2, true)])).toBe(
      "Above all four, but two hit it 2×",
    );
    expect(getRoleLine([duel(-2), duel(-4)])).toBe(
      "Below both, but no type against it",
    );
  });

  it("names the gap where you face one", () => {
    expect(getRoleLine([duel(-34, true)])).toBe(
      "34 levels below it, and weak to it",
    );
    expect(getRoleLine([duel(1)])).toBe("1 level above it, no type against it");
  });

  it("counts a mixed team by the side most of them are on", () => {
    expect(getRoleLine([duel(2), duel(-1), duel(-3)])).toBe(
      "Below two of three, but no type against it",
    );
  });

  it("says the types alone while your level isn't recorded", () => {
    expect(getRoleLine([duel(null, true), duel(null)])).toBe("One hit it 2×");
  });
});

describe("getDuelLevelWords", () => {
  it("says where they stand against yours", () => {
    expect(getDuelLevelWords(5, "Comet")).toBe("5 levels below Comet");
    expect(getDuelLevelWords(-1, "Comet")).toBe("1 level above Comet");
    expect(getDuelLevelWords(0, "Comet")).toBe("Same level as Comet");
  });
});

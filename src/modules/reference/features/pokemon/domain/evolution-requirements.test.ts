import { describe, expect, it } from "vitest";

import {
  describeEvolutionRequirements,
  readEvolutionRequirements,
} from "@/modules/reference/features/pokemon/domain/evolution-requirements";

describe("readEvolutionRequirements", () => {
  it("reads the record's lines in order, with what each mark says", () => {
    expect(
      readEvolutionRequirements([
        { mark: "friendship", text: "Friendship 220+" },
        { mark: "levelUp", text: "Level up at night" },
        { gender: "female", mark: "gender", text: "Female only" },
        { mark: "time", text: "During a full moon", time: "night" },
        { item: true, mark: "levelUp", text: "Level up holding Oval Stone" },
      ]),
    ).toEqual([
      { mark: "friendship", text: "Friendship 220+" },
      { mark: "levelUp", text: "Level up at night" },
      { gender: "female", mark: "gender", text: "Female only" },
      { mark: "time", text: "During a full moon", time: "night" },
      { item: true, mark: "levelUp", text: "Level up holding Oval Stone" },
    ]);
  });

  it("leaves out what isn't a line and reads anything else as none", () => {
    expect(
      readEvolutionRequirements([
        { mark: "spin", text: "Spin" },
        { mark: "trade" },
        "Trade",
        { mark: "trade", text: "Trade" },
      ]),
    ).toEqual([{ mark: "trade", text: "Trade" }]);
    expect(readEvolutionRequirements(null)).toEqual([]);
    expect(readEvolutionRequirements({ text: "Trade" })).toEqual([]);
  });
});

describe("describeEvolutionRequirements", () => {
  it("joins the lines with and, never a semicolon", () => {
    expect(
      describeEvolutionRequirements([
        { mark: "friendship", text: "Friendship 220+" },
        { mark: "levelUp", text: "Level up during the day" },
      ]),
    ).toBe("Friendship 220+ and level up during the day");
    expect(
      describeEvolutionRequirements([{ mark: "item", text: "Use Fire Stone" }]),
    ).toBe("Use Fire Stone");
  });
});

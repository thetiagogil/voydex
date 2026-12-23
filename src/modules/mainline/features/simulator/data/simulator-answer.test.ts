import { describe, expect, it, vi } from "vitest";

import { runSteps } from "@/shared/utils/steps";

import {
  describeChance,
  formatChance,
  getAssumedRows,
  getChanceTone,
  simulatorAnswerSteps,
} from "./simulator-answer";
import type { SimulatorFighter } from "./simulator-battle";

const fighter = (
  name: string,
  assumed: SimulatorFighter["assumed"] = [],
): SimulatorFighter =>
  ({
    assumed,
    name,
    side: { name, picker: "player" },
  }) as unknown as SimulatorFighter;

describe("simulatorAnswerSteps", () => {
  it("fights every pair one on one, then the whole battle", () => {
    const duel = vi.fn(() => 0.5);
    const team = vi.fn(() => 0.8);
    const answer = runSteps(
      simulatorAnswerSteps(
        { theirs: [fighter("c"), fighter("d")], yours: [fighter("a")] },
        { duel, team },
      ),
    );

    expect(answer).toEqual({ duels: [[0.5, 0.5]], team: 0.8 });
    expect(team).toHaveBeenCalledOnce();
  });

  it("lets their side pick its next too, unless it is one of the game's trainers", () => {
    const team = vi.fn((...sides: unknown[]) => (sides.length ? 0.5 : 0));
    const yours = [fighter("a"), fighter("b")];
    const players = [fighter("c"), fighter("d")];
    const leader = players.map((one) => ({
      ...one,
      side: { ...one.side, picker: "smart-trainer" },
    })) as SimulatorFighter[];
    const run = (theirs: SimulatorFighter[]) =>
      runSteps(
        simulatorAnswerSteps({ theirs, yours }, { duel: () => 0.5, team }),
      );

    run(players);
    run(leader);

    expect(team.mock.calls.map((call) => call[2])).toEqual([
      { theirsPick: "best" },
      { theirsPick: "order" },
    ]);
  });

  it("answers one against one with its only fight", () => {
    const team = vi.fn(() => 0.1);

    expect(
      runSteps(
        simulatorAnswerSteps(
          { theirs: [fighter("b")], yours: [fighter("a")] },
          { duel: () => 0.7, team },
        ),
      ),
    ).toEqual({ duels: [[0.7]], team: 0.7 });
    expect(team).not.toHaveBeenCalled();
  });

  it("has no answer while a side is empty", () => {
    expect(
      runSteps(
        simulatorAnswerSteps(
          { theirs: [], yours: [fighter("a")] },
          { duel: () => 1, team: () => 1 },
        ),
      ),
    ).toBeNull();
  });
});

describe("a chance in words", () => {
  it("reads to the nearest 5% and never as a sure thing", () => {
    expect([0, 0.04, 0.42, 0.96, 1].map(formatChance)).toEqual([
      "≤5%",
      "≤5%",
      "40%",
      "95%+",
      "95%+",
    ]);
    expect([0, 0.42, 1].map(describeChance)).toEqual([
      "5% or less",
      "about 40%",
      "95% or more",
    ]);
  });

  it("takes Story's lines for a strong and a risky battle", () => {
    expect([1, 0.5, 0].map(getChanceTone)).toEqual(["ok", "neutral", "danger"]);
  });
});

describe("getAssumedRows", () => {
  it("names who each assumption is for, or nobody when it's the whole side", () => {
    expect(
      getAssumedRows([
        fighter("Onix", ["level", "moves"]),
        fighter("Geodude", ["level"]),
      ]),
    ).toEqual([
      { field: "level", names: null },
      { field: "moves", names: ["Onix"] },
    ]);
  });
});

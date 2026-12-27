import { describe, expect, it, vi } from "vitest";

import type { BattleGame } from "@/modules/reference/features/battle-estimate/types";
import { runSteps } from "@/shared/utils/steps";

import {
  describeChance,
  describeReason,
  formatChance,
  getBestAnswers,
  getAssumedRows,
  getChanceTone,
  getTheirChance,
  simulatorAnswerSteps,
  toSimulatorFight,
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
    const team = vi.fn(() => ({ chance: 0.8, fainted: 0 }));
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
    const team = vi.fn((...sides: unknown[]) => ({
      chance: sides.length ? 0.5 : 0,
      fainted: 0,
    }));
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
    const team = vi.fn(() => ({ chance: 0.1, fainted: 0 }));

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
          { duel: () => 1, team: () => ({ chance: 1, fainted: 0 }) },
        ),
      ),
    ).toBeNull();
  });
});

describe("toSimulatorFight", () => {
  it("is the battle the answer came from, in the order they come out", () => {
    const pictured = (name: string) => ({
      ...fighter(name),
      form: { imageUrl: `${name}.png` } as SimulatorFighter["form"],
    });
    const game = { generation: 9 } as BattleGame;
    const fight = toSimulatorFight(
      {
        duels: [[0.5], [0.7]],
        fighters: {
          theirs: [pictured("c")],
          yours: [pictured("a"), pictured("b")],
        },
        team: 0.6,
      },
      game,
    );

    expect(fight).toMatchObject({ chance: 0.6, game, theirsPick: "best" });
    expect(fight.team.map((one) => one.imageUrl)).toEqual(["a.png", "b.png"]);
    expect(fight.yours).toEqual(fight.team);
    expect(fight.theirs.map((one) => one.imageUrl)).toEqual(["c.png"]);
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

  it("always adds up to 100% over the two sides", () => {
    expect(
      [0, 0.375, 0.5, 0.625, 1].map((yours) => [
        formatChance(yours),
        formatChance(getTheirChance(yours)),
      ]),
    ).toEqual([
      ["≤5%", "95%+"],
      ["40%", "60%"],
      ["50%", "50%"],
      ["65%", "35%"],
      ["95%+", "≤5%"],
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

describe("getBestAnswers", () => {
  it("names the one of yours that does best against each of theirs", () => {
    expect(
      getBestAnswers([
        [0.2, 0.9, 0.1],
        [0.8, 0.9, 0.05],
      ]),
    ).toEqual([
      { chance: 0.8, their: 0, your: 1 },
      /* A tie goes to the one that comes out first. */
      { chance: 0.9, their: 1, your: 0 },
      { chance: 0.1, their: 2, your: 0 },
    ]);
  });

  it("has nothing to say with nobody on your team", () => {
    expect(getBestAnswers([])).toEqual([]);
  });
});

describe("describeReason", () => {
  const names = { theirs: ["Onix", "Geodude"], yours: ["Squirtle", "Pidgey"] };

  it("leaves one against one to the answer itself", () => {
    expect(
      describeReason(
        { duels: [[0.9]], team: 0.9 },
        { theirs: ["Onix"], yours: ["Squirtle"] },
      ),
    ).toBeNull();
  });

  it("names who does the most when every one of theirs has an answer", () => {
    expect(
      describeReason(
        {
          duels: [
            [0.95, 0.95],
            [0.1, 0.5],
          ],
          team: 0.95,
        },
        names,
      ),
    ).toBe("Squirtle does the most: it beats all 2 of theirs one on one.");
  });

  it("tells a winning team its strength first, then what to watch", () => {
    expect(
      describeReason(
        {
          duels: [
            [0.95, 0.1],
            [0.1, 0.1],
          ],
          team: 0.9,
        },
        names,
      ),
    ).toBe(
      "Squirtle does the most: it beats 1 of their 2 one on one. Watch out for Geodude: nobody on your team beats it one on one.",
    );
  });

  it("tells a losing team what it has no answer to first", () => {
    expect(
      describeReason(
        {
          duels: [
            [0.95, 0.1],
            [0.1, 0.1],
          ],
          team: 0.05,
        },
        names,
      ),
    ).toBe(
      "Nobody on your team beats Geodude one on one. Squirtle does the most: it beats 1 of their 2 one on one.",
    );
  });

  it("says how a team with no one-on-one win still gets there, or doesn't", () => {
    const duels = [
      [0.1, 0.1],
      [0.1, 0.1],
    ];

    expect(describeReason({ duels, team: 0.6 }, names)).toBe(
      "None of yours wins one on one. Your team gets there by wearing them down, one after another.",
    );
    expect(describeReason({ duels, team: 0.05 }, names)).toBe(
      "None of yours wins one on one, and together they don't wear them down either.",
    );
  });
});

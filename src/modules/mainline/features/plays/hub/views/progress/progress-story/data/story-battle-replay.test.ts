import { describe, expect, it } from "vitest";

import type { BattleEvent } from "@/modules/reference/features/battle-estimate/domain/battle-turns";
import type { BattleSide } from "@/modules/reference/features/battle-estimate/types";

import {
  getChanceWords,
  getReplayEnding,
  getReplaySteps,
} from "./story-battle-replay";

const sideOf = (label: string) =>
  ({ picker: "player", pokemon: { label } }) as BattleSide;

const turn = (number: number): BattleEvent => ({
  kind: "turn",
  number,
  theirHp: 1,
  theirStatus: null,
  yourHp: 1,
  yourStatus: null,
});

const move = (
  fields: Partial<Extract<BattleEvent, { kind: "move" }>>,
): BattleEvent => ({
  byType: false,
  charging: false,
  crit: false,
  damage: 20,
  isStatus: false,
  kind: "move",
  missed: false,
  move: "Giga Drain",
  multiplier: 1,
  side: "your",
  style: null,
  targetHp: 0.5,
  ...fields,
});

const enter = (side: "their" | "your", index = 0): BattleEvent => ({
  hp: 1,
  index,
  kind: "enter",
  side,
  status: null,
});

const linesOf = (
  log: BattleEvent[],
  yours = [sideOf("Comet")],
  theirs = [sideOf("Slaking")],
) => getReplaySteps(log, yours, theirs).map((step) => step.lines);

describe("getReplaySteps", () => {
  it("opens with both sides coming out, theirs first", () => {
    expect(linesOf([enter("their"), enter("your")])).toEqual([
      ["Slaking comes out.", "Comet comes out."],
    ]);
  });

  it("keeps a hit and what it drains in one step, and the berry after it in another", () => {
    const steps = getReplaySteps(
      [
        enter("their"),
        enter("your"),
        turn(1),
        move({ crit: true, multiplier: 2, targetHp: 0.4 }),
        { by: "Giga Drain", hp: 0.9, kind: "heal", side: "your" },
        { hp: 0.65, item: "Sitrus Berry", kind: "berry", side: "their" },
      ],
      [sideOf("Comet")],
      [sideOf("Slaking")],
    );

    expect(steps.map((step) => step.lines)).toEqual([
      ["Slaking comes out.", "Comet comes out."],
      [
        "Comet uses Giga Drain. It hits for 2×, a critical hit.",
        "Comet wins back HP with Giga Drain.",
      ],
      ["Slaking eats its Sitrus Berry."],
    ]);
    expect(steps.map((step) => step.their.hp)).toEqual([1, 0.4, 0.65]);
    expect(steps[1].your.hp).toBe(0.9);
  });

  it("counts turns through the whole battle, though each matchup counts its own", () => {
    const steps = getReplaySteps(
      [
        enter("their"),
        enter("your"),
        turn(1),
        move({ targetHp: 0 }),
        { kind: "faint", side: "their" },
        enter("their", 1),
        turn(1),
        move({ targetHp: 0.2 }),
      ],
      [sideOf("Comet")],
      [sideOf("Slaking"), sideOf("Vigoroth")],
    );

    expect(steps.map((step) => [step.turn, step.lines])).toEqual([
      [0, ["Slaking comes out.", "Comet comes out."]],
      [1, ["Comet uses Giga Drain.", "Slaking faints."]],
      [1, ["Vigoroth comes out."]],
      [2, ["Comet uses Giga Drain."]],
    ]);
    /* The one that fainted stays on its own step at 0, then the next is out. */
    expect(steps[1].their).toMatchObject({ hp: 0, index: 0, left: 1 });
    expect(steps[2].their).toMatchObject({ hp: 1, index: 1, left: 1 });
  });

  it("says why a move does nothing", () => {
    expect(
      linesOf([
        turn(1),
        move({ damage: 0, missed: true }),
        move({ damage: 0, multiplier: 0 }),
        move({ charging: true, damage: 0, move: "Solar Beam" }),
        { hp: 1, kind: "skip", reason: "loafing", side: "their" },
      ]),
    ).toEqual([
      ["Comet uses Giga Drain. It misses."],
      ["Comet uses Giga Drain. It has no effect."],
      ["Comet gets ready to use Solar Beam."],
      ["Slaking loafs around and does nothing."],
    ]);
  });

  it("names a type where the moves aren't known, and theirs where both share a name", () => {
    expect(
      linesOf(
        [turn(1), move({ byType: true, move: "Electric", side: "their" })],
        [sideOf("Pikachu")],
        [sideOf("Pikachu")],
      ),
    ).toEqual([["Their Pikachu uses an Electric move."]]);
  });

  it("shows a status until it is cured, by waking up or a berry", () => {
    const steps = getReplaySteps(
      [
        turn(1),
        { kind: "status", side: "your", status: "slp" },
        turn(2),
        { from: "asleep", kind: "recover", side: "your" },
        move({}),
        turn(3),
        { kind: "status", side: "your", status: "par" },
        { hp: 1, item: "Cheri Berry", kind: "berry", side: "your" },
      ],
      [sideOf("Comet")],
      [sideOf("Slaking")],
    );

    expect(steps.map((step) => [step.lines, step.your.status])).toEqual([
      [["Comet falls asleep."], "slp"],
      [["Comet wakes up and can move again.", "Comet uses Giga Drain."], null],
      [["Comet is paralyzed.", "Comet eats its Cheri Berry."], null],
    ]);
  });
});

describe("getChanceWords", () => {
  it("rounds to the nearest 5%, and doesn't put a number on a sure thing", () => {
    expect(getChanceWords(0.703, "Comet")).toBe(
      "Comet wins about 70% of the time",
    );
    expect(getChanceWords(0.5, "You")).toBe("You win about 50% of the time");
    expect(getChanceWords(1, "You")).toBe("You win almost every time");
    expect(getChanceWords(0, "Comet")).toBe("Comet almost never wins");
  });
});

describe("getReplayEnding", () => {
  const last = {
    lines: [],
    their: { hp: 0.4, index: 0, left: 1, status: null },
    turn: 9,
    your: { hp: 0.9, index: 0, left: 3, status: null },
  };
  const names = {
    theirCount: 1,
    theirName: "Raikou",
    yourCount: 6,
    yourName: "You",
  };

  it("says who wins and with what", () => {
    expect(getReplayEnding(1, last, names)).toBe(
      "You win with 3 of 6 Pokémon left.",
    );
    expect(getReplayEnding(0, last, names)).toBe(
      "Raikou wins with 40% of its HP left.",
    );
    expect(getReplayEnding(0.5, last, names)).toBe("Nobody wins this one.");
  });
});

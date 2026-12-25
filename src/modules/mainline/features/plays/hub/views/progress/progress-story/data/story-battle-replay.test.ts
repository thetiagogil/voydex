import { describe, expect, it } from "vitest";

import type { BattleEvent } from "@/modules/reference/features/battle-estimate/domain/battle-turns";
import type { BattleSide } from "@/modules/reference/features/battle-estimate/types";

import {
  getChanceWords,
  getReplayEnding,
  getReplayNames,
  getReplaySteps,
  type ReplayStep,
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
  failed: false,
  hasNoEffect: false,
  isStatus: false,
  isStuck: false,
  kind: "move",
  missed: false,
  move: "Giga Drain",
  multiplier: 1,
  side: "your",
  style: null,
  targetHp: 0.5,
  type: "grass",
  ...fields,
});

const enter = (side: "their" | "your", index = 0): BattleEvent => ({
  hp: 1,
  index,
  kind: "enter",
  side,
  status: null,
});

/* What each thing in a step says, moves by who used what. */
const getTexts = (step: ReplayStep) =>
  step.events.map((event) =>
    event.kind === "move"
      ? `${event.move.user}: ${event.move.label}`
      : event.text,
  );

const linesOf = (
  log: BattleEvent[],
  yours = [sideOf("Comet")],
  theirs = [sideOf("Slaking")],
) => getReplaySteps(log, yours, theirs).map(getTexts);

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

    expect(steps.map(getTexts)).toEqual([
      ["Slaking comes out.", "Comet comes out."],
      ["Comet: Giga Drain", "Comet wins back HP with Giga Drain."],
      ["Slaking eats its Sitrus Berry."],
    ]);
    expect(steps[1].events[0]).toMatchObject({
      move: { crit: true, damage: 0.6, multiplier: 2, outcome: null },
      side: "your",
    });
    expect(steps.map((step) => step.their.hp)).toEqual([1, 0.4, 0.65]);
    expect(steps[1].your.hp).toBe(0.9);
    /* What a berry wins back, to show beside its words. */
    expect(steps[2].events[0]).toMatchObject({
      hpChange: expect.closeTo(0.25),
    });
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

    expect(steps.map((step) => [step.turn, getTexts(step)])).toEqual([
      [0, ["Slaking comes out.", "Comet comes out."]],
      [1, ["Comet: Giga Drain", "Slaking faints."]],
      [1, ["Vigoroth comes out."]],
      [2, ["Comet: Giga Drain"]],
    ]);
    /* The one that fainted stays on its own step at 0, then the next is out. */
    expect(steps[1].their).toMatchObject({ fainted: [0], hp: 0, index: 0 });
    expect(steps[2].their).toMatchObject({ fainted: [0], hp: 1, index: 1 });
  });

  it("says why a move does nothing", () => {
    const steps = getReplaySteps(
      [
        turn(1),
        move({ damage: 0, missed: true, targetHp: 1 }),
        move({ damage: 0, multiplier: 0, targetHp: 1 }),
        move({ damage: 0, isStuck: true, multiplier: 0, targetHp: 1 }),
        move({ damage: 0, failed: true, move: "Fake Out", targetHp: 1 }),
        move({ charging: true, damage: 0, move: "Solar Beam", targetHp: 1 }),
        move({ damage: 0, isStatus: true, move: "Growl", targetHp: 1 }),
        { hp: 1, kind: "skip", reason: "loafing", side: "their" },
      ],
      [sideOf("Comet")],
      [sideOf("Slaking")],
    );

    expect(
      steps.map(({ events: [event] }) =>
        event.kind === "move" ? event.move.outcome : event.text,
      ),
    ).toEqual([
      "missed",
      "no-effect",
      "stuck",
      "failed",
      "charging",
      null,
      "Slaking loafs around and does nothing.",
    ]);
  });

  it("tells each stat change as the games do, and a status move that did nothing", () => {
    const steps = getReplaySteps(
      [
        turn(1),
        move({ damage: 0, isStatus: true, move: "Dragon Dance", targetHp: 1 }),
        { changes: { atk: 1, spe: 1 }, kind: "boost", side: "your" },
        { changes: { def: -2 }, kind: "boost", side: "their" },
        { changes: { atk: 2, def: -1 }, kind: "boost", side: "your" },
        move({
          damage: 0,
          hasNoEffect: true,
          isStatus: true,
          move: "Thunder Wave",
          targetHp: 1,
        }),
      ],
      [sideOf("Comet")],
      [sideOf("Slaking")],
    );

    expect(steps.flatMap(getTexts)).toEqual([
      "Comet: Dragon Dance",
      "Comet's Attack and Speed rise.",
      "Slaking's Defense falls harshly.",
      "Comet's Attack rises sharply.",
      "Comet's Defense falls.",
      "Comet: Thunder Wave",
    ]);
    expect(steps.at(-1)?.events[0]).toMatchObject({
      move: { outcome: "no-effect" },
    });
  });

  it("puts each thing on the side it happened to, and the weather on neither", () => {
    const [step] = getReplaySteps(
      [
        turn(1),
        move({ side: "their", targetHp: 0.5 }),
        { kind: "status", side: "your", status: "brn" },
        { kind: "weather", weather: "Rain" },
        { by: "its burn", hp: 0.4, kind: "hurt", side: "your" },
      ],
      [sideOf("Comet")],
      [sideOf("Slaking")],
    );

    expect(step.events.map(({ side }) => side)).toEqual([
      "their",
      "your",
      null,
    ]);
  });

  it("names a type where the moves aren't known, and theirs where both share a name", () => {
    expect(
      linesOf(
        [turn(1), move({ byType: true, move: "Electric", side: "their" })],
        [sideOf("Pikachu")],
        [sideOf("Pikachu")],
      ),
    ).toEqual([["Their Pikachu: Electric move"]]);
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

    expect(steps.map((step) => [getTexts(step), step.your.status])).toEqual([
      [["Comet falls asleep."], "slp"],
      [["Comet wakes up and can move again.", "Comet: Giga Drain"], null],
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

describe("getReplayNames", () => {
  it("names you against them, or the two picked one on one", () => {
    expect(getReplayNames(null, "Norman")).toEqual({
      their: "Norman",
      your: "You",
    });
    expect(
      getReplayNames(
        { their: sideOf("Slaking"), your: sideOf("Comet") },
        "Norman",
      ),
    ).toEqual({ their: "Slaking", your: "Comet" });
  });

  it("says which is theirs where both are the same Pokémon", () => {
    expect(
      getReplayNames(
        { their: sideOf("Pikachu"), your: sideOf("Pikachu") },
        "Lt. Surge",
      ),
    ).toEqual({ their: "Their Pikachu", your: "Pikachu" });
  });
});

describe("getReplayEnding", () => {
  const last = {
    events: [],
    their: { fainted: [], hp: 0.4, index: 0, status: null },
    turn: 9,
    your: { fainted: [1, 2, 4], hp: 0.9, index: 0, status: null },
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

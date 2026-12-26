import { describe, expect, it } from "vitest";

import {
  getAvailableItemIds,
  getLearnableMoveIds,
  pickMoveFacts,
  pickMoveLearnMethods,
} from "./build-option-readers";

const row = (moveId: number, gameId: number | null = null) => ({
  game_id: gameId,
  move_id: moveId,
});

describe("getLearnableMoveIds", () => {
  it("keeps group-wide moves, once each", () => {
    expect(getLearnableMoveIds([row(1), row(2), row(2)], [31])).toEqual([1, 2]);
  });

  it("keeps a game's own move only when every asked game has it", () => {
    /* Let's Go: a move only Pikachu's game lists isn't a group-wide fact. */
    const rows = [row(10), row(20, 33), row(30, 33), row(30, 34)];

    expect(getLearnableMoveIds(rows, [33])).toEqual([10, 20, 30]);
    expect(getLearnableMoveIds(rows, [33, 34])).toEqual([10, 30]);
  });
});

describe("getAvailableItemIds", () => {
  const rows = [
    { game_id: null, item_id: 1 },
    { game_id: null, item_id: 1 },
    { game_id: 33, item_id: 2 },
    { game_id: 34, item_id: 3 },
    { game_id: null, item_id: null },
  ];

  it("keeps the items every game of the group has, once each", () => {
    expect(getAvailableItemIds(rows, [31])).toEqual([1]);
  });

  it("adds a game's own items only for that game", () => {
    expect(getAvailableItemIds(rows, [33])).toEqual([1, 2]);
    expect(getAvailableItemIds(rows, [33, 34])).toEqual([1, 2, 3]);
  });

  it("leaves out an item no game has, like a later generation's Berry (Gen II)", () => {
    expect(getAvailableItemIds([], [33])).toEqual([]);
  });
});

describe("pickMoveLearnMethods", () => {
  const methods = [
    { id: 1, name: "Level Up", slug: "level_up", sort_order: 1 },
    { id: 2, name: "TM", slug: "tm", sort_order: 2 },
    { id: 5, name: "Egg Move", slug: "egg", sort_order: 5 },
  ];
  const learn = (
    moveId: number,
    methodId: number,
    extra: Partial<{
      game_id: number | null;
      level_learned_at: number | null;
      machine_label: string | null;
      sort_order: number | null;
    }> = {},
  ) => ({
    game_id: null,
    learn_method_id: methodId,
    level_learned_at: null,
    machine_label: null,
    move_id: moveId,
    sort_order: null,
    ...extra,
  });

  it("takes each move's first way: level up before a TM, the lowest level", () => {
    const picked = pickMoveLearnMethods(
      [
        learn(10, 2, { machine_label: "TM08", sort_order: 8 }),
        learn(10, 1, { level_learned_at: 24 }),
        learn(10, 1, { level_learned_at: 12 }),
        learn(20, 5),
      ],
      methods,
      [31],
    );

    expect(picked.get(10)).toEqual({
      detail: "Lv. 12",
      label: "Level up",
      methodOrder: 1,
      order: 12,
    });
    expect(picked.get(20)).toMatchObject({ detail: "Egg", label: "Egg" });
  });

  it("orders machines by their number and skips another game's rows", () => {
    const picked = pickMoveLearnMethods(
      [
        learn(30, 2, { machine_label: "TM 31", sort_order: 31 }),
        learn(40, 1, { game_id: 32, level_learned_at: 5 }),
      ],
      methods,
      [31],
    );

    expect(picked.get(30)).toMatchObject({ detail: "TM 31", order: 31 });
    expect(picked.has(40)).toBe(false);
  });
});

describe("pickMoveFacts", () => {
  const facts = (moveId: number, generation: number, power: number | null) => ({
    accuracy: 100,
    damage_class: "special",
    effect_summary: `Effect as of generation ${generation}.`,
    generation_start_id: generation,
    move_id: moveId,
    power,
    pp: 25,
    type_id: 12,
  });
  /* Absorb is 40 power in Let's Go (version group 19), 20 in the rest of its generation. */
  const letsGoAbsorb = {
    accuracy: 100,
    damage_class: "special",
    move_id: 71,
    power: 40,
    pp: 15,
    type_id: 12,
    version_group_id: 19,
  };
  const noOverrides = { attributes: [], effects: [] };
  const letsGo = { attributes: [letsGoAbsorb], effects: [] };

  it("takes each move's newest row up to the generation", () => {
    const picked = pickMoveFacts(
      [facts(71, 1, 20), facts(71, 4, 20)],
      noOverrides,
      8,
    );

    expect(picked.get(71)?.generation_start_id).toBe(4);
  });

  it("lays the game's own override over the generation's figures", () => {
    const picked = pickMoveFacts([facts(71, 7, 20)], letsGo, 19);

    expect(picked.get(71)).toMatchObject({
      effect_summary: "Effect as of generation 7.",
      power: 40,
      pp: 15,
    });
  });

  it("says what the move does in the game's own words", () => {
    const words = {
      attributes: [],
      effects: [
        {
          created_at: "2026-01-01T00:00:00Z",
          effect_summary: "Heals half the damage.",
          move_id: 71,
          version_group_id: 26,
        },
      ],
    };
    const generation = [facts(71, 9, 20)];

    expect(pickMoveFacts(generation, words, 26).get(71)?.effect_summary).toBe(
      "Heals half the damage.",
    );
    expect(pickMoveFacts(generation, words, 23).get(71)?.effect_summary).toBe(
      "Effect as of generation 9.",
    );
  });

  it("leaves another game's override out", () => {
    /* Ultra Sun (version group 18) shares the generation, not Let's Go's figures. */
    const picked = pickMoveFacts([facts(71, 7, 20)], letsGo, 18);

    expect(picked.get(71)).toMatchObject({ power: 20, pp: 25 });
  });

  it("reads the generation's figures alone without a version group", () => {
    const picked = pickMoveFacts([facts(71, 7, 20)], letsGo, null);

    expect(picked.get(71)?.power).toBe(20);
  });

  it("ignores an override for a move that wasn't asked for", () => {
    const picked = pickMoveFacts(
      [facts(71, 7, 20)],
      {
        attributes: [{ ...letsGoAbsorb, move_id: 99, power: null }],
        effects: [],
      },
      19,
    );

    expect([...picked.keys()]).toEqual([71]);
    expect(picked.get(71)?.power).toBe(20);
  });
});

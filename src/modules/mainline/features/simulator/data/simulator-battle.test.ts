import { describe, expect, it } from "vitest";

import type { BattleGame } from "@/modules/reference/features/battle-estimate/types";

import type {
  SimulatorFacts,
  SimulatorMove,
  SimulatorPokemon,
  SimulatorSideKey,
} from "../types";
import { toSimulatorFighter, type SimulatorRules } from "./simulator-battle";
import { newSimulatorPokemon } from "./simulator-setup";

const move = (
  id: number,
  name: string,
  fields: Partial<SimulatorMove> = {},
): SimulatorMove => ({
  accuracy: 100,
  damageClass: "physical",
  id,
  name,
  power: 80,
  priority: 0,
  slug: name.toLowerCase().replaceAll(" ", "-"),
  typeId: 6,
  ...fields,
});

/* Onix in a small world: Rock and Ground, two abilities, four moves. */
const facts: SimulatorFacts = {
  abilityNameById: new Map([
    [69, "Rock Head"],
    [5, "Sturdy"],
  ]),
  bossByMemberId: new Map(),
  bossMovesBySlug: new Map(),
  formById: new Map([
    [
      95,
      {
        abilityIds: [69, 5],
        baseStats: {
          attack: 45,
          defense: 160,
          hp: 35,
          specialAttack: 30,
          specialDefense: 45,
          speed: 70,
        },
        imageUrl: null,
        name: "Onix",
        slug: "onix",
        speciesName: "Onix",
        types: [
          { name: "Rock", slug: "rock" },
          { name: "Ground", slug: "ground" },
        ],
      },
    ],
  ]),
  itemNameById: new Map([[1, "Hard Stone"]]),
  moveById: new Map([
    [1, move(1, "Rock Throw", { power: 50 })],
    [2, move(2, "Screech", { damageClass: "status", power: null, typeId: 1 })],
  ]),
  moveStylesBySlug: new Map(),
  moveTimingsBySlug: new Map(),
  natureNameById: new Map([[3, "Adamant"]]),
  teraTypeSlugById: new Map([[7, "water"]]),
  typeSlugById: new Map([
    [1, "normal"],
    [6, "rock"],
  ]),
  zCrystalIds: new Set(),
  zSources: [],
};

const gameOf = (generation: number): BattleGame => ({
  generation,
  hasAbilities: generation >= 3,
  hasHeldItems: generation >= 2,
  hasNatures: generation >= 3,
  ruleSet: "mainline",
});

const modern: SimulatorRules = {
  game: gameOf(9),
  training: { evs: { max: 252, total: 510 }, ivMax: 31 },
};
const first: SimulatorRules = {
  game: gameOf(1),
  training: { evs: null, ivMax: null },
};

const enter = (
  fields: Partial<SimulatorPokemon>,
  sideKey: SimulatorSideKey = "yours",
  rules = modern,
) => {
  const fighter = toSimulatorFighter(
    { ...newSimulatorPokemon({ formId: 95, speciesId: 95 }), ...fields },
    { assumedLevel: 14, facts, rules, sideKey },
  );

  if (!fighter) throw new Error("Onix should be known.");

  return fighter;
};

const brock = {
  dynamaxes: false,
  memberId: 1,
  picker: "smart-trainer",
} as const;

describe("toSimulatorFighter", () => {
  it("assumes a fair value for all it isn't told, and says which", () => {
    const { assumed, side } = enter({});

    expect(assumed).toEqual([
      "level",
      "moves",
      "ability",
      "nature",
      "ivs",
      "evs",
    ]);
    expect(side.pokemon).toMatchObject({
      abilities: ["Rock Head", "Sturdy"],
      item: null,
      level: 14,
      nature: null,
    });
    expect(side.pokemon.moves.map((one) => one.typeSlug)).toEqual([
      "rock",
      "ground",
    ]);
  });

  it("assumes nothing once everything is set", () => {
    const spread = { atk: 31, def: 31, hp: 31, spa: 31, spd: 31, spe: 31 };
    const { assumed, side } = enter({
      abilityId: 5,
      evs: spread,
      heldItemId: 1,
      ivs: spread,
      level: 30,
      moveIds: [1, null, null, null],
      natureId: 3,
    });

    expect(assumed).toEqual([]);
    expect(side.pokemon).toMatchObject({
      abilities: ["Sturdy"],
      evs: spread,
      item: "Hard Stone",
      ivs: spread,
      level: 30,
      nature: "Adamant",
    });
  });

  it("leaves out what the game doesn't have", () => {
    const { assumed, side } = enter(
      { abilityId: 5, evs: { atk: 252 }, heldItemId: 1, natureId: 3 },
      "yours",
      first,
    );

    expect(assumed).toEqual(["level", "moves"]);
    expect(side.pokemon).toMatchObject({
      abilities: [],
      item: null,
      nature: null,
    });
    expect(side.pokemon).not.toHaveProperty("evs");
    expect(side.pokemon).not.toHaveProperty("ivs");
  });

  it("plays a game's trainer its own way on their side, and as yours on yours", () => {
    const fields = {
      moveIds: [1, 2, null, null],
      opponent: brock,
    };
    const theirs = enter(fields, "theirs").side;
    const yours = enter(fields, "yours").side;

    expect(theirs.picker).toBe("smart-trainer");
    expect(theirs.pokemon.moves.map((one) => one.name)).toEqual([
      "Rock Throw",
      "Screech",
    ]);
    expect(yours.picker).toBe("player");
    expect(yours.pokemon.moves.map((one) => one.name)).toEqual([
      "Rock Throw",
      "Screech",
    ]);
  });

  it("gives one with status moves alone a hit of each of its types", () => {
    const { assumed, side } = enter({ moveIds: [2, null, null, null] });

    expect(assumed).toContain("moves");
    expect(side.pokemon.moves.map((one) => one.category)).toEqual([
      "physical",
      "physical",
      "status",
    ]);
  });

  it("Terastallizes only a Pokémon from one of the game's battles", () => {
    expect(enter({ teraTypeId: 7 }).side.pokemon.teraType).toBeNull();
    expect(
      enter({ opponent: brock, teraTypeId: 7 }, "theirs").side.pokemon.teraType,
    ).toBe("water");
  });

  it("is nobody when the game doesn't know the form", () => {
    expect(
      toSimulatorFighter(newSimulatorPokemon({ formId: 1, speciesId: 1 }), {
        assumedLevel: 50,
        facts,
        rules: modern,
        sideKey: "yours",
      }),
    ).toBeNull();
  });
});

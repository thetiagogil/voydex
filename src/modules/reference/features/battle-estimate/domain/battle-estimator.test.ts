import { describe, expect, it } from "vitest";

import type {
  BattleGame,
  BattleMove,
  BattlePokemon,
  BattleSide,
} from "../types";
import { createBattleEstimator } from "./battle-estimator";

const gameOf = (generation: number): BattleGame => ({
  generation,
  hasAbilities: generation >= 3,
  hasHeldItems: generation >= 2,
  hasNatures: generation >= 3,
  ruleSet: "mainline",
});

const move = (
  name: string,
  fields: Partial<BattleMove> & Pick<BattleMove, "category" | "typeSlug">,
): BattleMove => ({
  accuracy: 100,
  name,
  power: null,
  priority: 0,
  slug: name.toLowerCase().replace(/ /g, "-"),
  zMoveName: null,
  ...fields,
});

const pokemon = (
  fields: Partial<BattlePokemon> &
    Pick<BattlePokemon, "baseStats" | "formSlug" | "level" | "moves" | "types">,
): BattlePokemon => ({
  abilities: [],
  dynamaxes: false,
  item: null,
  label: fields.formSlug,
  nature: null,
  teraType: null,
  ...fields,
});

const player = (fighter: BattlePokemon): BattleSide => ({
  picker: "player",
  pokemon: fighter,
});
const boss = (fighter: BattlePokemon): BattleSide => ({
  picker: "smart-trainer",
  pokemon: fighter,
});

/* Emerald, Norman: his Slaking (Lv. 31, Sitrus Berry) and Comet, a Grovyle with only Giga Drain. */
const slaking = pokemon({
  abilities: ["Truant"],
  baseStats: {
    attack: 160,
    defense: 100,
    hp: 150,
    specialAttack: 95,
    specialDefense: 65,
    speed: 100,
  },
  formSlug: "slaking",
  item: "Sitrus Berry",
  level: 31,
  moves: [
    move("Counter", {
      accuracy: 100,
      category: "physical",
      priority: -5,
      typeSlug: "fighting",
    }),
    move("Yawn", { accuracy: null, category: "status", typeSlug: "normal" }),
    move("Facade", { category: "physical", power: 70, typeSlug: "normal" }),
    move("Feint Attack", {
      accuracy: null,
      category: "special",
      power: 60,
      typeSlug: "dark",
    }),
  ],
  types: ["normal"],
});
const grovyle = (level: number) =>
  pokemon({
    abilities: ["Overgrow"],
    baseStats: {
      attack: 65,
      defense: 45,
      hp: 50,
      specialAttack: 85,
      specialDefense: 65,
      speed: 95,
    },
    formSlug: "grovyle",
    level,
    moves: [
      move("Giga Drain", { category: "special", power: 60, typeSlug: "grass" }),
    ],
    types: ["grass"],
  });

describe("createBattleEstimator", () => {
  it("gives the same answer every time for the same fight", () => {
    const first = createBattleEstimator(gameOf(3)).duel(
      player(grovyle(32)),
      boss(slaking),
    );
    const second = createBattleEstimator(gameOf(3)).duel(
      player(grovyle(32)),
      boss(slaking),
    );

    expect(first).toBe(second);
  });

  it("lets a type wall win: Snorlax can't touch Gengar", () => {
    const gengar = pokemon({
      baseStats: {
        attack: 65,
        defense: 60,
        hp: 60,
        specialAttack: 130,
        specialDefense: 75,
        speed: 110,
      },
      formSlug: "gengar",
      level: 40,
      moves: [
        move("Sludge Bomb", {
          category: "special",
          power: 90,
          typeSlug: "poison",
        }),
      ],
      types: ["ghost", "poison"],
    });
    const snorlax = pokemon({
      baseStats: {
        attack: 110,
        defense: 65,
        hp: 160,
        specialAttack: 65,
        specialDefense: 110,
        speed: 30,
      },
      formSlug: "snorlax",
      level: 45,
      moves: [
        move("Body Slam", {
          category: "physical",
          power: 85,
          typeSlug: "normal",
        }),
        move("Headbutt", {
          category: "physical",
          power: 70,
          typeSlug: "normal",
        }),
      ],
      types: ["normal"],
    });

    expect(
      createBattleEstimator(gameOf(4)).duel(player(gengar), boss(snorlax)),
    ).toBe(1);
  });

  it("lets priority finish first: Breloom's Mach Punch beats a faster Weavile", () => {
    const breloom = pokemon({
      baseStats: {
        attack: 130,
        defense: 80,
        hp: 60,
        specialAttack: 60,
        specialDefense: 60,
        speed: 70,
      },
      formSlug: "breloom",
      level: 50,
      moves: [
        move("Mach Punch", {
          category: "physical",
          power: 40,
          priority: 1,
          typeSlug: "fighting",
        }),
      ],
      types: ["grass", "fighting"],
    });
    const weavile = pokemon({
      baseStats: {
        attack: 120,
        defense: 65,
        hp: 70,
        specialAttack: 45,
        specialDefense: 85,
        speed: 125,
      },
      formSlug: "weavile",
      level: 50,
      moves: [
        move("Ice Punch", { category: "physical", power: 75, typeSlug: "ice" }),
      ],
      types: ["dark", "ice"],
    });

    expect(
      createBattleEstimator(gameOf(4)).duel(player(breloom), boss(weavile)),
    ).toBe(1);
  });

  it("plays status moves from the move data: a burn cripples a physical twin", () => {
    const twin = (moves: BattleMove[]) =>
      pokemon({
        baseStats: {
          attack: 100,
          defense: 100,
          hp: 100,
          specialAttack: 100,
          specialDefense: 100,
          speed: 100,
        },
        formSlug: "mew",
        level: 50,
        moves,
        types: ["psychic"],
      });
    const hit = move("Strength", {
      category: "physical",
      power: 80,
      typeSlug: "normal",
    });
    const burn = move("Will-O-Wisp", {
      accuracy: 85,
      category: "status",
      typeSlug: "fire",
    });
    const estimator = createBattleEstimator(gameOf(4));
    const even = estimator.duel(player(twin([hit])), boss(twin([hit])));
    const burned = estimator.duel(player(twin([hit])), boss(twin([hit, burn])));

    expect(burned).toBeLessThan(even - 0.2);
  });

  describe("replays", () => {
    const estimator = createBattleEstimator(gameOf(3));

    it("shows a fight from the very ones behind the win chance", () => {
      const yours = player(grovyle(32));
      const theirs = boss(slaking);
      const { chance, score } = estimator.replayDuel(yours, theirs);

      expect(chance).toBe(estimator.duel(yours, theirs));
      /* It ends as most of them do. */
      expect(score).toBe(chance >= 0.5 ? 1 : 0);
    });

    it("tells what changes the fight: a loafing turn, HP drained and a berry", () => {
      const { log } = estimator.replayDuel(
        player(grovyle(40)),
        boss({ ...slaking, moves: slaking.moves.slice(2, 3) }),
      );

      expect(log).toContainEqual(
        expect.objectContaining({
          kind: "skip",
          reason: "loafing",
          side: "their",
        }),
      );
      expect(log).toContainEqual(
        expect.objectContaining({
          by: "Giga Drain",
          kind: "heal",
          side: "your",
        }),
      );
      expect(log).toContainEqual(
        expect.objectContaining({
          item: "Sitrus Berry",
          kind: "berry",
          side: "their",
        }),
      );
    });

    it("sends their next Pokémon in against yours with the HP it has left", () => {
      const theirs = [boss(slaking), boss({ ...slaking, level: 5 })];
      const yours = [player(grovyle(60))];
      const { chance, log } = estimator.replayTeam(yours, theirs);
      const entries = log.filter((event) => event.kind === "enter");
      const faints = log.filter((event) => event.kind === "faint");

      expect(chance).toBe(estimator.team(yours, theirs));
      expect(entries.map((event) => [event.side, event.index])).toEqual([
        ["their", 0],
        ["your", 0],
        ["their", 1],
      ]);
      expect(faints.map((event) => event.side)).toEqual(["their", "their"]);
    });
  });
});

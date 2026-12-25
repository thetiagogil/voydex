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

  describe("your status moves", () => {
    const twin = (
      moves: BattleMove[],
      fields: Partial<BattlePokemon> = {},
    ): BattlePokemon =>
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
        ...fields,
      });
    const hit = move("Strength", {
      category: "physical",
      power: 60,
      typeSlug: "normal",
    });
    const status = (
      name: string,
      typeSlug: BattleMove["typeSlug"],
      accuracy: number | null = 100,
    ) => move(name, { accuracy, category: "status", typeSlug });
    const burn = status("Will-O-Wisp", "fire", 85);
    const leer = status("Leer", "normal");
    const memento = status("Memento", "dark");
    const swordsDance = status("Swords Dance", "normal", null);
    const thunderWave = status("Thunder Wave", "electric");
    const withdraw = status("Withdraw", "water", null);
    const estimator = createBattleEstimator(gameOf(7));
    const duel = (your: BattlePokemon, their: BattlePokemon) =>
      estimator.duel(player(your), boss(their));
    /* What each side did, over a few battles of one on one. */
    const getLogs = (your: BattlePokemon, their: BattlePokemon) =>
      Array.from(
        { length: 12 },
        (_, seed) =>
          estimator.replayDuel(player(your), boss(their), seed + 1).log,
      );
    const getUses = (logs: ReturnType<typeof getLogs>, name: string) =>
      logs.map(
        (log) =>
          log.filter(
            (event) =>
              event.kind === "move" &&
              event.side === "your" &&
              event.move === name,
          ).length,
      );

    it("uses one where it wins more often, one on one and in a team battle", () => {
      const attacking = duel(twin([hit]), twin([hit]));

      expect(duel(twin([hit, burn]), twin([hit]))).toBeGreaterThan(
        attacking + 0.2,
      );
      expect(
        estimator.team([player(twin([hit, burn]))], [boss(twin([hit]))]),
      ).toBeGreaterThan(
        estimator.team([player(twin([hit]))], [boss(twin([hit]))]) + 0.2,
      );
    });

    it("keeps attacking where one doesn't help", () => {
      /* It wins by hitting: a turn spent on Leer is a turn lost. */
      const strong = twin([hit, leer], { level: 60 });
      const logs = getLogs(strong, twin([hit]));

      expect(duel(strong, twin([hit]))).toBeGreaterThan(0.9);
      expect(getUses(logs, "Leer").every((uses) => uses === 0)).toBe(true);
    });

    it("never uses one on a Pokémon it does nothing to", () => {
      const ground = twin([hit], { types: ["ground"] });

      expect(duel(twin([hit, thunderWave]), ground)).toBeCloseTo(
        duel(twin([hit]), ground),
        0,
      );
      expect(
        getUses(getLogs(twin([hit, thunderWave]), ground), "Thunder Wave"),
      ).toEqual(Array(12).fill(0));
    });

    it("doesn't faint its user for a status move", () => {
      expect(
        getUses(getLogs(twin([hit, memento]), twin([hit])), "Memento"),
      ).toEqual(Array(12).fill(0));
    });

    it("stops after a few tries where theirs undoes it each time", () => {
      const wall = twin([withdraw], { level: 45 });
      const logs = getLogs(twin([hit, leer]), wall);

      expect(getUses(logs, "Leer").every((uses) => uses <= 2)).toBe(true);
      expect(duel(twin([hit, leer]), wall)).toBe(1);
    });

    it("lets both sides use theirs where two players meet", () => {
      const setUp = player(twin([hit, swordsDance]));
      const chance = estimator.duel(setUp, setUp);
      const team = estimator.team([setUp], [setUp]);

      expect(Math.abs(chance - 0.5)).toBeLessThan(0.2);
      expect(Math.abs(team - 0.5)).toBeLessThan(0.2);
    });

    it("goes before a faster foe with Prankster", () => {
      const prankster = twin([hit, burn], {
        abilities: ["Prankster"],
        baseStats: { ...twin([]).baseStats, speed: 40 },
      });
      const [log] = getLogs(prankster, twin([hit]));
      const first = log.find((event) => event.kind === "move");

      expect(first).toMatchObject({ move: "Will-O-Wisp", side: "your" });
    });

    it("tells which stats a status move changed, and when it changed nothing", () => {
      const dancer = twin([hit, swordsDance]);
      const wall = twin([hit], {
        baseStats: { ...twin([]).baseStats, attack: 60, defense: 200 },
      });

      expect(getLogs(dancer, wall).flat()).toContainEqual({
        changes: { atk: 2 },
        kind: "boost",
        side: "your",
      });

      /* A trainer that picks at random has only Thunder Wave to use. */
      const blocked = estimator.replayDuel(
        player(twin([hit], { types: ["ground"] })),
        { picker: "basic-trainer", pokemon: twin([thunderWave]) },
        1,
      ).log;

      expect(blocked).toContainEqual(
        expect.objectContaining({
          hasNoEffect: true,
          kind: "move",
          move: "Thunder Wave",
        }),
      );
    });
  });

  describe("replays", () => {
    const estimator = createBattleEstimator(gameOf(3));

    it("plays a new battle for each seed, and the same one for the same seed", () => {
      const yours = player(grovyle(32));
      const theirs = boss(slaking);
      const watch = (seed: number) => estimator.replayDuel(yours, theirs, seed);
      const battles = Array.from({ length: 20 }, (_, seed) =>
        JSON.stringify(watch(seed).log),
      );

      expect(watch(3)).toEqual(watch(3));
      expect(new Set(battles).size).toBeGreaterThan(5);
    });

    describe("against the win chance", () => {
      const twin = (formSlug: string, level = 50) =>
        pokemon({
          baseStats: {
            attack: 100,
            defense: 100,
            hp: 100,
            specialAttack: 100,
            specialDefense: 100,
            speed: 100,
          },
          formSlug,
          level,
          moves: [
            move("Strength", {
              category: "physical",
              power: 80,
              typeSlug: "normal",
            }),
          ],
          types: ["psychic"],
        });
      const count = 400;
      const seeds = Array.from({ length: count }, (_, seed) => seed);
      const getRate = (scores: number[]) =>
        scores.reduce((total, score) => total + score, 0) / count;

      it("wins as often as it says, one on one", () => {
        const yours = player(twin("yours"));
        const theirs = boss(twin("theirs"));
        const rate = getRate(
          seeds.map((seed) => estimator.replayDuel(yours, theirs, seed).score),
        );

        /* An even fight, so a battle that always went one way would show. */
        expect(rate).toBeGreaterThan(0.3);
        expect(rate).toBeLessThan(0.7);
        expect(Math.abs(rate - estimator.duel(yours, theirs))).toBeLessThan(
          0.15,
        );
      });

      it("wins as often as it says, team against team, and ends as its turns say", () => {
        const yours = [player(twin("a")), player(twin("b", 48))];
        const theirs = [boss(twin("c", 49)), boss(twin("d", 49))];
        const battles = seeds.map((seed) =>
          estimator.replayTeam(yours, theirs, seed),
        );
        const rate = getRate(battles.map(({ score }) => score));

        expect(rate).toBeGreaterThan(0.2);
        expect(rate).toBeLessThan(0.8);
        expect(Math.abs(rate - estimator.team(yours, theirs))).toBeLessThan(
          0.15,
        );

        for (const { log, score } of battles) {
          const faints = (side: "their" | "your") =>
            log.filter((event) => event.kind === "faint" && event.side === side)
              .length;

          expect(score === 1).toBe(faints("their") === theirs.length);
          expect(score === 0).toBe(faints("your") === yours.length);
        }
      });
    });

    it("wakes a sleeping Pokémon up before it moves again", () => {
      const sleeper = pokemon({
        ...slaking,
        abilities: [],
        item: null,
        level: 40,
        moves: slaking.moves.slice(2, 3),
      });
      const spore = pokemon({
        ...grovyle(40),
        baseStats: { ...grovyle(40).baseStats, defense: 200, hp: 200 },
        moves: [
          move("Spore", { category: "status", typeSlug: "grass" }),
          ...grovyle(40).moves,
        ],
      });
      const yourTurns = Array.from({ length: 30 }, (_, seed) =>
        estimator
          .replayDuel(player(sleeper), boss(spore), seed)
          .log.flatMap((event) =>
            (event.kind === "skip" ||
              event.kind === "recover" ||
              event.kind === "move") &&
            event.side === "your"
              ? [event.kind === "skip" ? event.reason : event.kind]
              : [],
          ),
      );
      const afterSleep = yourTurns.flatMap((turns) =>
        turns.flatMap((turn, index) =>
          turn === "asleep" && turns[index + 1] !== "asleep"
            ? [turns[index + 1]]
            : [],
        ),
      );

      /* It sleeps, and each time its sleep ends it is told before it moves. */
      expect(afterSleep.length).toBeGreaterThan(0);
      expect(
        afterSleep.every((turn) => turn === "recover" || turn === undefined),
      ).toBe(true);
      expect(afterSleep).toContain("recover");
    });

    it("tells what changes the fight: a loafing turn, HP drained and a berry", () => {
      const { log } = estimator.replayDuel(
        player(grovyle(40)),
        boss({ ...slaking, moves: slaking.moves.slice(2, 3) }),
        1,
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

    it("leaves out how well a type lands where the move has a rule of its own", () => {
      const water = pokemon({
        ...slaking,
        formSlug: "water",
        types: ["water"],
      });
      const hit = (name: string) =>
        createBattleEstimator(gameOf(6))
          .replayDuel(
            player({
              ...grovyle(40),
              moves: [
                move(name, { category: "special", power: 70, typeSlug: "ice" }),
              ],
            }),
            boss(water),
            1,
          )
          .log.find((event) => event.kind === "move" && event.side === "your");

      /* Ice is resisted by Water, but Freeze-Dry hits it hard. */
      expect(hit("Icy Wind")).toMatchObject({ multiplier: 0.5 });
      expect(hit("Freeze-Dry")).toMatchObject({ multiplier: null });
    });

    it("sends their next Pokémon in against yours with the HP it has left", () => {
      const theirs = [boss(slaking), boss({ ...slaking, level: 5 })];
      const yours = [player(grovyle(60))];
      const { log } = estimator.replayTeam(yours, theirs, 1);
      const entries = log.filter((event) => event.kind === "enter");
      const faints = log.filter((event) => event.kind === "faint");

      expect(entries.map((event) => [event.side, event.index])).toEqual([
        ["their", 0],
        ["your", 0],
        ["their", 1],
      ]);
      expect(faints.map((event) => event.side)).toEqual(["their", "their"]);
    });
  });

  describe("a Pokémon whose moves do nothing", () => {
    const stats = {
      attack: 75,
      defense: 60,
      hp: 60,
      specialAttack: 50,
      specialDefense: 60,
      speed: 85,
    };
    const fakeOut = move("Fake Out", {
      category: "physical",
      power: 40,
      priority: 3,
      typeSlug: "normal",
    });
    const pawmo = pokemon({
      baseStats: stats,
      formSlug: "pawmo",
      level: 33,
      moves: [
        fakeOut,
        move("Scratch", {
          category: "physical",
          power: 40,
          typeSlug: "normal",
        }),
      ],
      types: ["electric", "fighting"],
    });
    const houndstone = pokemon({
      baseStats: { ...stats, attack: 101, defense: 100, hp: 172 },
      formSlug: "houndstone",
      level: 60,
      moves: [
        move("Crunch", { category: "physical", power: 80, typeSlug: "dark" }),
      ],
      types: ["ghost"],
    });
    const estimator = createBattleEstimator(gameOf(9));

    it("says so as it uses one for nothing", () => {
      const { log } = estimator.replayDuel(player(pawmo), boss(houndstone), 1);

      expect(
        log.find((event) => event.kind === "move" && event.side === "your"),
      ).toMatchObject({ damage: 0, isStuck: true });
      expect(
        log.find((event) => event.kind === "move" && event.side === "their"),
      ).toMatchObject({ isStuck: false });
    });

    it("waits while another of yours can hurt the one that is out", () => {
      const weak = (formSlug: string, moves: BattleMove[]) =>
        pokemon({
          /* Quick enough to hit once before it faints. */
          baseStats: { ...stats, speed: 250 },
          formSlug,
          level: 40,
          moves,
          types: ["fire"],
        });
      const ember = move("Ember", {
        category: "special",
        power: 40,
        typeSlug: "fire",
      });
      const { log } = estimator.replayTeam(
        [
          player(weak("lead", [ember])),
          player(pawmo),
          player(weak("third", [ember])),
        ],
        [boss(houndstone)],
        1,
      );

      expect(
        log.flatMap((event) =>
          event.kind === "enter" && event.side === "your" ? [event.index] : [],
        ),
      ).toEqual([0, 2, 1]);
    });

    it("doesn't call a hit that does nothing a critical hit", () => {
      const { log } = estimator.replayDuel(
        player({
          ...pawmo,
          moves: [
            move("Storm Throw", {
              category: "physical",
              power: 60,
              typeSlug: "fighting",
            }),
          ],
        }),
        boss(houndstone),
        1,
      );

      expect(
        log.find((event) => event.kind === "move" && event.side === "your"),
      ).toMatchObject({ crit: false, damage: 0 });
    });

    it("uses Fake Out on its first turn out and never again", () => {
      const wall = pokemon({
        baseStats: { ...stats, defense: 200, hp: 200 },
        formSlug: "wall",
        level: 60,
        moves: [
          move("Tackle", {
            category: "physical",
            power: 10,
            typeSlug: "normal",
          }),
        ],
        types: ["normal"],
      });
      const { log } = estimator.replayDuel(
        player({ ...pawmo, moves: [fakeOut] }),
        boss(wall),
        1,
      );
      const uses = log.flatMap((event) =>
        event.kind === "move" && event.side === "your" ? [event] : [],
      );

      expect(uses.length).toBeGreaterThan(1);
      expect(uses[0].damage).toBeGreaterThan(0);
      expect(
        uses.slice(1).every(({ damage, failed }) => failed && damage === 0),
      ).toBe(true);
    });
  });
});

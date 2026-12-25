import {
  calculate,
  Field,
  Generations,
  Move,
  Pokemon,
  toID,
  type StatsTable,
} from "@smogon/calc";

import type { BattleMove, BattlePokemon } from "../types";
import type { Fighter } from "./battle-fighter";

/*
 * Main-series damage through the open damage calculator, which knows each
 * generation's formula, abilities and items. Voydex's own game data wins:
 * a Pokémon's base stats and types and a move's power, type and category are
 * passed in, so the calculator only adds the rules. Each result is kept, so
 * a fight played hundreds of times asks for each hit once.
 */

export type Weather = "Hail" | "Rain" | "Sand" | "Snow" | "Sun";

/* What a Pokémon is like at the moment it attacks or is hit. */
export type FighterSnapshot = Pick<
  Fighter,
  | "ability"
  | "boosts"
  | "dynamaxTurns"
  | "hp"
  | "item"
  | "maxHp"
  | "pokemon"
  | "slowStartTurns"
  | "status"
>;

/*
 * In its plain state, its damage depends only on who it is and its ability:
 * no stat stages that change damage, no status, its own item, no Dynamax,
 * Slow Start or pinch ability at work.
 */
const isPlain = (fighter: FighterSnapshot) =>
  fighter.boosts.atk === 0 &&
  fighter.boosts.def === 0 &&
  fighter.boosts.spa === 0 &&
  fighter.boosts.spd === 0 &&
  fighter.status === null &&
  fighter.item === fighter.pokemon.item &&
  fighter.dynamaxTurns === 0 &&
  fighter.slowStartTurns === 0 &&
  !pinchAbilities.has(fighter.ability ?? "") &&
  !fullHpAbilities.has(fighter.ability ?? "");

type CalcTypeName = NonNullable<
  ConstructorParameters<typeof Pokemon>[2]
>["teraType"];

const toTypeName = (slug: string) =>
  (slug[0].toUpperCase() + slug.slice(1)) as NonNullable<CalcTypeName>;

/* Abilities whose damage depends on how much HP the attacker has left. */
const pinchAbilities = new Set(["Blaze", "Overgrow", "Swarm", "Torrent"]);
/* Abilities whose damage depends on the target being at full HP. */
const fullHpAbilities = new Set(["Multiscale", "Shadow Shield"]);
/* Moves whose power depends on either side's HP. */
const hpPowerMoves = new Set([
  "crushgrip",
  "dragonenergy",
  "eruption",
  "flail",
  "hardpress",
  "reversal",
  "waterspout",
  "wringout",
]);

/*
 * IVs where a Pokémon's own aren't set: middling for both sides (15 of 31).
 * Generations 1 and 2 use DVs, and their trainers' Pokémon all have the same
 * ones (Attack 9, the rest 8), so both sides get those.
 */
const getIvs = (generation: number): Partial<StatsTable> =>
  generation <= 2
    ? { atk: 18, def: 16, hp: 16, spa: 16, spd: 16, spe: 16 }
    : { atk: 15, def: 15, hp: 15, spa: 15, spd: 15, spe: 15 };

export const createCalcDamage = (generationNumber: number) => {
  const generation = Generations.get(
    generationNumber as Parameters<typeof Generations.get>[0],
  );
  const ivs = getIvs(generationNumber);
  const rollsByKey = new Map<string, number[]>();
  /* Plain-state hits by attacker, move and target, then by abilities and the hit's kind. */
  const plainRollsByPokemon = new WeakMap<
    BattlePokemon,
    Map<BattleMove, WeakMap<BattlePokemon, Map<string, number[]>>>
  >();
  const getPlainRolls = (
    attacker: BattlePokemon,
    move: BattleMove,
    defender: BattlePokemon,
  ) => {
    let byMove = plainRollsByPokemon.get(attacker);

    if (!byMove) {
      byMove = new Map();
      plainRollsByPokemon.set(attacker, byMove);
    }

    let byDefender = byMove.get(move);

    if (!byDefender) {
      byDefender = new WeakMap();
      byMove.set(move, byDefender);
    }

    let rolls = byDefender.get(defender);

    if (!rolls) {
      rolls = new Map();
      byDefender.set(defender, rolls);
    }

    return rolls;
  };
  /* A number for each Pokémon and move, to keep the cache keys short. */
  const ids = new WeakMap<object, number>();
  let nextId = 0;
  const getId = (value: object) => {
    let id = ids.get(value);

    if (id === undefined) {
      id = nextId;
      nextId += 1;
      ids.set(value, id);
    }

    return id;
  };

  /* The calculator's species for a form, or a stand-in carrying our stats and types. */
  const getSpeciesName = (formSlug: string) => {
    const species =
      generation.species.get(toID(formSlug)) ??
      generation.species.get(toID(formSlug.split("-")[0]));

    return species?.name ?? "Mew";
  };

  /* The calculator doubles a Dynamaxed Pokémon's HP itself, so it gets the HP before. */
  const toCalcPokemon = (
    fighter: Omit<FighterSnapshot, "hp" | "maxHp"> & {
      hp?: number;
    },
  ) => {
    const { pokemon } = fighter;
    const dynamaxed = fighter.dynamaxTurns > 0;

    return new Pokemon(generation, getSpeciesName(pokemon.formSlug), {
      ability: fighter.ability ?? undefined,
      abilityOn: fighter.slowStartTurns > 0,
      boosts: {
        atk: fighter.boosts.atk,
        def: fighter.boosts.def,
        spa: fighter.boosts.spa,
        spd: fighter.boosts.spd,
      },
      curHP:
        fighter.hp === undefined
          ? undefined
          : Math.ceil(fighter.hp / (dynamaxed ? 2 : 1)),
      evs: pokemon.evs ?? {},
      isDynamaxed: dynamaxed,
      item: fighter.item ?? undefined,
      ivs: { ...ivs, ...pokemon.ivs },
      level: pokemon.level,
      nature: pokemon.nature ?? undefined,
      overrides: {
        baseStats: {
          atk: pokemon.baseStats.attack,
          def: pokemon.baseStats.defense,
          hp: pokemon.baseStats.hp,
          spa: pokemon.baseStats.specialAttack,
          spd: pokemon.baseStats.specialDefense,
          spe: pokemon.baseStats.speed,
        },
        types: pokemon.types.map(toTypeName) as [NonNullable<CalcTypeName>],
      },
      status: fighter.status ?? "",
      teraType:
        pokemon.teraType && pokemon.teraType !== "stellar"
          ? toTypeName(pokemon.teraType)
          : pokemon.teraType === "stellar"
            ? ("Stellar" as NonNullable<CalcTypeName>)
            : undefined,
    });
  };

  const toCalcMove = (
    move: BattleMove,
    { crit, useMax, useZ }: { crit: boolean; useMax: boolean; useZ: boolean },
  ) => {
    const known = move.slug ? generation.moves.get(toID(move.slug)) : undefined;
    const category = move.category === "physical" ? "Physical" : "Special";

    return new Move(generation, known?.name ?? "Tackle", {
      hits: 1,
      isCrit: crit,
      overrides: {
        category,
        type: toTypeName(move.typeSlug),
        ...(move.power !== null || !known
          ? { basePower: move.power ?? 60 }
          : {}),
      },
      useMax,
      useZ,
    });
  };

  /* The calculator copies what it's given, so a plain Pokémon and a field can be reused. */
  const plainCalcPokemon = new WeakMap<BattlePokemon, Map<string, Pokemon>>();
  const getPlainCalcPokemon = (fighter: FighterSnapshot) => {
    let byAbility = plainCalcPokemon.get(fighter.pokemon);

    if (!byAbility) {
      byAbility = new Map();
      plainCalcPokemon.set(fighter.pokemon, byAbility);
    }

    const key = fighter.ability ?? "";
    let calc = byAbility.get(key);

    if (!calc) {
      calc = toCalcPokemon({ ...fighter, hp: undefined });
      byAbility.set(key, calc);
    }

    return calc;
  };
  const fields = new Map<string, Field>();
  const getField = (weather: Weather | null) => {
    let field = fields.get(weather ?? "");

    if (!field) {
      field = new Field({ weather: weather ?? undefined });
      fields.set(weather ?? "", field);
    }

    return field;
  };

  const statsByPokemon = new WeakMap<BattlePokemon, StatsTable>();

  /* A Pokémon's stats as the game works them out, before any stage. */
  const getStats = (pokemon: BattlePokemon) => {
    const kept = statsByPokemon.get(pokemon);

    if (kept) {
      return kept;
    }

    const calc = toCalcPokemon({
      ability: null,
      boosts: {
        accuracy: 0,
        atk: 0,
        def: 0,
        evasion: 0,
        spa: 0,
        spd: 0,
        spe: 0,
      },
      dynamaxTurns: 0,
      item: null,
      pokemon,
      slowStartTurns: 0,
      status: null,
    });

    statsByPokemon.set(pokemon, calc.rawStats);

    return calc.rawStats;
  };

  /*
   * Every damage roll one hit can deal (16, or 39 before Generation 3), in
   * HP, not counting the hit's other effects.
   */
  const getRolls = ({
    attacker,
    crit,
    defender,
    move,
    useMax,
    useZ,
    weather,
  }: {
    attacker: FighterSnapshot;
    crit: boolean;
    defender: FighterSnapshot;
    move: BattleMove;
    useMax: boolean;
    useZ: boolean;
    weather: Weather | null;
  }) => {
    const moveId = move.slug ? toID(move.slug) : "";
    const hpMatters = hpPowerMoves.has(moveId);
    /* Most hits are between two Pokémon in their plain state: a short key for those. */
    const plain =
      !hpMatters &&
      weather === null &&
      !useMax &&
      isPlain(attacker) &&
      isPlain(defender);
    const plainKey = plain
      ? `${attacker.ability}|${defender.ability}|${crit ? 1 : 0}${useZ ? 1 : 0}`
      : "";
    const plainRolls = plain
      ? getPlainRolls(attacker.pokemon, move, defender.pokemon)
      : null;
    const keptPlain = plainRolls?.get(plainKey);

    if (keptPlain) {
      return keptPlain;
    }

    /* Only what changes damage goes into the key: who, which move and their state now. */
    const key = plain
      ? ""
      : `${getId(attacker.pokemon)}:${getId(move)}:${getId(defender.pokemon)}|${
          attacker.ability
        }|${attacker.item}|${attacker.status}|${attacker.boosts.atk},${attacker.boosts.spa}|${
          attacker.dynamaxTurns > 0 ? 1 : 0
        }${attacker.slowStartTurns > 0 ? 1 : 0}${
          pinchAbilities.has(attacker.ability ?? "") &&
          attacker.hp * 3 <= attacker.maxHp
            ? 1
            : 0
        }|${
          hpMatters ? `${attacker.hp}/${defender.hp}` : ""
        }|${defender.ability}|${defender.item}|${
          defender.status
        }|${defender.boosts.def},${defender.boosts.spd}|${defender.dynamaxTurns > 0 ? 1 : 0}${
          fullHpAbilities.has(defender.ability ?? "") &&
          defender.hp === defender.maxHp
            ? 1
            : 0
        }|${crit ? 1 : 0}${useMax ? 1 : 0}${useZ ? 1 : 0}|${weather ?? ""}`;
    const kept = plain ? undefined : rollsByKey.get(key);

    if (kept) {
      return kept;
    }

    const result = calculate(
      generation,
      plain ? getPlainCalcPokemon(attacker) : toCalcPokemon(attacker),
      plain ? getPlainCalcPokemon(defender) : toCalcPokemon(defender),
      toCalcMove(move, { crit, useMax, useZ }),
      getField(weather),
    );
    const { damage } = result;
    const rolls =
      typeof damage === "number"
        ? [damage]
        : Array.isArray(damage[0])
          ? (damage as number[][])[0].map((_, index) =>
              (damage as number[][]).reduce(
                (sum, hit) => sum + (hit[index] ?? 0),
                0,
              ),
            )
          : (damage as number[]);

    if (plainRolls) {
      plainRolls.set(plainKey, rolls);
    } else {
      rollsByKey.set(key, rolls);
    }

    return rolls;
  };

  return { getRolls, getStats };
};

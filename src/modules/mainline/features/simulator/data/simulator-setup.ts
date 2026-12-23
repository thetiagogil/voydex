import {
  simulatorSideSize,
  type SimulatorPokemon,
  type SimulatorSide,
  type SimulatorSideKey,
  type SimulatorSides,
  type SimulatorSourceTeam,
} from "../types";

/*
 * What a setup's two sides hold and how picking, editing and removing
 * changes them. Every change returns new sides; the old ones stay as they
 * were, so a change can be undone.
 */

/* Read while neither side has a level. */
export const defaultLevel = 50;

export const otherSide: Record<SimulatorSideKey, SimulatorSideKey> = {
  theirs: "yours",
  yours: "theirs",
};

export const emptySides = (): SimulatorSides => ({
  theirs: { name: null, pokemon: [] },
  yours: { name: null, pokemon: [] },
});

export const isEmptySetup = (sides: SimulatorSides) =>
  !sides.yours.pokemon.length && !sides.theirs.pokemon.length;

/* A Pokémon picked by its form alone, with everything else left to assume. */
export const newSimulatorPokemon = (form: {
  formId: number;
  speciesId: number;
}): SimulatorPokemon => ({
  abilityId: null,
  evs: {},
  formId: form.formId,
  heldItemId: null,
  ivs: {},
  level: null,
  moveIds: [null, null, null, null],
  natureId: null,
  nickname: null,
  opponent: null,
  speciesId: form.speciesId,
  teraTypeId: null,
});

const withSide = (
  sides: SimulatorSides,
  key: SimulatorSideKey,
  side: SimulatorSide,
): SimulatorSides => ({ ...sides, [key]: side });

/* A whole team takes the side's place. */
export const putTeam = (
  sides: SimulatorSides,
  key: SimulatorSideKey,
  team: Pick<SimulatorSourceTeam, "members" | "name">,
) =>
  withSide(sides, key, {
    name: team.name,
    pokemon: team.members
      .slice(0, simulatorSideSize)
      .map((member) => member.pokemon),
  });

/* One more Pokémon at the side's end; a full side stays as it is. */
export const addPokemon = (
  sides: SimulatorSides,
  key: SimulatorSideKey,
  pokemon: SimulatorPokemon,
) =>
  sides[key].pokemon.length >= simulatorSideSize
    ? sides
    : withSide(sides, key, {
        name: null,
        pokemon: [...sides[key].pokemon, pokemon],
      });

export const updatePokemon = (
  sides: SimulatorSides,
  key: SimulatorSideKey,
  index: number,
  changes: Partial<SimulatorPokemon>,
) =>
  withSide(sides, key, {
    ...sides[key],
    pokemon: sides[key].pokemon.map((pokemon, at) =>
      at === index ? { ...pokemon, ...changes } : pokemon,
    ),
  });

/* The side closes up; an emptied one is nobody's team. */
export const removePokemon = (
  sides: SimulatorSides,
  key: SimulatorSideKey,
  index: number,
) => {
  const pokemon = sides[key].pokemon.filter((_, at) => at !== index);

  return withSide(sides, key, {
    name: pokemon.length ? sides[key].name : null,
    pokemon,
  });
};

/* Two of a side change places: the first is the one it sends out first. */
export const swapPokemon = (
  sides: SimulatorSides,
  key: SimulatorSideKey,
  from: number,
  to: number,
) => {
  const pokemon = [...sides[key].pokemon];

  [pokemon[from], pokemon[to]] = [pokemon[to], pokemon[from]];

  return withSide(sides, key, { ...sides[key], pokemon });
};

export const clearSide = (sides: SimulatorSides, key: SimulatorSideKey) =>
  withSide(sides, key, { name: null, pokemon: [] });

const getTopLevel = (side: SimulatorSide) =>
  Math.max(0, ...side.pokemon.map((pokemon) => pokemon.level ?? 0));

/*
 * The level a side's Pokémon take while theirs isn't known: the strongest
 * across, so the fight is an even one, else the strongest beside them.
 */
export const getAssumedLevel = (sides: SimulatorSides, key: SimulatorSideKey) =>
  getTopLevel(sides[otherSide[key]]) || getTopLevel(sides[key]) || defaultLevel;

const isSame = (left: unknown, right: unknown) =>
  JSON.stringify(left) === JSON.stringify(right);

/*
 * Whether leaving this setup would lose something you made: not when it's
 * empty, already saved as it is, or only holds one of your teams as it is
 * (what a game opens on).
 */
export const hasWorkToLose = (
  sides: SimulatorSides,
  teams: readonly SimulatorSourceTeam[],
  saved: readonly { sides: SimulatorSides }[] = [],
) => {
  if (saved.some((setup) => isSame(setup.sides, sides))) {
    return false;
  }

  return (
    sides.theirs.pokemon.length > 0 ||
    (sides.yours.pokemon.length > 0 &&
      !teams.some((team) =>
        isSame(
          sides.yours.pokemon,
          team.members.map((member) => member.pokemon),
        ),
      ))
  );
};

import { describe, expect, it } from "vitest";

import type { SimulatorPokemon, SimulatorSourceTeam } from "../types";
import {
  addPokemon,
  emptySides,
  getAssumedLevel,
  hasWorkToLose,
  isEmptySetup,
  newSimulatorPokemon,
  putTeam,
  removePokemon,
  swapPokemon,
  updatePokemon,
} from "./simulator-setup";

const pokemon = (
  formId: number,
  fields: Partial<SimulatorPokemon> = {},
): SimulatorPokemon => ({
  ...newSimulatorPokemon({ formId, speciesId: formId }),
  ...fields,
});

const team = (...members: SimulatorPokemon[]): SimulatorSourceTeam => ({
  detail: "",
  key: "play:1",
  members: members.map((member) => ({
    imageUrl: null,
    name: `#${member.formId}`,
    pokemon: member,
  })),
  name: "Kanto run",
});

const formIds = (side: { pokemon: SimulatorPokemon[] }) =>
  side.pokemon.map((one) => one.formId);

describe("a setup's sides", () => {
  it("puts a whole team in a side's place, under its name", () => {
    const sides = putTeam(
      addPokemon(emptySides(), "yours", pokemon(9)),
      "yours",
      team(pokemon(1), pokemon(2)),
    );

    expect(sides.yours.name).toBe("Kanto run");
    expect(formIds(sides.yours)).toEqual([1, 2]);
    expect(sides.theirs.pokemon).toEqual([]);
  });

  it("holds six at most, and a mixed side is nobody's team", () => {
    const full = [1, 2, 3, 4, 5, 6].reduce(
      (sides, formId) => addPokemon(sides, "theirs", pokemon(formId)),
      putTeam(emptySides(), "theirs", team()),
    );

    expect(full.theirs.name).toBeNull();
    expect(addPokemon(full, "theirs", pokemon(7))).toBe(full);
  });

  it("edits, swaps, removes and clears without touching the old sides", () => {
    const before = putTeam(
      emptySides(),
      "yours",
      team(pokemon(1), pokemon(2), pokemon(3)),
    );
    const edited = updatePokemon(before, "yours", 1, { level: 40 });
    const swapped = swapPokemon(edited, "yours", 1, 0);

    expect(swapped.yours.pokemon[0]).toMatchObject({ formId: 2, level: 40 });
    expect(formIds(swapped.yours)).toEqual([2, 1, 3]);
    expect(formIds(removePokemon(swapped, "yours", 0).yours)).toEqual([1, 3]);
    expect(isEmptySetup(swapped)).toBe(false);
    expect(isEmptySetup(emptySides())).toBe(true);
    expect(formIds(before.yours)).toEqual([1, 2, 3]);
    expect(before.yours.pokemon[1].level).toBeNull();
  });
});

describe("getAssumedLevel", () => {
  it("evens the fight: the strongest across, then beside, then 50", () => {
    const theirs = addPokemon(
      addPokemon(emptySides(), "theirs", pokemon(1, { level: 12 })),
      "theirs",
      pokemon(2, { level: 14 }),
    );

    expect(getAssumedLevel(theirs, "yours")).toBe(14);
    expect(getAssumedLevel(theirs, "theirs")).toBe(14);
    expect(getAssumedLevel(emptySides(), "yours")).toBe(50);
  });
});

describe("hasWorkToLose", () => {
  const play = team(pokemon(1), pokemon(2));
  const opened = putTeam(emptySides(), "yours", play);

  it("has nothing to lose on an empty setup or the Play it opened on", () => {
    expect(hasWorkToLose(emptySides(), [play])).toBe(false);
    expect(hasWorkToLose(opened, [play])).toBe(false);
  });

  it("asks once something was changed or a rival was picked", () => {
    expect(
      hasWorkToLose(updatePokemon(opened, "yours", 0, { level: 9 }), [play]),
    ).toBe(true);
    expect(
      hasWorkToLose(addPokemon(opened, "theirs", pokemon(3)), [play]),
    ).toBe(true);
  });

  it("doesn't ask about a setup that is saved as it is", () => {
    const sides = addPokemon(opened, "theirs", pokemon(3));

    expect(hasWorkToLose(sides, [play], [{ sides }])).toBe(false);
  });
});

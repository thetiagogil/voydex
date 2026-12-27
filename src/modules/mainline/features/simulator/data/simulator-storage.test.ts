import { describe, expect, it } from "vitest";

import type { SavedSimulatorSetup } from "../types";
import { addPokemon, emptySides, newSimulatorPokemon } from "./simulator-setup";
import {
  parseSavedSetups,
  parseSetup,
  suggestSetupName,
  withSavedSetup,
} from "./simulator-storage";

const setup = {
  sides: addPokemon(emptySides(), "yours", {
    ...newSimulatorPokemon({ formId: 25, speciesId: 25 }),
    evs: { spe: 252 },
    opponent: { dynamaxes: false, memberId: 3, picker: "player" },
  }),
  versionGameSlug: "red",
};
const saved = (id: string, name: string): SavedSimulatorSetup => ({
  ...setup,
  id,
  name,
  savedAt: "2026-12-23T12:00:00.000Z",
});

describe("a kept setup", () => {
  it("comes back as it was", () => {
    expect(parseSetup(JSON.stringify(setup))).toEqual(setup);
  });

  it("is nothing when it can't be read", () => {
    expect(parseSetup(null)).toBeNull();
    expect(parseSetup("{oops")).toBeNull();
    expect(parseSetup('{"versionGameSlug":"red"}')).toBeNull();
  });

  it("leaves out only the saved ones that don't read", () => {
    expect(
      parseSavedSetups(JSON.stringify([saved("a", "One"), { id: "b" }])),
    ).toEqual([saved("a", "One")]);
    expect(parseSavedSetups('"no list"')).toEqual([]);
  });
});

describe("withSavedSetup", () => {
  it("puts a new name first and replaces one already used", () => {
    const list = withSavedSetup([saved("a", "One")], saved("b", "Two"));

    expect(list.map((one) => one.id)).toEqual(["b", "a"]);
    expect(
      withSavedSetup(list, saved("c", "one")).map((one) => one.id),
    ).toEqual(["c", "b"]);
  });
});

describe("suggestSetupName", () => {
  it("names the sides that have a name", () => {
    const sides = emptySides();

    sides.theirs.name = "Brock";

    expect(suggestSetupName({ sides, versionGameSlug: "red" })).toBe(
      "Your side vs Brock",
    );
  });
});

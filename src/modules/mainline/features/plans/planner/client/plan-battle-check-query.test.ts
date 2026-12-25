import { describe, expect, it } from "vitest";

import { getSettledChoices } from "./plan-battle-check-query";

const starter = (choiceKey: string | null, speciesId: number) => ({
  choiceKey,
  formId: null,
  milestoneId: 1,
  speciesId,
});

describe("getSettledChoices", () => {
  const pokemon = [
    starter("1/bulbasaur", 1),
    starter("1/charmander", 4),
    starter("1/squirtle", 7),
    starter(null, 25),
  ];

  it("counts a side as picked when only its Pokémon are planned", () => {
    expect([...getSettledChoices(pokemon, new Set([4, 25]))]).toEqual([
      "1/charmander",
    ]);
  });

  it("leaves the choice open with two sides planned, or none", () => {
    expect(getSettledChoices(pokemon, new Set([4, 7])).size).toBe(0);
    expect(getSettledChoices(pokemon, new Set([25])).size).toBe(0);
  });
});

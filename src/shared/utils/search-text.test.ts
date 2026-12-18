import { describe, expect, it } from "vitest";

import { toSearchText } from "./search-text";

describe("toSearchText", () => {
  it("drops case and accents", () => {
    expect(toSearchText("Pokémon Ultra Sun")).toBe("pokemon ultra sun");
    expect(toSearchText("POKÉDEX")).toBe("pokedex");
  });
});

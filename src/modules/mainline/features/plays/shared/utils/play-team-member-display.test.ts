import { describe, expect, it } from "vitest";

import {
  getPlayTeamMemberDetail,
  getPlayTeamMemberPokemonName,
} from "./play-team-member-display";

describe("getPlayTeamMemberDetail", () => {
  it("gives the level alone, 0 kept, nothing without one", () => {
    expect(getPlayTeamMemberDetail({ level: 48 })).toBe("Lv. 48");
    expect(getPlayTeamMemberDetail({ level: 0 })).toBe("Lv. 0");
    expect(getPlayTeamMemberDetail({ level: null })).toBeNull();
  });
});

describe("getPlayTeamMemberPokemonName", () => {
  it("names a form by its own name and a default form by its species", () => {
    expect(
      getPlayTeamMemberPokemonName({
        form_name: "Alolan Raichu",
        is_default_form: false,
        species_name: "Raichu",
      }),
    ).toBe("Alolan Raichu");
    expect(
      getPlayTeamMemberPokemonName({
        form_name: "Raichu",
        is_default_form: true,
        species_name: "Raichu",
      }),
    ).toBe("Raichu");
  });
});

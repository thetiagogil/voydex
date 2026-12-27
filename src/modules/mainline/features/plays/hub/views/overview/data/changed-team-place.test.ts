import { describe, expect, it } from "vitest";

import type { MainlinePlayTeamPreviewMember } from "@/modules/mainline/features/plays/hub/types";

import { getChangedTeamPlace } from "./changed-team-place";

const member = (id: string, slot: number, level = 5) =>
  ({
    level,
    play_pokemon_id: id,
    slot,
  }) as unknown as MainlinePlayTeamPreviewMember;

describe("getChangedTeamPlace", () => {
  it("is the place of the Pokémon that joined, in a gap too", () => {
    const team = [member("a", 1), member("c", 3)];

    expect(getChangedTeamPlace(team, [...team, member("b", 2)])).toBe(2);
    expect(getChangedTeamPlace([], [member("a", 1)])).toBe(1);
  });

  it("is the place a Pokémon left", () => {
    const team = [member("a", 1), member("b", 2), member("c", 3)];

    expect(getChangedTeamPlace(team, team.slice(1))).toBe(1);
  });

  it("is where the new one stands when it takes another's place", () => {
    expect(
      getChangedTeamPlace(
        [member("a", 1), member("b", 2)],
        [member("a", 1), member("x", 2)],
      ),
    ).toBe(2);
  });

  it("is nowhere while the team is the same", () => {
    expect(
      getChangedTeamPlace([member("a", 1)], [member("a", 1, 6)]),
    ).toBeNull();
  });
});

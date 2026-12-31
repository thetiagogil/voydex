import { describe, expect, it } from "vitest";

import { resolveAbilityEffects } from "./ability-effects";

const versionGroup = (
  id: number,
  generationId: number,
  sortOrder: number,
  parentId: number | null = null,
) => ({
  generation_id: generationId,
  id,
  parent_version_group_id: parentId,
  sort_order: sortOrder,
});

/* As the games have them: `sort_order` starts again in every generation. */
const rs = versionGroup(5, 3, 1);
const frlg = versionGroup(6, 3, 2);
const emerald = versionGroup(7, 3, 3);
const dp = versionGroup(8, 4, 1);
const bw = versionGroup(11, 5, 1);
const xy = versionGroup(13, 6, 1);
const swsh = versionGroup(18, 8, 1);
const isleOfArmor = versionGroup(19, 8, 2, 18);
const bdsp = versionGroup(21, 8, 4);
const versionGroups = [rs, frlg, emerald, dp, bw, xy, swsh, isleOfArmor, bdsp];

const row = (abilityId: number, start: number, effect: string) => ({
  ability_id: abilityId,
  effect_summary: effect,
  version_group_start_id: start,
});

const overgrow = 65;
const drizzle = 2;
const static_ = 9;
const unseenFist = 260;
const rows = [
  row(overgrow, rs.id, "Powers up Grass-type moves in a pinch."),
  row(drizzle, rs.id, "Summons rain indefinitely."),
  row(drizzle, xy.id, "Summons rain for 5 turns."),
  row(static_, rs.id, "Contact may paralyze the attacker."),
  row(static_, emerald.id, "Contact may paralyze. Draws Electric types."),
  row(unseenFist, isleOfArmor.id, "Contact moves strike through Protect."),
];
const effectsIn = (versionGroupId: number | null) =>
  resolveAbilityEffects(rows, versionGroupId, versionGroups);

describe("resolveAbilityEffects", () => {
  it("reads each ability as the game's version group has it", () => {
    expect(effectsIn(xy.id).get(drizzle)).toBe("Summons rain for 5 turns.");
    expect(effectsIn(xy.id).get(overgrow)).toBe(
      "Powers up Grass-type moves in a pinch.",
    );
  });

  it("orders games of different generations by generation first", () => {
    /* Both are the first of their generation: `sort_order` 1. */
    expect(effectsIn(rs.id).get(drizzle)).toBe("Summons rain indefinitely.");
    expect(effectsIn(bw.id).get(drizzle)).toBe("Summons rain indefinitely.");
    /* Diamond and Pearl come after Emerald, the third of its generation. */
    expect(effectsIn(dp.id).get(static_)).toBe(
      "Contact may paralyze. Draws Electric types.",
    );
  });

  it("ignores rows that start after the game", () => {
    expect(effectsIn(frlg.id).get(static_)).toBe(
      "Contact may paralyze the attacker.",
    );
    expect(effectsIn(rs.id).has(unseenFist)).toBe(false);
  });

  it("reads a game's expansions as the game", () => {
    expect(effectsIn(swsh.id).get(unseenFist)).toBe(
      "Contact moves strike through Protect.",
    );
    expect(effectsIn(bdsp.id).get(unseenFist)).toBe(
      "Contact moves strike through Protect.",
    );
  });

  it("takes the newest row without a version group", () => {
    expect(effectsIn(null).get(drizzle)).toBe("Summons rain for 5 turns.");
  });
});

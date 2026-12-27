import { describe, expect, it } from "vitest";

import { applyMoveVersionGroupOverrides } from "@/modules/reference/features/pokemon/data/move-attribute-overrides";
import type {
  MoveAttribute,
  MoveVersionGroupAttribute,
} from "@/modules/reference/shared/database-types";

const absorb: MoveAttribute = {
  accuracy: 100,
  created_at: "2026-01-01T00:00:00Z",
  damage_class: "special",
  effect_summary: "Drains half the damage dealt.",
  generation_start_id: 4,
  move_id: 71,
  power: 20,
  pp: 25,
  priority: 0,
  type_id: 5,
};

const letsGoAbsorb: MoveVersionGroupAttribute = {
  accuracy: 100,
  created_at: "2026-01-01T00:00:00Z",
  damage_class: "special",
  move_id: 71,
  power: 40,
  pp: 15,
  priority: 0,
  type_id: 5,
  version_group_id: 17,
};

const letsGo = { attributes: [letsGoAbsorb], effects: [] };

describe("applyMoveVersionGroupOverrides", () => {
  it("lays a version group's values over the generation row", () => {
    expect(applyMoveVersionGroupOverrides([absorb], letsGo, 17)).toEqual([
      { ...absorb, power: 40, pp: 15 },
    ]);
  });

  it("keeps the generation row in every other version group", () => {
    expect(applyMoveVersionGroupOverrides([absorb], letsGo, 18)).toEqual([
      absorb,
    ]);
    expect(applyMoveVersionGroupOverrides([absorb], letsGo, null)).toEqual([
      absorb,
    ]);
  });

  it("keeps the generation row's effect text", () => {
    const [result] = applyMoveVersionGroupOverrides([absorb], letsGo, 17);

    expect(result?.effect_summary).toBe("Drains half the damage dealt.");
  });

  it("says what the move does in the version group's own words", () => {
    const legendsZa = {
      attributes: [],
      effects: [
        {
          created_at: "2026-01-01T00:00:00Z",
          effect_summary: "Heals the user by half the damage dealt.",
          move_id: 71,
          version_group_id: 26,
        },
      ],
    };

    expect(applyMoveVersionGroupOverrides([absorb], legendsZa, 26)).toEqual([
      { ...absorb, effect_summary: "Heals the user by half the damage dealt." },
    ]);
    expect(applyMoveVersionGroupOverrides([absorb], legendsZa, 23)).toEqual([
      absorb,
    ]);
  });
});

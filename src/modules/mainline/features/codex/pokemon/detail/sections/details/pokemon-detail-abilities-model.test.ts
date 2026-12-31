import { describe, expect, it } from "vitest";

import type {
  Ability,
  AbilityAttribute,
  PokemonAttributes,
  VersionGroup,
} from "@/modules/reference/types";

import { getPokemonDetailAbilitySlots } from "./pokemon-detail-abilities-model";

const ability = (id: number, name: string) => ({ id, name }) as Ability;
const versionGroup = (id: number, generationId: number, sortOrder: number) =>
  ({
    generation_id: generationId,
    id,
    parent_version_group_id: null,
    sort_order: sortOrder,
  }) as VersionGroup;
const effect = (abilityId: number, from: number, summary: string) =>
  ({
    ability_id: abilityId,
    effect_summary: summary,
    version_group_start_id: from,
  }) as AbilityAttribute;

/*
 * Diamond and Pearl, then Black and White: each the first of its generation,
 * with ids out of release order.
 */
const dp = versionGroup(40, 4, 1);
const bw = versionGroup(30, 5, 1);
const versionGroups = [dp, bw];

const overgrow = ability(65, "Overgrow");
const chlorophyll = ability(34, "Chlorophyll");
const abilities = [overgrow, chlorophyll];
/* What Chlorophyll says changed with Black and White. */
const abilityAttributes = [
  effect(65, 40, "Powers up Grass moves in a pinch."),
  effect(34, 40, "Doubles Speed in sunshine."),
  effect(34, 30, "Doubles Speed in harsh sunlight."),
];

/* Bulbasaur: Overgrow, no second ability, Chlorophyll hidden. */
const bulbasaur = {
  hidden_ability_id: 34,
  primary_ability_id: 65,
  secondary_ability_id: null,
} as PokemonAttributes;

const slots = (currentVersionGroup: VersionGroup | null) =>
  getPokemonDetailAbilitySlots({
    abilities,
    abilityAttributes,
    attributes: bulbasaur,
    currentVersionGroup,
    versionGroups,
  }).map((slot) => [slot.token, slot.ability.name, slot.effectSummary]);

describe("getPokemonDetailAbilitySlots", () => {
  it("lists the abilities a Pokémon has, skipping an empty slot", () => {
    expect(slots(bw)).toEqual([
      ["1", "Overgrow", "Powers up Grass moves in a pinch."],
      ["H", "Chlorophyll", "Doubles Speed in harsh sunlight."],
    ]);
  });

  it("describes an ability as the open game has it, in release order", () => {
    expect(slots(dp)).toEqual([
      ["1", "Overgrow", "Powers up Grass moves in a pinch."],
      ["H", "Chlorophyll", "Doubles Speed in sunshine."],
    ]);
  });

  it("describes the newest effect when no game is open", () => {
    expect(slots(null)[1][2]).toBe("Doubles Speed in harsh sunlight.");
  });

  it("has no effect for a game before the ability's first", () => {
    expect(slots(versionGroup(1, 1, 1))).toEqual([
      ["1", "Overgrow", null],
      ["H", "Chlorophyll", null],
    ]);
  });

  it("shows nothing without the Pokémon's attributes", () => {
    expect(
      getPokemonDetailAbilitySlots({
        abilities,
        abilityAttributes,
        attributes: null,
        currentVersionGroup: bw,
        versionGroups,
      }),
    ).toEqual([]);
  });
});

import { describe, expect, it } from "vitest";

import { applyBaseStatOverrides } from "@/modules/reference/features/pokemon/data/base-stat-overrides";
import type {
  PokemonAttributes,
  PokemonVersionGroupAttributes,
} from "@/modules/reference/types";

const legendsZA = 26;
const scarletViolet = 23;

const medicham = {
  base_attack: 60,
  base_defense: 75,
  base_hp: 60,
  base_special_attack: 60,
  base_special_defense: 75,
  base_speed: 80,
  form_id: 30800,
  generation_start_id: 3,
  primary_type_id: 2,
} as PokemonAttributes;
const pikachu = { ...medicham, base_attack: 55, form_id: 2500 };
const inLegendsZA = {
  base_attack: 84,
  base_defense: 75,
  base_hp: 60,
  base_special_attack: 60,
  base_special_defense: 75,
  base_speed: 80,
  form_id: 30800,
  species_id: 308,
  version_group_id: legendsZA,
} as PokemonVersionGroupAttributes;

describe("applyBaseStatOverrides", () => {
  it("gives a form the stats its game has, and keeps the rest of its row", () => {
    expect(
      applyBaseStatOverrides([medicham, pikachu], [inLegendsZA], legendsZA),
    ).toEqual([{ ...medicham, base_attack: 84 }, pikachu]);
  });

  it("leaves another game of the generation, and no game, as they were", () => {
    for (const versionGroupId of [scarletViolet, null]) {
      expect(
        applyBaseStatOverrides([medicham], [inLegendsZA], versionGroupId),
      ).toEqual([medicham]);
    }
  });
});

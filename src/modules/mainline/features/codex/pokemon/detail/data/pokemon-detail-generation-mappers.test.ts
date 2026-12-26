import { describe, expect, it } from "vitest";

import { buildPokemonGenerationDetails } from "@/modules/mainline/features/codex/pokemon/detail/data/pokemon-detail-generation-mappers";
import type { PokemonPokedexSummary } from "@/modules/reference/types";

type Params = Parameters<typeof buildPokemonGenerationDetails>[0];

const versionGroup = (id: number, slug: string) => ({
  generation_id: 7,
  id,
  name: slug,
  parent_version_group_id: null,
  slug,
  sort_order: id,
});

const pokedexEntry = (versionGroupId: number, name: string, number: number) =>
  ({
    entry: { pokedex_id: versionGroupId, pokedex_number: number },
    pokedex: { id: versionGroupId, name, version_group_id: versionGroupId },
  }) as PokemonPokedexSummary;

describe("buildPokemonGenerationDetails", () => {
  it("keeps each game's Pokédex number, also where two games agree on it", () => {
    const [generation] = buildPokemonGenerationDetails({
      availability: [],
      battleForms: [],
      encounters: [],
      forms: [],
      games: [],
      generations: [{ id: 7, sort_order: 7 }],
      learnsets: [],
      pokedexEntries: [
        pokedexEntry(16, "Akala Pokedex", 11),
        pokedexEntry(16, "Akala Pokedex", 11),
        pokedexEntry(17, "Akala Pokedex", 11),
      ],
      species: { introduced_generation_id: 7 },
      typeById: new Map(),
      versionGroupById: new Map([
        [16, versionGroup(16, "sm")],
        [17, versionGroup(17, "usum")],
      ]),
    } as unknown as Params);

    expect(
      generation?.pokedexEntries.map(
        ({ pokedex }) => pokedex?.version_group_id,
      ),
    ).toEqual([16, 17]);
  });
});

import { describe, expect, it } from "vitest";

import type { FavouritePokemonRows } from "@/modules/mainline/shared/client/favourite-pokemon-reader";
import type { TrainerPokemonEntry } from "@/modules/mainline/shared/data/trainer-pokemon-model";
import type { TrainerPokemonRows } from "@/modules/mainline/shared/client/trainer-pokemon-reader";

import {
  buildFavouritePokemon,
  findOpenFavourite,
  getFavouriteSheetEntry,
} from "./favourite-pokemon-model";

const types = [
  { id: 4, name: "Electric", slug: "electric" },
  { id: 9, name: "Fire", slug: "fire" },
  { id: 13, name: "Rock", slug: "rock" },
] as unknown as TrainerPokemonRows["types"];

const rows: FavouritePokemonRows = {
  attributes: [
    { form_id: 2501, generation_start_id: 7, primary_type_id: 4 },
    {
      form_id: 5901,
      generation_start_id: 8,
      primary_type_id: 9,
      secondary_type_id: 13,
    },
  ] as unknown as FavouritePokemonRows["attributes"],
  favourites: [
    { created_at: "2026-11-02T10:00:00Z", form_id: 5901, species_id: 59 },
    { created_at: "2026-11-01T10:00:00Z", form_id: 2501, species_id: 25 },
    /* A form the reference no longer has. */
    { created_at: "2026-10-01T10:00:00Z", form_id: 9999, species_id: 25 },
  ],
  forms: [
    {
      id: 2501,
      is_default: false,
      name: "Pikachu (Partner)",
      slug: "pikachu-partner",
      species_id: 25,
    },
    {
      id: 5901,
      is_default: true,
      name: "Arcanine",
      slug: "arcanine",
      species_id: 59,
    },
  ],
  species: [
    {
      evolution_family_id: 10,
      id: 25,
      name: "Pikachu",
      national_number: 25,
      slug: "pikachu",
    },
    {
      evolution_family_id: 22,
      id: 59,
      name: "Arcanine",
      national_number: 59,
      slug: "arcanine",
    },
  ],
};

const pikachu = { speciesId: 25 } as TrainerPokemonEntry;

describe("buildFavouritePokemon", () => {
  it("keeps the newest heart first, each with its species and family", () => {
    const favourites = buildFavouritePokemon(rows, types, []);

    expect(
      favourites.map((each) => [
        each.name,
        each.speciesSlug,
        each.evolutionFamilyId,
      ]),
    ).toEqual([
      ["Arcanine", "arcanine", 22],
      ["Pikachu (Partner)", "pikachu", 10],
    ]);
  });

  it("leads each favourite to its hearted form's Codex entry", () => {
    expect(
      buildFavouritePokemon(rows, types, []).map((each) => each.codexHref),
    ).toEqual([
      "/app/codex/pokemon/arcanine",
      "/app/codex/pokemon/pikachu?form=pikachu-partner",
    ]);
  });

  it("opens a favourite never on a team as the same Pokémon with no Plays", () => {
    const [arcanine] = buildFavouritePokemon(rows, types, []);
    const entry = getFavouriteSheetEntry(arcanine!);

    expect(entry).toMatchObject({
      evolutionFamilyId: 22,
      name: "Arcanine",
      nationalNumber: 59,
      playIds: [],
      plays: [],
      speciesId: 59,
      speciesSlug: "arcanine",
    });
    expect(entry.types.map((type) => type.slug)).toEqual(["fire", "rock"]);
  });

  it("opens a favourite on your teams as its Collection entry", () => {
    const [, pikachuPartner] = buildFavouritePokemon(rows, types, [pikachu]);

    expect(getFavouriteSheetEntry(pikachuPartner!)).toBe(pikachu);
  });

  it("reads each form's own types", () => {
    const [arcanine, pikachuPartner] = buildFavouritePokemon(rows, types, []);

    expect(arcanine?.types.map((type) => type.slug)).toEqual(["fire", "rock"]);
    expect(pikachuPartner?.types.map((type) => type.slug)).toEqual([
      "electric",
    ]);
  });

  it("marks a favourite owned once its species has joined your teams, in any form", () => {
    const [arcanine, pikachuPartner] = buildFavouritePokemon(rows, types, [
      pikachu,
    ]);

    expect(arcanine?.owned).toBeNull();
    expect(pikachuPartner?.owned).toBe(pikachu);
  });

  it("is empty with no favourites", () => {
    expect(
      buildFavouritePokemon(
        { attributes: [], favourites: [], forms: [], species: [] },
        types,
        [pikachu],
      ),
    ).toEqual([]);
  });
});

describe("findOpenFavourite", () => {
  /* Two hearted forms of one species, the newer first. */
  const twoForms = buildFavouritePokemon(
    {
      ...rows,
      favourites: [
        { created_at: "2026-11-03T10:00:00Z", form_id: 2502, species_id: 25 },
        { created_at: "2026-11-01T10:00:00Z", form_id: 2501, species_id: 25 },
      ],
      forms: [
        ...rows.forms,
        {
          id: 2502,
          is_default: true,
          name: "Pikachu",
          slug: "pikachu",
          species_id: 25,
        },
      ],
    },
    types,
    [],
  );

  it("opens the hearted form that was picked, not its species' newest", () => {
    expect(
      findOpenFavourite(twoForms, { formId: 2501, speciesId: 25 })?.name,
    ).toBe("Pikachu (Partner)");
    expect(
      findOpenFavourite(twoForms, { formId: 2502, speciesId: 25 })?.name,
    ).toBe("Pikachu");
  });

  it("opens a species picked from a family on its newest heart", () => {
    expect(
      findOpenFavourite(twoForms, { formId: null, speciesId: 25 })?.formId,
    ).toBe(2502);
  });

  it("is null with nothing open", () => {
    expect(findOpenFavourite(twoForms, null)).toBeNull();
  });
});

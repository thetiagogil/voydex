import { describe, expect, it } from "vitest";

import {
  emptyFormTypeSource,
  getFormTypeSlugs,
  getFormTypeSlugsByFormId,
  toTypeSlugById,
  type FormTypeSource,
} from "./form-type-slugs";

const typeSlugById = toTypeSlugById([
  { id: 1, slug: "normal" },
  { id: 2, slug: "fighting" },
  { id: 9, slug: "steel" },
  { id: 18, slug: "fairy" },
  { id: 10001, slug: "unknown" },
]);
const source: FormTypeSource = {
  attributes: [
    /* Clefairy: Normal until Generation 6, Fairy since. */
    {
      form_id: 35,
      generation_start_id: 6,
      primary_type_id: 18,
      secondary_type_id: null,
    },
    {
      form_id: 35,
      generation_start_id: 1,
      primary_type_id: 1,
      secondary_type_id: null,
    },
    /* Lucario: Fighting and Steel. */
    {
      form_id: 448,
      generation_start_id: 4,
      primary_type_id: 2,
      secondary_type_id: 9,
    },
  ],
  typeSlugById,
};

describe("getFormTypeSlugs", () => {
  it("reads a form's types as its game's generation has them", () => {
    expect(getFormTypeSlugs(source, 35, 1)).toEqual(["normal"]);
    expect(getFormTypeSlugs(source, 35, 5)).toEqual(["normal"]);
    expect(getFormTypeSlugs(source, 35, 6)).toEqual(["fairy"]);
    expect(getFormTypeSlugs(source, 35, 9)).toEqual(["fairy"]);
  });

  it("gives every type, the first one first", () => {
    expect(getFormTypeSlugs(source, 448, 9)).toEqual(["fighting", "steel"]);
  });

  it("takes the latest without a generation", () => {
    expect(getFormTypeSlugs(source, 35, null)).toEqual(["fairy"]);
    expect(getFormTypeSlugs(source, 35, undefined)).toEqual(["fairy"]);
  });

  it("falls back to the oldest before the form's first generation", () => {
    expect(getFormTypeSlugs(source, 448, 2)).toEqual(["fighting", "steel"]);
  });

  it("is empty for a form it doesn't know or no form", () => {
    expect(getFormTypeSlugs(source, 1, 3)).toEqual([]);
    expect(getFormTypeSlugs(source, null, 3)).toEqual([]);
    expect(getFormTypeSlugs(emptyFormTypeSource, 35, 3)).toEqual([]);
  });

  it("leaves out a type that isn't a Pokémon's", () => {
    expect(
      getFormTypeSlugs(
        {
          attributes: [
            {
              form_id: 7,
              generation_start_id: 1,
              primary_type_id: 1,
              secondary_type_id: 10001,
            },
          ],
          typeSlugById,
        },
        7,
        1,
      ),
    ).toEqual(["normal"]);
  });
});

describe("getFormTypeSlugsByFormId", () => {
  it("reads every form at one generation", () => {
    expect(getFormTypeSlugsByFormId(source, [35, 448, 1], 1)).toEqual({
      1: [],
      35: ["normal"],
      448: ["fighting", "steel"],
    });
  });
});

import { describe, expect, it } from "vitest";

import { toSharedTeamData } from "./shared-team-file-build";

const form = (id: number, name: string, isDefault = false) => ({
  id,
  is_default: isDefault,
  name,
  slug: name.toLowerCase(),
  species_id: 479,
});
const group = (id: number, slug: string, parent: number | null) => ({
  generation_id: 8,
  id,
  parent_version_group_id: parent,
  slug,
  sort_order: id,
});

describe("toSharedTeamData", () => {
  it("keeps the games teams are for, the forms a Plan has and moved ids", () => {
    const data = toSharedTeamData(
      {
        abilities: [],
        abilityEffects: [],
        formRules: [
          { form_class: "form", form_id: 2, is_cosmetic: false },
          { form_class: "variant", form_id: 3, is_cosmetic: false },
          { form_class: "variant", form_id: 4, is_cosmetic: true },
        ],
        forms: [
          form(1, "Rotom", true),
          form(2, "Heat"),
          form(3, "Galarian"),
          form(4, "Striped"),
        ],
        formTypes: [],
        games: [
          { id: 32, name: "Shield", slug: "shield", version_group_id: 20 },
          { id: 90, name: "Isle", slug: "isle", version_group_id: 21 },
        ],
        itemEffects: [],
        items: [],
        moveEffects: [],
        moveFigures: [],
        moveOverrides: [],
        moves: [],
        natures: [],
        teraTypes: [],
        types: [],
        versionGroups: [group(20, "swsh", null), group(21, "isle", 20)],
      },
      [
        { becomes: "2", id: "9", table: "reference.pokemon_forms" },
        { becomes: null, id: "5", table: "reference.badges" },
      ],
    );

    expect(data.games).toEqual([
      {
        expansionVersionGroupIds: [21],
        generationId: 8,
        id: 32,
        name: "Shield",
        slug: "shield",
        versionGroupId: 20,
        versionGroupSlug: "swsh",
      },
    ]);
    expect(data.forms.map(({ id, planFormId }) => [id, planFormId])).toEqual([
      [1, 1],
      [2, 1],
      [3, 3],
      [4, 1],
    ]);
    expect(data.idMoves).toEqual([
      { becomes: "2", id: "9", table: "reference.pokemon_forms" },
    ]);
  });
});

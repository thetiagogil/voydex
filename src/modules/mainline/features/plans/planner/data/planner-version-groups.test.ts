import { describe, expect, it } from "vitest";

import type { PlannerCatalogueRows } from "@/modules/mainline/features/plans/planner/server/planner-pool-reader";
import type {
  Game,
  Generation,
  Region,
  VersionGroup,
} from "@/modules/reference/types";

import {
  buildPlannerVersionGroupOptions,
  getPlannerFamilyIds,
  resolvePlannerVersionGroup,
  toPlannerVersionGroup,
} from "./planner-version-groups";

const generation = (id: number, numeral: string) =>
  ({ id, name: `Generation ${numeral}`, sort_order: id }) as Generation;

const group = (
  id: number,
  slug: string,
  name: string,
  generationId: number,
  parentId: number | null = null,
) =>
  ({
    generation_id: generationId,
    id,
    name,
    parent_version_group_id: parentId,
    slug,
    sort_order: id,
  }) as VersionGroup;

const game = (id: number, slug: string, name: string, groupId: number) =>
  ({
    id,
    name,
    region_id: groupId === 1 ? 1 : 8,
    slug,
    version_group_id: groupId,
  }) as Game;

/*
 * Red and Blue, Sword and Shield with The Isle of Armor, and Legends: Z-A,
 * whose games aren't in the catalogue yet.
 */
const catalogue: PlannerCatalogueRows = {
  games: [
    game(1, "red", "Pokémon Red", 1),
    game(2, "blue", "Pokémon Blue", 1),
    game(30, "sword", "Pokémon Sword", 20),
    game(31, "shield", "Pokémon Shield", 20),
  ],
  generations: [generation(1, "I"), generation(8, "VIII"), generation(9, "IX")],
  regions: [
    { id: 1, name: "Kanto" } as Region,
    { id: 8, name: "Galar" } as Region,
  ],
  types: [],
  versionGroups: [
    group(1, "rb", "Red and Blue", 1),
    group(20, "swsh", "Sword and Shield", 8),
    group(21, "isle-of-armor", "The Isle of Armor", 8, 20),
    group(22, "crown-tundra", "The Crown Tundra", 8, 20),
    group(30, "legends-za", "Legends: Z-A", 9),
  ],
};

describe("buildPlannerVersionGroupOptions", () => {
  it("offers each base game with games, newest generation first", () => {
    expect(buildPlannerVersionGroupOptions(catalogue)).toEqual([
      {
        games: [
          { name: "Pokémon Sword", slug: "sword" },
          { name: "Pokémon Shield", slug: "shield" },
        ],
        generationNumeral: "VIII",
        name: "Sword and Shield",
        regionName: "Galar",
        slug: "swsh",
      },
      {
        games: [
          { name: "Pokémon Red", slug: "red" },
          { name: "Pokémon Blue", slug: "blue" },
        ],
        generationNumeral: "I",
        name: "Red and Blue",
        regionName: "Kanto",
        slug: "rb",
      },
    ]);
  });
});

describe("resolvePlannerVersionGroup", () => {
  const options = buildPlannerVersionGroupOptions(catalogue);

  it("opens the game asked for", () => {
    expect(resolvePlannerVersionGroup(catalogue, "rb", options)?.slug).toBe(
      "rb",
    );
  });

  it("opens an expansion's base game, as a Plan is for the whole group", () => {
    expect(
      resolvePlannerVersionGroup(catalogue, "crown-tundra", options)?.slug,
    ).toBe("swsh");
  });

  it("falls back to the newest game for an unknown or missing slug", () => {
    expect(
      resolvePlannerVersionGroup(catalogue, "not-a-game", options)?.slug,
    ).toBe("swsh");
    expect(resolvePlannerVersionGroup(catalogue, null, options)?.slug).toBe(
      "swsh",
    );
  });

  it("finds nothing when no game can be planned", () => {
    expect(
      resolvePlannerVersionGroup({ ...catalogue, games: [] }, null, []),
    ).toBeNull();
  });
});

describe("toPlannerVersionGroup", () => {
  const swsh = catalogue.versionGroups[1];

  it("names the group's games, expansions, generation and region", () => {
    expect(
      toPlannerVersionGroup(catalogue, swsh, catalogue.games.slice(2)),
    ).toEqual({
      availabilityGroups: [],
      expansions: [
        { name: "The Isle of Armor", versionGroupId: 21 },
        { name: "The Crown Tundra", versionGroupId: 22 },
      ],
      games: [
        { id: 30, name: "Pokémon Sword", shortName: "Sword", slug: "sword" },
        { id: 31, name: "Pokémon Shield", shortName: "Shield", slug: "shield" },
      ],
      generationNumeral: "VIII",
      generationOrder: 8,
      id: 20,
      name: "Sword and Shield",
      regionName: "Galar",
      slug: "swsh",
    });
  });

  it("reads the base group and its expansions as one family", () => {
    expect(getPlannerFamilyIds(catalogue, swsh)).toEqual([20, 21, 22]);
  });
});

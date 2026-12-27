import { describe, expect, it } from "vitest";

import {
  defaultMyPlansFilters,
  hasActiveMyPlansFilters,
  filterAndSortMyPlans,
  getMyPlanPlays,
  getMyPlansGames,
  splitMyPlans,
  type MyPlan,
} from "./my-plans-model";

const plan = (overrides: Partial<MyPlan>): MyPlan => ({
  gameId: 1,
  gameName: "Pokémon Sword",
  gameShortName: "Sword",
  gameSlug: "sword",
  id: "plan",
  isArchived: false,
  linkedPlayCount: 0,
  memberCount: 6,
  members: [],
  name: "Galar sweep",
  updatedAt: "2026-10-01T10:00:00Z",
  versionGroupName: "Sword and Shield",
  versionGroupSlug: "sword-shield",
  ...overrides,
});

const plans = [
  plan({ id: "a", name: "Zeta", updatedAt: "2026-09-01T10:00:00Z" }),
  plan({ id: "b", isArchived: true, name: "Alpha" }),
  plan({
    id: "c",
    gameName: "Pokémon Blue",
    gameShortName: "Blue",
    gameSlug: "blue",
    name: "Kanto",
    updatedAt: "2026-10-05T10:00:00Z",
    versionGroupName: "Red and Blue",
    versionGroupSlug: "red-blue",
  }),
];

describe("Plans model", () => {
  it("sorts by recent update, name or game", () => {
    expect(
      filterAndSortMyPlans(plans, defaultMyPlansFilters).map((item) => item.id),
    ).toEqual(["c", "b", "a"]);
    expect(
      filterAndSortMyPlans(plans, {
        ...defaultMyPlansFilters,
        sort: "name",
      }).map((item) => item.id),
    ).toEqual(["b", "c", "a"]);
  });

  it("keeps archived Plans in their own list", () => {
    const { active, archived } = splitMyPlans(plans);

    expect(active.map((item) => item.id)).toEqual(["a", "c"]);
    expect(archived.map((item) => item.id)).toEqual(["b"]);
  });

  it("filters by the version a Plan is for", () => {
    expect(
      filterAndSortMyPlans(plans, {
        ...defaultMyPlansFilters,
        game: "blue",
      }).map((item) => item.id),
    ).toEqual(["c"]);
    expect(
      getMyPlansGames(plans).map(({ description, label, value }) => ({
        description,
        label,
        value,
      })),
    ).toEqual([
      { description: "1 Plan", label: "Pokémon Blue", value: "blue" },
      { description: "2 Plans", label: "Pokémon Sword", value: "sword" },
    ]);
  });

  it("searches a Plan's name, game and Pokémon", () => {
    const withMembers = [
      ...plans,
      plan({
        id: "d",
        members: [
          {
            abilityId: null,
            formId: 600,
            gender: null,
            heldItemId: null,
            natureId: null,
            moveIds: [null, null, null, null],
            imageUrl: null,
            name: "Charizard",
            slot: 1,
            typeSlugs: ["fire", "flying"],
          },
        ],
        name: "Fire run",
      }),
    ];
    const search = (query: string) =>
      filterAndSortMyPlans(withMembers, {
        ...defaultMyPlansFilters,
        query,
      }).map((item) => item.id);

    expect(search("  kan ")).toEqual(["c"]);
    expect(search("RED AND")).toEqual(["c"]);
    expect(search("blue")).toEqual(["c"]);
    expect(search("chari")).toEqual(["d"]);
    expect(search("missingno")).toEqual([]);
  });

  it("says how many Plays follow a Plan, and nothing when none do", () => {
    expect(getMyPlanPlays(plan({ linkedPlayCount: 2 }))).toBe("2 Plays");
    expect(getMyPlanPlays(plan({ linkedPlayCount: 1 }))).toBe("1 Play");
    expect(getMyPlanPlays(plan({}))).toBeNull();
  });
});

describe("hasActiveMyPlansFilters", () => {
  it("counts a search or a game, never the order alone", () => {
    expect(hasActiveMyPlansFilters(defaultMyPlansFilters)).toBe(false);
    expect(
      hasActiveMyPlansFilters({ ...defaultMyPlansFilters, sort: "name" }),
    ).toBe(false);
    expect(
      hasActiveMyPlansFilters({ ...defaultMyPlansFilters, query: "gar" }),
    ).toBe(true);
  });
});

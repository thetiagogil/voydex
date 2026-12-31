import { describe, expect, it } from "vitest";

import type { SharedTeamData } from "@/modules/mainline/features/plans/shared-team/shared-team-files";
import type {
  SharedTeamBuild,
  SharedTeamSlot,
} from "@/modules/mainline/shared/utils/team-share-code";

import {
  buildSharedTeam,
  describeSharedPlanLoss,
  toSharedPlanMembers,
} from "./shared-team-model";

const figures = {
  accuracy: 100,
  damage_class: "special",
  effect_summary: "May burn.",
  pp: 15,
};
const data: SharedTeamData = {
  abilities: [{ id: 26, name: "Levitate" }],
  abilityEffects: [
    { ability_id: 26, effect_summary: "Old.", version_group_start_id: 5 },
    { ability_id: 26, effect_summary: "Floats.", version_group_start_id: 20 },
    { ability_id: 26, effect_summary: "Later.", version_group_start_id: 23 },
  ],
  formTypes: [
    {
      form_id: 3500,
      generation_start_id: 1,
      primary_type_id: 1,
      secondary_type_id: null,
    },
    {
      form_id: 3500,
      generation_start_id: 6,
      primary_type_id: 18,
      secondary_type_id: null,
    },
  ],
  forms: [
    {
      id: 3500,
      name: "Clefairy",
      planFormId: 3500,
      slug: "clefairy",
      speciesId: 35,
    },
    {
      id: 47900,
      name: "Rotom",
      planFormId: 47900,
      slug: "rotom",
      speciesId: 479,
    },
    {
      id: 47901,
      name: "Rotom (Heat)",
      planFormId: 47900,
      slug: "rotom-heat",
      speciesId: 479,
    },
  ],
  games: [
    {
      expansionVersionGroupIds: [],
      generationId: 1,
      id: 1,
      name: "Red",
      slug: "red",
      versionGroupId: 1,
      versionGroupSlug: "rb",
    },
    {
      expansionVersionGroupIds: [21, 22],
      generationId: 8,
      id: 30,
      name: "Sword",
      slug: "sword",
      versionGroupId: 20,
      versionGroupSlug: "swsh",
    },
  ],
  idMoves: [
    { becomes: "47901", id: "99999", table: "reference.pokemon_forms" },
    { becomes: null, id: "777", table: "reference.moves" },
    /* Another table's id that happens to match says nothing here. */
    { becomes: null, id: "3500", table: "reference.moves" },
  ],
  itemEffects: [
    { effect_summary: "Heals once.", item_id: 234, version_group_id: 1 },
    { effect_summary: "Heals a lot.", item_id: 234, version_group_id: 20 },
  ],
  items: [
    { effect_summary: null, id: 4, name: "Poké Ball", slug: "poke-ball" },
    {
      effect_summary: "Heals a little each turn.",
      id: 234,
      name: "Leftovers",
      slug: "leftovers",
    },
  ],
  moveEffects: [
    {
      effect_summary: "Burns the target for a few seconds.",
      move_id: 53,
      version_group_id: 20,
    },
  ],
  moveFigures: [
    { ...figures, generation_start_id: 1, move_id: 53, power: 95, type_id: 10 },
    { ...figures, generation_start_id: 6, move_id: 53, power: 90, type_id: 10 },
  ],
  moveOverrides: [
    {
      accuracy: 80,
      damage_class: "special",
      move_id: 53,
      power: 40,
      pp: 5,
      type_id: 10,
      version_group_id: 20,
    },
  ],
  moves: [
    { id: 53, name: "Flamethrower" },
    { id: 777, name: "Gone" },
  ],
  natures: [
    {
      decreased_stat: "attack",
      id: 11,
      increased_stat: "special_attack",
      name: "Modest",
    },
  ],
  teraTypes: [{ id: 19, name: "Stellar" }],
  types: [
    { id: 1, name: "Normal", slug: "normal" },
    { id: 10, name: "Fire", slug: "fire" },
    { id: 18, name: "Fairy", slug: "fairy" },
  ],
  versionGroups: [
    { generation_id: 1, id: 1, parent_version_group_id: null, sort_order: 1 },
    { generation_id: 3, id: 5, parent_version_group_id: null, sort_order: 1 },
    { generation_id: 8, id: 20, parent_version_group_id: null, sort_order: 1 },
    { generation_id: 9, id: 23, parent_version_group_id: null, sort_order: 1 },
  ],
};
const build: SharedTeamBuild = {
  abilityId: 26,
  ballItemId: 4,
  gender: "genderless",
  hasGigantamaxFactor: true,
  heldItemId: 234,
  isShiny: true,
  level: 48,
  natureId: 11,
  teraTypeId: 19,
};
const slot = (
  formId: number,
  moveIds: (number | null)[] = [],
  nickname: string | null = null,
  build: SharedTeamBuild | null = null,
): SharedTeamSlot => ({ build, formId, moveIds, nickname });

describe("buildSharedTeam", () => {
  it("shows each Pokémon and move as the team's own game has them", () => {
    const red = buildSharedTeam(data, {
      gameId: 1,
      slots: [null, slot(3500, [null, 53], "Moon")],
    });

    expect(red).toMatchObject({
      game: { name: "Red" },
      members: [
        {
          moveIds: [null, 53, null, null],
          moves: [
            {
              effect: "May burn.",
              name: "Flamethrower",
              position: 2,
              power: 95,
            },
          ],
          name: "Clefairy",
          nickname: "Moon",
          slot: 2,
          types: [{ name: "Normal", slug: "normal" }],
        },
      ],
      unknownCount: 0,
    });

    const sword = buildSharedTeam(data, {
      gameId: 30,
      slots: [slot(3500, [53])],
    });

    /* Fairy from X, and Sword's own figures for the move. */
    expect(sword?.members[0]).toMatchObject({
      moves: [
        {
          accuracy: 80,
          effect: "Burns the target for a few seconds.",
          power: 40,
          pp: 5,
        },
      ],
      types: [{ slug: "fairy" }],
    });
  });

  it("shows a build as the team's own game records it", () => {
    const show = (gameId: number) => {
      const member = buildSharedTeam(data, {
        gameId,
        slots: [slot(3500, [], null, build)],
      })?.members[0];

      return {
        facts: member?.facts.map(({ info, label, value }) => [
          label,
          value,
          info ?? null,
        ]),
        gender: member?.gender,
        isShiny: member?.isShiny,
        level: member?.level,
      };
    };

    /* Sword has all but Terastal, and the ability and item as they work there. */
    expect(show(30)).toEqual({
      facts: [
        ["Ability", "Levitate", "Floats."],
        ["Nature", "Modest", null],
        ["Held item", "Leftovers", "Heals a lot."],
        ["Poké Ball", "Poké Ball", null],
        ["Gigantamax", "Can Gigantamax", null],
      ],
      gender: "genderless",
      isShiny: true,
      level: 48,
    });
    /* Red has no natures, abilities, held items or gender. */
    expect(show(1)).toMatchObject({
      facts: [["Poké Ball", "Poké Ball", null]],
      gender: null,
    });
  });

  it("shows the item's own words in a game without its own", () => {
    const team = buildSharedTeam(
      {
        ...data,
        itemEffects: data.itemEffects.filter(
          (effect) => effect.version_group_id !== 20,
        ),
      },
      { gameId: 30, slots: [slot(3500, [], null, build)] },
    );

    expect(team?.members[0]?.facts).toContainEqual(
      expect.objectContaining({
        info: "Heals a little each turn.",
        label: "Held item",
      }),
    );
  });

  it("follows ids a later release changed", () => {
    const team = buildSharedTeam(data, {
      gameId: 30,
      slots: [slot(99999, [777, 53])],
    });

    expect(team?.members[0]).toMatchObject({
      moveIds: [null, 53, null, null],
      name: "Rotom (Heat)",
    });
  });

  it("counts Pokémon it doesn't know, and needs a game and one it does", () => {
    expect(
      buildSharedTeam(data, { gameId: 1, slots: [slot(3500), slot(200000)] }),
    ).toMatchObject({ members: [{ slot: 1 }], unknownCount: 1 });
    expect(
      buildSharedTeam(data, { gameId: 1, slots: [slot(200000)] }),
    ).toBeNull();
    expect(
      buildSharedTeam(data, { gameId: 200, slots: [slot(3500)] }),
    ).toBeNull();
  });
});

describe("toSharedPlanMembers", () => {
  it("keeps what a Plan has, a form a Pokémon changes to as the species' own", () => {
    const team = buildSharedTeam(data, {
      gameId: 30,
      slots: [null, null, slot(47901, [53], "Oven", build)],
    });

    expect(team && toSharedPlanMembers(team)).toEqual([
      {
        abilityId: 26,
        formId: 47900,
        gender: "genderless",
        heldItemId: 234,
        moveIds: [53, null, null, null],
        natureId: 11,
        notes: null,
        slot: 3,
        speciesId: 479,
      },
    ]);
  });
});

describe("describeSharedPlanLoss", () => {
  it("says what was left out, or nothing", () => {
    const say = (pokemonCount: number, moveCount: number, detailCount = 0) =>
      describeSharedPlanLoss({
        detailCount,
        gameName: "Red",
        moveCount,
        pokemonCount,
      });

    expect(say(0, 0)).toBeNull();
    expect(say(1, 0)).toBe("Left out 1 Pokémon a Plan for Red can't have.");
    expect(say(2, 1)).toBe(
      "Left out 2 Pokémon and 1 move a Plan for Red can't have.",
    );
    expect(say(1, 2, 1)).toBe(
      "Left out 1 Pokémon, 2 moves, and 1 detail a Plan for Red can't have.",
    );
  });
});

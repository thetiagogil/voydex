import { describe, expect, it } from "vitest";

import type { SharedTeamData } from "@/modules/mainline/features/plans/shared-team/shared-team-files";
import type { SharedTeamSlot } from "@/modules/mainline/shared/utils/team-share-code";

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
  types: [
    { id: 1, name: "Normal", slug: "normal" },
    { id: 10, name: "Fire", slug: "fire" },
    { id: 18, name: "Fairy", slug: "fairy" },
  ],
};
const slot = (
  formId: number,
  moveIds: (number | null)[] = [],
  nickname: string | null = null,
): SharedTeamSlot => ({ formId, moveIds, nickname });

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
      moves: [{ accuracy: 80, effect: "May burn.", power: 40, pp: 5 }],
      types: [{ slug: "fairy" }],
    });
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
  it("plans a form a Pokémon changes to as the species' own", () => {
    const team = buildSharedTeam(data, {
      gameId: 30,
      slots: [null, null, slot(47901, [53], "Oven")],
    });

    expect(team && toSharedPlanMembers(team)).toEqual([
      {
        abilityId: null,
        formId: 47900,
        gender: null,
        heldItemId: null,
        moveIds: [53, null, null, null],
        natureId: null,
        notes: null,
        slot: 3,
        speciesId: 479,
      },
    ]);
  });
});

describe("describeSharedPlanLoss", () => {
  it("says what was left out, or nothing", () => {
    const say = (pokemonCount: number, moveCount: number) =>
      describeSharedPlanLoss({ gameName: "Red", moveCount, pokemonCount });

    expect(say(0, 0)).toBeNull();
    expect(say(1, 0)).toBe("Left out 1 Pokémon a Plan for Red can't have.");
    expect(say(2, 1)).toBe(
      "Left out 2 Pokémon and 1 move a Plan for Red can't have.",
    );
  });
});

import { describe, expect, it } from "vitest";

import { buildPokemonLearnsetSummaries } from "@/modules/mainline/features/codex/pokemon/detail/data/pokemon-detail-learnset-mappers";

type Params = Parameters<typeof buildPokemonLearnsetSummaries>[0];

/* Seeded version group ids. */
const scarletViolet = 23;
const legendsZa = 26;
const megaDimension = 27;

/* Fissure is a one-hit knockout, and a plain 250-power attack in Legends: Z-A. */
const readFissure = (versionGroupId: number) => {
  const [summary] = buildPokemonLearnsetSummaries({
    games: [],
    generations: [{ id: 9, sort_order: 9 }],
    learnMethods: [],
    learnsetRows: [
      {
        game_id: null,
        id: 1,
        learn_method_id: 1,
        move_id: 90,
        source_version_group_id: versionGroupId,
        target_version_group_id: versionGroupId,
      },
    ],
    moveAttributes: [
      {
        accuracy: 30,
        damage_class: "physical",
        effect_summary: "Knocks out the target in one hit.",
        generation_start_id: 1,
        move_id: 90,
        power: null,
        pp: 5,
        priority: 0,
        type_id: 9,
      },
    ],
    moveOverrides: {
      attributes: [
        {
          accuracy: 30,
          damage_class: "physical",
          move_id: 90,
          power: 250,
          pp: 5,
          priority: 0,
          type_id: 9,
          version_group_id: legendsZa,
        },
      ],
      effects: [
        {
          effect_summary: "A slow, very strong attack.",
          move_id: 90,
          version_group_id: legendsZa,
        },
      ],
    },
    moves: [{ id: 90, name: "Fissure" }],
    typeById: new Map(),
    versionGroups: [
      { generation_id: 9, id: scarletViolet, parent_version_group_id: null },
      { generation_id: 9, id: legendsZa, parent_version_group_id: null },
      {
        generation_id: 9,
        id: megaDimension,
        parent_version_group_id: legendsZa,
      },
    ],
  } as unknown as Params);

  return summary?.attributes;
};

describe("buildPokemonLearnsetSummaries", () => {
  it.each([legendsZa, megaDimension])(
    "gives a move the figures and words of its game, expansions too (%i)",
    (versionGroupId) => {
      expect(readFissure(versionGroupId)).toMatchObject({
        effect_summary: "A slow, very strong attack.",
        power: 250,
      });
    },
  );

  it("keeps the generation's in a game with none of its own", () => {
    expect(readFissure(scarletViolet)).toMatchObject({
      effect_summary: "Knocks out the target in one hit.",
      power: null,
    });
  });
});

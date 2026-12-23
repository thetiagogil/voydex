import { describe, expect, it } from "vitest";

import type { PlanMember } from "@/modules/mainline/features/plans/types";
import type { StoryTeamBattle } from "@/modules/mainline/public-story-battles";
import type { PokemonAttributes } from "@/modules/reference/types";

import type { PlanLine, PlanStage } from "./plan-battle-joins";
import type { PlanBattleRoute } from "./plan-battle-route";
import {
  createPlanTeam,
  getPlanLevel,
  type PlanTeamFacts,
} from "./plan-battle-team";

const route = {
  battle: ({ battleId }: { battleId: number }) => battleId,
} as unknown as PlanBattleRoute;

const form = (id: number, slug: string) => ({
  evolutionFamilyId: 1,
  id,
  isDefault: true,
  name: slug,
  nationalNumber: id,
  slug,
  speciesId: id,
  speciesName: slug,
  speciesSlug: slug,
});

const facts: PlanTeamFacts = {
  abilityNames: new Map([
    [1, "Swift Swim"],
    [2, "Moxie"],
    [3, "Rattled"],
  ]),
  attributesByForm: new Map([
    [1, { hidden_ability_id: 3, primary_ability_id: 1 } as PokemonAttributes],
    [2, { hidden_ability_id: 2, primary_ability_id: 1 } as PokemonAttributes],
  ]),
  formById: new Map([
    [1, form(1, "magikarp")],
    [2, form(2, "gyarados")],
  ]),
  heldItems: new Map(),
  learnset: [],
  moves: new Map(),
  natures: new Map(),
  typeById: new Map(),
};

const member = {
  abilityId: 2,
  formId: 2,
  gender: null,
  heldItemId: null,
  moveIds: [null, null, null, null],
  natureId: null,
  slot: 1,
  speciesId: 2,
} as PlanMember;

/* Joins at stop 5 and evolves at level 20. */
const line: PlanLine = {
  formIds: [2, 1],
  getStage: (at, level): PlanStage[] | null =>
    at < 5
      ? null
      : level < 20
        ? [{ formId: 1, fromLevel: 1 }]
        : [
            { formId: 1, fromLevel: 1 },
            { formId: 2, fromLevel: 20 },
          ],
  join: { at: 5, formId: 1, needs: null, placeName: "Route 4" },
};

const battle = (battleId: number, level: number, formSlug = "onix") =>
  ({
    battleId,
    milestoneId: 1,
    their: [
      { formSlug, level: level - 2 },
      { formSlug, level },
    ],
  }) as StoryTeamBattle;

describe("getPlanLevel", () => {
  it("follows their strongest Pokémon by the gap, within 1 to 100", () => {
    expect(getPlanLevel([{ level: 12 }, { level: 14 }], 0)).toBe(14);
    expect(getPlanLevel([{ level: 14 }], 2)).toBe(16);
    expect(getPlanLevel([{ level: 99 }], 5)).toBe(100);
  });
});

describe("createPlanTeam", () => {
  it("brings each Pokémon from where it joins, as evolved as the level allows", () => {
    const { getTeam, joinedAs } = createPlanTeam({
      facts,
      gap: 0,
      route,
      team: [{ line, member }],
    });

    expect(getTeam(battle(4, 14))).toEqual([]);
    expect(getTeam(battle(6, 14))).toMatchObject([
      { ability_name: "Rattled", form_slug: "magikarp", level: 14 },
    ]);
    expect(getTeam(battle(7, 21))).toMatchObject([
      { ability_name: "Moxie", form_slug: "gyarados", level: 21 },
    ]);
    expect(joinedAs.get(1)).toEqual({ at: 6, formId: 1 });
  });

  it("keeps the levels picked above theirs", () => {
    const { getTeam } = createPlanTeam({
      facts,
      gap: 5,
      route,
      team: [{ line, member }],
    });

    expect(getTeam(battle(6, 16))).toMatchObject([
      { form_slug: "gyarados", level: 21 },
    ]);
  });

  it("doesn't bring the Pokémon you face there", () => {
    const { getTeam } = createPlanTeam({
      facts,
      gap: 0,
      route,
      team: [{ line, member }],
    });

    expect(getTeam(battle(5, 14, "magikarp"))).toEqual([]);
    expect(getTeam(battle(6, 14, "magikarp"))).toHaveLength(1);
  });
});

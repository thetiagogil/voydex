import { describe, expect, it } from "vitest";

import {
  buildEdge,
  buildMember,
  buildPlanRow,
  buildTeamPlanSummary,
} from "@/modules/mainline/features/plays/hub/views/team/data/team-plan-test-fixtures";
import { resolveGameMechanics } from "@/modules/reference/features/games/domain/game-mechanics";
import type { PokemonAttributes, Type } from "@/modules/reference/types";

describe("buildMainlinePlayTeamPlanSummary", () => {
  it("derives an exact match from current identity and specified build fields", () => {
    const plan = buildTeamPlanSummary(
      [
        buildPlanRow(1, {
          planned_ability_name: "Blaze",
          planned_gender: "male",
        }),
      ],
      [buildMember("member-1", { ability_name: "Blaze", gender: "male" })],
    );

    expect(plan).toMatchObject({
      doneCount: 1,
      offPlanCount: 0,
      onItsWayCount: 0,
    });
    expect(plan?.comparisons[0]?.status).toBe("exact-match");
  });

  it("excludes mechanics unsupported by the exact game from build status", () => {
    const generationOneMechanics = resolveGameMechanics({
      gameId: 1,
      generationId: 1,
      versionGroupId: 1,
    });
    const plan = buildTeamPlanSummary(
      [
        buildPlanRow(1, {
          planned_ability_name: "Invalid legacy ability",
          planned_gender: "male",
          planned_held_item_name: "Invalid legacy item",
          planned_nature_name: "Invalid legacy nature",
        }),
      ],
      [buildMember("member-1")],
      [],
      { mechanics: generationOneMechanics },
    );

    expect(plan?.comparisons[0]?.status).toBe("exact-match");
    expect(plan?.mechanics).toBe(generationOneMechanics);
  });

  it("continues comparing mechanics supported by the exact game", () => {
    const generationTwoMechanics = resolveGameMechanics({
      gameId: 3,
      generationId: 2,
      versionGroupId: 2,
    });
    const plan = buildTeamPlanSummary(
      [
        buildPlanRow(1, {
          planned_ability_name: "Invalid legacy ability",
          planned_gender: "male",
          planned_held_item_name: "Berry",
          planned_nature_name: "Invalid legacy nature",
        }),
      ],
      [
        buildMember("member-1", {
          gender: "female",
          held_item_name: "Berry",
        }),
      ],
      [],
      { mechanics: generationTwoMechanics },
    );

    expect(plan?.comparisons[0]?.status).toBe("build-differs");
  });

  it("counts a Koffing towards a Weezing only when its game evolves it into that form", () => {
    /* Koffing 109; Weezing 110 in its Kantonian (110) and Galarian (11001) forms. */
    const weezing = { to_species_id: 110 };
    const edges = [
      buildEdge(109, 110, weezing),
      buildEdge(109, 11001, {
        ...weezing,
        introduced_generation_id: 8,
        version_group_id: 18,
      }),
    ];
    const statusOf = (
      targetFormId: number,
      member: { form_id: number; species_id: number },
      game: { gameId: number; generationId: number; versionGroupId: number },
    ) =>
      buildTeamPlanSummary(
        [
          buildPlanRow(1, {
            target_form_id: targetFormId,
            target_species_id: 110,
          }),
        ],
        [buildMember("member-1", member)],
        edges,
        { mechanics: resolveGameMechanics(game) },
      )?.comparisons[0]?.status;
    const koffing = { form_id: 109, species_id: 109 };
    const sword = { gameId: 31, generationId: 8, versionGroupId: 18 };
    const scarlet = { gameId: 36, generationId: 9, versionGroupId: 23 };

    expect(statusOf(110, koffing, sword)).toBe("not-found");
    expect(statusOf(11001, koffing, sword)).toBe("earlier-evolution");
    expect(statusOf(110, koffing, scarlet)).toBe("earlier-evolution");
    /* A Kantonian Weezing brought over is still the one planned. */
    expect(statusOf(110, { form_id: 110, species_id: 110 }, sword)).toBe(
      "exact-match",
    );
  });

  it("recognizes an earlier evolution through version-aware edges", () => {
    const edge = buildEdge(1, 2);
    const plan = buildTeamPlanSummary(
      [buildPlanRow(1, { target_form_id: 2, target_species_id: 2 })],
      [buildMember("member-1")],
      [edge],
    );

    expect(plan?.comparisons[0]).toMatchObject({
      relation: "earlier-evolution",
      status: "earlier-evolution",
    });
  });

  it("counts a target done only as the Pokémon the Plan asks for, one at an earlier stage on its way", () => {
    const plan = buildTeamPlanSummary(
      [buildPlanRow(2, { target_form_id: 2, target_species_id: 2 })],
      [buildMember("member-1")],
      [buildEdge(1, 2)],
    );

    /* The species-1 member is planned 2's earlier stage: not done yet. */
    expect(plan?.comparisons[0]?.status).toBe("earlier-evolution");
    expect(plan).toMatchObject({ doneCount: 0, onItsWayCount: 1 });
  });

  it("uses retired members as identity evidence without claiming build compliance", () => {
    const plan = buildTeamPlanSummary(
      [buildPlanRow(1)],
      [
        buildMember("member-1", {
          roster_state_name: "Retired",
          roster_state_slug: "retired",
        }),
      ],
    );

    expect(plan?.comparisons[0]?.status).toBe("retired");
    /* Done counts what is still yours: the page's bar stays empty. */
    expect(plan?.doneCount).toBe(0);
  });

  it("resolves planned types from the latest attributes in the Play generation", () => {
    const fireType = { id: 10, name: "Fire", slug: "fire" } as Type;
    const fightingType = {
      id: 2,
      name: "Fighting",
      slug: "fighting",
    } as Type;
    const plan = buildTeamPlanSummary(
      [buildPlanRow(1)],
      [buildMember("member-1")],
      [],
      {
        attributes: [
          {
            form_id: 1,
            generation_start_id: 3,
            primary_type_id: fireType.id,
            secondary_type_id: null,
          },
          {
            form_id: 1,
            generation_start_id: 4,
            primary_type_id: fireType.id,
            secondary_type_id: fightingType.id,
          },
        ] as PokemonAttributes[],
        types: [fireType, fightingType],
      },
    );

    expect(plan?.comparisons[0]).toMatchObject({
      plannedPrimaryType: fireType,
      plannedSecondaryType: fightingType,
    });
  });

  it("matches each Play member once and only summarizes unplanned members", () => {
    const plan = buildTeamPlanSummary(
      [buildPlanRow(1), buildPlanRow(2)],
      [
        buildMember("member-1"),
        buildMember("member-2", { evolution_family_id: 99 }),
      ],
    );

    expect(plan?.doneCount).toBe(1);
    expect(plan?.offPlanCount).toBe(1);
    expect(plan?.offPlanMembers.map((member) => member.species_name)).toEqual([
      "Current",
    ]);
    expect(plan?.comparisons[1]?.status).toBe("not-found");
  });

  it("omits the section when no linked plan is available", () => {
    expect(buildTeamPlanSummary([], [])).toBeNull();
  });
});

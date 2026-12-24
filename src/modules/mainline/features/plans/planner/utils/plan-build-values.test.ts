import { describe, expect, it } from "vitest";

import type { PlanMember } from "@/modules/mainline/features/plans/types";
import type { BuildMoveOption } from "@/modules/mainline/shared/types";
import { emptyPokemonFieldValues } from "@/modules/mainline/shared/utils/pokemon-field-values";

import {
  fromPlanFieldValues,
  toPlanFieldChoices,
  toPlanFieldValues,
} from "./plan-build-values";

const member = (overrides: Partial<PlanMember> = {}): PlanMember => ({
  abilityId: null,
  formId: 813,
  gender: null,
  heldItemId: null,
  moveIds: [null, null, null, null],
  natureId: null,
  notes: null,
  slot: 1,
  speciesId: 813,
  ...overrides,
});

const ember: BuildMoveOption = {
  accuracy: 100,
  damageClass: "special",
  effect: "May burn the target.",
  id: 52,
  learn: null,
  name: "Ember",
  power: 40,
  pp: 25,
  slug: "ember",
  typeId: 10,
  typeName: "Fire",
  typeSlug: "fire",
};

describe("toPlanFieldValues", () => {
  it("reads an empty Plan slot as an empty build", () => {
    expect(toPlanFieldValues(member())).toEqual(emptyPokemonFieldValues);
  });

  it("reads ids as text, keeping a move's place", () => {
    expect(
      toPlanFieldValues(
        member({
          abilityId: 66,
          gender: "female",
          heldItemId: 249,
          moveIds: [null, 52, null, 7],
          natureId: 3,
        }),
      ),
    ).toEqual({
      ...emptyPokemonFieldValues,
      abilityId: "66",
      gender: "female",
      heldItemId: "249",
      moveIds: ["", "52", "", "7"],
      natureId: "3",
    });
  });
});

describe("fromPlanFieldValues", () => {
  it("saves only what changed, an emptied field as null", () => {
    expect(fromPlanFieldValues({ natureId: "" })).toEqual({ natureId: null });
    expect(fromPlanFieldValues({ abilityId: "66" })).toEqual({ abilityId: 66 });
    expect(fromPlanFieldValues({ heldItemId: "" })).toEqual({
      heldItemId: null,
    });
  });

  it("saves Any as no gender, and keeps genderless", () => {
    expect(fromPlanFieldValues({ gender: "unknown" })).toEqual({
      gender: null,
    });
    expect(fromPlanFieldValues({ gender: "male" })).toEqual({ gender: "male" });
    expect(fromPlanFieldValues({ gender: "genderless" })).toEqual({
      gender: "genderless",
    });
  });

  it("saves an emptied note as none", () => {
    expect(fromPlanFieldValues({ notes: "" })).toEqual({ notes: null });
    expect(fromPlanFieldValues({ notes: "Lead" })).toEqual({ notes: "Lead" });
  });

  it("saves an empty move slot as null, in its place", () => {
    expect(fromPlanFieldValues({ moveIds: ["52", "", "", "7"] })).toEqual({
      moveIds: [52, null, null, 7],
    });
  });

  it("round-trips a slot's build untouched", () => {
    const saved = member({
      abilityId: 66,
      gender: "genderless",
      heldItemId: 249,
      moveIds: [52, null, null, null],
      natureId: 3,
    });
    const { abilityId, gender, heldItemId, moveIds, natureId } = {
      ...saved,
      ...fromPlanFieldValues(toPlanFieldValues(saved)),
    };

    expect({ abilityId, gender, heldItemId, moveIds, natureId }).toEqual({
      abilityId: 66,
      gender: "genderless",
      heldItemId: 249,
      moveIds: [52, null, null, null],
      natureId: 3,
    });
  });
});

describe("toPlanFieldChoices", () => {
  const known = { abilities: [{ label: "Blaze", value: "66" }], natures: [] };

  it("keeps what the Planner knows while the rest loads or fails", () => {
    expect(
      toPlanFieldChoices({ status: "loading" }, known, member().moveIds),
    ).toEqual({ choices: known, status: "loading" });
    expect(
      toPlanFieldChoices(
        { message: "That game isn't here yet.", status: "error" },
        known,
        member().moveIds,
      ),
    ).toEqual({
      choices: known,
      message: "That game isn't here yet.",
      status: "error",
    });
  });

  it("keeps a saved move its learnset here no longer lists", () => {
    const { choices } = toPlanFieldChoices(
      {
        options: {
          battle: null,
          heldItems: [],
          moves: [ember],
          movesOnDevice: true,
        },
        status: "ready",
      },
      known,
      [52, 999, null, null],
    );

    expect(choices.moves?.map((move) => [move.value, move.label])).toEqual([
      ["52", "Ember"],
      ["999", "A move not in its learnset here"],
    ]);
  });
});

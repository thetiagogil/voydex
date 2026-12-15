import { describe, expect, it } from "vitest";

import type { PlanMember } from "@/modules/mainline/features/plans/types";
import type { BuildMoveOption } from "@/modules/mainline/shared/types";

import {
  fromBuildValues,
  toBuildChoices,
  toBuildValues,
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
  typeName: "Fire",
  typeSlug: "fire",
};

describe("toBuildValues", () => {
  it("reads an empty Plan slot as an empty build", () => {
    expect(toBuildValues(member())).toEqual({
      abilityId: "",
      gender: "any",
      heldItemId: "",
      moveIds: ["", "", "", ""],
      natureId: "",
    });
  });

  it("reads ids as text, keeping a move's place", () => {
    expect(
      toBuildValues(
        member({
          abilityId: 66,
          gender: "female",
          heldItemId: 249,
          moveIds: [null, 52, null, 7],
          natureId: 3,
        }),
      ),
    ).toEqual({
      abilityId: "66",
      gender: "female",
      heldItemId: "249",
      moveIds: ["", "52", "", "7"],
      natureId: "3",
    });
  });
});

describe("fromBuildValues", () => {
  it("saves only what changed, an emptied field as null", () => {
    expect(fromBuildValues({ natureId: "" })).toEqual({ natureId: null });
    expect(fromBuildValues({ abilityId: "66" })).toEqual({ abilityId: 66 });
    expect(fromBuildValues({ heldItemId: "" })).toEqual({ heldItemId: null });
  });

  it("saves Any as no gender, and keeps genderless", () => {
    expect(fromBuildValues({ gender: "any" })).toEqual({ gender: null });
    expect(fromBuildValues({ gender: "male" })).toEqual({ gender: "male" });
    expect(fromBuildValues({ gender: "genderless" })).toEqual({
      gender: "genderless",
    });
  });

  it("saves an empty move slot as null, in its place", () => {
    expect(fromBuildValues({ moveIds: ["52", "", "", "7"] })).toEqual({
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
      ...fromBuildValues(toBuildValues(saved)),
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

describe("toBuildChoices", () => {
  it("passes on loading and a load error", () => {
    expect(toBuildChoices({ status: "loading" }, member().moveIds)).toEqual({
      status: "loading",
    });
    expect(
      toBuildChoices(
        { message: "That game isn't here yet.", status: "error" },
        member().moveIds,
      ),
    ).toEqual({ message: "That game isn't here yet.", status: "error" });
  });

  it("keeps a saved move its learnset here no longer lists", () => {
    const state = toBuildChoices(
      {
        options: { heldItems: [], moves: [ember], movesOnDevice: true },
        status: "ready",
      },
      [52, 999, null, null],
    );

    expect(state.status).toBe("ready");

    const moves = state.status === "ready" ? state.choices.moves : [];

    expect(moves.map((move) => [move.value, move.label])).toEqual([
      ["52", "Ember"],
      ["999", "A move not in its learnset here"],
    ]);
  });
});

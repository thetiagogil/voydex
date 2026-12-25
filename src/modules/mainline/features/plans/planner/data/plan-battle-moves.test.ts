import { describe, expect, it } from "vitest";

import { getPlanMoveIds, type PlanLearnsetRow } from "./plan-battle-moves";

const row = (
  formId: number,
  moveId: number,
  level: number | null,
  overrides: Partial<PlanLearnsetRow> = {},
): PlanLearnsetRow => ({
  formId,
  isByLevel: level !== null,
  isOnEvolving: false,
  level,
  moveId,
  sortOrder: moveId,
  ...overrides,
});

const base = {
  /* 9 is a move that does no damage. */
  isAttack: (moveId: number) => moveId !== 9,
  path: [{ formId: 1, fromLevel: 1 }],
  plannedMoveIds: [null, null, null, null],
};

describe("getPlanMoveIds", () => {
  it("knows the latest four attacks it learned by the level", () => {
    expect(
      getPlanMoveIds({
        ...base,
        learnset: [
          row(1, 1, 1),
          row(1, 2, 5),
          row(1, 3, 9),
          row(1, 4, 12),
          row(1, 9, 13),
          row(1, 5, 15),
          row(1, 6, 30),
          row(1, 7, null),
        ],
        level: 20,
      }),
    ).toEqual([5, 4, 3, 2]);
  });

  it("puts the Plan's own moves first, once it can know them", () => {
    const learnset = [row(1, 1, 1), row(1, 6, 30), row(1, 7, null)];
    const plannedMoveIds = [6, 7, 99, null];

    expect(
      getPlanMoveIds({ ...base, learnset, level: 20, plannedMoveIds }),
    ).toEqual([7, 99, 1]);
    expect(
      getPlanMoveIds({ ...base, learnset, level: 30, plannedMoveIds }),
    ).toEqual([6, 7, 99, 1]);
  });

  it("learns from an evolved form only what comes after it evolved", () => {
    expect(
      getPlanMoveIds({
        ...base,
        learnset: [
          row(1, 1, 1),
          row(2, 2, 1),
          row(2, 3, null, { isByLevel: true, isOnEvolving: true }),
          row(2, 4, 24),
        ],
        level: 25,
        path: [
          { formId: 1, fromLevel: 1 },
          { formId: 2, fromLevel: 20 },
        ],
      }),
    ).toEqual([4, 3, 1]);
  });
});

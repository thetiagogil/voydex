import type { PlanStage } from "./plan-battle-joins";

/* One way a form learns a move in the Plan's version. */
export type PlanLearnsetRow = {
  formId: number;
  /* The level it learns it at; null for a machine, a tutor or an Egg. */
  level: number | null;
  /* It learns it by growing: at a level or the start, or the moment it evolves. */
  isByLevel: boolean;
  isOnEvolving: boolean;
  moveId: number;
  sortOrder: number;
};

const moveSlots = 4;

/*
 * What a planned Pokémon knows at a level: the moves the Plan picks that it
 * can know by then, then the latest attacks it has learned by growing, up
 * to four. A form it evolved into teaches only what comes after it evolved,
 * never the moves one caught as that form starts with. A picked move Voydex
 * has no way to learn counts from the start.
 */
export const getPlanMoveIds = ({
  isAttack,
  learnset,
  level,
  path,
  plannedMoveIds,
}: {
  isAttack: (moveId: number) => boolean;
  /* What every form of its line learns. */
  learnset: readonly PlanLearnsetRow[];
  level: number;
  /* The forms it has been, first to last. */
  path: readonly PlanStage[];
  plannedMoveIds: readonly (number | null)[];
}): number[] => {
  const fromLevels = new Map(
    path.map((stage) => [stage.formId, stage.fromLevel]),
  );
  const known = learnset.filter((row) => {
    const fromLevel = fromLevels.get(row.formId);
    const learnedAt = row.level ?? 1;

    return (
      fromLevel !== undefined &&
      (!row.isByLevel ||
        row.isOnEvolving ||
        (learnedAt >= fromLevel && learnedAt <= level))
    );
  });
  /* A move learned on evolving is as new as the evolution. */
  const getAge = (row: PlanLearnsetRow) =>
    row.isOnEvolving ? (fromLevels.get(row.formId) ?? 1) : (row.level ?? 1);
  const knownIds = new Set(known.map((row) => row.moveId));
  const learnable = new Set(learnset.map((row) => row.moveId));
  const planned = plannedMoveIds.filter(
    (id): id is number =>
      id !== null && (knownIds.has(id) || !learnable.has(id)),
  );
  const grown = known
    .filter((row) => row.isByLevel && isAttack(row.moveId))
    .toSorted(
      (left, right) =>
        getAge(right) - getAge(left) || right.sortOrder - left.sortOrder,
    )
    .map((row) => row.moveId);

  return [...new Set([...planned, ...grown])].slice(0, moveSlots);
};

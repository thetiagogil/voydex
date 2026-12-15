import type { PlanMemberOptionsState } from "@/modules/mainline/features/plans/planner/client/use-plan-member-options";
import type {
  PlanMember,
  PlanMoveSlots,
} from "@/modules/mainline/features/plans/types";
import { toItemOptions } from "@/modules/mainline/shared/components/item-options";
import { toMoveSlotOptions } from "@/modules/mainline/shared/components/move-slot-select";
import type {
  PokemonBuildChoicesState,
  PokemonBuildValues,
} from "@/modules/mainline/shared/components/pokemon-build-section";

/* A planned Pokémon's build as the shared build fields hold it. */
export const toBuildValues = (member: PlanMember): PokemonBuildValues => ({
  abilityId: member.abilityId ? String(member.abilityId) : "",
  gender: member.gender ?? "any",
  heldItemId: member.heldItemId ? String(member.heldItemId) : "",
  moveIds: member.moveIds.map((moveId) =>
    moveId === null ? "" : String(moveId),
  ),
  natureId: member.natureId ? String(member.natureId) : "",
});

const toId = (value: string) => (value ? Number(value) : null);

/* The build fields' changes as the Plan saves them. */
export const fromBuildValues = (
  changes: Partial<PokemonBuildValues>,
): Partial<PlanMember> => ({
  ...(changes.abilityId === undefined
    ? {}
    : { abilityId: toId(changes.abilityId) }),
  ...(changes.natureId === undefined
    ? {}
    : { natureId: toId(changes.natureId) }),
  ...(changes.heldItemId === undefined
    ? {}
    : { heldItemId: toId(changes.heldItemId) }),
  ...(changes.gender === undefined
    ? {}
    : { gender: changes.gender === "any" ? null : changes.gender }),
  ...(changes.moveIds === undefined
    ? {}
    : { moveIds: changes.moveIds.map(toId) as PlanMoveSlots }),
});

/*
 * What the build loads: held items and moves (the form's abilities and the
 * natures come with the Planner, as the build's `known`). A saved move its
 * learnset here no longer lists stays visible.
 */
export const toBuildChoices = (
  state: PlanMemberOptionsState,
  savedMoveIds: PlanMember["moveIds"],
): PokemonBuildChoicesState => {
  if (state.status !== "ready") return state;

  const { heldItems, moves, movesOnDevice } = state.options;
  const savedOnly = savedMoveIds.flatMap((moveId) =>
    moveId !== null && !moves.some((move) => move.id === moveId)
      ? [{ label: "A move not in its learnset here", value: String(moveId) }]
      : [],
  );

  return {
    choices: {
      heldItems: toItemOptions(heldItems, "held"),
      moves: [...toMoveSlotOptions(moves), ...savedOnly],
      movesOnDevice,
    },
    status: "ready",
  };
};

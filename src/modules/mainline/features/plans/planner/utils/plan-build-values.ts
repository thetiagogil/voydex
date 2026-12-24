import type { PlanMemberOptionsState } from "@/modules/mainline/features/plans/planner/client/use-plan-member-options";
import type {
  PlanMember,
  PlanMoveSlots,
} from "@/modules/mainline/features/plans/types";
import { toItemOptions } from "@/modules/mainline/shared/components/item-options";
import { toMoveSlotOptions } from "@/modules/mainline/shared/components/move-slot-select";
import type {
  PokemonFieldChoices,
  PokemonFieldChoicesState,
} from "@/modules/mainline/shared/components/pokemon-fields";
import type { PokemonFieldValues } from "@/modules/mainline/shared/types";
import { emptyPokemonFieldValues } from "@/modules/mainline/shared/utils/pokemon-field-values";
import {
  resolveMemberBattle,
  type MemberBattle,
} from "@/modules/reference/features/pokemon/data/battle-mechanics";

/* A planned Pokémon as the shared Pokémon fields hold it. */
export const toPlanFieldValues = (member: PlanMember): PokemonFieldValues => ({
  ...emptyPokemonFieldValues,
  abilityId: member.abilityId ? String(member.abilityId) : "",
  gender: member.gender ?? "unknown",
  heldItemId: member.heldItemId ? String(member.heldItemId) : "",
  moveIds: member.moveIds.map((moveId) =>
    moveId === null ? "" : String(moveId),
  ) as PokemonFieldValues["moveIds"],
  natureId: member.natureId ? String(member.natureId) : "",
  notes: member.notes ?? "",
});

const toId = (value: string) => (value ? Number(value) : null);

/* The fields' changes as the Plan saves them. */
export const fromPlanFieldValues = (
  changes: Partial<PokemonFieldValues>,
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
    : { gender: changes.gender === "unknown" ? null : changes.gender }),
  ...(changes.moveIds === undefined
    ? {}
    : { moveIds: changes.moveIds.map(toId) as PlanMoveSlots }),
  ...(changes.notes === undefined ? {} : { notes: changes.notes || null }),
});

/*
 * The fields' lists: the form's abilities and the natures come with the
 * Planner (`known`), held items and moves load with the sheet. A saved move
 * its learnset here no longer lists stays visible.
 */
export const toPlanFieldChoices = (
  state: PlanMemberOptionsState,
  known: Pick<PokemonFieldChoices, "abilities" | "natures">,
  savedMoveIds: PlanMember["moveIds"],
): PokemonFieldChoicesState => {
  if (state.status !== "ready") return { ...state, choices: known };

  const { heldItems, moves, movesOnDevice } = state.options;
  const savedOnly = savedMoveIds.flatMap((moveId) =>
    moveId !== null && !moves.some((move) => move.id === moveId)
      ? [{ label: "A move not in its learnset here", value: String(moveId) }]
      : [],
  );

  return {
    choices: {
      ...known,
      heldItems: toItemOptions(heldItems, "held"),
      moves: [...toMoveSlotOptions(moves), ...savedOnly],
      movesOnDevice,
    },
    status: "ready",
  };
};

/*
 * The battle forms and Z-Moves a planned Pokémon reaches as it is planned.
 * A Plan is a wish, so one that can Gigantamax is taken to have the Factor.
 */
export const getPlanMemberBattle = (
  member: PlanMember,
  state: PlanMemberOptionsState,
): MemberBattle | null => {
  if (state.status !== "ready" || !state.options.battle) return null;

  const { battle, heldItems, moves } = state.options;

  return resolveMemberBattle({
    mechanics: battle.mechanics,
    member: {
      formId: member.formId,
      hasGigantamaxFactor: true,
      heldItem: heldItems.find((item) => item.id === member.heldItemId) ?? null,
      moves: member.moveIds.flatMap((moveId) => {
        const move = moves.find((option) => option.id === moveId);

        return move
          ? [
              {
                id: move.id,
                isStatus: move.damageClass?.toLowerCase() === "status",
                name: move.name,
                slug: move.slug,
                typeId: move.typeId,
              },
            ]
          : [];
      }),
      speciesId: member.speciesId,
    },
    reference: battle.reference,
  });
};

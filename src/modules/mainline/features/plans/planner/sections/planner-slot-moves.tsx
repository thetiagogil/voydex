"use client";

import { useEffect, useState } from "react";

import {
  loadPlanMemberOptionsAction,
  type PlanMemberOptions,
} from "@/modules/mainline/features/plans/planner/client/plan-member-options-action";
import type {
  PlanMember,
  PlanMoveSlots,
} from "@/modules/mainline/features/plans/types";
import { useLocalDataRevision } from "@/platform/local-db/local-db-context";
import { EmptyState } from "@/shared/components/empty-state";
import {
  MoveSlotGrid,
  toMoveSlotOptions,
} from "@/modules/mainline/shared/components/move-slot-select";
import { toItemOptions } from "@/modules/mainline/shared/components/item-options";
import { ItemIcon } from "@/shared/components/item-icon";
import { SelectControl } from "@/shared/components/select-control";
import { Field, FieldLabel } from "@/shared/components/ui/field";
import { Spinner } from "@/shared/components/ui/spinner";

type OptionsState =
  | { key: string; options: PlanMemberOptions; status: "success" }
  | { key: string; message: string; status: "error" };

type PlannerSlotMovesProps = {
  /* Whether the version group's capability profile has held items. */
  heldItemsApply: boolean;
  member: PlanMember;
  onChange: (
    changes: Pick<Partial<PlanMember>, "heldItemId" | "moveIds">,
  ) => void;
  versionGroupSlug: string;
};

/*
 * The slot sheet's held item and four moves (v3 `targetSheet`'s build). Its
 * choices load when it opens: what the Pokémon learns in every game of the
 * version group, and held items only where the group has them.
 */
const anyItem = "any";

export const PlannerSlotMoves = ({
  heldItemsApply,
  member,
  onChange,
  versionGroupSlug,
}: PlannerSlotMovesProps) => {
  const key = `${member.formId}:${versionGroupSlug}`;
  const [state, setState] = useState<OptionsState | null>(null);
  /* Again once the game's moves come in, if they weren't on the device. */
  const movesRevision = useLocalDataRevision(
    state?.status === "success" && !state.options.movesOnDevice,
  );

  useEffect(() => {
    let isCurrent = true;

    void loadPlanMemberOptionsAction({
      formId: member.formId,
      versionGroupSlug,
    }).then((result) => {
      if (isCurrent) setState({ ...result, key });
    });

    return () => {
      isCurrent = false;
    };
  }, [key, member.formId, movesRevision, versionGroupSlug]);

  if (!state || state.key !== key) {
    return (
      <div className="grid place-items-center py-4">
        <Spinner
          aria-label="Loading its held items and moves"
          className="text-progress"
        />
      </div>
    );
  }

  if (state.status === "error") {
    return <EmptyState variant="bare" title={state.message} />;
  }

  const { heldItems, moves, movesOnDevice } = state.options;
  const moveOptions = toMoveSlotOptions(moves);
  /* A saved move its learnset here no longer lists stays visible. */
  const savedOnly = member.moveIds.flatMap((moveId) =>
    moveId !== null && !moves.some((move) => move.id === moveId)
      ? [{ label: "A move not in its learnset here", value: String(moveId) }]
      : [],
  );
  const picked = member.moveIds.map((moveId) =>
    moveId === null ? null : String(moveId),
  );

  return (
    <div className="grid gap-4">
      {heldItemsApply ? (
        <Field>
          <FieldLabel htmlFor="plan-slot-held-item">Held item</FieldLabel>
          <SelectControl
            id="plan-slot-held-item"
            ariaLabel="Held item"
            placeholder="Any"
            value={member.heldItemId ? String(member.heldItemId) : anyItem}
            onValueChange={(value) =>
              onChange({ heldItemId: value === anyItem ? null : Number(value) })
            }
            options={[
              {
                icon: <ItemIcon kind="held" name="Any" />,
                label: "Any",
                value: anyItem,
              },
              ...toItemOptions(heldItems, "held"),
            ]}
          />
        </Field>
      ) : null}
      <fieldset className="grid gap-2">
        <legend className="copy-strong mb-2">Moves</legend>
        <MoveSlotGrid
          emptyLabel="Any move"
          movesOnDevice={movesOnDevice}
          values={picked}
          onValueChange={(index, next) => {
            const moveIds = [...member.moveIds] as PlanMoveSlots;
            moveIds[index] = next ? Number(next) : null;
            onChange({ moveIds });
          }}
          options={[...moveOptions, ...savedOnly]}
        />
      </fieldset>
    </div>
  );
};

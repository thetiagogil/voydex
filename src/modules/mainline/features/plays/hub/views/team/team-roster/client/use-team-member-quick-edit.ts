"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";

import type { MainlinePlayTeamMember } from "@/modules/mainline/features/plays/shared/types";
import type { GameMechanicsProfile } from "@/modules/reference/features/games/domain/game-mechanics";
import {
  getTeamMemberEditorOptionName,
  getTeamMemberEditorSupport,
  getTeamMemberEditorValues,
  toUpdateTeamMemberInput,
  type TeamMemberEditorField,
  type TeamMemberEditorOptions,
  type TeamMemberEditorValues,
} from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";
import { validateUpdateMainlinePlayPokemon } from "@/modules/mainline/features/plays/shared/utils/team-member-validation";

import {
  describeQuickEdit,
  type ChangeReport,
  getQuickEditBase,
  isTypedQuickEditField,
  withQuickEdit,
  type QuickEditValue,
} from "../data/team-member-quick-edit";
import {
  createQuickEditQueue,
  type QuickEditPending,
} from "../data/team-member-quick-edit-queue";
import { updateMainlinePlayPokemonAction } from "./team-member-mutation-actions";

/* How long a run of − and + taps waits before it saves, as one change. */
const stepSaveDelayMs = 700;

/*
 * The phone's Pokémon sheet saves each fact the moment it changes: a pick
 * at once, a typed field when it is left, a run of level taps once they
 * stop (or as the sheet goes). The saves run one after another
 * (`createQuickEditQueue`), and each says what changed through `report`
 * (the sheet's footer while it is open) with Undo. A value the record
 * can't take says why at once, and a failed save says why and the fact
 * goes back.
 */
export const useTeamMemberQuickEdit = ({
  canGigantamax,
  mechanics,
  member,
  options,
  playId,
  report,
}: {
  canGigantamax: boolean;
  mechanics: GameMechanicsProfile;
  member: MainlinePlayTeamMember;
  options: TeamMemberEditorOptions | null;
  playId: string;
  report: ChangeReport;
}) => {
  const playPokemonId = member.play_pokemon_id ?? "";
  const saved = getTeamMemberEditorValues(member);
  const supports = getTeamMemberEditorSupport(mechanics, {
    canGigantamax,
    hasGigantamaxFactor: member.has_gigantamax_factor === true,
  });
  const [queue] = useState(() => createQuickEditQueue(saved));
  const pending = useSyncExternalStore(
    queue.subscribe,
    queue.getPending,
    queue.getPending,
  );
  /* What typing or tapping holds before it saves. */
  const [drafts, setDrafts] = useState<QuickEditPending>({});
  const stepRef = useRef<{ timer: number; value: string } | null>(null);

  /* The record as the page shows it, and what each save does next. */
  useEffect(() => {
    queue.setSaved(saved);
    queue.setHandlers({
      check: (values) => {
        try {
          validateUpdateMainlinePlayPokemon(
            toUpdateTeamMemberInput(values, supports),
          );
          return null;
        } catch (error) {
          return error instanceof Error
            ? error.message
            : "That can't be saved.";
        }
      },
      onFailed: (_field, message) => report.failed(message),
      onSaved: ({ before, field, undo, value }) => {
        const words = undo
          ? "Changed back"
          : (describeQuickEdit(
              before,
              withQuickEdit(before, field, value),
              (nameField, nameValue) =>
                getTeamMemberEditorOptionName(
                  { initial: before, member, options },
                  nameField,
                  nameValue,
                ),
            ) ?? "Saved");

        report.saved(
          words,
          undo
            ? undefined
            : () => queue.enqueue(field, before[field], { undo: true }),
        );
      },
      save: async (values) => {
        const result = await updateMainlinePlayPokemonAction({
          changes: toUpdateTeamMemberInput(values, supports),
          playId,
          playPokemonId,
        });

        return result.status === "error" ? result.message : null;
      },
    });
  });

  /* As the sheet goes, the level taps still held save. */
  useEffect(
    () => () => {
      const step = stepRef.current;

      if (step) {
        window.clearTimeout(step.timer);
        stepRef.current = null;
        queue.enqueue("level", step.value);
      }
    },
    [queue],
  );

  const clearDraft = (field: TeamMemberEditorField) =>
    setDrafts((current) => {
      const rest = { ...current };
      delete rest[field];
      return rest;
    });

  const stopStepping = () => {
    if (stepRef.current) {
      window.clearTimeout(stepRef.current.timer);
      stepRef.current = null;
    }
  };

  /* Saves what a typed field holds, if it changed. */
  const commit = (field: TeamMemberEditorField) => {
    const draft = drafts[field];

    if (field === "level") {
      stopStepping();
    }

    if (draft === undefined) {
      return;
    }

    clearDraft(field);
    queue.enqueue(field, draft);
  };

  /* Every typed field and level tap still held, as the sheet closes. */
  const flush = () => {
    for (const field of Object.keys(drafts) as TeamMemberEditorField[]) {
      commit(field);
    }
  };

  /*
   * A picked value saves at once; a typed one waits for `commit`, and
   * typing a level stops a run of taps from saving over it.
   */
  const change = <TField extends TeamMemberEditorField>(
    field: TField,
    value: TeamMemberEditorValues[TField],
  ) => {
    if (isTypedQuickEditField(field)) {
      if (field === "level") {
        stopStepping();
      }

      setDrafts((current) => ({ ...current, [field]: value }));
      return;
    }

    queue.enqueue(field, value as QuickEditValue);
  };

  const stepLevel = (level: number) => {
    const value = String(level);

    setDrafts((current) => ({ ...current, level: value }));
    stopStepping();
    stepRef.current = {
      timer: window.setTimeout(() => {
        stepRef.current = null;
        clearDraft("level");
        queue.enqueue("level", value);
      }, stepSaveDelayMs),
      value,
    };
  };

  const base = getQuickEditBase(
    saved,
    new Map(Object.entries(pending)) as Map<
      TeamMemberEditorField,
      QuickEditValue
    >,
  );
  const values = { ...base, ...drafts } as TeamMemberEditorValues;

  return { change, commit, flush, stepLevel, supports, values };
};

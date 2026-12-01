"use client";

import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";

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

import {
  describeQuickEdit,
  getQuickEditBase,
  isQuickEditChange,
  isTypedQuickEditField,
  withQuickEdit,
  type QuickEditValue,
} from "../data/team-member-quick-edit";
import { updateMainlinePlayPokemonAction } from "./team-member-mutation-actions";

type Pending = Partial<Record<TeamMemberEditorField, QuickEditValue>>;

/* How long a run of − and + taps waits before it saves, as one change. */
const stepSaveDelayMs = 700;

const toPendingMap = (pending: Pending) =>
  new Map(Object.entries(pending)) as Map<
    TeamMemberEditorField,
    QuickEditValue
  >;

/*
 * The phone's Pokémon sheet saves each fact the moment it changes: a pick
 * at once, a typed field when it is left, a run of level taps once they
 * stop. Every save sends the whole record (`updateMainlinePlayPokemon`
 * writes every field), one after another, built from what is saved with
 * the changes still on their way laid over it. Each says what changed in
 * a toast with Undo. A failed save says why and the fact goes back.
 */
export const useTeamMemberQuickEdit = ({
  canGigantamax,
  mechanics,
  member,
  options,
  playId,
}: {
  canGigantamax: boolean;
  mechanics: GameMechanicsProfile;
  member: MainlinePlayTeamMember;
  options: TeamMemberEditorOptions | null;
  playId: string;
}) => {
  const playPokemonId = member.play_pokemon_id ?? "";
  const saved = getTeamMemberEditorValues(member);
  const savedKey = JSON.stringify(saved);
  const supports = getTeamMemberEditorSupport(mechanics, {
    canGigantamax,
    hasGigantamaxFactor: member.has_gigantamax_factor === true,
  });
  /* Changes on their way, and what typing or tapping holds before it saves. */
  const [pending, setPending] = useState<Pending>({});
  const [drafts, setDrafts] = useState<Pending>({});
  const [seenSavedKey, setSeenSavedKey] = useState(savedKey);
  /* The same for the saves, which run after this render has gone. */
  const pendingRef = useRef<Pending>({});
  const savedRef = useRef(saved);
  const queueRef = useRef<Promise<void>>(Promise.resolve());
  const stepTimerRef = useRef<number | null>(null);

  /* Once a save lands, what is saved shows it: drop it from the pending. */
  if (savedKey !== seenSavedKey) {
    setSeenSavedKey(savedKey);
    const map = toPendingMap(pending);
    getQuickEditBase(saved, map);
    setPending(Object.fromEntries(map));
  }

  useEffect(() => {
    savedRef.current = saved;
    pendingRef.current = pending;
  });

  useEffect(
    () => () => {
      if (stepTimerRef.current !== null) {
        window.clearTimeout(stepTimerRef.current);
      }
    },
    [],
  );

  const readBase = () =>
    getQuickEditBase(savedRef.current, toPendingMap(pendingRef.current));

  const nameOf = (field: TeamMemberEditorField, value: string) =>
    getTeamMemberEditorOptionName(
      { initial: savedRef.current, member, options },
      field,
      value,
    );

  const putPending = (next: Pending) => {
    pendingRef.current = next;
    setPending(next);
  };

  const save = (
    field: TeamMemberEditorField,
    value: QuickEditValue,
    { undo = false }: { undo?: boolean } = {},
  ) => {
    const before = readBase();

    if (!isQuickEditChange(before, field, value)) {
      return;
    }

    putPending({ ...pendingRef.current, [field]: value });

    queueRef.current = queueRef.current.then(async () => {
      const toastId = `quick-edit-${playPokemonId}-${field}`;
      let failure: string | null = null;

      try {
        const result = await updateMainlinePlayPokemonAction({
          changes: toUpdateTeamMemberInput(readBase(), supports),
          playId,
          playPokemonId,
        });

        failure = result.status === "error" ? result.message : null;
      } catch (error) {
        failure =
          error instanceof Error ? error.message : "Unable to save that.";
      }

      if (failure) {
        const rest = { ...pendingRef.current };
        delete rest[field];
        putPending(rest);
        toast.error(failure, { id: toastId });
        return;
      }

      toast.success(
        undo
          ? "Changed back"
          : (describeQuickEdit(
              before,
              withQuickEdit(before, field, value),
              nameOf,
            ) ?? "Saved"),
        {
          id: toastId,
          action: undo
            ? undefined
            : {
                label: "Undo",
                onClick: () => save(field, before[field], { undo: true }),
              },
        },
      );
    });
  };

  const clearDraft = (field: TeamMemberEditorField) =>
    setDrafts((current) => {
      const rest = { ...current };
      delete rest[field];
      return rest;
    });

  /* Saves what a typed field holds, if it changed. */
  const commit = (field: TeamMemberEditorField) => {
    const draft = drafts[field];

    if (draft === undefined) {
      return;
    }

    if (field === "level" && stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
      stepTimerRef.current = null;
    }

    clearDraft(field);
    save(field, draft);
  };

  /* Every typed field and level tap still held, as the sheet closes. */
  const flush = () => {
    for (const field of Object.keys(drafts) as TeamMemberEditorField[]) {
      commit(field);
    }
  };

  /*
   * A picked value saves at once; a typed one waits for `commit`. A level
   * tap shows at once and saves once the taps stop.
   */
  const change = <TField extends TeamMemberEditorField>(
    field: TField,
    value: TeamMemberEditorValues[TField],
  ) => {
    if (isTypedQuickEditField(field)) {
      setDrafts((current) => ({ ...current, [field]: value }));
      return;
    }

    save(field, value);
  };

  const stepLevel = (level: number) => {
    const value = String(level);

    setDrafts((current) => ({ ...current, level: value }));

    if (stepTimerRef.current !== null) {
      window.clearTimeout(stepTimerRef.current);
    }

    stepTimerRef.current = window.setTimeout(() => {
      stepTimerRef.current = null;
      clearDraft("level");
      save("level", value);
    }, stepSaveDelayMs);
  };

  const base = getQuickEditBase(saved, toPendingMap(pending));
  const values: TeamMemberEditorValues = {
    ...base,
    ...drafts,
  } as TeamMemberEditorValues;

  return { change, commit, flush, stepLevel, supports, values };
};

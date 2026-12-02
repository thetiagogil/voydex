import type {
  TeamMemberEditorField,
  TeamMemberEditorValues,
} from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";

import {
  getQuickEditBase,
  isQuickEditChange,
  sameQuickEditValue,
  withQuickEdit,
  type QuickEditValue,
} from "./team-member-quick-edit";

export type QuickEditPending = Partial<
  Record<TeamMemberEditorField, QuickEditValue>
>;

/* What the queue needs from its sheet, set again on every render. */
export type QuickEditQueueHandlers = {
  /* Why a record can't be saved as it stands, or null when it can. */
  check: (values: TeamMemberEditorValues) => string | null;
  onFailed: (field: TeamMemberEditorField, message: string) => void;
  onSaved: (saved: {
    before: TeamMemberEditorValues;
    field: TeamMemberEditorField;
    undo: boolean;
    value: QuickEditValue;
  }) => void;
  /* Saves the whole record; the message says why it didn't. */
  save: (values: TeamMemberEditorValues) => Promise<string | null>;
};

/*
 * How long a save waits for the page to show it before the next one goes,
 * when the page never does (a device read that failed).
 */
const landedWaitMs = 2000;

/*
 * The phone Pokémon sheet's saves, one after another. Every save sends the
 * whole record (the database writes every field), so each is built only
 * when its turn comes, from what is saved with the changes still on their
 * way laid over it, and only once the page shows the one before it: what
 * the save itself changed (a mask that sets a Tera Type) is never sent back.
 * A value the record can't take is refused at once and never waits. A
 * failed save drops its own change, never a newer one of the same field.
 */
export const createQuickEditQueue = (
  initialSaved: TeamMemberEditorValues,
  { waitMs = landedWaitMs }: { waitMs?: number } = {},
) => {
  let saved = initialSaved;
  let pending: QuickEditPending = {};
  let handlers: QuickEditQueueHandlers | null = null;
  let chain: Promise<void> = Promise.resolve();
  const listeners = new Set<() => void>();
  let waiters: (() => boolean)[] = [];

  const emit = () => {
    for (const listener of listeners) listener();
  };

  const toMap = (values: QuickEditPending) =>
    new Map(Object.entries(values)) as Map<
      TeamMemberEditorField,
      QuickEditValue
    >;

  const base = () => getQuickEditBase(saved, toMap(pending));

  /* Drops what the saved record already shows. */
  const prune = () => {
    const map = toMap(pending);
    getQuickEditBase(saved, map);

    if (map.size !== Object.keys(pending).length) {
      pending = Object.fromEntries(map);
      emit();
    }
  };

  /*
   * Waits until the saved record shows `value` (or a newer pick of the
   * field has taken its place), or a while at most.
   */
  const waitForLanded = (field: TeamMemberEditorField, value: QuickEditValue) =>
    new Promise<void>((resolve) => {
      const landed = () =>
        sameQuickEditValue(saved[field], value) ||
        (pending[field] !== undefined &&
          !sameQuickEditValue(pending[field], value));

      if (landed()) {
        resolve();
        return;
      }

      const timer = setTimeout(() => {
        waiters = waiters.filter((waiter) => waiter !== check);
        resolve();
      }, waitMs);
      const check = () => {
        if (!landed()) {
          return false;
        }

        clearTimeout(timer);
        resolve();
        return true;
      };

      waiters.push(check);
    });

  /* Lets each save that waits look again. */
  const wake = () => {
    waiters = waiters.filter((waiter) => !waiter());
  };

  const enqueue = (
    field: TeamMemberEditorField,
    value: QuickEditValue,
    { undo = false }: { undo?: boolean } = {},
  ) => {
    const current = handlers;
    const before = base();

    if (!current || !isQuickEditChange(before, field, value)) {
      return;
    }

    const problem = current.check(withQuickEdit(before, field, value));

    if (problem) {
      current.onFailed(field, problem);
      return;
    }

    pending = { ...pending, [field]: value };
    emit();
    wake();

    chain = chain
      .then(async () => {
        const run = handlers ?? current;
        let failure: string | null;

        try {
          failure = await run.save(base());
        } catch (error) {
          failure =
            error instanceof Error ? error.message : "Unable to save that.";
        }

        if (failure) {
          if (sameQuickEditValue(pending[field], value)) {
            const rest = { ...pending };
            delete rest[field];
            pending = rest;
            emit();
          }

          run.onFailed(field, failure);
          return;
        }

        await waitForLanded(field, value);
        run.onSaved({ before, field, undo, value });
      })
      /* One save going wrong never stops the ones after it. */
      .catch(() => undefined);
  };

  return {
    enqueue,
    getPending: () => pending,
    /* For tests: resolves once every save so far has run. */
    idle: () => chain,
    setHandlers: (next: QuickEditQueueHandlers) => {
      handlers = next;
    },
    /* The record as the page shows it now. */
    setSaved: (next: TeamMemberEditorValues) => {
      saved = next;
      prune();
      wake();
    },
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => {
        listeners.delete(listener);
      };
    },
  };
};

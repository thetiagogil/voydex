import {
  getTeamMemberEditorChanges,
  type TeamMemberEditorField,
  type TeamMemberEditorValues,
} from "@/modules/mainline/features/plays/shared/utils/team-member-editor-model";

/*
 * The phone's Pokémon sheet saves each fact the moment it changes, with
 * Undo, instead of a form and Save. These are its rules, kept apart from
 * the sheet so they can be tested.
 */

/* A value of one field, as the editor holds it. */
export type QuickEditValue = TeamMemberEditorValues[TeamMemberEditorField];

/* Fields typed into: they save when the field is left, not each keystroke. */
const typedFields = new Set<TeamMemberEditorField>([
  "level",
  "metLevel",
  "nickname",
  "notes",
]);

/*
 * Whether a change is typed, so it waits for its field to be left. Where it
 * was met is typed only while its place's name is: a place picked from the
 * list, or taken off, saves at once like any other pick.
 */
export const isTypedQuickEdit = (
  field: TeamMemberEditorField,
  current: QuickEditValue,
  next: QuickEditValue,
) =>
  field === "metLocation"
    ? Array.isArray(current) && Array.isArray(next) && current[0] === next[0]
    : typedFields.has(field);

/* Whether two values of a field are the same (moves by their order). */
export const sameQuickEditValue = (
  left: QuickEditValue | undefined,
  right: QuickEditValue | undefined,
) =>
  Array.isArray(left) && Array.isArray(right)
    ? left.join() === right.join()
    : left === right;

/*
 * What the sheet saves from: what is saved now, with each change still on
 * its way laid over it, so a second quick change never sends the first one
 * back. A change the saved values already show has landed and is dropped
 * from `pending`.
 */
export const getQuickEditBase = (
  saved: TeamMemberEditorValues,
  pending: Map<TeamMemberEditorField, QuickEditValue>,
): TeamMemberEditorValues => {
  const base = { ...saved };

  for (const [field, value] of pending) {
    if (sameQuickEditValue(saved[field], value)) {
      pending.delete(field);
    } else {
      Object.assign(base, { [field]: value });
    }
  }

  return base;
};

/* One field changed on top of `base`, the rest as they are. */
export const withQuickEdit = (
  base: TeamMemberEditorValues,
  field: TeamMemberEditorField,
  value: QuickEditValue,
): TeamMemberEditorValues => ({ ...base, [field]: value });

/*
 * A change worth saving: it differs from what is saved (spaces round typed
 * text aside, as the save trims them).
 */
export const isQuickEditChange = (
  base: TeamMemberEditorValues,
  field: TeamMemberEditorField,
  value: QuickEditValue,
) =>
  typeof value === "string" && typeof base[field] === "string"
    ? value.trim() !== (base[field] as string).trim()
    : Array.isArray(value) && Array.isArray(base[field])
      ? (base[field] as string[]).map((part) => part.trim()).join() !==
        value.map((part) => part.trim()).join()
      : !sameQuickEditValue(base[field], value);

/*
 * The toast's words for one saved change, such as "Level 49", "Held item
 * Leftovers" or "Shiny", or "Held item cleared" once it is emptied.
 */
export const describeQuickEdit = (
  before: TeamMemberEditorValues,
  after: TeamMemberEditorValues,
  nameOf: (field: TeamMemberEditorField, value: string) => string,
): string | null => {
  const change = getTeamMemberEditorChanges(before, after, nameOf)[0];

  if (!change) {
    return null;
  }

  if (change.field === "isShiny") {
    return after.isShiny ? "Shiny" : "Not shiny";
  }

  if (change.field === "hasGigantamaxFactor") {
    return after.hasGigantamaxFactor ? "Can Gigantamax" : "Can't Gigantamax";
  }

  return change.next === "Not recorded"
    ? `${change.label} cleared`
    : `${change.label} ${change.next}`;
};

/*
 * Where a change made in a Pokémon's sheet is said: a toast on the page,
 * or the phone sheet's own footer while it is open (a toast would sit
 * under the sheet), with Undo where it can be undone.
 */
export type ChangeReport = {
  failed: (message: string) => void;
  saved: (message: string, undo?: () => void) => void;
};

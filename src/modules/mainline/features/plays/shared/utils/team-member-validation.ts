import { z } from "zod";

import { isUuid } from "@/shared/utils/identifiers";
import { parseInput } from "@/shared/utils/input-schemas";

export const mainlineTeamRosterStates = {
  active: 1,
  reserve: 2,
} as const;

export type MainlineTeamGender = "female" | "genderless" | "male" | "unknown";

export type AddMainlinePlayPokemonInput = {
  abilityId?: number | null;
  createEvent?: boolean;
  eventBody?: string | null;
  eventTitle?: string | null;
  formId: number;
  gender?: MainlineTeamGender;
  heldItemId?: number | null;
  isShiny?: boolean;
  level?: number | null;
  moveIds?: number[];
  natureId?: number | null;
  nickname?: string | null;
  playId: string;
  rosterStateId: number;
  slot: number;
  speciesId: number;
};

export class MainlineTeamValidationError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "MainlineTeamValidationError";
  }
}

const normalizeOptionalText = (value: string | null | undefined) => {
  const normalizedValue = value?.trim() ?? "";

  return normalizedValue || null;
};

const assertIntegerInRange = (
  value: number,
  label: string,
  minimum: number,
  maximum: number,
) => {
  if (!Number.isInteger(value) || value < minimum || value > maximum) {
    throw new MainlineTeamValidationError(
      `${label} must be an integer between ${minimum} and ${maximum}.`,
    );
  }
};

const assertOptionalTextLength = (
  value: string | null,
  label: string,
  maximum: number,
) => {
  if (value && value.length > maximum) {
    throw new MainlineTeamValidationError(
      `${label} must be ${maximum} characters or fewer.`,
    );
  }
};

export const validateAddMainlinePlayPokemon = (
  input: AddMainlinePlayPokemonInput,
): Required<
  Pick<
    AddMainlinePlayPokemonInput,
    "createEvent" | "gender" | "isShiny" | "moveIds"
  >
> &
  Omit<
    AddMainlinePlayPokemonInput,
    "createEvent" | "gender" | "isShiny" | "moveIds"
  > => {
  if (!isUuid(input.playId)) {
    throw new MainlineTeamValidationError("A valid play ID is required.");
  }

  if (
    input.rosterStateId !== mainlineTeamRosterStates.active &&
    input.rosterStateId !== mainlineTeamRosterStates.reserve
  ) {
    throw new MainlineTeamValidationError(
      "A team member must be active or reserve.",
    );
  }

  const slotMinimum =
    input.rosterStateId === mainlineTeamRosterStates.active ? 1 : 7;
  const slotMaximum =
    input.rosterStateId === mainlineTeamRosterStates.active ? 6 : 12;

  assertIntegerInRange(input.slot, "Team slot", slotMinimum, slotMaximum);
  assertIntegerInRange(
    input.speciesId,
    "Species ID",
    1,
    Number.MAX_SAFE_INTEGER,
  );
  assertIntegerInRange(input.formId, "Form ID", 1, Number.MAX_SAFE_INTEGER);

  if (input.level !== null && input.level !== undefined) {
    assertIntegerInRange(input.level, "Level", 1, 100);
  }

  for (const [id, label] of [
    [input.natureId, "Nature"],
    [input.abilityId, "Ability"],
    [input.heldItemId, "Held item"],
  ] as const) {
    if (id !== null && id !== undefined) {
      assertIntegerInRange(id, label, 1, Number.MAX_SAFE_INTEGER);
    }
  }

  const nickname = normalizeOptionalText(input.nickname);
  const eventTitle = normalizeOptionalText(input.eventTitle);
  const eventBody = normalizeOptionalText(input.eventBody);
  assertOptionalTextLength(nickname, "Nickname", 100);
  assertOptionalTextLength(eventTitle, "Event title", 200);
  assertOptionalTextLength(eventBody, "Event body", 5000);

  const moveIds = [...new Set(input.moveIds ?? [])];
  if (moveIds.length > 4) {
    throw new MainlineTeamValidationError(
      "A team member can have at most four moves.",
    );
  }

  moveIds.forEach((moveId) => {
    assertIntegerInRange(moveId, "Move ID", 1, Number.MAX_SAFE_INTEGER);
  });

  return {
    ...input,
    createEvent: input.createEvent ?? true,
    eventBody,
    eventTitle,
    gender: input.gender ?? "unknown",
    isShiny: input.isShiny ?? false,
    moveIds,
    nickname,
  };
};

/* What the Pokémon editor saves; ids are null when not recorded. */
export type UpdateMainlinePlayPokemonInput = {
  abilityId: number | null;
  ballItemId: number | null;
  gender: MainlineTeamGender;
  hasGigantamaxFactor: boolean;
  heldItemId: number | null;
  isShiny: boolean;
  level: number | null;
  metLevel: number | null;
  /* A place typed by hand; null when one is picked from the game's list. */
  metLocation: string | null;
  metLocationId: number | null;
  /* In slot order; at most four, each once. */
  moveIds: number[];
  natureId: number | null;
  nickname: string | null;
  notes: string | null;
  teraTypeId: number | null;
};

const optionalTextSchema = (label: string, maximum: number) =>
  z
    .string({ error: `${label} must be text.` })
    .nullable()
    .transform((value) => normalizeOptionalText(value))
    .refine((value) => !value || value.length <= maximum, {
      error: `${label} must be ${maximum} characters or fewer.`,
    });

const integerInRangeSchema = (
  label: string,
  minimum: number,
  maximum: number,
) => {
  const message = `${label} must be an integer between ${minimum} and ${maximum}.`;

  return z
    .number({ error: message })
    .int({ error: message })
    .min(minimum, { error: message })
    .max(maximum, { error: message });
};

const optionalIdSchema = (label: string) =>
  integerInRangeSchema(label, 1, Number.MAX_SAFE_INTEGER).nullable();

/*
 * The editor's fields as the database takes them: trimmed text within its
 * limits, levels from 1 to 100, real ids, and up to four distinct moves.
 */
const updateMainlinePlayPokemonSchema = z.object({
  nickname: optionalTextSchema("Nickname", 100),
  metLocation: optionalTextSchema("Met location", 200),
  metLocationId: optionalIdSchema("Met location"),
  notes: optionalTextSchema("Notes", 5000),
  level: integerInRangeSchema("Level", 1, 100).nullable(),
  metLevel: integerInRangeSchema("Met level", 1, 100).nullable(),
  gender: z.enum(["female", "genderless", "male", "unknown"], {
    error: "Pick a gender from the list.",
  }),
  natureId: optionalIdSchema("Nature"),
  abilityId: optionalIdSchema("Ability"),
  heldItemId: optionalIdSchema("Held item"),
  ballItemId: optionalIdSchema("Poké Ball"),
  teraTypeId: optionalIdSchema("Tera Type"),
  moveIds: z
    .array(integerInRangeSchema("Move", 1, Number.MAX_SAFE_INTEGER), {
      error: "Pick moves from the list.",
    })
    .max(4, { error: "A team member can have at most four moves." })
    .refine((moveIds) => new Set(moveIds).size === moveIds.length, {
      error: "A move can only be known once.",
    }),
  isShiny: z.unknown().transform((value) => value === true),
  hasGigantamaxFactor: z.unknown().transform((value) => value === true),
});

export const validateUpdateMainlinePlayPokemon = (
  input: UpdateMainlinePlayPokemonInput,
): UpdateMainlinePlayPokemonInput =>
  parseInput(
    updateMainlinePlayPokemonSchema,
    input,
    (message) => new MainlineTeamValidationError(message),
  );

import { z } from "zod";

import { battleStats } from "@/modules/reference/features/battle-estimate/domain/battle-training";

import {
  simulatorSideSize,
  type SavedSimulatorSetup,
  type SimulatorSetup,
} from "../types";

/*
 * Setups as this browser keeps them. What is read back is checked, so an
 * entry from another version of the app, or one changed by hand, is left
 * out instead of breaking the page.
 */
const idSchema = z.number().int().positive();
const spreadSchema = z.object(
  Object.fromEntries(
    battleStats.map((stat) => [
      stat,
      z.number().int().min(0).max(255).optional(),
    ]),
  ) as Record<(typeof battleStats)[number], z.ZodOptional<z.ZodNumber>>,
);
const pokemonSchema = z.object({
  abilityId: idSchema.nullable(),
  evs: spreadSchema,
  formId: idSchema,
  heldItemId: idSchema.nullable(),
  ivs: spreadSchema,
  level: z.number().int().min(1).max(100).nullable(),
  moveIds: z.array(idSchema.nullable()).length(4),
  natureId: idSchema.nullable(),
  nickname: z.string().nullable(),
  opponent: z
    .object({
      dynamaxes: z.boolean(),
      memberId: idSchema,
      picker: z.enum(["basic-trainer", "player", "smart-trainer"]),
    })
    .nullable(),
  speciesId: idSchema,
  teraTypeId: idSchema.nullable(),
});
const sideSchema = z.object({
  name: z.string().nullable(),
  pokemon: z.array(pokemonSchema).max(simulatorSideSize),
});
const setupSchema = z.object({
  sides: z.object({ theirs: sideSchema, yours: sideSchema }),
  versionGameSlug: z.string().min(1),
});
const savedSetupSchema = setupSchema.extend({
  id: z.string().min(1),
  name: z.string().min(1),
  savedAt: z.string(),
});

const parseJson = (text: string | null): unknown => {
  try {
    return text === null ? null : JSON.parse(text);
  } catch {
    return null;
  }
};

export const parseSetup = (text: string | null): SimulatorSetup | null =>
  setupSchema.safeParse(parseJson(text)).data ?? null;

/* The setups that read well, in the order they were kept. */
export const parseSavedSetups = (
  text: string | null,
): SavedSimulatorSetup[] => {
  const list = parseJson(text);

  return Array.isArray(list)
    ? list.flatMap((entry) => savedSetupSchema.safeParse(entry).data ?? [])
    : [];
};

/*
 * A setup saved under a name: it takes the place of the one with that name,
 * or joins the list, newest first either way.
 */
export const withSavedSetup = (
  saved: readonly SavedSimulatorSetup[],
  setup: SavedSimulatorSetup,
): SavedSimulatorSetup[] => [
  setup,
  ...saved.filter(
    (other) => other.name.toLowerCase() !== setup.name.toLowerCase(),
  ),
];

/* "Kanto run vs Brock", from the sides' own names where they have one. */
export const suggestSetupName = (setup: SimulatorSetup) =>
  `${setup.sides.yours.name ?? "Your side"} vs ${setup.sides.theirs.name ?? "their side"}`;

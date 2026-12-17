import type { Json } from "@/shared/types/database.types";

/*
 * The picture beside one thing an evolution takes: a level-up, the item, a
 * trade, friendship, a gender, the time of day, a place, the party, which
 * games, or a special way no other mark stands for.
 */
export type EvolutionRequirementMark =
  | "friendship"
  | "games"
  | "gender"
  | "item"
  | "levelUp"
  | "location"
  | "party"
  | "special"
  | "time"
  | "trade";

/*
 * One thing an evolution takes, as the record keeps it: the words to show
 * and their mark. A gender or time mark says which one, and a level-up that
 * names the item it holds asks for the item's picture.
 */
export type EvolutionRequirement = {
  gender?: "female" | "male";
  item?: true;
  mark: EvolutionRequirementMark;
  text: string;
  time?: "day" | "dusk" | "night";
};

const marks = new Set<string>([
  "friendship",
  "games",
  "gender",
  "item",
  "levelUp",
  "location",
  "party",
  "special",
  "time",
  "trade",
]);

const isRecord = (value: Json): value is Record<string, Json> =>
  typeof value === "object" && value !== null && !Array.isArray(value);

const readRequirement = (value: Json): EvolutionRequirement | null => {
  if (!isRecord(value)) return null;

  const { gender, item, mark, text, time } = value;

  if (typeof text !== "string" || typeof mark !== "string") return null;
  if (!marks.has(mark)) return null;

  return {
    ...(gender === "female" || gender === "male" ? { gender } : {}),
    ...(item === true ? { item } : {}),
    mark: mark as EvolutionRequirementMark,
    text,
    ...(time === "day" || time === "dusk" || time === "night" ? { time } : {}),
  };
};

/* An evolution's requirements column, read as its lines in order. */
export const readEvolutionRequirements = (
  value: Json,
): EvolutionRequirement[] =>
  Array.isArray(value)
    ? value.flatMap((entry) => {
        const requirement = readRequirement(entry);

        return requirement ? [requirement] : [];
      })
    : [];

/*
 * What it takes as one phrase: "Use Fire Stone". Two things it needs at
 * once are joined by "and": Umbreon reads "Friendship 220+ and level up at
 * night".
 */
export const describeEvolutionRequirements = (
  requirements: EvolutionRequirement[],
) =>
  requirements
    .map(({ text }, index) =>
      index === 0 ? text : text.charAt(0).toLowerCase() + text.slice(1),
    )
    .join(" and ");
